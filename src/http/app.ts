import { createReadStream } from "node:fs";
import { stat } from "node:fs/promises";
import type { IncomingMessage, ServerResponse } from "node:http";
import { extname, join, normalize, resolve } from "node:path";
import { type ReportInput, ReportValidationError } from "../domain/report.js";
import type { MemoryReportStore } from "../store/memoryStore.js";

type AppOptions = {
  publicDir?: string;
};

type JsonObject = Record<string, unknown>;

const MIME_TYPES: Record<string, string> = {
  ".css": "text/css; charset=utf-8",
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
};

export function createRequestHandler(
  store: MemoryReportStore,
  options: AppOptions = {},
) {
  return async (request: IncomingMessage, response: ServerResponse) => {
    try {
      await handleRequest(request, response, store, options);
    } catch (error) {
      if (error instanceof ReportValidationError) {
        writeJson(response, 400, { error: error.message });
        return;
      }

      if (error instanceof SyntaxError) {
        writeJson(response, 400, { error: "invalid JSON" });
        return;
      }

      writeJson(response, 500, { error: "internal server error" });
    }
  };
}

async function handleRequest(
  request: IncomingMessage,
  response: ServerResponse,
  store: MemoryReportStore,
  options: AppOptions,
): Promise<void> {
  const url = new URL(request.url ?? "/", "http://localhost");
  const segments = url.pathname.split("/").filter(Boolean);

  if (segments[0] === "api" && segments[1] === "reports") {
    if (segments.length > 3) {
      writeJson(response, 404, { error: "not found" });
      return;
    }

    await handleReportsApi(request, response, store, url, segments[2]);
    return;
  }

  await serveStatic(response, url.pathname, options.publicDir);
}

async function handleReportsApi(
  request: IncomingMessage,
  response: ServerResponse,
  store: MemoryReportStore,
  url: URL,
  id?: string,
): Promise<void> {
  const method = request.method ?? "GET";

  if (method === "GET" && !id) {
    writeJson(
      response,
      200,
      store.list(url.searchParams.get("author") ?? undefined),
    );
    return;
  }

  if (method === "GET" && id) {
    const report = store.get(decodeURIComponent(id));
    if (!report) {
      writeJson(response, 404, { error: "report not found" });
      return;
    }
    writeJson(response, 200, report);
    return;
  }

  if (method === "POST" && !id) {
    const report = store.create(toReportInput(await readJson(request)));
    writeJson(response, 201, report);
    return;
  }

  if (method === "PUT" && id) {
    const report = store.update(
      decodeURIComponent(id),
      toReportInput(await readJson(request)),
    );
    if (!report) {
      writeJson(response, 404, { error: "report not found" });
      return;
    }
    writeJson(response, 200, report);
    return;
  }

  if (method === "DELETE" && id) {
    const deleted = store.delete(decodeURIComponent(id));
    if (!deleted) {
      writeJson(response, 404, { error: "report not found" });
      return;
    }
    response.writeHead(204);
    response.end();
    return;
  }

  writeJson(response, 405, { error: "method not allowed" });
}

async function readJson(request: IncomingMessage): Promise<unknown> {
  const chunks: Buffer[] = [];

  for await (const chunk of request) {
    chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk));
  }

  const text = Buffer.concat(chunks).toString("utf-8");
  return text ? JSON.parse(text) : {};
}

function toReportInput(value: unknown): ReportInput {
  const payload: JsonObject =
    typeof value === "object" && value !== null ? (value as JsonObject) : {};

  return {
    author: typeof payload.author === "string" ? payload.author : "",
    week: typeof payload.week === "string" ? payload.week : "",
    done: typeof payload.done === "string" ? payload.done : "",
    nextPlan: typeof payload.nextPlan === "string" ? payload.nextPlan : "",
    risk: typeof payload.risk === "string" ? payload.risk : "",
  };
}

function writeJson(
  response: ServerResponse,
  statusCode: number,
  payload: unknown,
): void {
  response.writeHead(statusCode, {
    "content-type": "application/json; charset=utf-8",
  });
  response.end(JSON.stringify(payload));
}

async function serveStatic(
  response: ServerResponse,
  pathname: string,
  publicDir?: string,
): Promise<void> {
  if (!publicDir) {
    writeJson(response, 404, { error: "not found" });
    return;
  }

  const root = resolve(publicDir);
  const requested = pathname === "/" ? "/index.html" : pathname;
  const normalized = normalize(decodeURIComponent(requested)).replace(
    /^(\.\.[/\\])+/,
    "",
  );
  const filePath = resolve(join(root, normalized));

  if (!filePath.startsWith(root)) {
    writeJson(response, 403, { error: "forbidden" });
    return;
  }

  try {
    const info = await stat(filePath);
    if (!info.isFile()) {
      writeJson(response, 404, { error: "not found" });
      return;
    }

    response.writeHead(200, {
      "content-type":
        MIME_TYPES[extname(filePath)] ?? "application/octet-stream",
    });
    createReadStream(filePath).pipe(response);
  } catch {
    writeJson(response, 404, { error: "not found" });
  }
}
