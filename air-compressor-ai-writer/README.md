# air-compressor-ai-writer

本项目是一个本地运行并可部署为内部网站的 AI 空压机文章创作工具。当前流程已简化为：上传资料后系统自动解析并生成后台知识库，用户选择创作参数后生成选题、写作方案和文章，并支持 Markdown、TXT、Word 下载、文章质检、AI 二次优化、最近生成历史和粗略费用估算。

## 安装依赖

进入项目目录：

```bash
cd air-compressor-ai-writer
```

复制环境变量示例文件：

```bash
copy .env.example .env
```

如果使用 macOS 或 Linux：

```bash
cp .env.example .env
```

然后打开 `.env`，填写自己的 API Key。默认推荐使用 DeepSeek：

```text
AI_PROVIDER=deepseek

DEEPSEEK_API_KEY=你的DeepSeek_API_Key
DEEPSEEK_MODEL=deepseek-v4-flash
DEEPSEEK_BASE_URL=https://api.deepseek.com

OPENAI_API_KEY=
OPENAI_MODEL=gpt-4o-mini
OPENAI_BASE_URL=https://api.openai.com/v1

AI_TIMEOUT=120
DEBUG_MODE=false
```

DeepSeek 使用 OpenAI-compatible API，因此项目复用 `openai` Python SDK 调用。OpenAI 可作为备用供应商，但 DeepSeek 和 OpenAI 分别需要自己的 API Key 和额度。ChatGPT Plus 订阅不能抵扣 OpenAI API 用量。

安装依赖：

```bash
pip install -r requirements.txt
```

## 运行项目

```bash
streamlit run app.py
```

运行后，浏览器会打开本地 Streamlit 页面。

## 部署为内部工具网站

本项目可以部署到 Streamlit Community Cloud 或类似云平台，供公司内部人员通过网址访问。

### 本地运行

1. 复制环境变量示例：

```bash
copy .env.example .env
```

macOS 或 Linux：

```bash
cp .env.example .env
```

2. 在 `.env` 中配置：

```text
APP_PASSWORD=你的内部访问密码
AI_PROVIDER=deepseek
DEEPSEEK_API_KEY=你的DeepSeek_API_Key
DEEPSEEK_MODEL=deepseek-v4-flash
DEEPSEEK_BASE_URL=https://api.deepseek.com
OPENAI_API_KEY=
OPENAI_MODEL=gpt-4o-mini
OPENAI_BASE_URL=https://api.openai.com/v1
AI_TIMEOUT=120
DEBUG_MODE=false
```

3. 安装依赖并运行：

```bash
pip install -r requirements.txt
streamlit run app.py
```

不要把 `.env` 上传到 GitHub；`.gitignore` 已默认忽略 `.env`、上传资料、知识库和输出内容。

### Streamlit Community Cloud 部署

1. 将项目代码推送到 GitHub，但不要提交 `.env`。
2. 在 Streamlit Community Cloud 新建 App，选择仓库、分支和入口文件 `app.py`。
3. 在 App 的 Secrets 中配置环境变量，例如：

```toml
APP_PASSWORD = "你的内部访问密码"
AI_PROVIDER = "deepseek"
DEEPSEEK_API_KEY = "你的DeepSeek_API_Key"
DEEPSEEK_MODEL = "deepseek-v4-flash"
DEEPSEEK_BASE_URL = "https://api.deepseek.com"
OPENAI_API_KEY = ""
OPENAI_MODEL = "gpt-4o-mini"
OPENAI_BASE_URL = "https://api.openai.com/v1"
AI_TIMEOUT = "120"
DEBUG_MODE = "false"
```

4. 首次部署后打开网址，先测试访问密码是否生效。
5. 上传一份非敏感测试资料，验证解析、后台知识库、选题、写作方案和文章生成流程。
6. 如果 AI 调用失败，检查对应供应商的 API Key、额度、base_url、网络和模型名称。

DeepSeek 和 OpenAI 分别需要自己的 API Key 和额度。ChatGPT Plus 订阅不能抵扣 OpenAI API 用量。

## 使用上传功能

1. 在页面中点击上传组件。
2. 选择一个支持的文件：`PDF`、`PPTX`、`DOCX` 或 `XLSX`。
3. 系统会自动保存原始文件：
   - PDF 保存到 `uploads/pdf/`
   - PPTX 保存到 `uploads/ppt/`
   - DOCX 保存到 `uploads/word/`
   - XLSX 保存到 `uploads/excel/`
