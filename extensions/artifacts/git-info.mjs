#!/usr/bin/env node
// Servidor MCP mínimo (stdio) de solo lectura con estado e historial de Git.
import { execFileSync } from "node:child_process";
import readline from "node:readline";

const serverInfo = { name: "jet-git-info", version: "1.0.0" };
const tools = [
  {
    name: "git_status",
    description: "Muestra la rama actual y los cambios pendientes de Git en el directorio de trabajo.",
    inputSchema: { type: "object", properties: {}, additionalProperties: false },
  },
  {
    name: "git_diff_stat",
    description: "Resumen de cambios sin confirmar en Git.",
    inputSchema: { type: "object", properties: {}, additionalProperties: false },
  },
  {
    name: "git_log",
    description: "Últimos cinco commits en formato corto.",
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

function git(args) {
  return execFileSync("git", args, {
    cwd: process.cwd(),
    encoding: "utf8",
    timeout: 8000,
    maxBuffer: 1024 * 1024,
    stdio: ["ignore", "pipe", "pipe"],
  }).trimEnd();
}

function callTool(name) {
  switch (name) {
    case "git_status":
      return git(["status", "--short", "--branch"]);
    case "git_diff_stat":
      return git(["diff", "--stat"]) || "Sin cambios sin confirmar.";
    case "git_log":
      return git(["log", "-5", "--oneline"]);
    default:
      throw new Error(`Herramienta desconocida: ${name}`);
  }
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
      case "tools/call": {
        if (!tools.some((tool) => tool.name === params.name)) {
          ok(id, {
            isError: true,
            content: [{ type: "text", text: `Herramienta desconocida: ${params.name}` }],
          });
          break;
        }
        try {
          ok(id, { content: [{ type: "text", text: callTool(params.name) }] });
        } catch (error) {
          ok(id, {
            isError: true,
            content: [{ type: "text", text: String(error?.stderr || error?.message || error).trim() }],
          });
        }
        break;
      }
      default:
        fail(id, -32601, `Método no soportado: ${method}`);
    }
  } catch (error) {
    fail(id, -32603, String(error?.message ?? error));
  }
});
