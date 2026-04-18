import { Plus, Inbox } from "lucide-react";
import { Button } from "@/components/ui/button";
import { CourseForm } from "@/components/course-form";
import { CourseRow } from "@/components/course-row";
import { createClient } from "@/lib/supabase/server";
import type { Course } from "@/lib/types";

export default async function CoursesPage() {
  const supabase = await createClient();
  const [coursesRes, deadlinesRes] = await Promise.all([
    supabase.from("courses").select("*").order("created_at", { ascending: true }),
    supabase.from("deadlines").select("course_id").eq("done", false),
  ]);

  if (coursesRes.error) {
    return (
      <p className="text-sm text-destructive">
        Failed to load courses: {coursesRes.error.message}
      </p>
    );
  }

  const courses = (coursesRes.data ?? []) as Course[];
  const deadlineCounts = (deadlinesRes.data ?? []).reduce<Record<string, number>>(
    (acc, d) => {
      acc[d.course_id] = (acc[d.course_id] ?? 0) + 1;
      return acc;
    },
    {}
  );

  return (
    <div className="space-y-8">
      <div className="flex items-start justify-between">
        <div className="space-y-0.5">
          <h1 className="text-2xl font-semibold tracking-tight">Courses</h1>
          <p className="text-sm text-muted-foreground">
            Manage your courses and their colors
          </p>
        </div>
        <CourseForm
          trigger={
            <Button size="sm" className="gap-1.5">
              <Plus className="h-4 w-4" />
              New course
            </Button>
          }
        />
      </div>

      {courses.length === 0 ? (
        <div className="flex flex-col items-center gap-4 rounded-2xl border border-dashed border-border px-6 py-16 text-center">
          <div className="flex h-12 w-12 items-center justify-center rounded-full bg-muted">
            <Inbox className="h-5 w-5 text-muted-foreground" />
          </div>
          <div className="space-y-1">
            <p className="text-sm font-medium">No courses yet</p>
            <p className="text-xs text-muted-foreground">
              Create your first course to start tracking deadlines.
            </p>
          </div>
        </div>
      ) : (
        <div className="space-y-2">
          {courses.map((c) => (
            <CourseRow
              key={c.id}
              course={c}
              deadlineCount={deadlineCounts[c.id] ?? 0}
            />
          ))}
        </div>
      )}
    </div>
  );
}
