import json
import os
from datetime import datetime
from pathlib import Path
from uuid import uuid4

import streamlit as st

from utils.ai_writer import generate_article_with_ai
from utils.article_generator import generate_article_topics, generate_full_article
from utils.article_reviewer import optimize_article_with_ai, review_article
from utils.export_utils import markdown_to_docx_bytes, markdown_to_text, save_article_exports
from utils.file_parser import parse_file
from utils.knowledge_extractor import extract_knowledge
from utils.planning_agent import generate_writing_plan


BASE_DIR = Path(__file__).resolve().parent
UPLOAD_DIRS = {
    ".pdf": BASE_DIR / "uploads" / "pdf",
    ".pptx": BASE_DIR / "uploads" / "ppt",
    ".docx": BASE_DIR / "uploads" / "word",
    ".xlsx": BASE_DIR / "uploads" / "excel",
}
EXTRACTED_TEXT_DIR = BASE_DIR / "knowledge_base" / "extracted_text"
STRUCTURED_DIR = BASE_DIR / "knowledge_base" / "structured"
TOPICS_DIR = BASE_DIR / "outputs" / "topics"
PLANS_DIR = BASE_DIR / "outputs" / "plans"
ARTICLES_DIR = BASE_DIR / "outputs" / "articles"
REVIEWS_DIR = BASE_DIR / "outputs" / "reviews"
OPTIMIZED_DIR = BASE_DIR / "outputs" / "optimized"
MAX_UPLOAD_SIZE_MB = 20
MAX_UPLOAD_SIZE_BYTES = MAX_UPLOAD_SIZE_MB * 1024 * 1024


def ensure_directories() -> None:
    """确保本地运行和云端部署时需要的目录都存在。"""
    for directory in [
        *UPLOAD_DIRS.values(),
        EXTRACTED_TEXT_DIR,
        STRUCTURED_DIR,
        TOPICS_DIR,
        PLANS_DIR,
        ARTICLES_DIR,
        REVIEWS_DIR,
        OPTIMIZED_DIR,
    ]:
        directory.mkdir(parents=True, exist_ok=True)


def check_login() -> bool:
    """简单访问密码验证，用于内部工具部署。"""
    app_password = os.getenv("APP_PASSWORD", "").strip()

    if not app_password:
        st.warning("未配置 APP_PASSWORD，当前为本地调试模式。")
        return True

    if st.session_state.get("authenticated"):
        return True

    st.title("空压机 AI 文章创作工具")
    password = st.text_input("请输入访问密码", type="password")

    if st.button("进入"):
        if password == app_password:
            st.session_state["authenticated"] = True
            st.rerun()
        else:
            st.error("访问密码错误，请重试。")

    return False


def build_timestamp() -> str:
    """生成用于输出文件名的时间戳。"""
    return datetime.now().strftime("%Y%m%d_%H%M%S")


def build_safe_filename(original_name: str) -> str:
    """生成安全文件名，避免中文和特殊符号带来的路径问题。"""
    suffix = Path(original_name).suffix.lower()
    return f"{build_timestamp()}_{uuid4().hex[:8]}{suffix}"


def safe_name_part(value: str) -> str:
    """清理文件名片段。"""
    return "".join(char if char.isalnum() or char in ["-", "_"] else "-" for char in str(value))


def save_json(file_path: Path, data) -> Path:
    """用 UTF-8 保存中文友好的 JSON。"""
    file_path.write_text(json.dumps(data, ensure_ascii=False, indent=2), encoding="utf-8")
    return file_path


def save_uploaded_file(uploaded_file) -> Path:
    """按文件类型保存上传原文件。"""
    suffix = Path(uploaded_file.name).suffix.lower()
    target_path = UPLOAD_DIRS[suffix] / build_safe_filename(uploaded_file.name)
    with target_path.open("wb") as file:
        file.write(uploaded_file.getbuffer())
    return target_path


