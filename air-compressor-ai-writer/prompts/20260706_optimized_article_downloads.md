# 任务标题

AI 优化文章增加优化版下载功能

# 原始用户需求

在“AI 优化文章”成功生成优化后的文章后，在优化后的文章预览下方增加优化版 Markdown、TXT、Word 下载按钮。优化版文章导出到 `outputs/articles/`，并保存到指定 session state。

# Codex 理解后的任务目标

复用现有导出能力，为优化后的 Markdown 正文生成 `.md`、`.txt`、`.docx` 三种文件，写入 `st.session_state["optimized_article_markdown"]` 和 `st.session_state["optimized_article_exports"]`，并在优化文章预览下方提供明确带“优化版”的下载按钮。

# 修改范围

- `app.py`
- `utils/export_utils.py`
- `prompts/20260706_optimized_article_downloads.md`

# 不允许破坏的功能

- APP_PASSWORD 登录
- Streamlit Cloud 部署
- DeepSeek / OpenAI 调用
- 上传资料和文件解析
- 自动生成内部知识库
- 文章选题
- 写作方案
- 生成文章
- 原文章 Markdown / TXT / Word 下载
- 历史记录
- Token 和费用估算

# 实际修改文件

- `app.py`
- `utils/export_utils.py`
- `prompts/20260706_optimized_article_downloads.md`

# 测试方式

- `python -m py_compile app.py`
- `python -m py_compile utils/export_utils.py`

# Git 提交建议

只提交 `air-compressor-ai-writer/` 项目相关文件。提交前确认不要提交 `.env`、`uploads/`、`outputs/`、`knowledge_base/` 或任何敏感信息。
