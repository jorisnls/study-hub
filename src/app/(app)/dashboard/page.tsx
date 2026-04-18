import Link from "next/link";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { DeadlineForm } from "@/components/deadline-form";
import { Timeline } from "@/components/timeline";
import { createClient } from "@/lib/supabase/server";
import type { Course, DeadlineWithCourse } from "@/lib/types";

export default async function DashboardPage() {
  const supabase = await createClient();

  const [coursesRes, deadlinesRes] = await Promise.all([
    supabase.from("courses").select("*").order("name"),
    supabase
      .from("deadlines")
      .select("*, courses(id, name, color)")
      .order("due_date", { ascending: true }),
  ]);

  if (coursesRes.error || deadlinesRes.error) {
    return (
      <p className="text-sm text-destructive">
        Failed to load dashboard:{" "}
        {coursesRes.error?.message ?? deadlinesRes.error?.message}
      </p>
    );
  }

  const courses = (coursesRes.data ?? []) as Course[];
  const deadlines = (deadlinesRes.data ?? []) as DeadlineWithCourse[];

  return (
    <div className="space-y-8">
      <div className="flex items-start justify-between">
        <div className="space-y-0.5">
          <h1 className="text-2xl font-semibold tracking-tight">Dashboard</h1>
          <p className="text-sm text-muted-foreground">
            Upcoming and past deadlines
          </p>
        </div>
        {courses.length === 0 ? (
          <Button size="sm" render={<Link href="/courses" />}>
            Add a course first
          </Button>
        ) : (
          <DeadlineForm
            courses={courses}
            trigger={
              <Button size="sm" className="gap-1.5">
                <Plus className="h-4 w-4" />
                New deadline
              </Button>
            }
          />
        )}
      </div>

      <Timeline deadlines={deadlines} courses={courses} />
    </div>
  );
}