def save_extracted_text(source_file_path: Path, text: str) -> Path:
    """保存解析后的文本。"""
    txt_path = EXTRACTED_TEXT_DIR / f"{source_file_path.stem}.txt"
    txt_path.write_text(text, encoding="utf-8")
    return txt_path


def save_structured_knowledge(txt_path: Path, knowledge: dict) -> Path:
    """保存后台结构化知识库。"""
    return save_json(STRUCTURED_DIR / f"{txt_path.stem}.json", knowledge)


def save_topics(topics: list[dict]) -> Path:
    """保存文章选题。"""
    return save_json(TOPICS_DIR / f"{build_timestamp()}_topics.json", topics)


def save_writing_plan(plan: dict) -> Path:
    """保存写作方案。"""
    provider = safe_name_part(plan.get("provider", "ai"))
    model = safe_name_part(plan.get("model", "model"))
    return save_json(PLANS_DIR / f"{build_timestamp()}_{provider}_{model}_writing_plan.json", plan)


def save_article_files(article: dict, source: str) -> dict[str, Path]:
    """保存文章 Markdown、TXT、Word 和 JSON。"""
    timestamp = build_timestamp()
    if source == "template":
        name_prefix = f"{timestamp}_template_article"
    else:
        provider = safe_name_part(article.get("provider", "ai"))
        model = safe_name_part(article.get("model", "model"))
        name_prefix = f"{timestamp}_{provider}_{model}_article"

    markdown = article["content_markdown"]
    paths = {
        "markdown": ARTICLES_DIR / f"{name_prefix}.md",
        "txt": ARTICLES_DIR / f"{name_prefix}.txt",
        "word": ARTICLES_DIR / f"{name_prefix}.docx",
        "json": ARTICLES_DIR / f"{name_prefix}.json",
    }
    paths["markdown"].write_text(markdown, encoding="utf-8")
    paths["txt"].write_text(markdown_to_text(markdown), encoding="utf-8")
    paths["word"].write_bytes(markdown_to_docx_bytes(markdown))
    save_json(paths["json"], article)
    return paths


def save_review_result(review_result: dict) -> Path:
    """保存文章质检结果。"""
    return save_json(REVIEWS_DIR / f"{build_timestamp()}_review.json", review_result)


def save_optimized_article(optimized_article, provider, model):
    """Save optimized article exports and JSON."""
    timestamp = build_timestamp()
    provider_name = safe_name_part(provider or optimized_article.get("provider", "ai"))
    model_name = safe_name_part(model or optimized_article.get("model", "model"))
    filename_prefix = f"{timestamp}_{provider_name}_{model_name}_optimized_article"
    markdown = optimized_article["optimized_markdown"]

    export_paths = save_article_exports(markdown, ARTICLES_DIR, filename_prefix)
    json_path = OPTIMIZED_DIR / f"{filename_prefix}.json"
    save_json(json_path, optimized_article)
    return export_paths, json_path

def reset_workflow_state() -> None:
    """上传新资料时清空旧资料相关状态。"""
    for key in [
        "current_upload_name",
        "saved_file_path",
        "txt_path",
        "extracted_text",
        "knowledge",
        "knowledge_json_path",
        "topics",
        "topics_json_path",
        "article_topics",
        "selected_topic_index",
        "selected_article_title",
        "writing_plan",
        "writing_plan_json_path",
        "current_article_markdown",
        "current_article_result",
        "current_article_paths",
        "current_article_source",
        "review_result",
        "review_json_path",
        "optimized_article",
        "optimized_article_markdown",
        "optimized_article_exports",
        "optimized_markdown_path",
        "optimized_json_path",
    ]:
        st.session_state.pop(key, None)


