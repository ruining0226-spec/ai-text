import re


# 产品品类关键词。第一版用规则匹配，后续可替换为 AI 抽取。
PRODUCT_CATEGORY_KEYWORDS = [
    "空压机",
    "空气压缩机",
    "螺杆空压机",
    "活塞空压机",
    "永磁变频空压机",
    "双级压缩空压机",
    "无油空压机",
    "移动式空压机",
    "离心式压缩机",
]


# 空压机相关技术词。
TECHNICAL_TERM_KEYWORDS = [
    "压力",
    "排气量",
    "功率",
    "能效",
    "变频",
    "螺杆",
    "活塞",
    "压缩空气",
    "低压",
    "中压",
    "高压",
    "工业机",
    "通风机",
    "鼓风机",
]


# 应用行业关键词。
APPLICATION_INDUSTRY_KEYWORDS = [
    "采矿业",
    "冶金业",
    "机械制造业",
    "土木工程",
    "石油化工业",
    "电子工业",
    "纺织行业",
    "食品包装",
    "激光切割",
    "汽车零部件",
]


# 客户痛点规则。只要文本中出现任一关键词，就加入对应痛点。
CUSTOMER_PAIN_POINT_RULES = [
    (["电费", "能耗", "节能"], "空压机运行能耗高"),
    (["压力", "气压"], "用气压力不稳定或选型不清楚"),
    (["维修", "保养", "故障"], "设备维护成本高"),
    (["噪音"], "设备运行噪音大"),
    (["选型", "型号"], "客户不知道如何选择合适型号"),
]


RISK_NOTES = [
    "具体技术参数需要以原始资料为准",
    "节能比例、客户案例、认证信息不得编造",
    "如果资料来自旧版本，需要人工确认是否仍然适用",
]


def clean_text(text: str) -> str:
    """清理多余空白字符，便于摘要和规则匹配。"""
    return re.sub(r"\s+", " ", text or "").strip()


def find_keywords(text: str, keywords: list[str]) -> list[str]:
    """按关键词表顺序返回文本中出现过的关键词，并自动去重。"""
    matched_keywords: list[str] = []

    for keyword in keywords:
        if keyword in text and keyword not in matched_keywords:
            matched_keywords.append(keyword)

    return matched_keywords


def infer_document_type(text: str) -> str:
    """根据关键词判断资料类型。"""
    if any(keyword in text for keyword in ["培训", "教程", "课件"]):
        return "培训资料"
    if any(keyword in text for keyword in ["产品", "型号", "参数"]):
        return "产品资料"
    if any(keyword in text for keyword in ["案例", "客户", "项目"]):
        return "案例资料"
    return "通用资料"


def build_summary(text: str, max_length: int = 500) -> str:
    """从文本前 500 个字符生成简短摘要。"""
    cleaned_text = clean_text(text)
    return cleaned_text[:max_length]


def infer_customer_pain_points(text: str) -> list[str]:
    """根据规则推断客户可能关注的痛点。"""
    pain_points: list[str] = []

    for keywords, pain_point in CUSTOMER_PAIN_POINT_RULES:
        if any(keyword in text for keyword in keywords):
            pain_points.append(pain_point)

    return pain_points


def build_core_knowledge_points(
    document_type: str,
    product_categories: list[str],
    technical_terms: list[str],
    customer_pain_points: list[str],
    application_industries: list[str],
) -> list[str]:
    """根据已提取字段生成核心知识点，方便后续文章创作使用。"""
    knowledge_points: list[str] = [f"资料类型判断为：{document_type}"]

    if product_categories:
        knowledge_points.append("涉及产品品类：" + "、".join(product_categories))
    if technical_terms:
        knowledge_points.append("涉及技术概念：" + "、".join(technical_terms))
    if customer_pain_points:
        knowledge_points.append("可能客户痛点：" + "、".join(customer_pain_points))
    if application_industries:
        knowledge_points.append("涉及应用行业：" + "、".join(application_industries))

    return knowledge_points


def build_article_topics(product_categories: list[str], technical_terms: list[str], application_industries: list[str]) -> list[str]:
    """根据提取结果自动生成 10 个文章选题。"""
    main_product = product_categories[0] if product_categories else "空气压缩机"
    main_industry = application_industries[0] if application_industries else "工业生产"

    topics = [
        "什么是空气压缩机？新手入门一篇讲清楚",
        "空压机在工业生产中有哪些用途？",
        "螺杆空压机和活塞空压机有什么区别？",
        "工厂选择空压机时，为什么不能只看价格？",
        "空压机压力、排气量、功率分别是什么意思？",
        f"{main_product}适合哪些使用场景？",
        f"{main_industry}为什么需要稳定的压缩空气系统？",
        "空压机节能改造应该重点关注哪些指标？",
        "空压机日常保养怎么做才能减少故障？",
        "企业采购空压机前需要准备哪些选型信息？",
    ]

    if "变频" in technical_terms:
        topics[7] = "永磁变频空压机真的更省电吗？选型前要看哪些条件？"
    if "无油空压机" in product_categories:
        topics[5] = "无油空压机适合哪些行业？洁净用气场景怎么选？"
    if "压力" in technical_terms or "排气量" in technical_terms:
        topics[4] = "空压机压力和排气量怎么理解？选型时如何避免买错？"

    return topics[:10]


