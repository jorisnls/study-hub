"use client";

import { useState, useTransition } from "react";
import { MoreHorizontal } from "lucide-react";
import { Checkbox } from "@/components/ui/checkbox";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  AlertDialog,
  AlertDialogContent,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogCancel,
} from "@/components/ui/alert-dialog";
import { DeadlineForm } from "@/components/deadline-form";
import { deleteDeadline, toggleDeadlineDone } from "@/app/actions/deadlines";
import {
  DEADLINE_TYPE_LABELS,
  DEADLINE_TYPE_COLOR_VAR,
  DEADLINE_TYPE_BG_VAR,
  type Course,
  type DeadlineWithCourse,
} from "@/lib/types";
import { daysUntil, formatCountdown, formatDueDate } from "@/lib/dates";
import { cn } from "@/lib/utils";
import { toast } from "sonner";

export function DeadlineRow({
  deadline,
  courses,
}: {
  deadline: DeadlineWithCourse;
  courses: Course[];
}) {
  const [pending, startTransition] = useTransition();
  const [optimisticDone, setOptimisticDone] = useState(deadline.done);
  const [editOpen, setEditOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deletePending, setDeletePending] = useState(false);
  const overdue = !optimisticDone && daysUntil(deadline.due_date) < 0;

  function onToggle(checked: boolean) {
    setOptimisticDone(checked);
    startTransition(async () => {
      try {
        await toggleDeadlineDone(deadline.id, checked);
      } catch (err) {
        setOptimisticDone(!checked);
        toast.error(err instanceof Error ? err.message : "Update failed");
      }
    });
  }

  async function onDelete() {
    setDeletePending(true);
    try {
      await deleteDeadline(deadline.id);
      toast.success("Deadline deleted");
      setDeleteOpen(false);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Delete failed");
    } finally {
      setDeletePending(false);
    }
  }

  const typeColor = DEADLINE_TYPE_COLOR_VAR[deadline.type];
  const typeBg = DEADLINE_TYPE_BG_VAR[deadline.type];

  return (
    <>
      <div
        className={cn(
          "group flex items-start gap-3 rounded-xl border border-border bg-card px-4 py-3 shadow-xs transition hover:shadow-card",
          overdue && "border-destructive/30 bg-destructive/5",
          optimisticDone && "opacity-60"
        )}
      >
        <Checkbox
          checked={optimisticDone}
          onCheckedChange={(v) => onToggle(Boolean(v))}
          disabled={pending}
          className="mt-0.5"
        />
        <div className="min-w-0 flex-1 space-y-1.5">
          <div className="flex flex-wrap items-center gap-2">
            <span
              className="h-2 w-2 shrink-0 rounded-full"
              style={{ backgroundColor: deadline.courses?.color ?? "#71717a" }}
            />
            <span
              className={cn(
                "truncate text-sm font-medium",
                optimisticDone && "line-through"
              )}
            >
              {deadline.title}
            </span>
            <Badge style={{ color: typeColor, backgroundColor: typeBg }}>
              {DEADLINE_TYPE_LABELS[deadline.type]}
            </Badge>
          </div>
          <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-muted-foreground">
            <span>{deadline.courses?.name ?? "(no course)"}</span>
            <span className="opacity-40">·</span>
            <span>{formatDueDate(deadline.due_date)}</span>
            <span className="opacity-40">·</span>
            <span
              className={cn(
                "rounded-full px-2 py-0.5",
                overdue
                  ? "bg-destructive/10 font-medium text-destructive"
                  : "bg-muted"
              )}
            >
              {formatCountdown(deadline.due_date)}
            </span>
          </div>
          {deadline.notes && (
            <p className="text-xs text-muted-foreground">{deadline.notes}</p>
          )}
        </div>
        <DropdownMenu>
          <DropdownMenuTrigger
            render={
              <Button
                variant="ghost"
                size="icon-sm"
                className="h-7 w-7 shrink-0 opacity-0 transition-opacity group-hover:opacity-100"
              />
            }
          >
            <MoreHorizontal className="h-4 w-4" />
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem onClick={() => setEditOpen(true)}>
              Edit
            </DropdownMenuItem>
            <DropdownMenuItem
              variant="destructive"
              onClick={() => setDeleteOpen(true)}
            >
              Delete
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      <DeadlineForm
        courses={courses}
        deadline={deadline}
        open={editOpen}
        onOpenChange={setEditOpen}
      />

      <AlertDialog open={deleteOpen} onOpenChange={setDeleteOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete deadline</AlertDialogTitle>
            <AlertDialogDescription>
              &ldquo;{deadline.title}&rdquo; will be permanently deleted.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel />
            <Button
              variant="destructive"
              disabled={deletePending}
              onClick={onDelete}
            >
              {deletePending ? "Deleting…" : "Delete"}
            </Button>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
