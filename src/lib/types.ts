export const DEADLINE_TYPES = [
  "übung",
  "klausur",
  "projekt",
  "abgabe",
  "sonstiges",
] as const;

export type DeadlineType = (typeof DEADLINE_TYPES)[number];

export const DEADLINE_TYPE_LABELS: Record<DeadlineType, string> = {
  übung: "Exercise",
  klausur: "Exam",
  projekt: "Project",
  abgabe: "Submission",
  sonstiges: "Other",
};

export const DEADLINE_TYPE_COLOR_VAR: Record<DeadlineType, string> = {
  klausur: "var(--type-klausur)",
  übung: "var(--type-übung)",
  projekt: "var(--type-projekt)",
  abgabe: "var(--type-abgabe)",
  sonstiges: "var(--type-sonstiges)",
};

export const DEADLINE_TYPE_BG_VAR: Record<DeadlineType, string> = {
  klausur: "var(--type-klausur-bg)",
  übung: "var(--type-übung-bg)",
  projekt: "var(--type-projekt-bg)",
  abgabe: "var(--type-abgabe-bg)",
  sonstiges: "var(--type-sonstiges-bg)",
};

export const COURSE_COLORS = [
  "#ef4444",
  "#f97316",
  "#eab308",
  "#22c55e",
  "#06b6d4",
  "#3b82f6",
  "#8b5cf6",
  "#ec4899",
] as const;

export type Course = {
  id: string;
  user_id: string;
  name: string;
  color: string;
  created_at: string;
};

export type Deadline = {
  id: string;
  user_id: string;
  course_id: string;
  title: string;
  type: DeadlineType;
  due_date: string;
  notes: string | null;
  done: boolean;
  created_at: string;
};

export type DeadlineWithCourse = Deadline & {
  courses: Pick<Course, "id" | "name" | "color"> | null;
};
