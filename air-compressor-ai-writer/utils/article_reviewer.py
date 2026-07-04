import json
import os
import re
from pathlib import Path

from dotenv import load_dotenv
from openai import APITimeoutError, OpenAI

from utils.ai_writer import get_ai_client, translate_ai_error


# 读取项目根目录下的 .env，避免把 API Key 写死在代码里。
PROJECT_ROOT = Path(__file__).resolve().parents[1]
load_dotenv(PROJECT_ROOT / ".env")


EDITOR_SYSTEM_PROMPT = """你是一名工业设备 B2B 内容营销总编辑，熟悉空压机、空气压缩机、螺杆空压机、压缩空气系统和工业设备选型。你的任务不是重新发明内容，而是在已有文章基础上进行专业编辑、事实约束和平台化优化。

必须遵守：
1. 不允许编造技术参数。
2. 不允许编造客户案例。
3. 不允许编造认证信息。
4. 不允许虚构节能比例。
5. 资料中没有的数据不能写成确定结论。
6. 可以使用保守表达，例如“通常情况下”“在部分工况中”“有助于”“需要结合实际工况判断”。
7. 删除提示词痕迹和内部写作说明。
8. 小标题要面向真实客户，而不是面向写作者。
9. 文章要围绕客户痛点展开。
10. 结尾要有自然咨询引导。
11. 风险提醒要简洁，不要重复。
"""


INSTRUCTION_TRACES = [
    "解释",
    "说明",
    "结合",
    "给出",
    "避免",
    "这部分的核心",
    "适合公众号的表达方式",
]


EXAGGERATED_CLAIMS = [
    "行业领先",
    "全球领先",
    "最先进",
    "绝对省电",
    "零故障",
    "永久免费",
    "立刻见效",
]


def get_openai_client() -> OpenAI:
    """创建 OpenAI 客户端，未配置 Key 时抛出清晰错误。"""
    api_key = os.getenv("OPENAI_API_KEY")
    if not api_key:
        raise ValueError("未检测到 OPENAI_API_KEY，请先在 .env 文件中配置。")
    return OpenAI(api_key=api_key, timeout=120.0)


def get_openai_model() -> str:
    """读取 OpenAI 模型名称，未配置时使用默认模型。"""
    return os.getenv("OPENAI_MODEL", "gpt-4o-mini")


def markdown_title(article_markdown: str) -> str:
    """从 Markdown 中提取一级标题。"""
    for line in article_markdown.splitlines():
        if line.startswith("# "):
            return line.replace("# ", "", 1).strip()
    return "未检测到标题"


def knowledge_to_text(knowledge: dict) -> str:
    """将知识库字典转成文本，便于规则检查。"""
    return json.dumps(knowledge or {}, ensure_ascii=False)


def split_paragraphs(article_markdown: str) -> list[str]:
    """按空行切分文章段落。"""
    return [paragraph.strip() for paragraph in re.split(r"\n\s*\n", article_markdown or "") if paragraph.strip()]


def has_repeated_paragraphs(article_markdown: str) -> bool:
    """检查是否存在重复段落。"""
    paragraphs = [paragraph for paragraph in split_paragraphs(article_markdown) if len(paragraph) > 20]
    return len(paragraphs) != len(set(paragraphs))


def find_instruction_traces(article_markdown: str) -> list[str]:
    """检查文章中是否存在提示词痕迹。"""
    return [trace for trace in INSTRUCTION_TRACES if trace in article_markdown]


def find_missing_knowledge_usage(article_markdown: str, knowledge: dict) -> list[str]:
    """检查文章是否充分使用知识库里的产品、技术词和行业场景。"""
    missing: list[str] = []
    for field, label in [
        ("product_categories", "产品类别"),
        ("technical_terms", "技术词"),
        ("application_industries", "行业场景"),
    ]:
        values = (knowledge or {}).get(field, [])
        if values and not any(value in article_markdown for value in values):
            missing.append(label)
    return missing


