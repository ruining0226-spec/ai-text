import json
import re
from copy import deepcopy
from difflib import SequenceMatcher

from utils.ai_writer import get_ai_client, translate_ai_error


# 不同平台的写作定位，用于调整标题和大纲表达方式。
PLATFORM_GUIDES = {
    "公众号": "完整、清晰、适合科普教育和建立专业信任",
    "LinkedIn": "偏英文 B2B 表达，适合海外客户和行业洞察",
    "独立站博客": "适合 SEO，标题中尽量包含空压机相关关键词",
    "短视频脚本": "标题短、有痛点、有钩子，适合快速吸引注意力",
}

TOPIC_TYPES = [
    "基础科普型",
    "客户痛点型",
    "选型指南型",
    "应用场景型",
    "误区避坑型",
    "对比分析型",
    "销售转化型",
]


def get_first_item(items: list[str], default_value: str) -> str:
    """从列表中取第一个可用元素，没有则返回默认值。"""
    return items[0] if items else default_value


def normalize_knowledge(knowledge: dict) -> dict:
    """补齐知识库字段，避免缺字段导致模板生成失败。"""
    normalized = deepcopy(knowledge or {})
    normalized.setdefault("product_categories", [])
    normalized.setdefault("technical_terms", [])
    normalized.setdefault("customer_pain_points", [])
    normalized.setdefault("application_industries", [])
    normalized.setdefault("risk_notes", [])
    normalized.setdefault("core_knowledge_points", [])
    normalized.setdefault("document_focus", [])
    normalized.setdefault("customer_questions", [])
    normalized.setdefault("misunderstandings", [])
    normalized.setdefault("topic_seeds", [])
    return normalized


def parse_json_response(raw_response: str):
    """解析 AI 返回的 JSON，兼容 ```json 代码块。"""
    cleaned = (raw_response or "").strip()
    cleaned = re.sub(r"^```json\s*", "", cleaned, flags=re.IGNORECASE)
    cleaned = re.sub(r"^```\s*", "", cleaned)
    cleaned = re.sub(r"\s*```$", "", cleaned)
    return json.loads(cleaned)


def compact_topic_knowledge(knowledge: dict) -> dict:
    """压缩知识库，只把选题所需字段发给 AI。"""
    normalized = normalize_knowledge(knowledge)
    return {
        "document_type": normalized.get("document_type", ""),
        "summary": (normalized.get("summary", "") or "")[:800],
        "product_categories": normalized.get("product_categories", [])[:10],
        "technical_terms": normalized.get("technical_terms", [])[:20],
        "core_knowledge_points": normalized.get("core_knowledge_points", [])[:20],
        "customer_pain_points": normalized.get("customer_pain_points", [])[:10],
        "application_industries": normalized.get("application_industries", [])[:10],
        "document_focus": normalized.get("document_focus", [])[:10],
        "customer_questions": normalized.get("customer_questions", [])[:10],
        "misunderstandings": normalized.get("misunderstandings", [])[:10],
        "topic_seeds": normalized.get("topic_seeds", [])[:20],
        "risk_notes": normalized.get("risk_notes", []),
    }


def build_topic_prompt(knowledge, platform, target_customer, article_purpose, style, topic_style, randomness) -> str:
    """构造 AI 选题 prompt。"""
    return f"""请基于结构化知识库生成 20 个空压机文章候选选题。

【结构化知识库】
{json.dumps(compact_topic_knowledge(knowledge), ensure_ascii=False, indent=2)}

【发布平台】{platform}
【目标客户】{target_customer}
【文章目的】{article_purpose}
【文章风格】{style}
【选题风格】{topic_style}
【随机度】{randomness}

要求：
1. 选题必须贴合资料重点 document_focus、客户问题 customer_questions、误区 misunderstandings 和选题种子 topic_seeds。
2. 标题要像真人编辑写的，不要模板拼接。
3. 20 个候选要覆盖这些 topic_type：基础科普型、客户痛点型、选型指南型、应用场景型、误区避坑型、对比分析型、销售转化型。
4. 不要编造具体技术参数、客户案例、认证信息或节能比例。
5. 只输出 JSON 数组，不要输出多余文字。

每个选题必须包含：
[
  {{
    "title": "文章标题",
    "topic_type": "基础科普型/客户痛点型/选型指南型/应用场景型/误区避坑型/对比分析型/销售转化型",
    "writing_angle": "写作角度",
    "target_customer": "目标客户",
    "platform": "发布平台",
    "source_basis": "来自资料中的依据",
    "conversion_potential": "转化潜力",
    "risk_notes": ["风险提醒"]
  }}
]
"""


def generate_ai_topic_candidates(knowledge, platform, target_customer, article_purpose, style, topic_style, randomness, provider, model_override) -> list[dict]:
    """调用 AI 生成 20 个候选选题。"""
    client, config = get_ai_client(provider=provider, model_override=model_override)
    prompt = build_topic_prompt(knowledge, platform, target_customer, article_purpose, style, topic_style, randomness)
    try:
        response = client.chat.completions.create(
            model=config["model"],
            messages=[
                {"role": "system", "content": "你是一名工业设备 B2B 内容选题编辑。你只输出 JSON，不输出解释。"},
                {"role": "user", "content": prompt},
            ],
            temperature={"低": 0.35, "中": 0.65, "高": 0.9}.get(randomness, 0.65),
            timeout=config["timeout"],
        )
    except Exception as exc:
        raise RuntimeError(translate_ai_error(exc)) from exc

    parsed = parse_json_response(response.choices[0].message.content or "[]")
    if isinstance(parsed, dict):
        parsed = parsed.get("topics", [])
    return parsed if isinstance(parsed, list) else []


