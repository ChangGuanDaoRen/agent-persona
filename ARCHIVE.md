# 归档核对表（agent-persona）

状态：**Deprecated / 逻辑归档**（2026-12-16 复核）。组装逻辑已迁入 my-agent；人格数据继续有效并保留在原委员目录；不再新增功能、不再作为运行时依赖，不删除远程仓库。

## 模块逐项核对

| 原模块 / 能力 | 判断 | 现位置 / 说明 |
|---|---|---|
| `prompt.mjs` `buildIdentity({ memberDir })` | 已迁移 | `my-agent/kernel/prompt/persona.mjs`；保留读取顺序、文本拼接、空文件/缺文件返回空串、不写占位内容的语义 |
| `server.mjs` `identity` MCP 工具 | 不再需要 | my-agent Prompt Composer 每轮直接调用本模块读取，不再启动 persona MCP；旧 `persona` 配置键运行时忽略 |
| 人格与核心记忆数据 | 保留，有效 | 仍是各委员 `<memberDir>/persona.md` 与 `<memberDir>/memory/core.md`，格式未改、未迁移文件、未删除任何数据 |
| 其它 agent 仅需读取组装逻辑的调用 | 已迁移 | 可直接读 my-agent `kernel/prompt/persona.mjs` 的 `buildIdentity`；不需要经过 MCP |
| `server.mjs` stdio 协议壳 | 不再需要 | 无活跃能力，仅保留供历史测试/追溯 |

## 数据与兼容

- 人格格式保持 Markdown 原文；核心记忆保持 Markdown 原文，追加/确认流程未变。
- 旧成员配置里的 `persona` MCP 键在 my-agent 读取时被过滤；不删除盘上旧配置。
- 原始备份在 `C:/central/temp/arch-refactor-20261216/backups/`；远程仓库不删除、不擅自 Archive。
- 验证：`npm test` 保留历史 2 项测试；my-agent Prompt 测试覆盖人格/核心记忆组装。