def detect_fake_parameters(article_markdown: str, knowledge: dict) -> bool:
    """粗略检测文章中是否出现知识库未提供的参数或节能比例。"""
    knowledge_text = knowledge_to_text(knowledge)
    parameter_patterns = [
        r"\d+(\.\d+)?\s?(kW|KW|kw|MPa|bar|m³/min|m3/min|立方|公斤压力)",
        r"节能\s?\d+(\.\d+)?%",
        r"省电\s?\d+(\.\d+)?%",
    ]
    for pattern in parameter_patterns:
        for match in re.finditer(pattern, article_markdown):
            if match.group(0) not in knowledge_text:
                return True
    return False


def detect_fake_case(article_markdown: str, knowledge: dict) -> bool:
    """粗略检测是否编造客户案例。"""
    knowledge_text = knowledge_to_text(knowledge)
    case_terms = ["客户案例", "成功案例", "某客户", "某工厂", "某企业", "项目案例"]
    return any(term in article_markdown and term not in knowledge_text for term in case_terms)


def detect_fake_certification(article_markdown: str, knowledge: dict) -> bool:
    """粗略检测是否编造认证信息。"""
    knowledge_text = knowledge_to_text(knowledge)
    certification_terms = ["ISO", "CE", "认证", "证书", "专利"]
    return any(term in article_markdown and term not in knowledge_text for term in certification_terms)


def detect_exaggerated_claims(article_markdown: str) -> bool:
    """检查是否存在夸大承诺。"""
    if any(claim in article_markdown for claim in EXAGGERATED_CLAIMS):
        return True
    return bool(re.search(r"(节能|省电)\s?(30|40|50|60|70|80|90)%", article_markdown))


def build_risk_check(article_markdown: str, knowledge: dict) -> dict:
    """生成风险检查结果。"""
    notes: list[str] = []
    has_fake_parameters = detect_fake_parameters(article_markdown, knowledge)
    has_fake_case = detect_fake_case(article_markdown, knowledge)
    has_fake_certification = detect_fake_certification(article_markdown, knowledge)
    has_exaggerated_claims = detect_exaggerated_claims(article_markdown)

    if has_fake_parameters:
        notes.append("检测到知识库未明确提供的技术参数或节能比例，请人工核对。")
    if has_fake_case:
        notes.append("检测到可能的客户案例表达，请确认是否来自原始资料。")
    if has_fake_certification:
        notes.append("检测到可能的认证或证书表达，请确认是否来自原始资料。")
    if has_exaggerated_claims:
        notes.append("检测到可能的夸大承诺或绝对化表达，建议改为保守说法。")
    if not notes:
        notes.append("未发现明显编造参数、案例、认证或夸大承诺的高风险表达。")

    return {
        "has_fake_parameters": has_fake_parameters,
        "has_fake_case": has_fake_case,
        "has_fake_certification": has_fake_certification,
        "has_exaggerated_claims": has_exaggerated_claims,
        "notes": notes,
    }


