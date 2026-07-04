import json
import os
from pathlib import Path

from dotenv import load_dotenv
from openai import APITimeoutError, OpenAI


# 读取项目根目录下的 .env 配置，避免在代码里写死任何 API Key。
PROJECT_ROOT = Path(__file__).resolve().parents[1]
load_dotenv(PROJECT_ROOT / ".env")


SYSTEM_PROMPT = """你是一名工业设备 B2B 内容营销编辑，熟悉空压机、螺杆空压机、空气压缩机、压缩空气系统和工业设备选型。你擅长把技术资料改写成适合公众号、LinkedIn、独立站博客和短视频脚本发布的内容。

写作必须遵守：
1. 不允许编造技术参数。
2. 不允许编造客户案例。
3. 不允许编造认证信息。
4. 不允许虚构节能比例。
5. 只能使用知识库中已有的信息和通用行业表达。
6. 如果资料没有具体型号和参数，必须使用保守表达。
7. 文章要围绕客户问题展开，不要只堆产品卖点。
8. 语言要自然，不要出现“解释、说明、结合、给出、避免”等提示词痕迹。
9. 小标题要面向真实读者，不要像内部写作指令。
10. 文章末尾必须加入“内容风险提醒”。
"""


def get_ai_timeout() -> float:
    """读取 AI 请求超时时间，配置异常时使用 120 秒。"""
    try:
        return float(os.getenv("AI_TIMEOUT", "120"))
    except ValueError:
        return 120.0


def get_ai_config(provider=None, model_override=None):
    """
    根据供应商读取 AI 配置。

    DeepSeek 使用 OpenAI-compatible API，因此仍然通过 openai Python SDK 调用。
    """
    selected_provider = (provider or os.getenv("AI_PROVIDER", "deepseek")).lower()
    timeout = get_ai_timeout()

    if selected_provider == "deepseek":
        api_key = os.getenv("DEEPSEEK_API_KEY")
        model = model_override or os.getenv("DEEPSEEK_MODEL", "deepseek-v4-flash")
        base_url = os.getenv("DEEPSEEK_BASE_URL", "https://api.deepseek.com")

        if not api_key:
            raise ValueError("当前选择的是 DeepSeek，但未检测到 DEEPSEEK_API_KEY，请先在 .env 文件中配置。")

    elif selected_provider == "openai":
        api_key = os.getenv("OPENAI_API_KEY")
        model = model_override or os.getenv("OPENAI_MODEL", "gpt-4o-mini")
        base_url = os.getenv("OPENAI_BASE_URL", "https://api.openai.com/v1")

        if not api_key:
            raise ValueError("当前选择的是 OpenAI，但未检测到 OPENAI_API_KEY，请先在 .env 文件中配置。")

    else:
        raise ValueError(f"不支持的 AI_PROVIDER：{selected_provider}")

    return {
        "provider": selected_provider,
        "api_key": api_key,
        "model": model,
        "base_url": base_url,
        "timeout": timeout,
    }


def get_ai_client(provider=None, model_override=None):
    """创建 OpenAI-compatible 客户端，并返回 client 和配置。"""
    config = get_ai_config(provider=provider, model_override=model_override)
    client = OpenAI(
        api_key=config["api_key"],
        base_url=config["base_url"],
        timeout=config["timeout"],
    )
    return client, config


def build_platform_rules(platform: str) -> str:
    """根据发布平台生成 AI 写作规则。"""
    if platform == "LinkedIn":
        return (
            "LinkedIn：默认生成英文文章，偏 B2B 和国际客户表达，段落短，可以使用 bullet points，"
            "结尾加入自然的 business inquiry 引导。"
        )
    if platform == "独立站博客":
        return (
            "独立站博客：默认中文，适合 SEO，标题和小标题中自然包含空压机相关关键词，"
            "结构清晰，适合发布在公司官网 Blog 或 News 页面。"
        )
    if platform == "短视频脚本":
        return (
            "短视频脚本：不要写长文，输出 3秒钩子、口播正文、镜头建议、结尾引导，"
            "语言短句化、口语化。"
        )
    return (
        "公众号：中文，适合客户教育，标题和小标题要有阅读吸引力，正文自然、有逻辑，"
        "适合直接复制到公众号后台二次编辑。"
    )


