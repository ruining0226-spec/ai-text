export type UserRole =
  | "外贸新人"
  | "工厂业务员"
  | "外贸运营"
  | "SOHO"
  | "独立站卖家"
  | "外贸服务商"
  | "管理员";

export type User = {
  id: string;
  name: string;
  handle: string;
  role: UserRole;
  avatar: string;
  bio: string;
  location: string;
  company: string;
  industry: string;
  tradeYears: number;
  followers: number;
  following: number;
};

export type Topic = {
  id: string;
  name: string;
  description: string;
  posts: number;
  heat: number;
  trend: "up" | "steady";
};

export type Post = {
  id: string;
  authorId: string;
  title: string;
  createdAt: string;
  content: string;
  image?: string;
  topics: string[];
  likes: number;
  comments: number;
  saves: number;
};

export type Comment = {
  id: string;
  postId: string;
  authorId: string;
  createdAt: string;
  content: string;
};
