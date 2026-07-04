# AI Air Compressor Projects

这个仓库用于集中保存空压机内容、图片生成和外贸社区相关项目代码。仓库只应该提交业务源码、配置示例和说明文档，不提交本地密钥、依赖目录、构建产物、上传资料或生成文件。

## 包含项目

### air-compressor-ai-writer

基于 Streamlit 的空压机 AI 文章创作工具。支持上传资料、解析知识库、生成选题、写作方案、文章、质检和优化。

主要入口：

- `air-compressor-ai-writer/app.py`
- `air-compressor-ai-writer/requirements.txt`
- `air-compressor-ai-writer/.env.example`

### air-compressor-image-workflow

基于 Next.js、TypeScript 和 Tailwind CSS 的空压机场景化图片批量生成工作流。支持上传产品图和场景图、生成 Prompt、Mock 回退，以及服务端调用豆包 / 火山方舟图片生成 API。

主要入口：

- `air-compressor-image-workflow/app/`
- `air-compressor-image-workflow/components/`
- `air-compressor-image-workflow/package.json`

### foreign-trade-forum

基于 Next.js、TypeScript 和 Tailwind CSS 的中文外贸交流社区原型，包含首页信息流、登录注册、发帖、帖子详情、用户主页、话题、搜索和管理后台页面。

主要入口：

- `foreign-trade-forum/src/`
- `foreign-trade-forum/supabase-schema.sql`
- `foreign-trade-forum/package.json`

### agents

用于保存后续 Agent 配置、提示词或协作脚本。当前如无内容，可保留为空目录或使用 `.gitkeep` 占位。

## 不应上传的内容

以下内容已在根目录 `.gitignore` 中排除：

- `.env`、`.env.local`、`.env.*` 等真实环境变量文件
- `node_modules/`、`venv/`、`.venv/`
- `__pycache__/`、`*.pyc`
- `.next/`、`dist/`、`build/`、`out/`
- `uploads/`、`outputs/`、`knowledge_base/`
- 生成的 Excel、PDF、PPT、Word、图片、视频、压缩包和大体积素材
- 临时测试文件，例如 `Untitled-*.py`、`tmp/`、`temp/`

如果确实需要提交图片或文档素材，请先确认没有客户资料、密钥、账号、内部价格或其他敏感信息，再从 `.gitignore` 中做精确例外。

## 在另一台电脑拉取和运行

先安装基础环境：

- Git
- Node.js 18 或更高版本
- Python 3.10 或更高版本

克隆仓库：

```bash
git clone <你的 GitHub 仓库地址>
cd <仓库目录>
```

运行文章创作工具：

```bash
cd air-compressor-ai-writer
python -m venv venv
venv\Scripts\activate
pip install -r requirements.txt
copy .env.example .env
streamlit run app.py
```

在 macOS 或 Linux 上：

```bash
cd air-compressor-ai-writer
python3 -m venv venv
source venv/bin/activate
pip install -r requirements.txt
cp .env.example .env
streamlit run app.py
```

运行图片生成工作流：

```bash
cd air-compressor-image-workflow
npm install
npm run dev
```

如需调用真实豆包 / 火山方舟接口，请在本地创建 `.env.local` 并填写：

```text
DOUBAO_API_KEY=你的服务端 API Key
DOUBAO_BASE_URL=https://ark.cn-beijing.volces.com/api/v3
DOUBAO_IMAGE_MODEL=doubao-seedream-5-0-260128
```

运行外贸论坛原型：

```bash
cd foreign-trade-forum
npm install
npm run dev
```

如需连接 Supabase，请复制示例环境变量文件：

```bash
copy .env.local.example .env.local
```

然后填写自己的 Supabase Project URL 和 anon key。

## 安全提醒

提交前请执行：

```bash
git status --short
git diff --cached
```

确认没有 `.env`、`.env.local`、`node_modules/`、`.next/`、上传资料、生成文件或大体积素材进入暂存区。

