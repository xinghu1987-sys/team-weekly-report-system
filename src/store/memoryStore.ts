import {
  assertValidReportInput,
  createReport,
  type ReportClock,
  type ReportInput,
  type WeeklyReport,
} from "../domain/report.js";

export class MemoryReportStore {
  private readonly reports = new Map<string, WeeklyReport>();

  constructor(private readonly clock: ReportClock) {}

  list(author?: string): WeeklyReport[] {
    const reports = Array.from(this.reports.values());
    const normalizedAuthor = author?.trim();

    if (!normalizedAuthor) {
      return reports;
    }

    return reports.filter((report) => report.author === normalizedAuthor);
  }

  get(id: string): WeeklyReport | undefined {
    return this.reports.get(id);
  }

  create(input: ReportInput): WeeklyReport {
    const report = createReport(input, this.clock);
    this.reports.set(report.id, report);
    return report;
  }

  update(id: string, input: ReportInput): WeeklyReport | undefined {
    const existing = this.reports.get(id);

    if (!existing) {
      return undefined;
    }

    assertValidReportInput(input);

    const updated: WeeklyReport = {
      ...existing,
      author: input.author.trim(),
      week: input.week,
      done: input.done,
      nextPlan: input.nextPlan,
      risk: input.risk ?? "",
    };

    this.reports.set(id, updated);
    return updated;
  }

  delete(id: string): boolean {
    return this.reports.delete(id);
  }
}