def build_user_prompt(writing_plan, knowledge, platform, target_customer, article_purpose, style) -> str:
    """构造发送给模型的 user prompt，新流程优先使用写作方案。"""
    writing_plan_json = json.dumps(writing_plan, ensure_ascii=False, indent=2)
    knowledge_json = json.dumps(knowledge, ensure_ascii=False, indent=2)
    platform_rules = build_platform_rules(platform)

    return f"""请根据以下写作方案和结构化知识库，生成一篇可发布的 Markdown 文章。

【结构化知识库 JSON】
{knowledge_json}

【写作方案 JSON】
{writing_plan_json}

【发布平台】
{platform}

【目标客户】
{target_customer}

【文章目的】
{article_purpose}

【文章风格】
{style}

【平台生成规则】
{platform_rules}

【输出格式要求】
1. 只输出 Markdown 正文，不要输出 JSON。
2. 必须包含一级标题。
3. 必须严格按照 writing_plan.article_structure 展开正文。
4. 短视频脚本必须包含：3秒开头钩子、口播正文、镜头建议、结尾引导。
5. 公众号、LinkedIn、独立站博客必须包含自然的结尾引导。
6. 文章末尾必须包含“内容风险提醒”小节。
7. 内容风险提醒至少包含：
   - 具体参数以原始资料为准。
   - 空压机选型需要结合压力、排气量、工况和使用环境。
   - 如果用于正式发布，建议人工审核技术细节。
8. 不要编造任何具体参数、客户案例、认证信息或节能比例。
9. 如果知识库没有具体型号和参数，请使用“通常情况下”“在部分工况中”“有助于”“可以帮助”“需要结合实际用气需求判断”等保守表达。
10. 每个小节写 2-4 个自然段，避免模板化。
11. 小标题可以在不改变意思的前提下优化成更像真人编辑的标题。
"""


def build_risk_check(knowledge: dict) -> str:
    """生成本次 AI 写作后的风险检查说明。"""
    risk_notes = knowledge.get("risk_notes", []) if isinstance(knowledge, dict) else []
    base_notes = [
        "已在提示词中限制模型不得编造技术参数、客户案例、认证信息和节能比例。",
        "已要求文章末尾加入内容风险提醒。",
        "如知识库未提供具体型号和参数，AI 应使用保守表达。",
    ]
    if risk_notes:
        base_notes.append("知识库原有风险提醒：" + "；".join(risk_notes))
    return " ".join(base_notes)


def translate_ai_error(exc: Exception) -> str:
    """将常见 API 错误转成更清楚的中文提示。"""
    error_text = str(exc)
    lower_error = error_text.lower()

    if isinstance(exc, APITimeoutError) or "timeout" in lower_error or "timed out" in lower_error:
        return "API 请求超时，可能是网络、代理或输入内容过长。"
    if "insufficient_quota" in lower_error or "429" in lower_error:
        return "当前 API 额度不足，请检查对应平台余额或额度。"
    if "authentication" in lower_error or "invalid_api_key" in lower_error or "401" in lower_error:
        return "API Key 无效或未配置，请检查当前供应商对应的 API Key。"
    if "connection" in lower_error or "connect" in lower_error:
        return "网络连接失败，请检查代理、VPN 或 base_url。"

    return f"AI API 调用失败：{error_text}"


def generate_article_with_ai(
    writing_plan=None,
    knowledge=None,
    platform=None,
    target_customer=None,
    article_purpose=None,
    style=None,
    provider=None,
    model_override=None,
    outline=None,
):
    """
    根据写作方案和结构化知识库调用所选 AI 供应商生成文章。

    provider 为 deepseek 时调用 DeepSeek OpenAI-compatible API；
    provider 为 openai 时调用 OpenAI API。
    """
    client, config = get_ai_client(provider=provider, model_override=model_override)
    plan_for_prompt = writing_plan or outline or {}
    user_prompt = build_user_prompt(plan_for_prompt, knowledge, platform, target_customer, article_purpose, style)

    try:
        response = client.chat.completions.create(
            model=config["model"],
            messages=[
                {"role": "system", "content": SYSTEM_PROMPT},
                {"role": "user", "content": user_prompt},
            ],
            temperature=0.7,
            timeout=config["timeout"],
        )
    except Exception as exc:
        raise RuntimeError(translate_ai_error(exc)) from exc

    content = response.choices[0].message.content or ""
    content_markdown = content.strip()

    return {
        "title": plan_for_prompt.get("title", "AI 生成文章") if isinstance(plan_for_prompt, dict) else "AI 生成文章",
        "content_markdown": content_markdown,
        "risk_check": build_risk_check(knowledge if isinstance(knowledge, dict) else {}),
        "platform": platform,
        "target_customer": target_customer,
        "article_purpose": article_purpose,
        "style": style,
        "provider": config["provider"],
        "model": config["model"],
    }
