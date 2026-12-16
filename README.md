# agent-persona（已弃用 / DEPRECATED）

> **2026-12-16 架构重构后本仓库已弃用。** 人格与核心记忆的组装已合并进 my-agent 的 Prompt Composer（`kernel/prompt/persona.mjs`，从委员目录读 `persona.md` 与 `memory/core.md`，保持原文本拼接语义与空文件处理）。my-agent 不再启动 `persona` MCP 子进程，也不再依赖本仓库；本仓库只保留历史实现与测试供追溯，不再新增功能。

## 归档核对表

逐模块迁移结论与人格数据保留说明见 [ARCHIVE.md](ARCHIVE.md)。结论：组装逻辑已迁入 `my-agent/kernel/prompt/persona.mjs`，原 `persona.md` 与 `memory/core.md` 数据格式与位置不变、未删除。

---

# 原 README：agent-persona

多 agent 共用的只读人格与核心记忆 MCP 服务（stdio，换行分帧 JSON-RPC 2.0）。

## 来源与维护

| 项 | 值 |
|---|---|
| 来源 | 自研；从 `C:\tools\my-agent\mcp\persona.mjs` 与 `persona-prompt.mjs` 外置独立项目 |
| 版本 | 0.1.0（Node.js >= 18，零第三方依赖） |
| 许可证 | 未声明许可证；对外复用前先加明确许可证 |
| 更新 | 改完 `server.mjs` / `prompt.mjs` 后在本目录跑 `npm test`；已连接的 agent 需重连 MCP |
| 卸载 | 从各 agent 的 MCP 配置里删掉 `persona` 条目并关闭对应进程；再删本目录 |

## 工具

| 工具 | 作用 | 只读 |
|---|---|---|
| `identity` | 返回该委员的人格（`persona.md`）与核心记忆（`memory/core.md`）拼成的文本 | 是 |

协议：`initialize` / `tools/list` / `tools/call`。服务端 `serverInfo.name` 保持 `persona`，工具前缀由客户端配置的服务器名决定（my-agent 用 `persona` 时为 `mcp__persona__*`）。

## 上下文参数

服务端启动时接受：

```text
node server.mjs --context <base64(JSON)>
```

JSON 字段：

| 字段 | 必填 | 说明 |
|---|---|---|
| `memberDir` | 是 | 该 agent/委员目录；读取 `<memberDir>/persona.md` 与 `<memberDir>/memory/core.md` |

缺文件或都为空时 `identity` 返回空串，不注入任何占位内容。

## 接入多个 agent

任何支持 stdio MCP 的客户端都可用，每个 agent 各起一个进程；服务无状态、只读。

- my-agent：`C:/tools/my-agent/data/mcp.json` 的 `persona` 条目设为 `command: node`、`args: ["C:/tools/agent-persona/server.mjs"]`、`contextArg: true`。
- 其它 agent：把 `--context <base64(JSON)>` 按自己的会话目录拼好后作为 MCP 启动参数，或直接调用导出的 `buildIdentity({ memberDir })`。

## 安全边界

- 只读两个固定相对路径的文件；不执行脚本、不写盘、不联网。
- 不把绝对路径拼进错误信息；读取失败按空处理（文件缺失即没有人格/核心记忆）。

## 测试

```bash
cd C:/tools/agent-persona
npm test
```

覆盖 `buildIdentity` 拼接与空目录行为，以及真实子进程的 `initialize` / `tools/list` / `identity` 调用。
