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
from utils.knowledge_retriever import build_augmented_knowledge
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
            st.write(f"**推荐理由：** {topic.get('source_basis', '') or '基于当前资料生成'}")
            st.write(f"**写作方向：** {topic.get('writing_angle', '') or '待结合资料展开'}")


def render_topic_selector() -> str:
    """渲染选题下拉框，标题输入框由文章主题区域统一提供。"""
    topics = st.session_state.get("article_topics", [])

    if not topics:
        st.info("请先生成文章选题。")
        st.session_state.setdefault("selected_article_title", "")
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
        st.session_state["article_title_input"] = topics[selected_index]["title"]

    st.session_state["topic_selectbox"] = options[current_index]
    st.selectbox(
        "请选择一个文章标题",
        options,
        key="topic_selectbox",
        on_change=on_topic_change,
    )
    return st.session_state.get("selected_article_title", "")


def render_writing_plan(plan: dict) -> None:
    """用摘要和可展开详情展示写作方案。"""
    st.subheader("📝 AI写作方案")

    if plan.get("parse_error"):
        st.error("写作方案 JSON 解析失败，需要人工检查 AI 原始返回。")
        st.code(plan.get("raw_response", ""), language="markdown")
        return

    st.write(f"**核心方向：** {plan.get('core_angle') or plan.get('main_argument') or '待生成'}")
    st.write(f"**目标读者：** {plan.get('target_customer') or '工业企业客户'}")
    st.markdown("**文章结构：**")
    for index, section in enumerate(plan.get("article_structure", [])[:3], start=1):
        st.write(f"{index}. {section.get('heading', '小节')}")

    with st.expander("展开查看完整方案", expanded=False):
        st.write(f"**文章主观点：** {plan.get('main_argument', '')}")
        st.write(f"**开头策略：** {plan.get('opening_strategy', '')}")
        st.write(f"**CTA 策略：** {plan.get('cta_strategy', '')}")

        st.markdown("#### 读者痛点")
        for item in plan.get("reader_pain_points", []) or ["暂无"]:
            st.write(f"- {item}")

        st.markdown("#### 完整文章结构")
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
    st.success("✅ 内容生成完成")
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


