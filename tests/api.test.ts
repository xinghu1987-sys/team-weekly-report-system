import assert from "node:assert/strict";
import { once } from "node:events";
import { createServer, type Server } from "node:http";
import type { AddressInfo } from "node:net";
import { afterEach, beforeEach, describe, it } from "node:test";
import { createRequestHandler } from "../src/http/app.js";
import { MemoryReportStore } from "../src/store/memoryStore.js";

let server: Server;
let baseUrl: string;

function createStore(): MemoryReportStore {
  let nextId = 1;

  return new MemoryReportStore({
    createId: () => `report-${nextId++}`,
    now: () => new Date("2026-06-24T10:00:00.000Z"),
  });
}

async function readJson(response: Response): Promise<unknown> {
  const text = await response.text();
  return text ? JSON.parse(text) : undefined;
}

beforeEach(async () => {
  server = createServer(createRequestHandler(createStore()));
  server.listen(0, "127.0.0.1");
  await once(server, "listening");
  const address = server.address() as AddressInfo;
  baseUrl = `http://127.0.0.1:${address.port}`;
});

afterEach(async () => {
  await new Promise<void>((resolve, reject) => {
    server.close((error) => {
      if (error) {
        reject(error);
        return;
      }
      resolve();
    });
  });
});

describe("reports API", () => {
  it("creates and reads a report", async () => {
    const createdResponse = await fetch(`${baseUrl}/api/reports`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        author: "成员A",
        week: "2026-W26",
        done: "完成 API",
        nextPlan: "联调页面",
        risk: "",
      }),
    });

    assert.equal(createdResponse.status, 201);
    const created = (await readJson(createdResponse)) as { id: string };
    assert.equal(created.id, "report-1");

    const detailResponse = await fetch(`${baseUrl}/api/reports/report-1`);

    assert.equal(detailResponse.status, 200);
    assert.equal(
      ((await readJson(detailResponse)) as { author: string }).author,
      "成员A",
    );
  });

  it("lists reports and filters by author", async () => {
    for (const author of ["成员A", "成员B"]) {
      await fetch(`${baseUrl}/api/reports`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          author,
          week: "2026-W26",
          done: "完成 API",
          nextPlan: "联调页面",
          risk: "",
        }),
      });
    }

    const allResponse = await fetch(`${baseUrl}/api/reports`);
    const filteredResponse = await fetch(
      `${baseUrl}/api/reports?author=${encodeURIComponent("成员B")}`,
    );

    assert.equal(allResponse.status, 200);
    assert.equal(((await readJson(allResponse)) as unknown[]).length, 2);
    assert.deepEqual(
      ((await readJson(filteredResponse)) as Array<{ author: string }>).map(
        (report) => report.author,
      ),
      ["成员B"],
    );
  });

  it("updates and deletes a report", async () => {
    await fetch(`${baseUrl}/api/reports`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        author: "成员A",
        week: "2026-W26",
        done: "完成 API",
        nextPlan: "联调页面",
        risk: "",
      }),
    });

    const updateResponse = await fetch(`${baseUrl}/api/reports/report-1`, {
      method: "PUT",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        author: "成员A",
        week: "2026-W27",
        done: "完成 H5",
        nextPlan: "补充证据",
        risk: "接口字段需复核",
      }),
    });
    const deleteResponse = await fetch(`${baseUrl}/api/reports/report-1`, {
      method: "DELETE",
    });
    const missingResponse = await fetch(`${baseUrl}/api/reports/report-1`);

    assert.equal(updateResponse.status, 200);
    assert.equal(
      ((await readJson(updateResponse)) as { week: string }).week,
      "2026-W27",
    );
    assert.equal(deleteResponse.status, 204);
    assert.equal(missingResponse.status, 404);
  });

  it("returns validation and not-found errors", async () => {
    const invalidResponse = await fetch(`${baseUrl}/api/reports`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        author: "",
        week: "2026-26",
        done: "完成 API",
        nextPlan: "联调页面",
        risk: "",
      }),
    });
    const missingDeleteResponse = await fetch(
      `${baseUrl}/api/reports/missing`,
      { method: "DELETE" },
    );

    assert.equal(invalidResponse.status, 400);
    assert.deepEqual(await readJson(invalidResponse), {
      error: "author is required",
    });
    assert.equal(missingDeleteResponse.status, 404);
  });

  it("rejects report URLs with extra path segments", async () => {
    await fetch(`${baseUrl}/api/reports`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        author: "成员A",
        week: "2026-W26",
        done: "完成 API",
        nextPlan: "联调页面",
        risk: "",
      }),
    });

    const response = await fetch(`${baseUrl}/api/reports/report-1/extra`);

    assert.equal(response.status, 404);
    assert.deepEqual(await readJson(response), { error: "not found" });
  });
});
