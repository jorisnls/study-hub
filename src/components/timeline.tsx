"use client";

import { useState } from "react";
import {
  AlertCircle,
  Flame,
  CalendarDays,
  Clock,
  CheckCircle2,
  ChevronRight,
  Inbox,
} from "lucide-react";
import { DeadlineRow } from "@/components/deadline-row";
import type { Course, DeadlineWithCourse } from "@/lib/types";
import { daysUntil } from "@/lib/dates";
import { cn } from "@/lib/utils";

type Section = {
  key: string;
  label: string;
  items: DeadlineWithCourse[];
};

const SECTION_META = {
  overdue: {
    icon: AlertCircle,
    iconClass: "text-destructive",
    headerClass: "bg-destructive/5 rounded-lg px-3 py-2 -mx-3",
  },
  today: {
    icon: Flame,
    iconClass: "text-primary",
    headerClass: "",
  },
  week: {
    icon: CalendarDays,
    iconClass: "text-muted-foreground",
    headerClass: "",
  },
  later: {
    icon: Clock,
    iconClass: "text-muted-foreground",
    headerClass: "",
  },
} as const;

function groupDeadlines(items: DeadlineWithCourse[]): {
  active: Section[];
  done: DeadlineWithCourse[];
} {
  const overdue: DeadlineWithCourse[] = [];
  const today: DeadlineWithCourse[] = [];
  const thisWeek: DeadlineWithCourse[] = [];
  const later: DeadlineWithCourse[] = [];
  const done: DeadlineWithCourse[] = [];

  for (const d of items) {
    if (d.done) {
      done.push(d);
      continue;
    }
    const diff = daysUntil(d.due_date);
    if (diff < 0) overdue.push(d);
    else if (diff === 0) today.push(d);
    else if (diff <= 7) thisWeek.push(d);
    else later.push(d);
  }

  const active: Section[] = [
    { key: "overdue", label: "Overdue", items: overdue },
    { key: "today", label: "Today", items: today },
    { key: "week", label: "This week", items: thisWeek },
    { key: "later", label: "Later", items: later },
  ].filter((s) => s.items.length > 0);

  return { active, done };
}

export function Timeline({
  deadlines,
  courses,
}: {
  deadlines: DeadlineWithCourse[];
  courses: Course[];
}) {
  const { active, done } = groupDeadlines(deadlines);
  const [showDone, setShowDone] = useState(false);

  if (active.length === 0 && done.length === 0) {
    return (
      <div className="flex flex-col items-center gap-4 rounded-2xl border border-dashed border-border px-6 py-16 text-center">
        <div className="flex h-12 w-12 items-center justify-center rounded-full bg-muted">
          <Inbox className="h-5 w-5 text-muted-foreground" />
        </div>
        <div className="space-y-1">
          <p className="text-sm font-medium">No deadlines yet</p>
          <p className="text-xs text-muted-foreground">
            Add your first deadline to start tracking.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {active.map((section) => {
        const meta = SECTION_META[section.key as keyof typeof SECTION_META];
        const Icon = meta.icon;
        return (
          <section key={section.key} className="space-y-3">
            <div className={cn("flex items-center gap-2", meta.headerClass)}>
              <Icon className={cn("h-3.5 w-3.5 shrink-0", meta.iconClass)} />
              <h2 className="text-xs font-medium tracking-wide text-muted-foreground">
                {section.label}
              </h2>
              <span className="ml-1 rounded-full bg-muted px-2 py-0.5 text-[11px] font-medium text-muted-foreground">
                {section.items.length}
              </span>
            </div>
            <div className="space-y-2">
              {section.items.map((d) => (
                <DeadlineRow key={d.id} deadline={d} courses={courses} />
              ))}
            </div>
          </section>
        );
      })}

      {done.length > 0 && (
        <section className="space-y-3">
          <button
            type="button"
            onClick={() => setShowDone((s) => !s)}
            className="flex items-center gap-2 text-xs font-medium tracking-wide text-muted-foreground transition-colors hover:text-foreground"
          >
            <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
            <span>Done</span>
            <span className="ml-1 rounded-full bg-muted px-2 py-0.5 text-[11px] font-medium">
              {done.length}
            </span>
            <ChevronRight
              className={cn(
                "h-3.5 w-3.5 transition-transform duration-150",
                showDone && "rotate-90"
              )}
            />
          </button>
          {showDone && (
            <div className="space-y-2">
              {done.map((d) => (
                <DeadlineRow key={d.id} deadline={d} courses={courses} />
              ))}
            </div>
          )}
        </section>
      )}
    </div>
  );
}