def normalize_title_for_compare(title: str) -> str:
    """清理标题用于相似度比较。"""
    return re.sub(r"[\s：:？?！!，,。、“”\"'《》【】\[\]（）()]", "", title or "").lower()


def is_similar_title(title: str, existing_titles: list[str], threshold: float = 0.78) -> bool:
    """判断标题是否和已有标题高度相似。"""
    current = normalize_title_for_compare(title)
    if not current:
        return True
    for old_title in existing_titles:
        old = normalize_title_for_compare(old_title)
        if current == old:
            return True
        if SequenceMatcher(None, current, old).ratio() >= threshold:
            return True
    return False


def normalize_topic(topic: dict, platform: str, target_customer: str) -> dict:
    """补齐并规范化单个选题字段。"""
    topic_type = topic.get("topic_type") if topic.get("topic_type") in TOPIC_TYPES else "基础科普型"
    return {
        "title": str(topic.get("title", "")).strip(),
        "topic_type": topic_type,
        "writing_angle": topic.get("writing_angle") or topic.get("angle") or "围绕资料重点展开",
        "target_customer": topic.get("target_customer") or target_customer,
        "platform": topic.get("platform") or platform,
        "source_basis": topic.get("source_basis") or "基于上传资料中的产品、技术词和客户痛点",
        "conversion_potential": topic.get("conversion_potential") or "可用于引导客户补充工况和选型需求",
        "risk_notes": topic.get("risk_notes") or ["具体参数以原始资料为准，不编造案例、认证和节能比例"],
    }


def dedupe_and_filter_topics(candidates: list[dict], platform: str, target_customer: str, limit: int = 10) -> list[dict]:
    """标题去重，并限制同一 topic_type 最多保留 2 个。"""
    selected: list[dict] = []
    selected_titles: list[str] = []
    type_counts = {topic_type: 0 for topic_type in TOPIC_TYPES}

    for raw_topic in candidates:
        if not isinstance(raw_topic, dict):
            continue
        topic = normalize_topic(raw_topic, platform, target_customer)
        if not topic["title"] or is_similar_title(topic["title"], selected_titles):
            continue
        if type_counts.get(topic["topic_type"], 0) >= 2:
            continue

        selected.append(topic)
        selected_titles.append(topic["title"])
        type_counts[topic["topic_type"]] = type_counts.get(topic["topic_type"], 0) + 1
        if len(selected) >= limit:
            break

    return selected


def build_reason(product: str, pain_point: str, platform: str, target_customer: str, article_purpose: str) -> str:
    """生成选题推荐理由。"""
    return (
        f"该选题围绕{target_customer}常见的“{pain_point}”问题展开，"
        f"同时包含“{product}”关键词，适合在{platform}用于{article_purpose}。"
    )


def title_for_platform(base_title: str, platform: str, product: str, term: str, pain_point: str, industry: str) -> str:
    """根据发布平台调整文章标题风格。"""
    if platform == "LinkedIn":
        english_titles = {
            "入门": f"What Is an Air Compressor? A Practical Guide for Industrial Buyers",
            "选型": f"How to Choose the Right {product} for Industrial Applications",
            "参数": f"Pressure, Air Flow and Power: Key Specs Buyers Should Understand",
            "痛点": f"How to Reduce Air Compressor Energy Cost and Improve System Reliability",
            "行业": f"Air Compressor Applications in {industry}: What B2B Buyers Should Know",
        }
        return english_titles.get(base_title, f"{product}: Practical Insights for B2B Industrial Buyers")

    if platform == "独立站博客":
        seo_titles = {
            "入门": "空气压缩机基础知识：工作原理、用途和选型入门",
            "选型": f"{product}选型指南：压力、排气量和功率怎么看？",
            "参数": f"空压机参数怎么看？{term}、排气量和功率选型说明",
            "痛点": f"空压机{pain_point}怎么办？原因分析与选型建议",
            "行业": f"{industry}空压机应用指南：如何选择合适的压缩空气设备？",
        }
        return seo_titles.get(base_title, f"{product}知识指南：选型、应用和维护要点")

    if platform == "短视频脚本":
        video_titles = {
            "入门": "空压机到底是干什么的？",
            "选型": "空压机不会选？看这 3 点",
            "参数": "压力、排气量、功率别再看错了",
            "痛点": "空压机电费高？先看这 3 个原因",
            "行业": f"{industry}为什么离不开空压机？",
        }
        return video_titles.get(base_title, f"{product}怎么选？一分钟讲清楚")

    wechat_titles = {
        "入门": "什么是空气压缩机？新手入门一篇讲清楚",
        "选型": f"{product}怎么选？从客户需求到关键参数完整梳理",
        "参数": "空压机压力、排气量、功率分别是什么意思？",
        "痛点": f"遇到{pain_point}，企业应该如何重新评估空压机系统？",
        "行业": f"{industry}为什么需要稳定可靠的压缩空气系统？",
    }
    return wechat_titles.get(base_title, f"{product}应用和选型知识，一篇文章讲清楚")