def render_create_article() -> None:
    """渲染文章创作工作台，保留既有创作流程和数据状态。"""
    st.title("创建文章")
    st.caption("按步骤完成资料准备、选题、写作方案与文章生成。")

    st.subheader("资料准备")

    uploaded_file = st.file_uploader(
        "上传资料文件",
        type=["pdf", "pptx", "docx", "xlsx"],
        help="支持 PDF、PPTX、DOCX、XLSX 文件。建议上传非敏感资料，单个文件建议不超过 20MB。",
    )
    st.info("请勿上传涉密客户资料、合同、报价单或包含个人隐私的信息。当前内部工具主要用于产品资料、培训资料和公开内容创作。")
    st.caption("建议上传非敏感资料，单个文件建议不超过 20MB。")

    if uploaded_file is None and "knowledge" not in st.session_state:
        st.info("请上传一个资料文件，系统会自动解析资料并生成内部知识库。")
        return

    if uploaded_file is not None:
        try:
            if not ensure_uploaded_file_processed(uploaded_file):
                return
        except Exception as exc:
            st.error(f"资料解析失败：{exc}")
            return
    else:
        st.info("已恢复上次上传并解析的资料，可继续创作。")

    knowledge = st.session_state["knowledge"]
    st.success("资料解析完成，已生成内部知识库。")

    st.divider()
    st.subheader("文章主题")

    if "article_title_input" not in st.session_state:
        st.session_state["article_title_input"] = st.session_state.get("selected_article_title", "")
    st.text_input(
        "文章主题",
        placeholder="例如：食品工厂如何选择合适的螺杆空压机",
        key="article_title_input",
        label_visibility="collapsed",
    )
    st.session_state["selected_article_title"] = st.session_state["article_title_input"]

    st.subheader("创作设置")
    customer_col, platform_col, style_col = st.columns(3)
    with customer_col:
        target_customer = st.selectbox("目标客户", ["工厂老板", "工程师", "采购经理", "海外客户"])
    with platform_col:
        platform_option = st.selectbox("发布平台", ["微信公众号", "LinkedIn", "官网博客", "销售资料"])
    with style_col:
        style_option = st.selectbox("写作角度", ["行业科普", "客户案例", "技术分析", "销售转化"])

    platform = {
        "微信公众号": "公众号",
        "LinkedIn": "LinkedIn",
        "官网博客": "独立站博客",
        "销售资料": "销售资料",
    }[platform_option]
    style = {
        "行业科普": "通俗科普型",
        "客户案例": "行业洞察型",
        "技术分析": "专业技术型",
        "销售转化": "销售转化型",
    }[style_option]
    article_purpose = "获客"

    with st.expander("更多创作设置", expanded=False):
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

    if st.button("生成文章选题", type="primary"):
        status_placeholder = st.empty()
        try:
            status_placeholder.info("✨ AI正在准备内容...")
            topic_for_retrieval = st.session_state.get("selected_article_title", "").strip() or "空压机"
            topic_knowledge, knowledge_context = build_augmented_knowledge(knowledge, topic_for_retrieval)
            st.session_state["knowledge_context"] = knowledge_context
            topics = generate_article_topics(
                topic_knowledge,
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
            status_placeholder.success("✅ 内容生成完成")
        except Exception as e:
            st.error(f"生成失败：{e}")

    if "article_topics" in st.session_state:
        st.subheader("AI 推荐选题")
    selected_topic = render_topic_selector()

    generate_col, fallback_col = st.columns(2)
    with generate_col:
        if st.button("生成文章", type="primary"):
            status_placeholder = st.empty()
            try:
                topic = st.session_state.get("selected_article_title", "").strip()
                if not topic:
                    st.warning("请先选择或输入文章标题。")
                    return

                status_placeholder.info("✨ AI正在准备内容...")
                topic_knowledge, knowledge_context = build_augmented_knowledge(knowledge, topic)
                st.session_state["knowledge_context"] = knowledge_context
                writing_plan = generate_writing_plan(
                    topic=topic,
                    knowledge=topic_knowledge,
                    platform=platform,
                    target_customer=target_customer,
                    article_purpose=article_purpose,
                    style=style,
                    provider=ai_provider,
                    model_override=selected_ai_model,
                )
                st.session_state["writing_plan"] = writing_plan
                st.session_state["writing_plan_json_path"] = save_writing_plan(writing_plan)
                article_result = generate_article_with_ai(
                    writing_plan=writing_plan,
                    knowledge=topic_knowledge,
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
                status_placeholder.success("✅ 内容生成完成")
            except Exception as exc:
                status_placeholder.error("❌ 生成失败")

    if "writing_plan" in st.session_state:
        render_writing_plan(st.session_state["writing_plan"])

    with fallback_col:
        if st.button("使用本地模板兜底生成"):
            status_placeholder = st.empty()
            try:
                if "writing_plan" not in st.session_state:
                    topic = st.session_state.get("selected_article_title", "").strip()
                    if not topic:
                        st.warning("请先选择或输入文章标题。")
                        return
                    status_placeholder.info("✨ AI正在准备内容...")
                    topic_knowledge, knowledge_context = build_augmented_knowledge(knowledge, topic)
                    st.session_state["knowledge_context"] = knowledge_context
                    writing_plan = generate_writing_plan(
                        topic=topic,
                        knowledge=topic_knowledge,
                        platform=platform,
                        target_customer=target_customer,
                        article_purpose=article_purpose,
                        style=style,
                        provider=ai_provider,
                        model_override=selected_ai_model,
                    )
                    st.session_state["writing_plan"] = writing_plan
                    st.session_state["writing_plan_json_path"] = save_writing_plan(writing_plan)
                else:
                    status_placeholder.info("✨ AI正在准备内容...")

                outline = writing_plan_to_outline(st.session_state["writing_plan"])
                topic_knowledge, knowledge_context = build_augmented_knowledge(
                    knowledge,
                    st.session_state.get("selected_article_title", "").strip() or "空压机",
                )
                st.session_state["knowledge_context"] = knowledge_context
                article_result = generate_full_article(outline, topic_knowledge, platform, target_customer, article_purpose, style)
                paths = save_article_files(article_result, source="template")
                st.session_state["current_article_markdown"] = article_result["content_markdown"]
                st.session_state["current_article_result"] = article_result
                st.session_state["current_article_paths"] = paths
                st.session_state["current_article_source"] = "本地模板"
                add_article_history(article_result, paths, "本地模板")
                status_placeholder.success("✅ 内容生成完成")
            except Exception as exc:
                status_placeholder.error("❌ 生成失败")

    if "current_article_result" in st.session_state:
        article = st.session_state["current_article_result"]
        markdown = st.session_state["current_article_markdown"]
        paths = st.session_state["current_article_paths"]
        st.divider()
        st.header("文章工作区")
        st.subheader(article.get("title", st.session_state.get("selected_article_title", "未命名文章")))
        st.markdown(markdown)
        save_col, download_col = st.columns(2)
        with save_col:
            if st.button("保存文章", use_container_width=True):
                saved_articles = st.session_state.setdefault("saved_articles", [])
                if any(item["content"] == markdown for item in saved_articles):
                    st.info("该文章已保存。")
                else:
                    saved_articles.insert(
                        0,
                        {
                            "title": article.get("title", st.session_state.get("selected_article_title", "未命名文章")),
                            "content": markdown,
                            "created_at": datetime.now().strftime("%Y-%m-%d %H:%M:%S"),
                            "platform": article.get("platform", platform),
                            "writing_type": article.get("style", style),
                        },
                    )
                    st.success("文章已保存。")
        with download_col:
            with st.expander("下载与导出", expanded=False):
                render_article_downloads(markdown, Path(paths["markdown"]).stem)

    if st.session_state.get("current_article_markdown"):
        st.divider()
        st.subheader("文章质量分析")
        review_col, optimize_col = st.columns(2)

        with review_col:
            if st.button("开始质量分析"):
                status_placeholder = st.empty()
                try:
                    status_placeholder.info("✨ AI正在准备内容...")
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
                    status_placeholder.success("✅ 内容生成完成")
                except Exception as exc:
                    status_placeholder.error("❌ 生成失败")

        with optimize_col:
            if st.button("AI 优化文章"):
                st.session_state["show_optimization_options"] = True

            if st.session_state.get("show_optimization_options"):
                optimization_focus = st.selectbox(
                    "优化方向",
                    ["更专业", "客户视角", "销售转化", "SEO优化"],
                    key="optimization_focus",
                )
                optimization_style = {
                    "更专业": "专业技术型",
                    "客户视角": "行业洞察型",
                    "销售转化": "销售转化型",
                    "SEO优化": "通俗科普型",
                }[optimization_focus]
                if st.button("开始 AI 优化"):
                    status_placeholder = st.empty()
                    try:
                        status_placeholder.info("✨ AI正在准备内容...")
                        optimized_article = optimize_article_with_ai(
                            st.session_state["current_article_markdown"],
                            knowledge,
                            platform,
                            target_customer,
                            article_purpose,
                            optimization_style,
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
                            status_placeholder.success("✅ 内容生成完成")
                        except Exception as export_exc:
                            st.session_state.pop("optimized_article_exports", None)
                            status_placeholder.error("❌ 生成失败")
                    except Exception as exc:
                        status_placeholder.error("❌ 生成失败")

    if "review_result" in st.session_state:
        render_review_result(st.session_state["review_result"])

    if "optimized_article" in st.session_state:
        with st.expander("查看优化后的文章", expanded=False):
            st.write("**优化后标题：** " + st.session_state["optimized_article"]["optimized_title"])
            st.markdown(st.session_state.get("optimized_article_markdown", st.session_state["optimized_article"]["optimized_markdown"]))
            st.info(st.session_state["optimized_article"]["risk_check"])
            if st.session_state.get("optimized_article_exports"):
                render_optimized_article_downloads(st.session_state["optimized_article_exports"])


def render_placeholder_page(page_name: str) -> None:
    """渲染第一阶段暂未开放的导航页。"""
    st.title(page_name)
    st.info("该功能正在规划中，敬请期待。")


def main() -> None:
    """Streamlit 页面入口。"""
    ensure_directories()
    st.set_page_config(page_title="空压机 AI 内容助手", layout="wide")

    if not check_login():
        st.stop()

    navigation_items = ["创建文章", "我的文章", "知识库", "设置"]
    if st.session_state.get("sidebar_navigation") not in navigation_items:
        st.session_state["sidebar_navigation"] = "创建文章"

    with st.sidebar:
        st.title("空压机 AI 内容助手")
        page = st.radio(
            "导航",
            navigation_items,
            key="sidebar_navigation",
            label_visibility="collapsed",
        )

    if page == "创建文章":
        render_create_article()
    elif page == "我的文章":
        st.title("我的文章")
        if st.session_state.get("saved_articles"):
            for index, item in enumerate(st.session_state["saved_articles"]):
                with st.expander(item["title"]):
                    st.caption(f"{item['created_at']}｜{item['platform']}｜{item['writing_type']}")
                    st.markdown(item["content"])
                    export_format = st.selectbox(
                        "导出文章 ▼",
                        ["Word", "Markdown", "TXT"],
                        key=f"saved_article_export_format_{index}",
                    )
                    filename_prefix = safe_name_part(item["title"]) or "article"
                    if export_format == "Word":
                        export_data = markdown_to_docx_bytes(item["content"])
                        export_filename = f"{filename_prefix}.docx"
                        export_mime = "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
                    elif export_format == "Markdown":
                        export_data = item["content"].encode("utf-8")
                        export_filename = f"{filename_prefix}.md"
                        export_mime = "text/markdown"
                    else:
                        export_data = markdown_to_text(item["content"]).encode("utf-8")
                        export_filename = f"{filename_prefix}.txt"
                        export_mime = "text/plain"
                    st.download_button(
                        "导出文章",
                        export_data,
                        export_filename,
                        export_mime,
                        key=f"saved_article_export_button_{index}",
                    )
        elif st.session_state.get("article_history"):
            render_history()
        else:
            st.info("暂未生成文章。")
    else:
        render_placeholder_page(page)


if __name__ == "__main__":
    main()