def build_document_focus(
    document_type: str,
    product_categories: list[str],
    technical_terms: list[str],
    application_industries: list[str],
) -> list[str]:
    """提炼资料重点，用于后续选题生成更贴合上传内容。"""
    focus: list[str] = [f"资料类型：{document_type}"]
    if product_categories:
        focus.append("重点产品：" + "、".join(product_categories[:5]))
    if technical_terms:
        focus.append("重点技术概念：" + "、".join(technical_terms[:8]))
    if application_industries:
        focus.append("重点应用场景：" + "、".join(application_industries[:5]))
    return focus


def build_customer_questions(customer_pain_points: list[str], technical_terms: list[str]) -> list[str]:
    """根据痛点和技术词生成客户常问问题。"""
    questions: list[str] = []
    if "空压机运行能耗高" in customer_pain_points:
        questions.append("空压机电费高，应该先检查哪些原因？")
    if "用气压力不稳定或选型不清楚" in customer_pain_points:
        questions.append("压力和排气量应该怎么匹配现场用气需求？")
    if "设备维护成本高" in customer_pain_points:
        questions.append("空压机维护成本高，哪些使用习惯需要调整？")
    if "客户不知道如何选择合适型号" in customer_pain_points:
        questions.append("不同型号空压机应该如何选择？")
    if not questions and technical_terms:
        questions.append("选空压机时，哪些技术参数最容易被误解？")
    return questions[:8]


def build_misunderstandings(customer_pain_points: list[str], technical_terms: list[str]) -> list[str]:
    """生成常见误区，帮助选题覆盖避坑角度。"""
    misunderstandings = [
        "只看采购价格，不看长期能耗和维护成本",
        "只看功率大小，不核对压力、排气量和真实工况",
        "把通用节能说法当成确定节能比例",
    ]
    if "压力" in technical_terms or "排气量" in technical_terms:
        misunderstandings.append("认为压力越高、排气量越大就一定越适合")
    if "变频" in technical_terms:
        misunderstandings.append("认为变频空压机在所有工况下都一定更省电")
    if "设备维护成本高" in customer_pain_points:
        misunderstandings.append("忽视保养周期和现场使用环境对故障率的影响")
    return misunderstandings[:8]


def build_topic_seeds(
    product_categories: list[str],
    technical_terms: list[str],
    customer_pain_points: list[str],
    application_industries: list[str],
) -> list[str]:
    """生成选题种子，给 AI 和本地兜底提供更具体的切入点。"""
    seeds: list[str] = []
    for product in product_categories[:4] or ["空压机"]:
        seeds.append(f"{product}选型")
    for pain_point in customer_pain_points[:4]:
        seeds.append(pain_point)
    for term in technical_terms[:6]:
        seeds.append(f"{term}怎么看")
    for industry in application_industries[:4]:
        seeds.append(f"{industry}应用")
    return seeds[:20]


def extract_knowledge(text: str, source_filename: str) -> dict:
    """
    从解析后的空压机资料文本中提取结构化知识库信息。

    当前版本不调用 AI API，只使用关键词和规则生成固定结构的 Python 字典。
    """
    cleaned_text = clean_text(text)
    document_type = infer_document_type(cleaned_text)
    product_categories = find_keywords(cleaned_text, PRODUCT_CATEGORY_KEYWORDS)
    technical_terms = find_keywords(cleaned_text, TECHNICAL_TERM_KEYWORDS)
    customer_pain_points = infer_customer_pain_points(cleaned_text)
    application_industries = find_keywords(cleaned_text, APPLICATION_INDUSTRY_KEYWORDS)
    core_knowledge_points = build_core_knowledge_points(
        document_type=document_type,
        product_categories=product_categories,
        technical_terms=technical_terms,
        customer_pain_points=customer_pain_points,
        application_industries=application_industries,
    )
    article_topics = build_article_topics(product_categories, technical_terms, application_industries)
    document_focus = build_document_focus(document_type, product_categories, technical_terms, application_industries)
    customer_questions = build_customer_questions(customer_pain_points, technical_terms)
    misunderstandings = build_misunderstandings(customer_pain_points, technical_terms)
    topic_seeds = build_topic_seeds(product_categories, technical_terms, customer_pain_points, application_industries)

    return {
        "source_filename": source_filename,
        "document_type": document_type,
        "summary": build_summary(cleaned_text),
        "product_categories": product_categories,
        "technical_terms": technical_terms,
        "core_knowledge_points": core_knowledge_points,
        "customer_pain_points": customer_pain_points,
        "application_industries": application_industries,
        "document_focus": document_focus,
        "customer_questions": customer_questions,
        "misunderstandings": misunderstandings,
        "topic_seeds": topic_seeds,
        "article_topics": article_topics,
        "risk_notes": RISK_NOTES,
    }