def build_fallback_topic_candidates(knowledge, platform, target_customer, article_purpose, style, topic_style) -> list[dict]:
    """AI 不可用时的本地兜底候选，尽量覆盖不同 topic_type。"""
    normalized = normalize_knowledge(knowledge)
    products = normalized["product_categories"] or ["空压机", "空气压缩机"]
    terms = normalized["technical_terms"] or ["压力", "排气量", "功率"]
    pain_points = normalized["customer_pain_points"] or ["客户不知道如何选择合适型号"]
    industries = normalized["application_industries"] or ["工业生产"]
    questions = normalized["customer_questions"] or ["空压机选型前应该先弄清哪些问题？"]
    misunderstandings = normalized["misunderstandings"] or ["只看价格，不看长期运行成本"]

    product = get_first_item(products, "空压机")
    term = get_first_item(terms, "压力")
    pain_point = get_first_item(pain_points, "客户不知道如何选择合适型号")
    industry = get_first_item(industries, "工业生产")

    return [
        {
            "title": f"{product}入门：{target_customer}先看懂这几个基础问题",
            "topic_type": "基础科普型",
            "writing_angle": "用通俗方式解释产品和基础概念",
            "source_basis": "来自资料中的产品类别和技术词",
        },
        {
            "title": questions[0],
            "topic_type": "客户痛点型",
            "writing_angle": "从客户真实疑问切入",
            "source_basis": "来自知识库 customer_questions",
        },
        {
            "title": f"{product}选型指南：{term}、排气量和工况怎么一起看？",
            "topic_type": "选型指南型",
            "writing_angle": "围绕参数和现场需求建立选型判断",
            "source_basis": "来自知识库 technical_terms",
        },
        {
            "title": f"{industry}为什么需要稳定的压缩空气系统？",
            "topic_type": "应用场景型",
            "writing_angle": "把设备价值放回行业应用场景",
            "source_basis": "来自知识库 application_industries",
        },
        {
            "title": f"买{product}容易踩的坑：{misunderstandings[0]}",
            "topic_type": "误区避坑型",
            "writing_angle": "用误区和避坑降低客户决策风险",
            "source_basis": "来自知识库 misunderstandings",
        },
        {
            "title": f"{products[0]}和{products[-1]}有什么不同？适用场景怎么判断",
            "topic_type": "对比分析型",
            "writing_angle": "通过产品对比帮助客户理解差异",
            "source_basis": "来自知识库 product_categories",
        },
        {
            "title": f"遇到{pain_point}，企业该如何重新评估{product}系统？",
            "topic_type": "销售转化型",
            "writing_angle": "从问题诊断自然引导需求沟通",
            "source_basis": "来自知识库 customer_pain_points",
        },
        {
            "title": f"{product}参数别只看单项：{target_customer}更该关注长期运行成本",
            "topic_type": "选型指南型",
            "writing_angle": "把采购决策从价格拉回总成本",
            "source_basis": "来自资料中的参数和痛点",
        },
        {
            "title": f"{industry}用气不稳定，可能和这些空压机选型细节有关",
            "topic_type": "客户痛点型",
            "writing_angle": "用行业问题引出选型细节",
            "source_basis": "来自资料中的行业和压力相关内容",
        },
        {
            "title": f"{topic_style}角度看{product}：怎样写清楚客户真正关心的问题？",
            "topic_type": "基础科普型",
            "writing_angle": "结合用户选择的选题风格形成内容切口",
            "source_basis": "来自页面选题风格设置",
        },
    ]


def generate_article_topics(
    knowledge,
    platform,
    target_customer,
    article_purpose,
    style,
    topic_style="稳妥专业",
    randomness="中",
    provider=None,
    model_override=None,
):
    """
    根据结构化知识库生成文章选题。

    新流程优先调用 AI 生成 20 个候选，再由程序去重并按 topic_type 限额筛选。
    如果 AI 不可用，则使用本地兜底候选，保证不影响后续流程。
    """
    candidates: list[dict] = []
    if provider:
        try:
            candidates = generate_ai_topic_candidates(
                knowledge,
                platform,
                target_customer,
                article_purpose,
                style,
                topic_style,
                randomness,
                provider,
                model_override,
            )
        except Exception:
            candidates = []

    if not candidates:
        candidates = build_fallback_topic_candidates(knowledge, platform, target_customer, article_purpose, style, topic_style)

    topics = dedupe_and_filter_topics(candidates, platform, target_customer, limit=10)

    # 如果 AI 返回过少，追加本地兜底候选补齐。
    if len(topics) < 10:
        fallback = build_fallback_topic_candidates(knowledge, platform, target_customer, article_purpose, style, topic_style)
        topics = dedupe_and_filter_topics(topics + fallback, platform, target_customer, limit=10)

    return topics


def build_introduction(platform: str, target_customer: str, pain_point: str, style: str) -> str:
    """根据平台生成开头思路。"""
    if platform == "LinkedIn":
        return (
            f"Start from a common B2B buyer concern: {target_customer} need reliable compressed air, "
            f"but often face {pain_point}. Use a professional and insight-driven tone."
        )
    if platform == "短视频脚本":
        return f"开头用 3 秒痛点钩子：很多客户不是空压机不好用，而是先遇到了“{pain_point}”。"
    if platform == "独立站博客":
        return f"开头先点明搜索意图：{target_customer}在了解空压机时，最容易困惑的是{pain_point}。"
    return f"从{target_customer}的真实采购或使用场景切入，先解释为什么{pain_point}会影响生产和成本。"