def review_article(article_markdown, knowledge, platform, target_customer, article_purpose, style):
    """
    使用规则对文章进行质量检查。

    第一版不强制调用 AI，重点发现提示词痕迹、重复段落、知识库使用不足和事实风险。
    """
    problems: list[dict] = []
    rewrite_suggestions: list[str] = []
    score = 100
    title = markdown_title(article_markdown)
    headings = [line.strip("# ").strip() for line in article_markdown.splitlines() if line.startswith("## ")]

    if len(title) < 8:
        score -= 8
        problems.append({"type": "标题吸引力", "description": "标题偏短，可能无法充分吸引目标客户。", "suggestion": f"标题中可加入{target_customer}关心的痛点或应用场景。"})

    weak_headings = [heading for heading in headings if any(trace in heading for trace in INSTRUCTION_TRACES)]
    if weak_headings:
        score -= 12
        problems.append({"type": "小标题", "description": "部分小标题像内部写作指令。", "suggestion": "将小标题改成面向客户的问题或利益点，例如“空压机选型为什么不能只看价格”。"})

    traces = find_instruction_traces(article_markdown)
    if traces:
        score -= min(18, len(traces) * 4)
        problems.append({"type": "提示词痕迹", "description": "文章中存在提示词痕迹：" + "、".join(traces), "suggestion": "删除或改写为自然正文表达。"})

    if has_repeated_paragraphs(article_markdown):
        score -= 12
        problems.append({"type": "重复段落", "description": "检测到重复段落。", "suggestion": "合并重复背景、风险提醒或咨询引导。"})

    if len(article_markdown) < 900 and platform not in ["短视频脚本", "LinkedIn"]:
        score -= 8
        problems.append({"type": "内容深度", "description": "文章篇幅较短，可能偏泛泛而谈。", "suggestion": "增加客户痛点、选型思路、行业场景和风险提醒。"})

    missing_usage = find_missing_knowledge_usage(article_markdown, knowledge)
    if missing_usage:
        score -= min(15, len(missing_usage) * 5)
        problems.append({"type": "知识库引用", "description": "文章对知识库内容使用不足：" + "、".join(missing_usage), "suggestion": "自然加入知识库中的产品类别、技术词和应用行业。"})

    if "咨询" not in article_markdown and "inquiry" not in article_markdown.lower() and platform != "短视频脚本":
        score -= 6
        problems.append({"type": "转化引导", "description": "咨询引导不明显。", "suggestion": "结尾加入自然的咨询或需求沟通引导。"})

    risk_warning_count = article_markdown.count("内容风险提醒")
    if risk_warning_count == 0:
        score -= 10
        problems.append({"type": "风险提醒", "description": "文章缺少内容风险提醒。", "suggestion": "文章末尾加入简洁的内容风险提醒。"})
    elif risk_warning_count > 1:
        score -= 5
        problems.append({"type": "风险提醒", "description": "内容风险提醒重复出现。", "suggestion": "保留一处简洁风险提醒即可。"})

    risk_check = build_risk_check(article_markdown, knowledge)
    if any([risk_check["has_fake_parameters"], risk_check["has_fake_case"], risk_check["has_fake_certification"], risk_check["has_exaggerated_claims"]]):
        score -= 20

    if platform == "LinkedIn" and len(re.findall(r"[\u4e00-\u9fff]", article_markdown)) > len(article_markdown) * 0.25:
        platform_fit = "不太适合当前平台：LinkedIn 默认建议英文 B2B 表达。"
        score -= 8
    elif platform == "短视频脚本" and len(article_markdown) > 1800:
        platform_fit = "不太适合当前平台：短视频脚本篇幅偏长。"
        score -= 8
    else:
        platform_fit = "基本适合当前平台。"

    if problems:
        rewrite_suggestions.extend([problem["suggestion"] for problem in problems])
    else:
        rewrite_suggestions.append("文章整体质量较稳定，可进入人工复核和发布前润色。")

    return {
        "overall_score": max(0, min(100, score)),
        "problems": problems,
        "risk_check": risk_check,
        "platform_fit": platform_fit,
        "rewrite_suggestions": rewrite_suggestions,
    }