def normalize_article_topics(topics) -> list[dict]:
    """规范化选题结构，兼容字符串列表和旧字段。"""
    normalized_topics: list[dict] = []

    for index, item in enumerate((topics or [])[:10], start=1):
        if isinstance(item, str):
            topic = {"title": item}
        elif isinstance(item, dict):
            topic = dict(item)
        else:
            continue

        title = str(topic.get("title", "")).strip()
        if not title:
            continue

        risk_notes = topic.get("risk_notes", "")
        if isinstance(risk_notes, list):
            risk_notes = "；".join(str(note) for note in risk_notes)

        normalized_topics.append(
            {
                "index": topic.get("index", index),
                "title": title,
                "topic_type": topic.get("topic_type", "未分类"),
                "writing_angle": topic.get("writing_angle") or topic.get("angle", ""),
                "target_customer": topic.get("target_customer", ""),
                "platform": topic.get("platform", ""),
                "source_basis": topic.get("source_basis") or topic.get("reason", ""),
                "conversion_potential": topic.get("conversion_potential", ""),
                "risk_notes": risk_notes,
            }
        )

    return normalized_topics


def writing_plan_to_outline(writing_plan: dict) -> dict:
    """将写作方案转换为旧模板函数可用的 outline-like 结构。"""
    sections = []
    for item in writing_plan.get("article_structure", []):
        sections.append(
            {
                "heading": item.get("heading", "正文小节"),
                "key_points": [item.get("purpose", "")] + item.get("key_points", []),
            }
        )

    if not sections:
        sections = [
            {
                "heading": "客户为什么关注这个问题",
                "key_points": writing_plan.get("reader_pain_points", ["从客户真实痛点切入"]),
            }
        ]

    return {
        "title": writing_plan.get("title", "空压机文章草稿"),
        "introduction": writing_plan.get("opening_strategy", ""),
        "sections": sections,
        "conclusion": writing_plan.get("main_argument", ""),
        "cta": writing_plan.get("cta_strategy", ""),
        "risk_notes": writing_plan.get("risk_notes", []),
    }


def estimate_tokens(text: str) -> int:
    """粗略估算 token 数，仅用于内部成本参考。"""
    return max(1, int(len(text or "") / 1.6))


def estimate_cost(provider: str, model: str, token_count: int) -> str:
    """粗略估算生成成本，实际以模型平台账单为准。"""
    # 这里使用保守占位费率，仅用于提醒用户成本概念，不作为财务口径。
    rates_per_million = {
        "deepseek-v4-flash": 1.0,
        "deepseek-v4-pro": 3.0,
        "gpt-4o-mini": 0.6,
        "gpt-4o": 10.0,
    }
    rate = rates_per_million.get(model, 1.0)
    cost = token_count / 1_000_000 * rate
    currency = "USD" if provider == "openai" else "CNY/USD"
    return f"约 {cost:.4f} {currency}（粗略估算，实际以平台账单为准）"


def add_article_history(article: dict, paths: dict[str, Path], source: str) -> None:
    """记录最近生成文章历史，云端重启后可能丢失。"""
    history = st.session_state.setdefault("article_history", [])
    history.insert(
        0,
        {
            "time": datetime.now().strftime("%Y-%m-%d %H:%M:%S"),
            "title": article.get("title", "未命名文章"),
            "source": source,
            "platform": article.get("platform", ""),
            "provider": article.get("provider", "template"),
            "model": article.get("model", "template"),
            "markdown_path": str(paths["markdown"]),
        },
    )
    st.session_state["article_history"] = history[:5]


def render_topics(topics: list[dict]) -> None:
    """展示选题列表。"""
    st.subheader("文章选题")
    for topic in topics:
        index = topic.get("index", 1)
        with st.expander(f"选题 {index}：{topic['title']}", expanded=index == 1):
            st.write(f"**选题类型：** {topic.get('topic_type', '未分类')}")
            st.write(f"**写作角度：** {topic.get('writing_angle', '')}")
            st.write(f"**适合客户：** {topic.get('target_customer', '')}")
            st.write(f"**适合平台：** {topic.get('platform', '')}")
            st.write(f"**资料依据：** {topic.get('source_basis', '')}")
            st.write(f"**转化潜力：** {topic.get('conversion_potential', '')}")
            risk_notes = topic.get("risk_notes", "")
            if risk_notes:
                st.write(f"**风险提醒：** {risk_notes}")


