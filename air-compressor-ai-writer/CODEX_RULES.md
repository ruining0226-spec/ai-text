# Codex 执行规则

## 一、每次任务前必须读取

每次修改项目之前，请先读取：

1. PROJECT_CONTEXT.md
2. CODEX_RULES.md
3. prompts/ 当前任务文件

## 二、每次任务要记录提示词

每次执行较大的项目修改前，请在 prompts/ 文件夹中新建一个 Markdown 文件记录任务。

文件名格式：

YYYYMMDD_task_name.md

内容包括：

- 任务标题
- 原始用户需求
- Codex 理解后的任务目标
- 修改范围
- 不允许破坏的功能
- 实际修改文件
- 测试方式
- Git 提交建议

## 三、不要记录敏感信息

不要把以下内容写入 prompts：

- API Key
- APP_PASSWORD
- .env 内容
- 客户合同
- 报价单
- 客户名单
- 个人隐私信息

## 四、Git 提交规则

当前 GitHub 主仓库是：

ruining0226-spec/ai-text

当前项目位于：

air-compressor-ai-writer/

ai-text 是多项目总仓库。每次提交时，只提交 air-compressor-ai-writer 项目相关文件，不要影响其他项目。

优先使用：

git add air-compressor-ai-writer/

或者精确添加具体文件。

不要默认使用 git add .，除非确认只在当前项目目录内，且没有敏感文件。

## 五、项目保护规则

不要破坏：

1. APP_PASSWORD 登录
2. Streamlit Cloud 部署
3. DeepSeek / OpenAI 调用
4. 上传资料和文件解析
5. 自动生成内部知识库
6. 文章选题
7. 写作方案
8. 生成文章
9. Markdown / TXT / Word 下载
10. 历史记录
11. Token 和费用估算