# AGENTS.md — agent-persona（已弃用）

> **2026-12-16 起本项目已弃用。** 职责已并入 my-agent `kernel/prompt/persona.mjs`；不再新增功能，不再作为其他项目的运行时依赖。保留历史代码与测试供追溯，详见 README。

---

# 原 AGENTS：agent-persona

独立的人格与核心记忆 MCP 项目，给多个 agent 共用；不依赖 my-agent。

## 硬约束

- 零第三方依赖，只用 Node 原生模块，ES Modules（`.mjs`）。
- 只读：只读取委员目录下的 `persona.md` 与 `memory/core.md`，不写文件、不改记忆。
- 空文件或空目录返回空串，不编造人格与记忆。
- 上下文由调用方通过 `--context <base64(JSON)>` 传入（`memberDir`）；不要把本机绝对路径写死在代码里。
- 改动必须跑 `npm test`，新增行为配回归测试。

## 布局

| 文件 | 职责 |
|---|---|
| `server.mjs` | MCP stdio 服务：`identity` 工具 |
| `prompt.mjs` | 纯函数 `buildIdentity({ memberDir })` |
| `test/` | 纯函数与真实子进程协议测试 |
| `README.md` | 多 agent 接入、上下文格式、边界、更新与卸载 |