def render_topic_selector() -> str:
    """渲染选题下拉框和可编辑标题输入框，返回最终标题。"""
    topics = st.session_state.get("article_topics", [])

    if not topics:
        st.info("请先生成文章选题。")
        st.session_state.setdefault("selected_article_title", "")
        st.text_input("当前文章标题，可手动修改", key="selected_article_title")
        return st.session_state.get("selected_article_title", "")

    options = [f"选题 {topic['index']}：{topic['title']}" for topic in topics]
    current_index = st.session_state.get("selected_topic_index", 0)
    current_index = min(max(current_index, 0), len(options) - 1)
    st.session_state.setdefault("selected_article_title", topics[current_index]["title"])

    def on_topic_change() -> None:
        """选题下拉框变化时，同步当前标题输入框。"""
        selected_label = st.session_state["topic_selectbox"]
        selected_index = options.index(selected_label)
        st.session_state["selected_topic_index"] = selected_index
        st.session_state["selected_article_title"] = topics[selected_index]["title"]

    st.selectbox(
        "请选择一个文章标题",
        options,
        index=current_index,
        key="topic_selectbox",
        on_change=on_topic_change,
    )
    st.text_input("当前文章标题，可手动修改", key="selected_article_title")
    return st.session_state.get("selected_article_title", "")


def render_writing_plan(plan: dict) -> None:
    """用用户可读结构展示写作方案。"""
    st.subheader("写作方案")

    if plan.get("parse_error"):
        st.error("写作方案 JSON 解析失败，需要人工检查 AI 原始返回。")
        st.code(plan.get("raw_response", ""), language="markdown")
        return

    st.write(f"**文章核心角度：** {plan.get('core_angle', '')}")
    st.write(f"**文章主观点：** {plan.get('main_argument', '')}")
    st.write(f"**开头策略：** {plan.get('opening_strategy', '')}")
    st.write(f"**CTA 策略：** {plan.get('cta_strategy', '')}")

    st.markdown("#### 读者痛点")
    for item in plan.get("reader_pain_points", []) or ["暂无"]:
        st.write(f"- {item}")

    st.markdown("#### 文章结构")
    for index, section in enumerate(plan.get("article_structure", []), start=1):
        st.write(f"**{index}. {section.get('heading', '小节')}**")
        st.write(f"写作目的：{section.get('purpose', '')}")
        for point in section.get("key_points", []):
            st.write(f"- {point}")

    for label, key in [
        ("建议使用的知识点", "knowledge_to_use"),
        ("外部检索关键词", "external_research_keywords"),
        ("风险提醒", "risk_notes"),
    ]:
        st.markdown(f"#### {label}")
        for item in plan.get(key, []) or ["暂无"]:
            st.write(f"- {item}")


def render_article_downloads(markdown_text: str, filename_prefix: str) -> None:
    """提供 Markdown、TXT 和 Word 下载。"""
    st.subheader("下载文章")
    md_col, txt_col, word_col = st.columns(3)
    with md_col:
        st.download_button("下载 Markdown", markdown_text.encode("utf-8"), f"{filename_prefix}.md", "text/markdown")
    with txt_col:
        st.download_button("下载 TXT", markdown_to_text(markdown_text).encode("utf-8"), f"{filename_prefix}.txt", "text/plain")
    with word_col:
        st.download_button(
            "下载 Word",
            markdown_to_docx_bytes(markdown_text),
            f"{filename_prefix}.docx",
            "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
        )


def render_optimized_article_downloads(export_paths):
    """Provide download buttons for optimized article exports."""
    st.success("优化版文章生成完成")
    md_col, txt_col, word_col = st.columns(3)
    with md_col:
        st.download_button(
            "下载优化版 Markdown",
            Path(export_paths["markdown_path"]).read_bytes(),
            Path(export_paths["markdown_path"]).name,
            "text/markdown",
        )
    with txt_col:
        st.download_button(
            "下载优化版 TXT",
            Path(export_paths["txt_path"]).read_bytes(),
            Path(export_paths["txt_path"]).name,
            "text/plain",
        )
    with word_col:
        st.download_button(
            "下载优化版 Word",
            Path(export_paths["docx_path"]).read_bytes(),
            Path(export_paths["docx_path"]).name,
            "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
        )


