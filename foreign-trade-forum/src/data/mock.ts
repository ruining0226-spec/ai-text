import type { Comment, Post, Topic, User } from "@/types";

export const users: User[] = [
  {
    id: "u1",
    name: "林佳航",
    handle: "lin-export",
    role: "工厂业务员",
    avatar: "林",
    bio: "五金和机械配件工厂外贸业务，主攻欧美 B2B 客户开发。",
    location: "宁波",
    company: "宁波恒远五金",
    industry: "五金机械",
    tradeYears: 5,
    followers: 1280,
    following: 246
  },
  {
    id: "u2",
    name: "Mia 独立站笔记",
    handle: "mia-dtc",
    role: "独立站卖家",
    avatar: "M",
    bio: "Shopify + SEO + 邮件营销，记录独立站从 0 到 1。",
    location: "深圳",
    company: "Home Decor DTC",
    industry: "家居独立站",
    tradeYears: 6,
    followers: 3560,
    following: 512
  },
  {
    id: "u3",
    name: "周航",
    handle: "google-prospecting",
    role: "SOHO",
    avatar: "周",
    bio: "分享 Google 找客户、海关数据和询盘转化经验。",
    location: "杭州",
    company: "SOHO Export",
    industry: "工业品出口",
    tradeYears: 8,
    followers: 2104,
    following: 389
  },
  {
    id: "u4",
    name: "Vicky",
    handle: "linkedin-vicky",
    role: "外贸运营",
    avatar: "V",
    bio: "LinkedIn 内容运营和主动开发，关注 B2B 内容增长。",
    location: "广州",
    company: "B2B Growth Lab",
    industry: "B2B 内容增长",
    tradeYears: 4,
    followers: 1845,
    following: 304
  },
  {
    id: "u5",
    name: "赵凯",
    handle: "quote-kai",
    role: "外贸服务商",
    avatar: "赵",
    bio: "外贸 CRM 顾问，擅长报价流程、客户跟进和销售 SOP。",
    location: "上海",
    company: "贸数咨询",
    industry: "外贸数字化服务",
    tradeYears: 10,
    followers: 920,
    following: 158
  }
];

export const topics: Topic[] = [
  { id: "t1", name: "LinkedIn开发客户", description: "账号定位、连接话术、内容触达和私信转化。", posts: 826, heat: 96, trend: "up" },
  { id: "t2", name: "独立站SEO", description: "关键词、内容集群、外链和转化页优化。", posts: 642, heat: 89, trend: "up" },
  { id: "t3", name: "Google找客户", description: "搜索指令、邮箱挖掘、公司名单和验证方法。", posts: 731, heat: 91, trend: "steady" },
  { id: "t4", name: "Facebook运营", description: "主页内容、社群互动、广告素材和再营销。", posts: 394, heat: 72, trend: "steady" },
  { id: "t5", name: "询盘转化", description: "首封回复、需求确认、样品推进和成交节奏。", posts: 558, heat: 86, trend: "up" },
  { id: "t6", name: "报价技巧", description: "价格结构、付款方式、MOQ、交期和利润保护。", posts: 689, heat: 93, trend: "up" },
  { id: "t7", name: "客户跟进", description: "跟进频率、邮件模板、CRM 标签和唤醒策略。", posts: 476, heat: 81, trend: "steady" },
  { id: "t8", name: "外贸新人", description: "入门路径、岗位选择、常用术语和第一封开发信。", posts: 512, heat: 84, trend: "up" },
  { id: "t9", name: "机械设备外贸", description: "设备参数、选型沟通、技术资料和海外渠道开发。", posts: 355, heat: 75, trend: "steady" },
  { id: "t10", name: "空压机外贸", description: "空压机选型、售后配件、代理商开发和项目报价。", posts: 218, heat: 68, trend: "up" },
  { id: "t11", name: "B2B平台", description: "阿里国际站、中国制造网、独立获客和平台运营复盘。", posts: 603, heat: 88, trend: "steady" },
  { id: "t12", name: "外贸工具", description: "CRM、邮箱验证、关键词工具、翻译和自动化效率工具。", posts: 441, heat: 79, trend: "up" }
];

