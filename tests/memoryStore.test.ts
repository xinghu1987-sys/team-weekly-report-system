import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { MemoryReportStore } from "../src/store/memoryStore.js";

function createStore(): MemoryReportStore {
  let nextId = 1;

  return new MemoryReportStore({
    createId: () => `report-${nextId++}`,
    now: () => new Date("2026-06-24T10:00:00.000Z"),
  });
}

describe("MemoryReportStore", () => {
  it("creates reports and lists them by insertion order", () => {
    const store = createStore();

    const first = store.create({
      author: "成员A",
      week: "2026-W26",
      done: "完成 API",
      nextPlan: "联调页面",
      risk: "",
    });
    const second = store.create({
      author: "成员B",
      week: "2026-W26",
      done: "完成样式",
      nextPlan: "补充测试",
      risk: "无",
    });

    assert.equal(first.id, "report-1");
    assert.equal(second.id, "report-2");
    assert.deepEqual(
      store.list().map((report) => report.id),
      ["report-1", "report-2"],
    );
  });

  it("filters reports by author", () => {
    const store = createStore();

    store.create({
      author: "成员A",
      week: "2026-W26",
      done: "完成 API",
      nextPlan: "联调页面",
      risk: "",
    });
    store.create({
      author: "成员B",
      week: "2026-W26",
      done: "完成样式",
      nextPlan: "补充测试",
      risk: "",
    });

    assert.deepEqual(
      store.list("成员A").map((report) => report.author),
      ["成员A"],
    );
  });

  it("updates and deletes an existing report", () => {
    const store = createStore();
    const created = store.create({
      author: "成员A",
      week: "2026-W26",
      done: "完成 API",
      nextPlan: "联调页面",
      risk: "",
    });

    const updated = store.update(created.id, {
      author: "成员A",
      week: "2026-W27",
      done: "完成 H5",
      nextPlan: "补充证据",
      risk: "接口字段需复核",
    });

    assert.equal(updated?.id, created.id);
    assert.equal(updated?.createdAt, created.createdAt);
    assert.equal(store.get(created.id)?.week, "2026-W27");
    assert.equal(store.delete(created.id), true);
    assert.equal(store.get(created.id), undefined);
  });

  it("returns undefined or false for missing reports", () => {
    const store = createStore();

    assert.equal(store.get("missing"), undefined);
    assert.equal(
      store.update("missing", {
        author: "成员A",
        week: "2026-W27",
        done: "完成 H5",
        nextPlan: "补充证据",
        risk: "",
      }),
      undefined,
    );
    assert.equal(store.delete("missing"), false);
  });
});
