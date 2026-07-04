import json
import re

from utils.ai_writer import get_ai_client, translate_ai_error


PLANNING_SYSTEM_PROMPT = """你是一名工业设备 B2B 内容策划总监，熟悉空压机、空气压缩机、螺杆空压机、压缩空气系统、工业设备选型和工业品内容营销。

你的任务不是直接写文章，而是在写文章之前完成专业策划。

你需要像真人编辑一样思考：
1. 这篇文章写给谁？
2. 读者真正关心什么？
3. 文章要抓住哪个业务矛盾？
4. 应该从哪个角度切入？
5. 哪些专业知识需要使用？
6. 哪些内容不能乱写？
7. 什么样的标题更适合目标平台？
8. 结尾如何自然引导咨询？

必须遵守：
1. 不允许编造技术参数。
2. 不允许编造客户案例。
3. 不允许编造认证信息。
4. 不允许虚构节能比例。
5. 资料没有明确的数据，只能作为待确认项。
6. 文章策划要围绕客户问题展开，不要只堆产品卖点。
7. 输出必须是 JSON，不要输出多余解释文字。
"""


WRITING_PLAN_SYSTEM_PROMPT = """你是一名工业设备 B2B 内容策划总监，熟悉空压机、空气压缩机、螺杆空压机、压缩空气系统、工业设备选型和工业品内容营销。

你的任务不是直接写文章，而是在写文章之前生成一份“写作方案”。

这份写作方案必须同时完成两个作用：
1. 像真人编辑一样确定文章角度、主观点、读者痛点和表达策略。
2. 像文章大纲一样给出可直接用于正文生成的文章结构。

你需要重点思考：
1. 这篇文章写给谁？
2. 读者真正关心什么？
3. 文章要抓住哪个业务矛盾？
4. 应该从哪个真实场景切入？
5. 哪些专业知识必须使用？
6. 哪些内容不能乱写？
7. 文章结构如何安排才更有阅读节奏？
8. 结尾如何自然引导咨询？

必须遵守：
1. 不允许编造技术参数。
2. 不允许编造客户案例。
3. 不允许编造认证信息。
4. 不允许虚构节能比例。
5. 资料没有明确的数据，只能作为待确认项。
6. 写作方案要围绕客户问题展开，不要只堆产品卖点。
7. 小标题要面向真实客户，不要像内部写作指令。
8. 输出必须是 JSON，不要输出多余解释文字。
"""


def build_compact_knowledge(knowledge: dict) -> dict:
    """压缩知识库字段，避免把完整原始文本发送给 AI。"""
    knowledge = knowledge or {}
    return {
        "document_type": knowledge.get("document_type", ""),
        "summary": (knowledge.get("summary", "") or "")[:800],
        "product_categories": knowledge.get("product_categories", []),
        "technical_terms": knowledge.get("technical_terms", [])[:20],
        "core_knowledge_points": knowledge.get("core_knowledge_points", [])[:20],
        "customer_pain_points": knowledge.get("customer_pain_points", [])[:10],
        "application_industries": knowledge.get("application_industries", [])[:10],
        "risk_notes": knowledge.get("risk_notes", []),
    }


def build_planning_user_prompt(topic, knowledge, platform, target_customer, article_purpose, style) -> str:
    """构造文章策划 Agent 的 user prompt。"""
    compact_knowledge = build_compact_knowledge(knowledge)
    return f"""请基于以下信息生成文章策划方案。

【文章标题 topic】
{topic}

【发布平台 platform】
{platform}

【目标客户 target_customer】
{target_customer}

【文章目的 article_purpose】
{article_purpose}

【文章风格 style】
{style}

【结构化知识库 knowledge】
{json.dumps(compact_knowledge, ensure_ascii=False, indent=2)}

【输出 JSON 格式】
请严格输出以下 JSON 结构，不要输出多余解释文字：
{{
  "topic": "文章标题",
  "platform": "发布平台",
  "target_customer": "目标客户",
  "article_purpose": "文章目的",
  "style": "文章风格",
  "core_angle": "文章核心角度",
  "reader_pain_points": [],
  "main_argument": "文章主观点",
  "opening_strategy": "开头切入方式",
  "content_strategy": "内容展开策略",
  "knowledge_to_use": [],
  "external_research_keywords": [],
  "title_suggestions": [],
  "outline_suggestion": [],
  "risk_notes": [],
  "cta_strategy": "结尾转化策略"
}}

要求：
1. 明确文章写给谁看。
2. 明确读者最关心的问题。
3. 明确文章的核心矛盾。
4. 明确文章主观点，不要只是罗列知识点。
5. 从客户真实场景出发，不要一上来堆产品卖点。
6. 提取知识库中最适合使用的专业内容。
7. 生成 5-8 个适合外部检索的关键词。
8. 给出 5 个更像真人编辑写出的标题建议。
9. 给出建议文章结构。
10. 给出风险提醒，避免编造参数、案例、认证、节能比例。
11. 给出自然的 CTA 结尾策略。
"""