def build_cta(platform: str, target_customer: str, article_purpose: str) -> str:
    """根据平台和文章目的生成转化引导。"""
    if platform == "LinkedIn":
        return f"Invite {target_customer} to share application details and request a tailored compressor selection suggestion."
    if platform == "短视频脚本":
        return "引导用户留言用气压力、排气量和行业场景，获取初步选型建议。"
    if article_purpose in ["获客", "转化", "产品介绍"]:
        return f"引导{target_customer}提供用气压力、排气量、使用行业和现有设备情况，便于进一步选型沟通。"
    return "引导读者收藏文章，并在实际选型前核对原始资料和现场工况。"


def generate_article_outline(topic, knowledge, platform, target_customer, article_purpose, style, article_plan=None):
    """
    根据选题和结构化知识库生成文章大纲。

    大纲围绕客户痛点展开，不编造技术参数；缺少具体参数时会提示人工补充。
    """
    normalized = normalize_knowledge(knowledge)
    products = normalized["product_categories"] or ["空压机"]
    terms = normalized["technical_terms"] or ["压力", "排气量", "功率"]
    pain_points = normalized["customer_pain_points"] or ["客户不知道如何选择合适型号"]
    industries = normalized["application_industries"] or ["工业生产"]
    risk_notes = list(normalized["risk_notes"])

    product = get_first_item(products, "空压机")
    pain_point = get_first_item(pain_points, "客户不知道如何选择合适型号")
    industry = get_first_item(industries, "工业生产")

    if not any(note == "知识库未提供具体技术参数，压力、排气量、功率等数据需要人工补充" for note in risk_notes):
        risk_notes.append("知识库未提供具体技术参数，压力、排气量、功率等数据需要人工补充")

    if article_plan and not article_plan.get("parse_error"):
        plan_pain_points = article_plan.get("reader_pain_points") or pain_points
        plan_risk_notes = article_plan.get("risk_notes") or []
        for note in plan_risk_notes:
            if note not in risk_notes:
                risk_notes.append(note)

        outline_suggestion = article_plan.get("outline_suggestion") or []
        if outline_suggestion:
            sections = [
                {
                    "heading": str(item),
                    "key_points": [
                        article_plan.get("core_angle", "从客户真实问题切入"),
                        article_plan.get("main_argument", "围绕客户痛点展开选型判断"),
                        article_plan.get("content_strategy", "用知识库中的真实内容支撑观点"),
                    ],
                }
                for item in outline_suggestion[:6]
            ]
        else:
            sections = [
                {
                    "heading": "客户真正关心的问题是什么",
                    "key_points": [
                        "、".join(plan_pain_points[:3]) if isinstance(plan_pain_points, list) else str(plan_pain_points),
                        article_plan.get("opening_strategy", "从客户真实场景切入"),
                        "先讲问题，再讲产品和选型判断",
                    ],
                },
                {
                    "heading": article_plan.get("core_angle", "这篇文章应该抓住的核心角度"),
                    "key_points": [
                        article_plan.get("main_argument", "文章需要形成清晰主观点"),
                        article_plan.get("content_strategy", "内容需要按客户决策路径展开"),
                        "避免把文章写成产品卖点清单",
                    ],
                },
                {
                    "heading": "哪些知识点应该放进正文",
                    "key_points": article_plan.get("knowledge_to_use") or normalized["core_knowledge_points"][:3],
                },
                {
                    "heading": "客户看完后下一步该怎么做",
                    "key_points": [
                        article_plan.get("cta_strategy", "引导客户提供工况和用气需求"),
                        "提醒具体参数以原始资料和现场条件为准",
                        "把咨询引导写得自然，不做夸大承诺",
                    ],
                },
            ]

        return {
            "title": topic,
            "introduction": article_plan.get("opening_strategy", build_introduction(platform, target_customer, pain_point, style)),
            "sections": sections,
            "conclusion": article_plan.get("main_argument", "回到客户痛点，总结选型不是简单比较价格，而是匹配工况、参数、能耗、维护和长期稳定性。"),
            "cta": article_plan.get("cta_strategy", build_cta(platform, target_customer, article_purpose)),
            "risk_notes": risk_notes,
        }

    sections = [
        {
            "heading": "客户为什么会遇到这个问题",
            "key_points": [
                f"从{target_customer}的实际场景解释“{pain_point}”的产生原因",
                f"说明{industry}对压缩空气稳定性、成本和连续生产的要求",
                "避免直接堆产品卖点，先建立客户问题意识",
            ],
        },
        {
            "heading": f"理解{product}前必须看懂的关键概念",
            "key_points": [
                "解释知识库中出现的关键技术词：" + "、".join(terms[:5]),
                "说明压力、排气量、功率等参数只代表选型维度，不能脱离工况判断",
                "如果原始资料没有具体参数，需要人工补充真实型号和数据",
            ],
        },
        {
            "heading": "如何把客户需求转成选型信息",
            "key_points": [
                "确认用气设备、用气时间、压力要求和现场环境",
                "区分短期采购价格和长期运行成本，尤其关注能耗、维护和稳定性",
                f"结合{article_purpose}目标，给出客户可执行的沟通清单",
            ],
        },
        {
            "heading": "常见误区和风险提醒",
            "key_points": [
                "不要只看价格或单一参数决定采购",
                "不要编造节能比例、客户案例、认证信息或未提供的技术数据",
                "旧版资料、特殊行业场景和非标工况需要人工复核",
            ],
        },
        {
            "heading": f"适合{platform}的表达方式",
            "key_points": [
                PLATFORM_GUIDES.get(platform, "根据平台调整内容深度和表达方式"),
                f"保持{style}风格，但优先解决客户问题",
                f"让{target_customer}看完后知道下一步该提供哪些信息",
            ],
        },
    ]

    return {
        "title": topic,
        "introduction": build_introduction(platform, target_customer, pain_point, style),
        "sections": sections,
        "conclusion": "回到客户痛点，总结选型不是简单比较价格，而是匹配工况、参数、能耗、维护和长期稳定性。",
        "cta": build_cta(platform, target_customer, article_purpose),
        "risk_notes": risk_notes,
    }