def render_review_result(review_result: dict) -> None:
    """展示文章质检结果。"""
    st.subheader("文章质检结果")
    st.metric("总评分", review_result["overall_score"])
    st.write(f"**平台适配：** {review_result['platform_fit']}")

    st.markdown("#### 主要问题")
    if review_result["problems"]:
        for problem in review_result["problems"]:
            st.write(f"- **{problem['type']}**：{problem['description']} 建议：{problem['suggestion']}")
    else:
        st.write("未发现明显问题。")

    st.markdown("#### 风险项")
    risk_check = review_result["risk_check"]
    st.write(f"- 编造技术参数：{risk_check['has_fake_parameters']}")
    st.write(f"- 编造客户案例：{risk_check['has_fake_case']}")
    st.write(f"- 编造认证信息：{risk_check['has_fake_certification']}")
    st.write(f"- 夸大承诺：{risk_check['has_exaggerated_claims']}")
    for note in risk_check["notes"]:
        st.write(f"- {note}")

    st.markdown("#### 修改建议")
    for suggestion in review_result["rewrite_suggestions"]:
        st.write(f"- {suggestion}")


def render_history() -> None:
    """展示最近生成文章历史。"""
    history = st.session_state.get("article_history", [])
    if not history:
        return

    st.subheader("最近生成文章")
    st.caption("云端历史记录可能因重启或重新部署丢失。")
    for item in history:
        st.write(
            f"- {item['time']}｜{item['title']}｜{item['platform']}｜"
            f"{item['source']}｜{item['provider']} / {item['model']}"
        )


def ensure_uploaded_file_processed(uploaded_file) -> bool:
    """上传后自动解析文本并生成后台结构化知识库。"""
    suffix = Path(uploaded_file.name).suffix.lower()
    if suffix not in UPLOAD_DIRS:
        st.error("不支持的文件类型，请上传 PDF、PPTX、DOCX 或 XLSX 文件。")
        return False

    if uploaded_file.size > MAX_UPLOAD_SIZE_BYTES:
        st.error("文件过大，建议压缩后再上传。当前内部工具版本限制 20MB。")
        return False

    if st.session_state.get("current_upload_name") != uploaded_file.name:
        reset_workflow_state()
        st.session_state["current_upload_name"] = uploaded_file.name

    if "knowledge" in st.session_state:
        return True

    saved_file_path = save_uploaded_file(uploaded_file)
    extracted_text = parse_file(saved_file_path)
    txt_path = save_extracted_text(saved_file_path, extracted_text)

    st.session_state["saved_file_path"] = saved_file_path
    st.session_state["txt_path"] = txt_path
    st.session_state["extracted_text"] = extracted_text

    if not extracted_text.strip():
        st.warning("文件已上传，但没有解析到可显示的文字内容。")
        return False

    knowledge = extract_knowledge(extracted_text, uploaded_file.name)
    knowledge_json_path = save_structured_knowledge(txt_path, knowledge)
    st.session_state["knowledge"] = knowledge
    st.session_state["knowledge_json_path"] = knowledge_json_path
    return True


