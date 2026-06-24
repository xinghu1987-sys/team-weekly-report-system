import { randomUUID } from "node:crypto";
import { createServer } from "node:http";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { createRequestHandler } from "./http/app.js";
import { MemoryReportStore } from "./store/memoryStore.js";

const port = Number(process.env.PORT ?? 3000);
const currentDir = dirname(fileURLToPath(import.meta.url));
const publicDir = join(currentDir, "..", "public");

const store = new MemoryReportStore({
  createId: randomUUID,
  now: () => new Date(),
});

const server = createServer(createRequestHandler(store, { publicDir }));

server.listen(port, () => {
  console.log(
    `Team weekly report system listening on http://127.0.0.1:${port}`,
  );
});