def has_english_title(title: str) -> bool:
    """判断标题是否更偏英文，用于 LinkedIn 内容语言选择。"""
    english_chars = sum(1 for char in title if char.isascii() and char.isalpha())
    chinese_chars = sum(1 for char in title if "\u4e00" <= char <= "\u9fff")
    return english_chars > chinese_chars


def build_fact_guard_text() -> str:
    """生成保守事实表达，避免编造参数、案例或认证。"""
    return (
        "本文不编造具体技术参数、客户案例或认证信息。涉及压力、排气量、功率、节能效果等内容时，"
        "只能作为选型思路参考，具体数据需要结合原始资料和现场工况判断。"
    )


def build_risk_notes(knowledge: dict, outline: dict) -> list[str]:
    """合并知识库和大纲中的风险提醒，并补充正式发布前的审核提示。"""
    normalized = normalize_knowledge(knowledge)
    risk_notes = list(normalized.get("risk_notes", [])) + list(outline.get("risk_notes", []))
    required_notes = [
        "具体参数以原始资料为准",
        "选型需要结合压力、排气量、工况和使用环境",
        "如果用于正式发布，建议人工审核技术细节",
    ]

    for note in required_notes:
        if note not in risk_notes:
            risk_notes.append(note)

    # 保持顺序去重，避免页面和文章末尾重复显示。
    unique_notes: list[str] = []
    for note in risk_notes:
        if note and note not in unique_notes:
            unique_notes.append(note)

    return unique_notes


def build_context_sentence(knowledge: dict, target_customer: str) -> str:
    """根据知识库生成一段背景说明。"""
    normalized = normalize_knowledge(knowledge)
    products = "、".join(normalized["product_categories"][:4]) or "空压机"
    terms = "、".join(normalized["technical_terms"][:5]) or "压力、排气量、功率"
    pain_points = "、".join(normalized["customer_pain_points"][:3]) or "选型不清楚、运行成本高"
    industries = "、".join(normalized["application_industries"][:3]) or "工业生产"

    return (
        f"{target_customer}在关注{products}时，通常会同时遇到{pain_points}等问题。"
        f"这些问题往往和{terms}等基础概念有关，也会落到{industries}等实际应用场景中。"
    )


def clean_instruction_text(text):
    """
    将大纲中的指令型 key_points 改写成文章中的自然表达。

    大纲是给写作者看的，正文需要读起来像正式文章，因此这里会去掉“解释、说明、避免”等提示词痕迹。
    """
    cleaned = (text or "").strip()
    replacements = [
        ("解释知识库中出现的关键技术词：", "在理解空压机选型时，"),
        ("解释知识库中出现的关键技术词:", "在理解空压机选型时，"),
        ("说明工业生产对压缩空气稳定性、成本和连续生产的要求", "在工业生产现场，压缩空气的稳定性往往直接影响设备运行、生产节奏和长期成本"),
        ("避免直接堆产品卖点，先建立客户问题意识", "在采购空压机之前，客户更应该先明确自身遇到的问题，而不是只关注设备宣传中的卖点"),
        ("确认用气设备、用气时间、压力要求和现场环境", "选型前需要先梳理用气设备数量、使用时长、压力要求以及现场环境"),
        ("说明压力、排气量、功率等参数只代表选型维度，不能脱离工况判断", "压力、排气量、功率等参数只是选型维度，真正判断时仍然离不开现场工况"),
        ("如果原始资料没有具体参数，需要人工补充真实型号和数据", "如果原始资料没有提供具体参数，真实型号和数据需要由人工补充核对"),
        ("区分短期采购价格和长期运行成本，尤其关注能耗、维护和稳定性", "短期采购价格和长期运行成本需要分开看，能耗、维护和稳定性都会影响最终使用成本"),
        ("不要只看价格或单一参数决定采购", "采购空压机时，价格和单一参数都不足以单独决定最终选择"),
        ("不要编造节能比例、客户案例、认证信息或未提供的技术数据", "节能比例、客户案例、认证信息以及未提供的技术数据，都必须以真实资料为准"),
        ("旧版资料、特殊行业场景和非标工况需要人工复核", "旧版资料、特殊行业场景和非标工况，正式使用前都需要人工复核"),
    ]

    for old, new in replacements:
        cleaned = cleaned.replace(old, new)

    prefix_replacements = {
        "解释": "",
        "说明": "",
        "避免": "需要避免",
        "确认": "需要确认",
        "结合": "可参考",
        "给出": "形成",
        "建立": "形成",
    }
    for prefix, replacement in prefix_replacements.items():
        if cleaned.startswith(prefix):
            cleaned = replacement + cleaned[len(prefix):]

    return cleaned.strip(" ：:，,。") + "。"


