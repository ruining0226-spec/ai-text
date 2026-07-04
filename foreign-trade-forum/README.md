# foreign-trade-forum

中文外贸交流社区网站第一阶段原型。当前版本使用 Next.js、TypeScript 和 Tailwind CSS 构建静态页面与基础组件，数据来自本地 mock，暂未连接 Supabase。

## 运行项目

```bash
cd foreign-trade-forum
npm install
npm run dev
```

打开 http://localhost:3000 查看页面。

## 页面

- `/` 首页信息流
- `/login` 登录页
- `/register` 注册页
- `/post/create` 发布页
- `/post/[id]` 帖子详情页
- `/user/[id]` 用户主页
- `/topics` 话题页
- `/search` 搜索页
- `/admin` 管理后台

## 后续接入 Supabase 建议

- 在 `src/types` 中扩展数据库实体类型。
- 新增 `src/lib/supabase/client.ts` 和 `src/lib/supabase/server.ts`。
- 将 `src/data/mock.ts` 的读取替换为 Supabase query。
- 使用 Supabase Auth 处理登录、注册和用户资料。
- 使用 Supabase Storage 存储头像和帖子图片。
