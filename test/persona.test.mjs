// 人格提示词纯函数与真实 MCP 子进程协议。
import test from 'node:test';
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import readline from 'node:readline';
import { fileURLToPath } from 'node:url';
import { buildIdentity } from '../prompt.mjs';

const SERVER = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'server.mjs');

async function fixture() {
  const root = await fs.mkdtemp(path.join(os.tmpdir(), 'agent-persona-'));
  const memberDir = path.join(root, 'member');
  await fs.mkdir(path.join(memberDir, 'memory'), { recursive: true });
  return { root, memberDir };
}

test('buildIdentity：拼接 persona.md 与 memory/core.md，空目录返回空串', async () => {
  const { root, memberDir } = await fixture();
  try {
    assert.equal(buildIdentity({ memberDir }), '');
    await fs.writeFile(path.join(root, 'ignored.md'), 'x', 'utf8');
    await fs.writeFile(path.join(memberDir, 'persona.md'), '你是一个测试委员。\n', 'utf8');
    await fs.writeFile(path.join(memberDir, 'memory', 'core.md'), '核心记忆：只说真话。\n', 'utf8');
    const text = buildIdentity({ memberDir });
    assert.equal(text, '你是一个测试委员。\n\n长期记忆（核心）：\n核心记忆：只说真话。');
    assert.equal(buildIdentity({ memberDir: '' }), '');
  } finally {
    await fs.rm(root, { recursive: true, force: true });
  }
});

test('MCP：initialize、tools/list 与 identity 调用走真实子进程', async () => {
  const { root, memberDir } = await fixture();
  await fs.writeFile(path.join(memberDir, 'persona.md'), '人格正文', 'utf8');
  await fs.writeFile(path.join(memberDir, 'memory', 'core.md'), '核心记忆正文', 'utf8');
  const context = Buffer.from(JSON.stringify({ memberDir }), 'utf8').toString('base64');
  const child = spawn(process.execPath, [SERVER, '--context', context], { stdio: ['pipe', 'pipe', 'pipe'], windowsHide: true });
  const rl = readline.createInterface({ input: child.stdout });
  const pending = new Map();
  let id = 0;
  rl.on('line', (line) => {
    let msg;
    try { msg = JSON.parse(line); } catch { return; }
    const waiter = pending.get(msg.id);
    if (waiter) { pending.delete(msg.id); waiter(msg); }
  });
  const request = (method, params) => new Promise((resolve, reject) => {
    const current = ++id;
    const timer = setTimeout(() => { pending.delete(current); reject(new Error('超时：' + method)); }, 8000);
    pending.set(current, (msg) => { clearTimeout(timer); resolve(msg); });
    child.stdin.write(`${JSON.stringify({ jsonrpc: '2.0', id: current, method, params })}\n`);
  });
  try {
    const init = await request('initialize', { protocolVersion: '2024-11-05' });
    assert.equal(init.result.serverInfo.name, 'persona');
    const list = await request('tools/list', {});
    assert.deepEqual(list.result.tools.map((tool) => tool.name), ['identity']);
    const call = await request('tools/call', { name: 'identity', arguments: {} });
    assert.equal(call.result.content[0].text, '人格正文\n\n长期记忆（核心）：\n核心记忆正文');
    const unknown = await request('tools/call', { name: 'nope', arguments: {} });
    assert.equal(unknown.error.code, -32602);
    assert.match(unknown.error.message, /unknown tool/);
  } finally {
    rl.close();
    try { child.stdin.end(); } catch { /* 已退出 */ }
    try { child.kill(); } catch { /* 已退出 */ }
    if (child.exitCode === null) {
      await Promise.race([
        new Promise((resolve) => child.once('exit', resolve)),
        new Promise((resolve) => setTimeout(resolve, 1000)),
      ]);
    }
    await fs.rm(root, { recursive: true, force: true });
  }
});