def build_article_intro(outline, knowledge, target_customer, platform, style):
    """只生成一次文章引言，集中交代客户问题、重要性和本文价值。"""
    normalized = normalize_knowledge(knowledge)
    product = get_first_item(normalized["product_categories"], "空压机")
    pain_point = get_first_item(normalized["customer_pain_points"], "选型不清楚、运行成本高")
    industry = get_first_item(normalized["application_industries"], "工业生产")
    terms = "、".join(normalized["technical_terms"][:4]) or "压力、排气量、功率"

    if platform == "短视频脚本":
        return f"很多客户遇到{pain_point}时，第一反应是换设备，但真正要先看的是{terms}和现场工况。"

    return [
        f"很多{target_customer}在使用或采购{product}时，最先感受到的往往不是某一个参数看不懂，而是{pain_point}带来的实际影响。",
        f"在{industry}等场景里，压缩空气系统一旦不稳定，影响的可能是设备运行、生产节奏和长期成本。{product}不是简单的“能出气就行”，它需要和压力、排气量、使用时间、现场环境一起判断。",
        f"这篇文章会围绕{terms}等基础概念，把客户常见问题、选型思路和风险提醒梳理清楚，帮助你在沟通具体型号之前先把方向判断对。",
    ]


def build_section_paragraphs(heading, key_points, knowledge, platform, target_customer, style):
    """
    根据当前小标题生成自然正文段落。

    每个小节只围绕自己的 heading 展开，不重复引言背景，也不原样输出 key_points。
    """
    normalized = normalize_knowledge(knowledge)
    product = get_first_item(normalized["product_categories"], "空压机")
    terms = normalized["technical_terms"] or ["压力", "排气量", "功率"]
    pain_point = get_first_item(normalized["customer_pain_points"], "选型不清楚")
    industry = get_first_item(normalized["application_industries"], "工业生产")
    natural_points = [clean_instruction_text(point) for point in key_points if point]

    heading_text = heading or ""

    if any(word in heading_text for word in ["问题", "为什么", "原因"]):
        paragraphs = [
            f"很多工厂在使用{product}时，最先感受到的往往不是设备本身的问题，而是{pain_point}、生产节奏受影响或运行成本上升等结果。对{target_customer}来说，这些现象看似分散，背后通常都和压缩空气系统的选型、使用方式和现场工况有关。",
            f"{product}不是简单的“买一台能出气的设备”。如果前期没有弄清用气压力、用气量和使用时间，后期就可能出现设备长期高负荷运行、气压不稳定或维护成本偏高等情况。尤其在连续生产场景中，供气稳定性会直接影响生产效率。",
            f"所以，在讨论具体型号之前，更重要的是先把问题讲清楚：现场到底需要什么样的压缩空气？当前问题来自压力不足、能耗偏高，还是维护频繁？这些信息会直接决定后续选型方向。",
        ]
    elif any(word in heading_text for word in ["概念", "参数", "看懂"]):
        term_text = "、".join(terms[:5])
        paragraphs = [
            f"看懂{product}，首先要看懂{term_text}这些基础概念。它们不是孤立的参数，而是共同决定设备能否满足用气需求的关键条件。",
            "压力关系到压缩空气能不能满足设备运行要求，排气量关系到供气是否跟得上现场消耗，功率则会影响运行能耗和长期使用成本。参数本身没有绝对的“越大越好”，适合工况才是关键。",
            "如果资料中没有给出明确型号或数据，正文里就不应该自行补充数字。更稳妥的做法，是把这些参数作为核对清单，等拿到原始资料或现场信息后再判断。",
        ]
    elif any(word in heading_text for word in ["选型", "需求", "选择"]):
        paragraphs = [
            f"把客户需求转成选型信息，第一步不是看型号表，而是把现场用气情况梳理清楚。{target_customer}至少需要知道用气设备数量、使用时长、压力要求、用气波动以及设备安装环境。",
            "这些信息会影响空压机的类型、排气量范围、控制方式和后续维护方式。如果只根据预算或单一参数做决定，短期看似节省，长期可能带来能耗高、停机风险增加或维护频率上升等问题。",
            f"更合理的选型思路，是先从真实工况出发，再回到{product}的技术参数和产品配置。这样得到的方案更容易匹配现场需求，也更适合后续采购沟通。",
        ]
    elif any(word in heading_text for word in ["应用", "场景", "行业"]):
        paragraphs = [
            f"在{industry}场景中，压缩空气通常不是单独存在的设备需求，而是生产系统的一部分。它会影响气动工具、生产线、包装设备或加工设备的稳定运行。",
            f"不同应用场景对{product}的要求并不一样。有的现场更关注连续供气，有的更关注洁净度，有的则更关注能耗和维护便利性。用同一套话术介绍所有行业，往往很难真正解决客户问题。",
            "因此，行业应用内容最好回到现场任务本身：设备用气是否连续、压力是否稳定、维护是否方便、环境是否特殊。只有把这些条件讲清楚，产品价值才会自然成立。",
        ]
    elif any(word in heading_text for word in ["建议", "清单", "怎么做"]):
        paragraphs = [
            f"如果要把文章变成可执行的建议，可以先让{target_customer}准备一份基础信息清单：用气设备、用气时间、目标压力、现场环境、现有设备问题和维护记录。",
            "有了这些信息，销售或技术人员才能判断问题是来自设备选型、管路配置、维护习惯，还是现场用气波动。没有这些前置信息，任何直接推荐型号的做法都不够稳妥。",
            "正式发布内容时，也建议把建议写成判断方法，而不是绝对承诺。尤其涉及节能效果、客户案例和认证信息时，必须回到原始资料。",
        ]
    else:
        first_point = natural_points[0] if natural_points else f"{product}选型需要回到真实工况。"
        second_point = natural_points[1] if len(natural_points) > 1 else "压力、排气量、功率等参数需要放在同一个用气场景中理解。"
        third_point = natural_points[2] if len(natural_points) > 2 else "正式沟通具体型号前，最好先核对原始资料和现场条件。"
        paragraphs = [
            first_point,
            f"{second_point} 对{target_customer}来说，这能减少只看价格或只看单一参数带来的误判。",
            f"{third_point} 这样写出来的内容更稳妥，也更接近真实采购和技术沟通场景。",
        ]

    if platform == "LinkedIn":
        return [paragraph.replace("空压机", "air compressor") if has_english_title(heading_text) else paragraph for paragraph in paragraphs[:2]]

    return paragraphs[:3]


