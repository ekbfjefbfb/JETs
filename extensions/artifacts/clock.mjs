#!/usr/bin/env node
// Servidor MCP mínimo (stdio, JSON-RPC por líneas) con herramientas de hora.
import readline from "node:readline";

const serverInfo = { name: "jet-clock", version: "1.0.0" };
const tools = [
  {
    name: "current_time",
    description: "Devuelve la hora actual en ISO UTC y formateada (opcionalmente en una zona IANA).",
    inputSchema: {
      type: "object",
      properties: {
        timezone: {
          type: "string",
          description: "Zona horaria IANA, por ejemplo Europe/Madrid o America/Tegucigalpa.",
        },
      },
      additionalProperties: false,
    },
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

function currentTime(args) {
  const now = new Date();
  const requested = typeof args.timezone === "string" ? args.timezone.trim() : "";
  if (requested) {
    try {
      const local = new Intl.DateTimeFormat("es-ES", {
        dateStyle: "full",
        timeStyle: "long",
        timeZone: requested,
      }).format(now);
      return JSON.stringify({ iso: now.toISOString(), timezone: requested, local });
    } catch (error) {
      return { error: `Zona horaria inválida: ${requested} (${error.message})` };
    }
  }
  const timezone = Intl.DateTimeFormat().resolvedOptions().timeZone || "local";
  return JSON.stringify({
    iso: now.toISOString(),
    timezone,
    local: new Intl.DateTimeFormat("es-ES", {
      dateStyle: "full",
      timeStyle: "long",
      timeZone: timezone,
    }).format(now),
  });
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
        if (params.name !== "current_time") {
          ok(id, {
            isError: true,
            content: [{ type: "text", text: `Herramienta desconocida: ${params.name}` }],
          });
          break;
        }
        const value = currentTime(params.arguments ?? {});
        if (typeof value === "string") {
          ok(id, { content: [{ type: "text", text: value }] });
        } else {
          ok(id, { isError: true, content: [{ type: "text", text: value.error }] });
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
