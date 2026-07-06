# 项目上下文：空压机 AI 文章创作工具

## 一、项目目标

这是一个基于 Streamlit 的内部 AI 内容创作工具，用于将空压机产品资料、培训资料、PDF、PPT、Word、Excel 等内容转化为适合公众号、LinkedIn、独立站博客、短视频脚本的文章。

目标用户是公司内部运营、销售、外贸人员。

## 二、当前主仓库

以后统一使用 GitHub 仓库：

https://github.com/ruining0226-spec/ai-text

当前项目位于仓库子目录：

air-compressor-ai-writer/

提交代码时只提交 air-compressor-ai-writer 这个项目相关文件，不要影响 ai-text 仓库里的其他项目。

## 三、当前技术栈

- Python
- Streamlit
- DeepSeek API
- OpenAI-compatible SDK
- python-dotenv
- PyPDF2
- python-pptx
- python-docx
- openpyxl
- pandas

## 四、部署方式

项目部署在 Streamlit Cloud。

新 App 应使用：

Repository: ruining0226-spec/ai-text
Branch: main
Main file path: air-compressor-ai-writer/app.py

云端使用 Streamlit Secrets 配置：

- APP_PASSWORD
- AI_PROVIDER
- DEEPSEEK_API_KEY
- DEEPSEEK_MODEL
- DEEPSEEK_BASE_URL
- OPENAI_API_KEY
- OPENAI_MODEL
- OPENAI_BASE_URL
- AI_TIMEOUT

不要把 .env 或 API Key 写入代码，也不要提交到 GitHub。

## 五、当前已经实现的功能

1. APP_PASSWORD 内部访问密码
2. 文件上传
3. PDF / PPTX / DOCX / XLSX 解析
4. 上传资料后自动生成内部结构化知识库
5. 结构化知识库默认不展示，只作为后台数据
6. 文章选题生成
7. 文章选题增强：基于资料生成 topic_type、writing_angle、source_basis、conversion_potential 等字段
8. 文章选题去重
9. 选题下拉选择：用户可从选题 1-10 中选择标题
10. 当前文章标题可手动修改
11. 写作方案生成
12. 文章策划和文章大纲已经合并为“写作方案”
13. AI 生成文章
14. DeepSeek / OpenAI 供应商选择
15. DeepSeek 模型选择：deepseek-v4-flash / deepseek-v4-pro
16. 本地模板兜底生成
17. Markdown / TXT / Word 下载
18. 最近生成文章历史记录
19. Token 和费用估算
20. Streamlit Cloud 在线访问
21. AI 调用状态提示已统一为一行显示，不再同时出现 info 和 spinner

## 六、当前推荐用户流程

1. 打开网站并输入内部访问密码
2. 上传产品资料、培训资料或公开内容资料
3. 系统自动解析资料并生成内部知识库
4. 选择发布平台、目标客户、文章目的、文章风格
5. 生成文章选题
6. 从“选题 1-10”中选择标题，或手动修改标题
7. 生成写作方案
8. 生成文章
9. 下载 Markdown / TXT / Word
10. 查看历史记录和成本估算

## 七、重要状态变量

请优先使用：

- st.session_state["knowledge"]
- st.session_state["article_topics"]
- st.session_state["selected_topic_index"]
- st.session_state["selected_article_title"]
- st.session_state["writing_plan"]
- st.session_state["current_article_markdown"]
- st.session_state["current_article_result"]

旧变量 article_plan、article_outline 不应作为新流程核心。

## 八、重要约束

1. 不要上传 .env
2. 不要上传 uploads/
3. 不要上传 outputs/
4. 不要上传 knowledge_base/
5. 不要破坏 APP_PASSWORD 登录
6. 不要破坏 DeepSeek 调用
7. 不要破坏 Streamlit Cloud 部署
8. 不要把 API Key 写死到代码中
9. 不要恢复“生成结构化知识库”按钮
10. 不要恢复“生成文章策划”和“生成文章大纲”两个独立按钮
11. 写作方案是策划和大纲的合并版
12. 在 ai-text 总仓库中，只修改 air-compressor-ai-writer 项目，不要影响其他项目

## 九、近期待优化功能

1. 增加专家知识库 Excel
2. 增加客户痛点库
3. 增加行业应用场景库
4. 增加空压机改造案例库
5. 增加专家规则库
6. 让文章更像行业专家视角，更多结合客户痛点和应用案例

## 十、修改流程要求

每次修改前：

1. 先读取 PROJECT_CONTEXT.md
2. 再读取 prompts/当前任务.md
3. 先复述理解到的项目状态和本次任务
4. 再开始修改代码

每次修改后：

1. 说明修改了哪些文件
2. 说明如何本地测试
3. 运行 py_compile 或基本检查
4. 提交 Git 前提醒不要提交 .env
5. 在 ai-text 总仓库中，只提交 air-compressor-ai-writer 项目相关文件