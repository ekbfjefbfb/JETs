#!/usr/bin/env node
// Servidor MCP mínimo (stdio) que expone datos básicos del sistema local.
import os from "node:os";
import readline from "node:readline";

const serverInfo = { name: "jet-system-info", version: "1.0.0" };
const tools = [
  {
    name: "system_info",
    description: "Devuelve plataforma, arquitectura, CPU, memoria y uptime del equipo local.",
    inputSchema: { type: "object", properties: {}, additionalProperties: false },
  },
];

function send(payload) {
  process.stdout.write(`${JSON.stringify(payload)}\n`);
}

function ok(id, result) {
  send({ jsonrpc: "2.0", id, result });
}

function fail(id, code, message) {
  send({ jsonrpc: "2.0", id, error: { code, message } });
}

function systemInfo() {
  const cpus = os.cpus();
  return JSON.stringify(
    {
      platform: os.platform(),
      release: os.release(),
      arch: os.arch(),
      cpus: cpus.length,
      cpu_model: cpus[0]?.model?.trim() ?? "desconocido",
      memory_total_mb: Math.round(os.totalmem() / 1048576),
      memory_free_mb: Math.round(os.freemem() / 1048576),
      uptime_seconds: Math.round(os.uptime()),
      load_average: os.loadavg().map((value) => Math.round(value * 100) / 100),
    },
    null,
    2,
  );
}

const rl = readline.createInterface({ input: process.stdin, crlfDelay: Infinity });
rl.on("line", (line) => {
  const raw = line.trim();
  if (!raw) return;
  let message;
  try {
    message = JSON.parse(raw);
  } catch {
    return;
  }
  if (message === null || typeof message !== "object" || !("id" in message)) return;
  const { id, method, params = {} } = message;
  try {
    switch (method) {
      case "initialize":
        ok(id, {
          protocolVersion: params.protocolVersion ?? "2024-11-05",
          capabilities: { tools: {} },
          serverInfo,
        });
        break;
      case "ping":
        ok(id, {});
        break;
      case "tools/list":
        ok(id, { tools });
        break;
      case "tools/call":
        if (params.name !== "system_info") {
          ok(id, {
            isError: true,
            content: [{ type: "text", text: `Herramienta desconocida: ${params.name}` }],
          });
          break;
        }
        ok(id, { content: [{ type: "text", text: systemInfo() }] });
        break;
      default:
        fail(id, -32601, `Método no soportado: ${method}`);
    }
  } catch (error) {
    fail(id, -32603, String(error?.message ?? error));
  }
});