def build_article_conclusion(outline, knowledge, target_customer, article_purpose):
    """生成自然总结，收束全文但不机械重复正文。"""
    normalized = normalize_knowledge(knowledge)
    product = get_first_item(normalized["product_categories"], "空压机")

    return [
        f"回到实际采购和使用场景，{product}选型并不是简单比较价格或型号，而是把用气需求、现场工况、运行成本和维护条件放在一起判断。",
        f"对{target_customer}来说，一篇用于{article_purpose}的内容真正有价值的地方，不是把产品说得多复杂，而是帮助客户知道下一步该核对哪些信息、该向供应商提出哪些问题。",
    ]


def build_wechat_article(outline: dict, knowledge: dict, target_customer: str, article_purpose: str, style: str, risk_notes: list[str]) -> str:
    """生成适合公众号发布的 Markdown 文章。"""
    intro_paragraphs = build_article_intro(outline, knowledge, target_customer, "公众号", style)
    conclusion_paragraphs = build_article_conclusion(outline, knowledge, target_customer, article_purpose)
    lines = [
        f"# {outline['title']}",
        "",
        "## 引言",
        "",
    ]
    for paragraph in intro_paragraphs:
        lines.extend([paragraph, ""])

    chinese_numbers = ["一", "二", "三", "四", "五", "六", "七", "八"]
    for index, section in enumerate(outline.get("sections", []), start=1):
        number = chinese_numbers[index - 1] if index <= len(chinese_numbers) else str(index)
        section_paragraphs = build_section_paragraphs(
            section.get("heading", ""),
            section.get("key_points", []),
            knowledge,
            "公众号",
            target_customer,
            style,
        )
        lines.extend(
            [
                f"## {number}、{section['heading']}",
                "",
                "\n\n".join(section_paragraphs),
                "",
            ]
        )

    lines.extend(
        [
            "## 总结",
            "",
            "\n\n".join(conclusion_paragraphs),
            "",
            "## 咨询建议",
            "",
            outline.get("cta", ""),
            "",
            "## 内容风险提醒",
            "",
        ]
    )

    lines.extend([f"- {note}" for note in risk_notes])
    return "\n".join(lines).strip()


def build_linkedin_article(outline: dict, knowledge: dict, target_customer: str, article_purpose: str, style: str, risk_notes: list[str]) -> str:
    """生成适合 LinkedIn 的简洁 B2B 文章。"""
    title = outline["title"]
    english_mode = has_english_title(title)
    normalized = normalize_knowledge(knowledge)
    products = ", ".join(normalized["product_categories"][:3]) or "air compressors"
    terms = ", ".join(normalized["technical_terms"][:4]) or "pressure, air flow and power"
    pains = ", ".join(normalized["customer_pain_points"][:3]) or "unclear compressor selection"

    if english_mode:
        lines = [
            f"# {title}",
            "",
            "Industrial buyers rarely choose compressed air equipment based on a single specification. The real question is whether the system can match actual demand, operating conditions and long-term cost expectations.",
            "",
            f"This article focuses on {products}, especially buyer concerns such as {pains}. Key technical concepts include {terms}, which should always be checked against the original documents.",
            "",
        ]
        for section in outline.get("sections", []):
            lines.extend([f"## {section['heading']}", ""])
            paragraphs = build_section_paragraphs(
                section.get("heading", ""),
                section.get("key_points", []),
                normalized,
                "LinkedIn",
                target_customer,
                style,
            )
            lines.extend([paragraph for paragraph in paragraphs])
            lines.extend(["", "- Check application demand before discussing models.", "- Keep technical claims tied to verified source documents.", ""])

        lines.extend(
            [
                "## Business inquiry",
                "",
                outline.get("cta", ""),
                "",
                "## Content risk notes",
                "",
            ]
        )
    else:
        lines = [
            f"# {title}",
            "",
            build_article_intro(outline, normalized, target_customer, "LinkedIn", style)[0],
            "",
            f"面向海外 B2B 客户沟通时，{products}不应只围绕价格介绍，更要说明应用场景、运行稳定性、能耗和维护逻辑。",
            "",
            f"文章可以重点围绕{terms}展开，同时回应客户常见顾虑：{pains}。",
            "",
        ]
        for section in outline.get("sections", []):
            lines.extend([f"## {section['heading']}", ""])
            paragraphs = build_section_paragraphs(
                section.get("heading", ""),
                section.get("key_points", []),
                normalized,
                "LinkedIn",
                target_customer,
                style,
            )
            lines.extend([paragraph for paragraph in paragraphs[:2]])
            lines.extend(["", "以上内容需要回到原始资料和现场工况确认，不宜把通用建议写成确定承诺。", ""])

        lines.extend(["## Business inquiry", "", outline.get("cta", ""), "", "## 内容风险提醒", ""])

    lines.extend([f"- {note}" for note in risk_notes])
    return "\n".join(lines).strip()