export const posts: Post[] = [
  {
    id: "p1",
    authorId: "u4",
    title: "LinkedIn 主动开发首句怎么写更容易被回复？",
    createdAt: "2 小时前",
    content:
      "今天复盘了 30 个 LinkedIn 主动开发回复，发现有职位关键词的首句比泛泛介绍更容易获得回应。比如先提到采购经理最近关注的新品线，再给一个 2 行价值点，比直接发公司介绍自然很多。",
    image: "https://images.unsplash.com/photo-1552664730-d307ca884978?auto=format&fit=crop&w=1200&q=80",
    topics: ["LinkedIn开发客户", "客户跟进"],
    likes: 186,
    comments: 34,
    saves: 58
  },
  {
    id: "p2",
    authorId: "u2",
    title: "独立站 SEO 先做长尾词，询盘质量会更稳",
    createdAt: "5 小时前",
    content:
      "独立站 SEO 不要一开始就卷大词。我们最近用应用场景 + 材质 + 国家市场做长尾词，3 周出了 11 个询盘。内容页里加了规格表、对比图和 FAQ，询盘质量明显比博客泛流量好。",
    image: "https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&w=1200&q=80",
    topics: ["独立站SEO", "询盘转化"],
    likes: 248,
    comments: 49,
    saves: 102
  },
  {
    id: "p3",
    authorId: "u3",
    title: "Google 找客户名单别求多，触发点更重要",
    createdAt: "昨天 18:20",
    content:
      "Google 找客户时，我会先用 importer/distributor/wholesaler 加产品词筛一轮，再用 site:linkedin.com/company 验证公司规模。名单不求多，关键是每家公司都能找到一个真实触发点。",
    topics: ["Google找客户", "报价技巧"],
    likes: 132,
    comments: 21,
    saves: 76
  },
  {
    id: "p4",
    authorId: "u1",
    title: "报价单里加阶梯 MOQ，谈判会顺很多",
    createdAt: "昨天 09:12",
    content:
      "报价时客户只问 FOB，别急着只给一个价格。我现在会同时给 3 个阶梯 MOQ，并把包装、交期、有效期写清楚，后面谈判会少很多反复确认。",
    topics: ["报价技巧", "询盘转化"],
    likes: 97,
    comments: 18,
    saves: 43
  },
  {
    id: "p5",
    authorId: "u5",
    title: "外贸新人做客户跟进，先把状态定义清楚",
    createdAt: "前天 14:40",
    content:
      "很多新人不是不会跟进，而是不知道客户现在处在哪个阶段。建议至少分成：未回复、已读未回、确认需求、已报价、样品中、待复购。状态清楚后，邮件内容才不会每次都像重新开始。",
    topics: ["客户跟进", "外贸新人", "外贸工具"],
    likes: 155,
    comments: 27,
    saves: 89
  }
];

export const comments: Comment[] = [
  {
    id: "c1",
    postId: "p1",
    authorId: "u1",
    createdAt: "1 小时前",
    content: "职位关键词这一点很有用，我之前私信太像模板了，准备改成按采购场景分组。"
  },
  {
    id: "c2",
    postId: "p1",
    authorId: "u5",
    createdAt: "38 分钟前",
    content: "可以把触发点字段放进 CRM，后续跟进时就不会每次重新查资料。"
  },
  {
    id: "c3",
    postId: "p2",
    authorId: "u3",
    createdAt: "2 小时前",
    content: "长尾词加国家市场确实更接近采购意图，B2B 不一定要追求大流量。"
  },
  {
    id: "c4",
    postId: "p1",
    authorId: "u2",
    createdAt: "12 分钟前",
    content: "我会在内容发布后再做一次互动触达，单纯加好友转化会比较硬。"
  }
];

export const pendingReviews = [
  { id: "r1", type: "帖子", title: "供应链资源互换帖", reason: "疑似广告引流", createdAt: "今天 11:20" },
  { id: "r2", type: "评论", title: "报价模板索取", reason: "包含外部联系方式", createdAt: "今天 09:45" },
  { id: "r3", type: "用户", title: "未认证服务商账号", reason: "简介含夸大宣传", createdAt: "昨天 21:10" }
];

export function getUser(id: string) {
  return users.find((user) => user.id === id) ?? users[0];
}

export function getPost(id: string) {
  return posts.find((post) => post.id === id) ?? posts[0];
}

export function getPostComments(postId: string) {
  return comments.filter((comment) => comment.postId === postId);
}
