# 空压机场景化图片批量生成工作流

空压机场景化图片批量生成器：支持完整前端流程、Mock 回退，以及豆包 / 火山方舟图片生成 API 接入。

## 技术栈

- Next.js
- TypeScript
- Tailwind CSS
- App Router
- localStorage 历史记录

## 功能

- 上传 1-3 张产品图、1-5 张场景图并本地预览
- 选择行业场景、用途、设备类型、图片比例和生成数量
- 自动生成中文 Prompt、英文 Prompt 和负面提示词
- API 关闭时使用 Mock 模式，API 开启时调用豆包真实图片生成
- 当前模型固定为 Doubao-Seedream-5.0-lite
- 网格展示图片结果
- localStorage 保存最近 20 条生成历史，可展开查看 Prompt 和图片

## 运行

```bash
npm install
npm run dev
```

打开 http://localhost:3000 查看页面。

## 豆包图片生成配置

后端会从环境变量读取豆包配置，不会在前端暴露 API Key：

```bash
DOUBAO_API_KEY=你的服务端 API Key
DOUBAO_BASE_URL=https://ark.cn-beijing.volces.com/api/v3
DOUBAO_IMAGE_MODEL=doubao-seedream-5-0-260128
```

当前豆包请求封装在 `lib/doubaoImage.ts`，其中图片生成 payload 已单独隔离，后续可按火山方舟 Seedream 图片生成接口文档调整字段。