def build_seo_blog_article(outline: dict, knowledge: dict, target_customer: str, article_purpose: str, style: str, risk_notes: list[str]) -> str:
    """生成适合独立站博客或 News 页面的 SEO 文章。"""
    normalized = normalize_knowledge(knowledge)
    product = get_first_item(normalized["product_categories"], "空压机")
    intro_paragraphs = build_article_intro(outline, normalized, target_customer, "独立站博客", style)
    conclusion_paragraphs = build_article_conclusion(outline, normalized, target_customer, article_purpose)

    lines = [
        f"# {outline['title']}",
        "",
        f"本文围绕“{product}”相关问题展开，适合正在了解空压机选型、参数和应用场景的{target_customer}阅读。",
        "",
        "## 引言",
        "",
        "\n\n".join(intro_paragraphs),
        "",
    ]

    for section in outline.get("sections", []):
        heading = section["heading"]
        if product not in heading:
            heading = f"{heading}：{product}选型需要关注什么"
        section_paragraphs = build_section_paragraphs(
            section.get("heading", ""),
            section.get("key_points", []),
            normalized,
            "独立站博客",
            target_customer,
            style,
        )
        lines.extend([f"## {heading}", "", "\n\n".join(section_paragraphs), ""])

    lines.extend(
        [
            "## 总结：空压机选型要回到真实工况",
            "",
            "\n\n".join(conclusion_paragraphs),
            "",
            "## 产品咨询",
            "",
            outline.get("cta", ""),
            "",
            "## 内容风险提醒",
            "",
        ]
    )
    lines.extend([f"- {note}" for note in risk_notes])
    return "\n".join(lines).strip()


def build_short_video_script(outline: dict, knowledge: dict, target_customer: str, article_purpose: str, style: str, risk_notes: list[str]) -> str:
    """生成短视频口播脚本，不生成长文章。"""
    normalized = normalize_knowledge(knowledge)
    product = get_first_item(normalized["product_categories"], "空压机")
    pain_point = get_first_item(normalized["customer_pain_points"], "客户不知道如何选择合适型号")
    terms = "、".join(normalized["technical_terms"][:4]) or "压力、排气量、功率"

    lines = [
        f"# {outline['title']}",
        "",
        "## 3 秒开头钩子",
        "",
        f"空压机不好用，可能不是设备不行，而是你一开始就忽略了“{pain_point}”。",
        "",
        "## 口播正文",
        "",
        f"选{product}，不要一上来只问价格。先看你的用气压力、排气量、工况和使用环境。",
        "",
        f"资料里提到的关键概念包括：{terms}。这些词不是越大越好，而是要和真实用气需求匹配。",
        "",
        "如果没有原始参数，不要直接下结论。通常情况下，先把用气设备、工作时间、现场环境和维护条件问清楚，再谈型号更稳妥。",
        "",
        "## 镜头建议",
        "",
        "- 镜头 1：展示空压机或工厂用气场景，字幕突出客户痛点",
        "- 镜头 2：切到压力、排气量、功率三个关键词",
        "- 镜头 3：展示选型清单，强调需要结合现场工况",
        "",
        "## 结尾引导",
        "",
        outline.get("cta", ""),
        "",
        "## 内容风险提醒",
        "",
    ]
    lines.extend([f"- {note}" for note in risk_notes])
    return "\n".join(lines).strip()


def markdown_to_plain_text(markdown_text: str) -> str:
    """将简单 Markdown 转成便于保存和复制的纯文本。"""
    text_lines: list[str] = []
    for line in markdown_text.splitlines():
        cleaned_line = line.strip()
        cleaned_line = cleaned_line.lstrip("#").strip()
        cleaned_line = cleaned_line.removeprefix("- ").strip()
        text_lines.append(cleaned_line)
    return "\n".join(text_lines).strip()


def generate_full_article(outline, knowledge, platform, target_customer, article_purpose, style):
    """
    根据文章大纲和结构化知识库生成完整文章草稿。

    第一版使用规则和模板生成，不调用 AI API，并严格避免编造参数、案例和认证信息。
    """
    normalized = normalize_knowledge(knowledge)
    outline = outline or {}
    risk_notes = build_risk_notes(normalized, outline)

    if platform == "LinkedIn":
        content_markdown = build_linkedin_article(outline, normalized, target_customer, article_purpose, style, risk_notes)
    elif platform == "独立站博客":
        content_markdown = build_seo_blog_article(outline, normalized, target_customer, article_purpose, style, risk_notes)
    elif platform == "短视频脚本":
        content_markdown = build_short_video_script(outline, normalized, target_customer, article_purpose, style, risk_notes)
    else:
        content_markdown = build_wechat_article(outline, normalized, target_customer, article_purpose, style, risk_notes)

    return {
        "title": outline.get("title", "空压机文章草稿"),
        "platform": platform,
        "target_customer": target_customer,
        "article_purpose": article_purpose,
        "style": style,
        "content_markdown": content_markdown,
        "content_text": markdown_to_plain_text(content_markdown),
        "cta": outline.get("cta", ""),
        "risk_notes": risk_notes,
    }
