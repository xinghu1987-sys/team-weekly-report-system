export type WeeklyReport = {
  id: string;
  author: string;
  week: string;
  done: string;
  nextPlan: string;
  risk: string;
  createdAt: string;
};

export type ReportInput = {
  author: string;
  week: string;
  done: string;
  nextPlan: string;
  risk?: string;
};

export type ReportClock = {
  createId: () => string;
  now: () => Date;
};

const WEEK_PATTERN = /^\d{4}-W(0[1-9]|[1-4]\d|5[0-3])$/;

export class ReportValidationError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "ReportValidationError";
  }
}

export function createReport(
  input: ReportInput,
  clock: ReportClock,
): WeeklyReport {
  assertValidReportInput(input);

  return {
    id: clock.createId(),
    author: input.author.trim(),
    week: input.week,
    done: input.done,
    nextPlan: input.nextPlan,
    risk: input.risk ?? "",
    createdAt: clock.now().toISOString(),
  };
}

export function assertValidReportInput(input: ReportInput): void {
  if (!input.author.trim()) {
    throw new ReportValidationError("author is required");
  }

  if (!input.week.trim()) {
    throw new ReportValidationError("week is required");
  }

  if (!WEEK_PATTERN.test(input.week)) {
    throw new ReportValidationError("week must match YYYY-Www");
  }
}