def build_writing_plan_user_prompt(topic, knowledge, platform, target_customer, article_purpose, style) -> str:
    """构造写作方案 user prompt，只发送结构化知识库关键字段。"""
    compact_knowledge = build_compact_knowledge(knowledge)
    return f"""请基于以下信息生成一份“写作方案”。

【文章标题 topic】
{topic}

【发布平台 platform】
{platform}

【目标客户 target_customer】
{target_customer}

【文章目的 article_purpose】
{article_purpose}

【文章风格 style】
{style}

【结构化知识库 knowledge】
{json.dumps(compact_knowledge, ensure_ascii=False, indent=2)}

【输出 JSON 格式】
请严格输出以下 JSON 结构，不要输出多余解释文字：
{{
  "title": "文章标题",
  "platform": "发布平台",
  "target_customer": "目标客户",
  "article_purpose": "文章目的",
  "style": "文章风格",
  "core_angle": "文章核心角度",
  "main_argument": "文章主观点",
  "reader_pain_points": [],
  "opening_strategy": "开头切入方式",
  "article_structure": [
    {{
      "heading": "小标题",
      "purpose": "这一节的写作目的",
      "key_points": []
    }}
  ],
  "knowledge_to_use": [],
  "external_research_keywords": [],
  "risk_notes": [],
  "cta_strategy": "结尾转化策略"
}}

要求：
1. article_structure 必须包含 5-8 个小节。
2. 每个小节必须有 heading、purpose、key_points。
3. 小标题必须面向真实读者，不能像内部写作指令。
4. 写作方案必须围绕目标客户的真实问题展开。
5. 核心角度要明确，不要只是罗列资料。
6. 文章主观点要像真人编辑思考后的观点。
7. 不允许编造技术参数、客户案例、认证信息、节能比例。
8. 资料中没有明确数据时，只能写成待确认项。
9. 输出必须是 JSON，不要输出多余解释文字。
"""


def parse_json_response(raw_response: str) -> dict:
    """
    安全解析 AI 返回的 JSON。

    AI 可能返回 ```json 代码块；解析失败时返回 raw_response 方便人工检查。
    """
    cleaned = (raw_response or "").strip()
    cleaned = re.sub(r"^```json\s*", "", cleaned, flags=re.IGNORECASE)
    cleaned = re.sub(r"^```\s*", "", cleaned)
    cleaned = re.sub(r"\s*```$", "", cleaned)

    try:
        return json.loads(cleaned)
    except json.JSONDecodeError:
        return {
            "parse_error": True,
            "raw_response": raw_response,
        }


def generate_article_plan(
    topic,
    knowledge,
    platform,
    target_customer,
    article_purpose,
    style,
    provider=None,
    model_override=None,
):
    """调用所选 AI 供应商生成文章策划方案。"""
    client, config = get_ai_client(provider=provider, model_override=model_override)
    user_prompt = build_planning_user_prompt(topic, knowledge, platform, target_customer, article_purpose, style)

    try:
        response = client.chat.completions.create(
            model=config["model"],
            messages=[
                {"role": "system", "content": PLANNING_SYSTEM_PROMPT},
                {"role": "user", "content": user_prompt},
            ],
            temperature=0.4,
            timeout=config["timeout"],
        )
    except Exception as exc:
        raise RuntimeError(translate_ai_error(exc)) from exc

    raw_content = response.choices[0].message.content or ""
    plan = parse_json_response(raw_content)

    # 补齐页面和保存需要的基础字段，避免模型漏填导致后续流程中断。
    plan.setdefault("topic", topic)
    plan.setdefault("platform", platform)
    plan.setdefault("target_customer", target_customer)
    plan.setdefault("article_purpose", article_purpose)
    plan.setdefault("style", style)
    plan.setdefault("provider", config["provider"])
    plan.setdefault("model", config["model"])

    return plan


def generate_writing_plan(
    topic,
    knowledge,
    platform,
    target_customer,
    article_purpose,
    style,
    provider=None,
    model_override=None,
):
    """调用所选 AI 供应商生成合并策划和大纲的写作方案。"""
    client, config = get_ai_client(provider=provider, model_override=model_override)
    user_prompt = build_writing_plan_user_prompt(topic, knowledge, platform, target_customer, article_purpose, style)

    try:
        response = client.chat.completions.create(
            model=config["model"],
            messages=[
                {"role": "system", "content": WRITING_PLAN_SYSTEM_PROMPT},
                {"role": "user", "content": user_prompt},
            ],
            temperature=0.4,
            timeout=config["timeout"],
        )
    except Exception as exc:
        raise RuntimeError(translate_ai_error(exc)) from exc

    raw_content = response.choices[0].message.content or ""
    writing_plan = parse_json_response(raw_content)

    writing_plan.setdefault("title", topic)
    writing_plan.setdefault("platform", platform)
    writing_plan.setdefault("target_customer", target_customer)
    writing_plan.setdefault("article_purpose", article_purpose)
    writing_plan.setdefault("style", style)
    writing_plan.setdefault("provider", config["provider"])
    writing_plan.setdefault("model", config["model"])

    return writing_plan