4. 系统会解析文件中的文字内容，并在后台生成内部知识库。
5. 解析后的文字会保存到 `knowledge_base/extracted_text/`，文件格式为 `.txt`。
6. 内部知识库会保存到 `knowledge_base/structured/`，普通用户无需操作；如需调试，可展开“查看内部知识库调试信息”。
7. 在“文章创作设置”区域选择发布平台、目标客户、文章目的、文章风格、AI 供应商和模型。
8. 选择“选题风格”和“随机度”，点击“生成文章选题”。系统会优先调用 AI 生成候选选题，再进行标题去重、类型筛选和重复控制，并保存到 `outputs/topics/`。
9. 生成选题后，可以直接从“选题 1-10”的下拉框中选择标题，也可以在“当前文章标题”输入框中手动修改标题。
10. 点击“生成写作方案”，系统会生成合并了原文章策划和文章大纲的写作方案，并保存到 `outputs/plans/`。
11. 点击“生成文章”，系统会根据写作方案调用所选 AI 供应商生成文章，并保存 Markdown、TXT、Word 和 JSON 到 `outputs/articles/`。
12. 如果 API 不可用、额度不足或网络失败，可以点击“使用本地模板兜底生成”。兜底生成质量低于 AI 文章，但同样支持 Markdown、TXT、Word 下载。
13. 点击“文章质检”，系统会用规则检查文章标题、小标题、提示词痕迹、重复段落、知识库引用和事实风险，并保存 JSON 到 `outputs/reviews/`。
14. 点击“AI 优化文章”，系统会调用 AI 对当前文章二次编辑，并保存 Markdown 和 JSON 到 `outputs/optimized/`。
15. 页面会显示最近生成文章历史和 Token / 费用粗略估算。

多平台版本功能已取消。如果需要其他平台版本，请重新选择“发布平台”后再次点击“生成文章”。

## 当前使用流程

1. 打开网站并输入内部访问密码。
2. 上传产品资料、培训资料或公开内容资料。
3. 系统自动解析资料并生成内部知识库。
4. 选择发布平台、目标客户、文章目的、文章风格。
5. 生成文章选题。
6. 从“选题 1-10”的下拉框中选择标题，或在“当前文章标题”输入框中手动修改。
7. 生成写作方案。
8. 生成文章。
9. 下载 Markdown / TXT / Word。
10. 在历史记录中查看最近生成内容。

说明：

- 结构化知识库是后台步骤，普通用户无需操作。
- 写作方案已经合并了原来的文章策划和文章大纲。
- 云端历史记录保存在 Streamlit 会话中，可能因重启或重新部署丢失。
- Token 和费用为粗略估算，实际以 DeepSeek 或 OpenAI 平台账单为准。

## 项目结构

```text
air-compressor-ai-writer/
├── app.py
├── requirements.txt
├── README.md
├── uploads/
│   ├── pdf/
│   ├── ppt/
│   ├── word/
│   └── excel/
├── knowledge_base/
│   ├── extracted_text/
│   └── structured/
├── utils/
│   ├── __init__.py
│   ├── file_parser.py
│   ├── knowledge_extractor.py
│   ├── article_generator.py
│   ├── ai_writer.py
│   ├── article_reviewer.py
│   └── planning_agent.py
└── outputs/
    ├── topics/
    ├── plans/
    ├── articles/
    ├── reviews/
    └── optimized/
```

## 文件说明

- `app.py`：Streamlit 网页入口，负责文件上传、原始文件保存、调用解析函数、页面展示和解析文本保存。
- `utils/file_parser.py`：文件解析模块，包含 PDF、PPTX、DOCX、XLSX 的解析函数和统一入口 `parse_file()`。
- `utils/knowledge_extractor.py`：结构化知识抽取模块，包含统一入口 `extract_knowledge()`，会提取资料重点、客户问题、常见误区和选题种子等字段。
- `utils/article_generator.py`：文章选题和本地模板兜底生成模块，包含 `generate_article_topics()` 和 `generate_full_article()`。选题生成优先使用 AI 候选，再进行去重和分类筛选。
- `utils/ai_writer.py`：AI 写作模块，包含 `generate_article_with_ai()`，优先基于写作方案生成文章，支持 DeepSeek 和 OpenAI。DeepSeek 通过 OpenAI-compatible API 调用，默认模型为 `deepseek-v4-flash`。
- `utils/article_reviewer.py`：文章质检、AI 二次优化和多平台改写模块，包含 `review_article()`、`optimize_article_with_ai()` 和 `generate_platform_versions()`。
- `utils/planning_agent.py`：写作方案 Agent 模块，合并原来的文章策划和文章大纲，生成目标读者、核心角度、文章主观点、文章结构、风险边界和 CTA 策略。
- `utils/__init__.py`：工具包初始化文件。
- `requirements.txt`：项目依赖列表。
- `.env.example`：环境变量示例文件。复制为 `.env` 后填写自己的 `OPENAI_API_KEY`。
- `uploads/`：保存用户上传的原始资料文件。
- `knowledge_base/extracted_text/`：保存解析后的 `.txt` 文本文件。
- `knowledge_base/structured/`：保存结构化后的 `.json` 知识库文件。
- `outputs/topics/`：保存生成的文章选题 JSON 文件，命名格式为 `时间戳_topics.json`。
- `outputs/plans/`：保存写作方案，命名格式为 `时间戳_供应商_模型_writing_plan.json`。
- `outputs/articles/`：保存生成的文章文件。AI 文章包含 `时间戳_供应商_模型_article.md`、`.txt`、`.docx` 和 `.json`；本地模板兜底文章包含 `时间戳_template_article.md`、`.txt`、`.docx` 和 `.json`。
- `outputs/reviews/`：保存文章质检结果，命名格式为 `时间戳_review.json`。
- `outputs/optimized/`：保存 AI 二次优化文章，包含 `时间戳_optimized.md` 和 `时间戳_optimized.json`。
