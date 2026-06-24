import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { createReport } from "../src/domain/report.js";

describe("createReport", () => {
  const clock = {
    createId: () => "report-1",
    now: () => new Date("2026-06-24T10:00:00.000Z"),
  };

  it("creates a weekly report with generated id and timestamp", () => {
    const report = createReport(
      {
        author: "张三",
        week: "2026-W26",
        done: "完成列表页",
        nextPlan: "完善 API",
        risk: "",
      },
      clock,
    );

    assert.deepEqual(report, {
      id: "report-1",
      author: "张三",
      week: "2026-W26",
      done: "完成列表页",
      nextPlan: "完善 API",
      risk: "",
      createdAt: "2026-06-24T10:00:00.000Z",
    });
  });

  it("rejects a report without author", () => {
    assert.throws(
      () =>
        createReport(
          {
            author: " ",
            week: "2026-W26",
            done: "完成列表页",
            nextPlan: "完善 API",
            risk: "",
          },
          clock,
        ),
      {
        name: "ReportValidationError",
        message: "author is required",
      },
    );
  });

  it("rejects a report with invalid week format", () => {
    assert.throws(
      () =>
        createReport(
          {
            author: "张三",
            week: "2026-26",
            done: "完成列表页",
            nextPlan: "完善 API",
            risk: "",
          },
          clock,
        ),
      {
        name: "ReportValidationError",
        message: "week must match YYYY-Www",
      },
    );
  });

  it("rejects week numbers outside ISO week range", () => {
    for (const week of ["2026-W00", "2026-W54", "2026-W99"]) {
      assert.throws(
        () =>
          createReport(
            {
              author: "张三",
              week,
              done: "完成列表页",
              nextPlan: "完善 API",
              risk: "",
            },
            clock,
          ),
        {
          name: "ReportValidationError",
          message: "week must match YYYY-Www",
        },
      );
    }
  });
});