def optimize_article_with_ai(article_markdown, knowledge, platform, target_customer, article_purpose, style, provider=None, model_override=None):
    """调用 OpenAI API 对文章进行二次优化。"""
    client, config = get_ai_client(provider=provider, model_override=model_override)
    user_prompt = f"""请在不改变原主题的前提下，对下面这篇文章进行专业二次编辑。

【发布平台】{platform}
【目标客户】{target_customer}
【文章目的】{article_purpose}
【文章风格】{style}

【结构化知识库 JSON】
{json.dumps(knowledge or {}, ensure_ascii=False, indent=2)}

【原文章 Markdown】
{article_markdown}

【优化要求】
1. 保留文章原主题。
2. 改掉生硬小标题。
3. 删除内部写作说明和提示词痕迹。
4. 合并重复风险提醒。
5. 增强自然咨询建议。
6. 更多使用知识库中的真实内容。
7. 不编造技术参数、客户案例、认证信息和节能比例。
8. 输出适合直接二次编辑发布的 Markdown 文章。
9. 只输出 Markdown 正文，不要输出解释文字。
"""
    try:
        response = client.chat.completions.create(
            model=config["model"],
            messages=[
                {"role": "system", "content": EDITOR_SYSTEM_PROMPT},
                {"role": "user", "content": user_prompt},
            ],
            temperature=0.5,
            timeout=config["timeout"],
        )
    except APITimeoutError as exc:
        raise RuntimeError("OpenAI API 请求超时。可能是网络、代理或请求内容过长导致。请检查网络后重试，或减少输入资料长度。") from exc
    except Exception as exc:
        raise RuntimeError(translate_ai_error(exc)) from exc

    optimized_markdown = (response.choices[0].message.content or "").strip()
    return {
        "optimized_title": markdown_title(optimized_markdown),
        "optimized_markdown": optimized_markdown,
        "optimization_notes": "已按平台、目标客户和事实约束进行二次编辑，重点处理小标题、提示词痕迹、重复提醒和咨询引导。",
        "risk_check": "已要求模型不得编造技术参数、客户案例、认证信息和节能比例；正式发布前仍建议人工复核技术细节。",
    }


def generate_single_platform_version(client: OpenAI, model: str, article_markdown: str, knowledge: dict, platform_name: str, platform_rule: str) -> str:
    """生成单个平台版本，返回 Markdown。"""
    user_prompt = f"""请把下面这篇文章改写成【{platform_name}】版本。

【平台规则】
{platform_rule}

【结构化知识库 JSON】
{json.dumps(knowledge or {}, ensure_ascii=False, indent=2)}

【原文章 Markdown】
{article_markdown}

【输出要求】
1. 只输出 Markdown 正文。
2. 不编造技术参数、客户案例、认证信息或节能比例。
3. 保留文章核心主题，但按平台调整语言、结构和转化引导。
4. 末尾保留简洁的内容风险提醒。
"""
    response = client.responses.create(model=model, instructions=EDITOR_SYSTEM_PROMPT, input=user_prompt, timeout=120.0)
    return response.output_text.strip()


def generate_platform_versions(article_markdown, knowledge):
    """调用 OpenAI API 基于同一篇文章生成多平台版本。"""
    client = get_openai_client()
    model = get_openai_model()
    platform_rules = {
        "wechat": ("公众号", "中文公众号文章，适合客户教育，标题和小标题有吸引力，逻辑自然，可复制到公众号后台二次编辑。"),
        "linkedin": ("LinkedIn英文版本", "英文 B2B 表达，面向海外客户，段落短，可使用 bullet points，结尾加入 business inquiry。"),
        "website_blog": ("独立站SEO版本", "默认中文，适合 SEO，标题和小标题自然包含空压机关键词，结构清晰，结尾加入产品咨询引导。"),
        "video_script": ("短视频脚本版本", "不写长文，输出 3秒开头钩子、口播正文、镜头建议、结尾引导。"),
    }
    versions: dict[str, str] = {}
    try:
        for key, (platform_name, platform_rule) in platform_rules.items():
            versions[key] = generate_single_platform_version(client, model, article_markdown, knowledge, platform_name, platform_rule)
    except APITimeoutError as exc:
        raise RuntimeError("OpenAI API 请求超时。可能是网络、代理或请求内容过长导致。请检查网络后重试，或减少输入资料长度。") from exc
    except Exception as exc:
        raise RuntimeError(f"OpenAI API 调用失败：{exc}") from exc
    return versions
