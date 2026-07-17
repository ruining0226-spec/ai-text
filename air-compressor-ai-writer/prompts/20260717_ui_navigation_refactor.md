# 任务标题

Streamlit 内容助手 UI 导航重构

# 原始用户需求

将当前单页空压机 AI 文章生成工具重构为左侧导航与页面模块结构。第一阶段实现首页、创建文章，知识库、我的文章、设置为占位页面；仅修改 UI 层，不修改 AI 调用、数据结构或指定的工具模块。

# Codex 理解后的任务目标

保留现有的资料上传、知识提取、选题、写作方案、文章生成、下载、质检、优化、历史与成本估算逻辑，将界面拆分为首页与创建文章页面。首页提供主题预填、开始创作及最近文章；创建文章按目标客户、内容用途、文章风格、开始生成文章四步呈现。

# 修改范围

- `app.py`（UI 布局与交互文案）
- `prompts/20260717_ui_navigation_refactor.md`（本任务记录）

# 不允许破坏的功能

- APP_PASSWORD 登录和 Streamlit Cloud 部署
- 文件上传、解析及自动知识库生成
- 文章选题、写作方案、AI 与本地模板文章生成
- DeepSeek / OpenAI 配置与调用
- Markdown / TXT / Word 下载、历史记录、Token 和费用估算
- 文章质检与 AI 优化

# 实际修改文件

- `app.py`
- `prompts/20260717_ui_navigation_refactor.md`

# 测试方式

- `python -m py_compile app.py`
- 本地运行 `streamlit run app.py`，验证导航和既有创作流程。

# Git 提交建议

仅提交当前项目相关的 `app.py` 与本任务记录。不要提交 `.env`、`uploads/`、`outputs/`、`knowledge_base/` 或敏感信息。