def main() -> None:
    """Streamlit 页面入口。"""
    ensure_directories()
    st.set_page_config(page_title="空压机 AI 文章创作工作流", layout="wide")

    if not check_login():
        st.stop()

    st.title("空压机 AI 文章创作工作流")
    st.caption("资料上传 → 选题 → 写作方案 → 生成文章")

    uploaded_file = st.file_uploader(
        "上传资料文件",
        type=["pdf", "pptx", "docx", "xlsx"],
        help="支持 PDF、PPTX、DOCX、XLSX 文件。建议上传非敏感资料，单个文件建议不超过 20MB。",
    )
    st.info("请勿上传涉密客户资料、合同、报价单或包含个人隐私的信息。当前内部工具主要用于产品资料、培训资料和公开内容创作。")
    st.caption("建议上传非敏感资料，单个文件建议不超过 20MB。")

    if uploaded_file is None:
        st.info("请上传一个资料文件，系统会自动解析资料并生成内部知识库。")
        render_history()
        return

    try:
        if not ensure_uploaded_file_processed(uploaded_file):
            return
    except Exception as exc:
        st.error(f"资料解析失败：{exc}")
        return

    knowledge = st.session_state["knowledge"]
    st.success("资料解析完成，已生成内部知识库。")

    with st.expander("查看解析文本", expanded=False):
        st.text_area("解析文本", st.session_state.get("extracted_text", ""), height=300)
        st.write(f"原始文件保存位置：`{st.session_state.get('saved_file_path')}`")
        st.write(f"解析文本保存位置：`{st.session_state.get('txt_path')}`")

    with st.expander("查看内部知识库调试信息", expanded=False):
        st.write(f"内部知识库保存位置：`{st.session_state.get('knowledge_json_path')}`")
        st.json(knowledge)

    st.divider()
    st.subheader("文章创作设置")

    platform = st.selectbox("发布平台", ["公众号", "LinkedIn", "独立站博客", "短视频脚本"])
    target_customer = st.selectbox("目标客户", ["工厂老板", "采购经理", "设备工程师", "经销商", "海外客户"])
    article_purpose = st.selectbox("文章目的", ["科普", "获客", "SEO", "转化", "品牌背书", "产品介绍"])
    style = st.selectbox("文章风格", ["专业技术型", "通俗科普型", "销售转化型", "行业洞察型"])
    topic_style = st.selectbox("选题风格", ["稳妥专业", "客户痛点", "知识科普", "销售转化", "随机混合"])
    randomness = st.selectbox("随机度", ["低", "中", "高"], index=1)
    ai_provider = st.selectbox("AI供应商", ["deepseek", "openai"], index=0)

    if ai_provider == "deepseek":
        selected_ai_model = st.selectbox(
            "DeepSeek模型",
            ["deepseek-v4-flash", "deepseek-v4-pro"],
            index=0,
            help="deepseek-v4-flash 适合日常文章生成，速度快、成本低；deepseek-v4-pro 适合重要文章精修，质量更高但成本更高。",
        )
    else:
        selected_ai_model = st.selectbox("OpenAI模型", ["gpt-4o-mini", "gpt-4o"], index=0)

    if st.button("生成文章选题"):
        status_placeholder = st.empty()
        try:
            status_placeholder.info(f"AI状态：正在调用 {ai_provider} / {selected_ai_model} 生成文章选题，请等待 10-60 秒……")
            topics = generate_article_topics(
                knowledge,
                platform,
                target_customer,
                article_purpose,
                style,
                topic_style=topic_style,
                randomness=randomness,
                provider=ai_provider,
                model_override=selected_ai_model,
            )
            article_topics = normalize_article_topics(topics)
            st.session_state["article_topics"] = article_topics
            st.session_state["topics"] = article_topics
            st.session_state["topics_json_path"] = save_topics(article_topics)
            if article_topics:
                st.session_state["selected_topic_index"] = 0
                st.session_state["selected_article_title"] = article_topics[0]["title"]
            if len(article_topics) < 10:
                st.warning("当前资料可生成的有效选题不足 10 个。")
            status_placeholder.success("AI状态：文章选题生成完成。")
        except Exception as exc:
            status_placeholder.error(f"AI状态：文章选题生成失败：{exc}")

    if "article_topics" in st.session_state:
        render_topics(st.session_state["article_topics"])

    selected_topic = render_topic_selector()

    if st.button("生成写作方案"):
        status_placeholder = st.empty()
        try:
            topic = st.session_state.get("selected_article_title", "").strip()
            if not topic:
                st.warning("请先选择或输入文章标题。")
            else:
                status_placeholder.info(f"AI状态：正在调用 {ai_provider} / {selected_ai_model} 生成写作方案，请等待 10-60 秒……")
                writing_plan = generate_writing_plan(
                    topic=topic,
                    knowledge=knowledge,
                    platform=platform,
                    target_customer=target_customer,
                    article_purpose=article_purpose,
                    style=style,
                    provider=ai_provider,
                    model_override=selected_ai_model,
                )
                st.session_state["writing_plan"] = writing_plan
                st.session_state["writing_plan_json_path"] = save_writing_plan(writing_plan)
                status_placeholder.success("AI状态：写作方案生成完成。")
        except Exception as exc:
            status_placeholder.error(f"AI状态：写作方案生成失败：{exc}")

    if "writing_plan" in st.session_state:
        render_writing_plan(st.session_state["writing_plan"])
        st.write(f"写作方案保存位置：`{st.session_state['writing_plan_json_path']}`")

    generate_col, fallback_col = st.columns(2)
    with generate_col:
        if st.button("生成文章", type="primary"):
            status_placeholder = st.empty()
            try:
                if "writing_plan" not in st.session_state:
                    st.warning("请先生成写作方案。")
                else:
                    status_placeholder.info(f"AI状态：正在调用 {ai_provider} / {selected_ai_model} 生成文章，请等待 10-60 秒……")
                    article_result = generate_article_with_ai(
                        writing_plan=st.session_state["writing_plan"],
                        knowledge=knowledge,
                        platform=platform,
                        target_customer=target_customer,
                        article_purpose=article_purpose,
                        style=style,
                        provider=ai_provider,
                        model_override=selected_ai_model,
                    )
                    paths = save_article_files(article_result, source="ai")
                    st.session_state["current_article_markdown"] = article_result["content_markdown"]
                    st.session_state["current_article_result"] = article_result
                    st.session_state["current_article_paths"] = paths
                    st.session_state["current_article_source"] = "AI"
                    add_article_history(article_result, paths, "AI")
                    status_placeholder.success("AI状态：文章生成完成。")
            except Exception as exc:
                status_placeholder.error(f"AI状态：文章生成失败：{exc}")

    with fallback_col:
        if st.button("使用本地模板兜底生成"):
            status_placeholder = st.empty()
            try:
                if "writing_plan" not in st.session_state:
                    st.warning("请先生成写作方案。本地模板兜底依赖写作方案的基础结构。")
                else:
                    status_placeholder.info("状态：正在使用本地模板生成文章……")
                    outline = writing_plan_to_outline(st.session_state["writing_plan"])
                    article_result = generate_full_article(outline, knowledge, platform, target_customer, article_purpose, style)
                    paths = save_article_files(article_result, source="template")
                    st.session_state["current_article_markdown"] = article_result["content_markdown"]
                    st.session_state["current_article_result"] = article_result
                    st.session_state["current_article_paths"] = paths
                    st.session_state["current_article_source"] = "本地模板"
                    add_article_history(article_result, paths, "本地模板")
                    status_placeholder.success("状态：本地模板文章生成完成。")
            except Exception as exc:
                status_placeholder.error(f"状态：本地模板生成失败：{exc}")

    if "current_article_result" in st.session_state:
        article = st.session_state["current_article_result"]
        markdown = st.session_state["current_article_markdown"]
        paths = st.session_state["current_article_paths"]
        st.subheader("生成文章预览")
        st.caption(f"生成方式：{st.session_state['current_article_source']}")
        st.markdown(markdown)
        st.write(f"Markdown 文件保存路径：`{paths['markdown']}`")
        st.write(f"TXT 文件保存路径：`{paths['txt']}`")
        st.write(f"Word 文件保存路径：`{paths['word']}`")
        st.write(f"JSON 文件保存路径：`{paths['json']}`")
        render_article_downloads(markdown, Path(paths["markdown"]).stem)

        token_count = estimate_tokens(markdown)
        provider = article.get("provider", "template")
        model = article.get("model", "template")
        st.subheader("Token 和费用估算")
        st.write(f"估算 token：`{token_count}`")
        st.write(estimate_cost(provider, model, token_count))

    if st.session_state.get("current_article_markdown"):
        st.divider()
        st.subheader("文章质检与二次优化")
        review_col, optimize_col = st.columns(2)

        with review_col:
            if st.button("文章质检"):
                status_placeholder = st.empty()
                try:
                    status_placeholder.info("状态：正在检查文章质量……")
                    review_result = review_article(
                        st.session_state["current_article_markdown"],
                        knowledge,
                        platform,
                        target_customer,
                        article_purpose,
                        style,
                    )
                    st.session_state["review_result"] = review_result
                    st.session_state["review_json_path"] = save_review_result(review_result)
                    status_placeholder.success("状态：文章质检完成。")
                except Exception as exc:
                    status_placeholder.error(f"状态：文章质检失败：{exc}")

        with optimize_col:
            if st.button("AI 优化文章"):
                status_placeholder = st.empty()
                try:
                    status_placeholder.info(f"AI状态：正在调用 {ai_provider} / {selected_ai_model} 优化文章，请等待 10-60 秒……")
                    optimized_article = optimize_article_with_ai(
                        st.session_state["current_article_markdown"],
                        knowledge,
                        platform,
                        target_customer,
                        article_purpose,
                        style,
                        provider=ai_provider,
                        model_override=selected_ai_model,
                    )
                    optimized_markdown = optimized_article["optimized_markdown"]
                    st.session_state["optimized_article"] = optimized_article
                    st.session_state["optimized_article_markdown"] = optimized_markdown
                    try:
                        export_paths, json_path = save_optimized_article(optimized_article, ai_provider, selected_ai_model)
                        export_paths = {key: str(path) for key, path in export_paths.items()}
                        st.session_state["optimized_article_exports"] = export_paths
                        st.session_state["optimized_markdown_path"] = export_paths["markdown_path"]
                        st.session_state["optimized_json_path"] = json_path
                        status_placeholder.success("AI状态：AI 优化文章完成。")
                    except Exception as export_exc:
                        st.session_state.pop("optimized_article_exports", None)
                        status_placeholder.warning(f"优化文章已生成，但导出文件失败：{export_exc}")
                except Exception as exc:
                    status_placeholder.error(f"AI状态：AI 优化文章失败：{exc}")

    if "review_result" in st.session_state:
        render_review_result(st.session_state["review_result"])
        st.write(f"质检 JSON 保存路径：`{st.session_state['review_json_path']}`")

    if "optimized_article" in st.session_state:
        st.subheader("AI 优化后文章")
        st.write("**优化后标题：** " + st.session_state["optimized_article"]["optimized_title"])
        st.markdown(st.session_state.get("optimized_article_markdown", st.session_state["optimized_article"]["optimized_markdown"]))
        st.info(st.session_state["optimized_article"]["risk_check"])
        if st.session_state.get("optimized_article_exports"):
            render_optimized_article_downloads(st.session_state["optimized_article_exports"])
            st.write("优化 Markdown 保存路径：`{}`".format(st.session_state["optimized_article_exports"]["markdown_path"]))
            st.write("优化 TXT 保存路径：`{}`".format(st.session_state["optimized_article_exports"]["txt_path"]))
            st.write("优化 Word 保存路径：`{}`".format(st.session_state["optimized_article_exports"]["docx_path"]))
        elif st.session_state.get("optimized_markdown_path"):
            st.write("优化 Markdown 保存路径：`{}`".format(st.session_state["optimized_markdown_path"]))
        if st.session_state.get("optimized_json_path"):
            st.write("优化 JSON 保存路径：`{}`".format(st.session_state["optimized_json_path"]))

    render_history()


if __name__ == "__main__":
    main()
