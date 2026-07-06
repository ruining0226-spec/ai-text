import type { ElementKey, PersonalityKey } from "@/lib/wuxing";

export type PersonalityCopy = {
  key: PersonalityKey;
  name: string;
  primaryElement: ElementKey;
  secondaryElement: ElementKey;
  signText: string;
  keywords: string[];
  oneLineReminder: string;
  temperament: string;
  hiddenStrength: string;
  stuckPoint: string;
  career: string;
  wealth: string;
  relationship: string;
  breakthrough: string;
  luckyColors: string[];
};

export const personalityCopies: Record<PersonalityKey, PersonalityCopy> = {
  wood: {
    key: "wood",
    name: "青木生长者",
    primaryElement: "wood",
    secondaryElement: "water",
    signText: "你的签像春天刚冒头的新枝，不急着证明自己，却一直在向光的地方生长。",
    keywords: ["成长感", "创造力", "理想主义", "长期主义"],
    oneLineReminder: "别急着开花，先把根扎到你真正喜欢的地方。",
    temperament: "你很容易被新的目标点亮，也很在意自己有没有变得更好。你不是只会冲的人，你更像一个会慢慢铺开地图的人。",
    hiddenStrength: "你擅长把零散灵感养成稳定作品，尤其适合做需要审美、耐心和持续迭代的事。",
    stuckPoint: "容易同时想种很多树，最后每一棵都只长到一半。焦虑时也会把成长变成对自己的催促。",
    career: "适合内容、教育、设计、品牌、咨询、文化创意，以及任何能让你长期打磨方法论的路线。",
    wealth: "财富模式偏复利型，适合靠技能、作品、口碑慢慢滚大。比起追风口，你更适合建立自己的小生态。",
    relationship: "你需要能一起成长的人。被理解、被鼓励、保有精神空间，会让你在关系里更有生命力。",
    breakthrough: "给每个想法设置一个三十天试验期，能留下来的再投入更多资源。",
    luckyColors: ["玉石绿", "月白", "浅金"]
  },
  fire: {
    key: "fire",
    name: "赤焰表达者",
    primaryElement: "fire",
    secondaryElement: "wood",
    signText: "你的签是一簇被风托起的火，越真诚，越能照亮自己的舞台。",
    keywords: ["热情", "表达欲", "感染力", "行动快"],
    oneLineReminder: "你的光不必一直很亮，稳定燃烧也很迷人。",
    temperament: "你自带现场感，反应快、情绪鲜活，也很容易把沉闷的局面点燃。别人常常先感受到你的温度，再理解你的想法。",
    hiddenStrength: "你有把人聚起来的能力，适合做传播、连接、展示、推动氛围的角色。",
    stuckPoint: "容易高开高走一阵子，然后突然没电。被忽视时，也可能用更用力的表达争取回应。",
    career: "适合新媒体、销售、演讲、社群、活动、娱乐、课程表达和个人品牌型工作。",
    wealth: "财富机会常来自曝光与连接，但需要给冲动消费、临时决定和情绪下单留一道缓冲。",
    relationship: "你喜欢直接、热烈、有回应的关系。把期待说清楚，会比靠对方猜更轻松。",
    breakthrough: "把热情拆成周计划，不靠一口气冲完，而是让自己每周都能亮一次。",
    luckyColors: ["朱砂红", "暖金", "杏粉"]
  },
  earth: {
    key: "earth",
    name: "厚土筑梦者",
    primaryElement: "earth",
    secondaryElement: "fire",
    signText: "你的签像一方温厚土地，能接住风雨，也能把愿望慢慢养成真实的生活。",
    keywords: ["稳定感", "可靠", "秩序", "承载力"],
    oneLineReminder: "你可以照顾很多事，也别忘了把自己放进计划里。",
    temperament: "你给人的感觉踏实、有分寸、能落地。你不一定最张扬，但常常是让事情真正稳住的人。",
    hiddenStrength: "你擅长组织资源、稳定节奏、把复杂事务变成可执行流程。",
    stuckPoint: "容易把责任都接过来，久了会觉得累却不好意思开口。太求稳时，也会错过一些轻盈的机会。",
    career: "适合运营、项目管理、行政、人力、财务、供应链、服务业和组织建设。",
    wealth: "财富模式适合稳扎稳打，预算、储蓄、长期配置会给你很强的安全感。",
    relationship: "你重视陪伴和承诺，喜欢靠谱的人。练习表达需求，会让你的付出更容易被看见。",
    breakthrough: "每周列一个不再替别人承担的事项，把边界当成新的秩序感。",
    luckyColors: ["米白", "陶土色", "暗金"]
  },
  metal: {
    key: "metal",
    name: "白金决策者",
    primaryElement: "metal",
    secondaryElement: "earth",
    signText: "你的签像经过打磨的白金，清醒、克制，也有不轻易被带偏的锋芒。",
    keywords: ["判断力", "边界感", "效率", "高级感"],
    oneLineReminder: "真正的清醒，不是冷下来，而是知道什么值得热爱。",
    temperament: "你看问题很快抓重点，喜欢标准清晰、关系清楚、事情有结果。你不爱绕弯，但内心并不缺柔软。",
    hiddenStrength: "你擅长制定规则、识别风险、做关键判断，越复杂的局面越能体现你的价值。",
    stuckPoint: "容易对自己和别人都太严格，偶尔会把表达关心变成指出问题。",
    career: "适合法律、金融、数据、工程、风控、品质管理、产品策略与制度设计。",
    wealth: "财富模式重视纪律和风险控制，适合靠专业门槛、系统能力和长期规划累积。",
    relationship: "你慢热但认真。多说一点感受，少一点结论，会让亲密关系更靠近。",
    breakthrough: "在每次给建议前，先问一句：你想听方案，还是想先被理解？",
    luckyColors: ["月白", "墨黑", "香槟金"]
  },
  water: {
    key: "water",
    name: "玄水观察者",
    primaryElement: "water",
    secondaryElement: "metal",
    signText: "你的签像夜里的水面，安静看见很多事，也懂得顺势绕过石头。",
    keywords: ["洞察", "敏感度", "适应力", "想得深"],
    oneLineReminder: "想得深是天赋，往前走一步才会变成答案。",
    temperament: "你对氛围、信息和人的变化很敏锐，常常能察觉别人没说出口的部分。",
    hiddenStrength: "你擅长研究、策略、信息整合和跨界连接，能从缝隙里看见机会。",
    stuckPoint: "容易想太多，迟迟不落笔也不行动。情绪多的时候，会把自己藏得很深。",
    career: "适合研究、心理、策略、技术、贸易、旅行、投资分析、产品策划与自由度较高的工作。",
    wealth: "财富机会来自信息差和灵活调度，但需要把观察变成明确动作，别只停留在判断。",
    relationship: "你需要安全感和理解。把真实想法说具体，会减少很多不必要的试探。",
    breakthrough: "把脑内推演写成三条可执行动作，先完成最小的一条。",
    luckyColors: ["墨黑", "湖蓝", "月白"]
  },
  woodFire: {
    key: "woodFire",
    name: "春火开拓者",
    primaryElement: "wood",
    secondaryElement: "fire",
    signText: "你的签是春枝上的第一点火光，既有想象力，也有把想法喊出来的勇气。",
    keywords: ["开拓", "灵感", "号召力", "生命力"],
    oneLineReminder: "把一个灵感做成作品，你的好运就会有入口。",
    temperament: "你既想成长，也想表达。脑子里常有新点子，遇到喜欢的事会整个人亮起来。",
    hiddenStrength: "你适合成为发起者，把新概念、新内容、新体验带到人群面前。",
    stuckPoint: "容易被新鲜感牵走，项目太多时会分散能量。",
    career: "适合内容创业、教育传播、创意品牌、活动策划、课程产品和个人 IP。",
    wealth: "财富来自创意商业化，重点是把灵感变成可重复交付的产品。",
    relationship: "你需要有共同愿景的关系，一起探索世界会让你更有热度。",
    breakthrough: "为最喜欢的项目做一个公开更新计划，让外部反馈帮你坚持。",
    luckyColors: ["玉石绿", "朱砂红", "暖金"]
  },
  fireEarth: {
    key: "fireEarth",
    name: "炽土行动者",
    primaryElement: "fire",
    secondaryElement: "earth",
    signText: "你的签像烧热后的土地，既有温度，也有把计划落成现实的力气。",
    keywords: ["执行力", "热忱", "凝聚", "结果感"],
    oneLineReminder: "你不需要等状态满格，先动起来，路就会变清楚。",
    temperament: "你有热情，也有落地感。比起空想，你更容易在行动中找到答案。",
    hiddenStrength: "你能把人带起来，把事推下去，是很适合做项目核心的人。",
    stuckPoint: "容易一边燃烧一边承担，最后把自己累到没感觉。",
    career: "适合团队管理、运营增长、活动项目、培训、销售管理、生活方式品牌和服务业。",
    wealth: "财富来自稳定客群、口碑复购和执行效率。越能沉淀流程，越不会只靠体力硬扛。",
    relationship: "你愿意付出，也需要明确回应。别把“我可以”说得太快。",
    breakthrough: "把重复消耗你的事流程化、工具化，给热情留下空间。",
    luckyColors: ["朱砂红", "陶土色", "暗金"]
  },
  earthMetal: {
    key: "earthMetal",
    name: "山金秩序者",
    primaryElement: "earth",
    secondaryElement: "metal",
    signText: "你的签像山中藏金，外表沉稳，内里有清楚的标准和长期价值。",
    keywords: ["稳健", "规则", "沉淀", "专业感"],
    oneLineReminder: "你已经很可靠了，也可以允许自己偶尔轻一点。",
    temperament: "你做事讲结构，也讲安全感。越是重要的事，你越希望有清晰路径。",
    hiddenStrength: "你擅长把经验变成规则，把混乱整理成系统。",
    stuckPoint: "容易太谨慎，等条件完美才开始。也可能把情绪压成沉默。",
    career: "适合财务、审计、法务、供应链、质量管理、组织流程和资产管理。",
    wealth: "财富模式偏长期配置和专业壁垒，适合稳步累积，不适合频繁被情绪带着换方向。",
    relationship: "你务实可靠，但亲密关系也需要被表达的温度。",
    breakthrough: "给计划留 20% 弹性，允许试错成为系统的一部分。",
    luckyColors: ["米白", "香槟金", "墨黑"]
  },
  metalWater: {
    key: "metalWater",
    name: "冷泉谋略者",
    primaryElement: "metal",
    secondaryElement: "water",
    signText: "你的签像冷泉流过金石，冷静、锋利，也懂得在变化里找到下一步。",
    keywords: ["谋略", "理性", "洞察", "反差感"],
    oneLineReminder: "别只在幕后强大，偶尔也让世界看见你的判断。",
    temperament: "你脑子清楚，情绪不轻易外放。你看得细，也看得远，常常能提前意识到局势变化。",
    hiddenStrength: "你适合做策略、分析、风控、产品判断和需要冷静拆解的工作。",
    stuckPoint: "容易太习惯自我消化，别人看不见你的压力，也看不见你的努力。",
    career: "适合数据分析、金融科技、法律研究、信息安全、咨询、产品策略和商业分析。",
    wealth: "财富来自判断力和风险意识，适合验证后行动，不适合被短线情绪带走。",
    relationship: "你慢热但很深。把回应说得更明确，会让对方更安心。",
    breakthrough: "把你的判断写成可展示的成果，让能力从幕后走到台前。",
    luckyColors: ["墨黑", "月白", "湖蓝"]
  },
  waterWood: {
    key: "waterWood",
    name: "灵木幻想家",
    primaryElement: "water",
    secondaryElement: "wood",
    signText: "你的签像水边长出的灵木，敏感、会想象，也一直在寻找自己的森林。",
    keywords: ["想象力", "共情", "学习力", "新生感"],
    oneLineReminder: "你的敏感不是负担，它只是需要一个合适的出口。",
    temperament: "你有很强的感受力，也容易被故事、知识和新的可能性吸引。",
    hiddenStrength: "你能把感受转化成表达，把观察转化成创意，适合做有温度的内容与产品。",
    stuckPoint: "容易在想象里走很远，现实动作却慢半拍。情绪满的时候，也会想暂时躲起来。",
    career: "适合写作、心理、教育、文化内容、产品策划、跨境方向和需要同理心的工作。",
    wealth: "财富来自知识迁移和个人方法论，把学到的东西整理成可分享的系统会更有力量。",
    relationship: "你需要被理解，也需要练习直接表达边界和需求。",
    breakthrough: "把灵感做成一个小作品，不必完美，但要真实发布出去。",
    luckyColors: ["湖蓝", "玉石绿", "月白"]
  }
};
