"use client";

import { useState } from "react";
import { Calendar } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import {
  DEADLINE_TYPES,
  DEADLINE_TYPE_LABELS,
  DEADLINE_TYPE_COLOR_VAR,
  DEADLINE_TYPE_BG_VAR,
  type Course,
  type Deadline,
  type DeadlineType,
} from "@/lib/types";
import { toDateTimeLocal } from "@/lib/dates";
import { createDeadline, updateDeadline } from "@/app/actions/deadlines";
import { toast } from "sonner";

type Props = {
  courses: Course[];
  deadline?: Deadline;
  trigger?: React.ReactNode;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
};

export function DeadlineForm({
  courses,
  deadline,
  trigger,
  open,
  onOpenChange,
}: Props) {
  const isControlled = open !== undefined;
  const [internalOpen, setInternalOpen] = useState(false);
  const isOpen = isControlled ? open : internalOpen;
  const setOpen = isControlled ? onOpenChange! : setInternalOpen;

  const [title, setTitle] = useState(deadline?.title ?? "");
  const [courseId, setCourseId] = useState(
    deadline?.course_id ?? courses[0]?.id ?? ""
  );
  const [type, setType] = useState<DeadlineType>(deadline?.type ?? "übung");
  const [dueDate, setDueDate] = useState(
    deadline ? toDateTimeLocal(deadline.due_date) : ""
  );
  const [notes, setNotes] = useState(deadline?.notes ?? "");
  const [pending, setPending] = useState(false);

  const noCourses = courses.length === 0;

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!title.trim() || !courseId || !dueDate) return;
    setPending(true);
    try {
      const payload = {
        course_id: courseId,
        title: title.trim(),
        type,
        due_date: new Date(dueDate).toISOString(),
        notes: notes.trim() || null,
      };
      if (deadline) {
        await updateDeadline(deadline.id, payload);
        toast.success("Deadline updated");
      } else {
        await createDeadline(payload);
        toast.success("Deadline created");
        setTitle("");
        setNotes("");
        setDueDate("");
      }
      setOpen(false);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setPending(false);
    }
  }

  return (
    <Dialog open={isOpen} onOpenChange={setOpen}>
      {trigger && <DialogTrigger render={trigger as React.ReactElement} />}
      <DialogContent className="sm:max-w-md rounded-2xl p-6">
        <DialogHeader>
          <DialogTitle>
            {deadline ? "Edit deadline" : "New deadline"}
          </DialogTitle>
        </DialogHeader>
        {noCourses ? (
          <div className="rounded-xl border border-dashed border-border px-4 py-8 text-center">
            <p className="text-sm font-medium">No courses yet</p>
            <p className="mt-1 text-xs text-muted-foreground">
              Create a course first, then add deadlines.
            </p>
          </div>
        ) : (
          <form onSubmit={onSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="title">Title</Label>
              <Input
                id="title"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Problem set 4"
                autoFocus
                required
                className="h-10"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-2">
                <Label>Course</Label>
                <Select
                  value={courseId}
                  onValueChange={(v) => v && setCourseId(v)}
                >
                  <SelectTrigger className="h-10 w-full">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {courses.map((c) => (
                      <SelectItem key={c.id} value={c.id}>
                        <span className="flex items-center gap-2">
                          <span
                            className="h-2 w-2 shrink-0 rounded-full"
                            style={{ backgroundColor: c.color }}
                          />
                          {c.name}
                        </span>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Type</Label>
                <Select
                  value={type}
                  onValueChange={(v) => v && setType(v as DeadlineType)}
                >
                  <SelectTrigger className="h-10 w-full">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {DEADLINE_TYPES.map((t) => (
                      <SelectItem key={t} value={t}>
                        <Badge
                          style={{
                            color: DEADLINE_TYPE_COLOR_VAR[t],
                            backgroundColor: DEADLINE_TYPE_BG_VAR[t],
                          }}
                        >
                          {DEADLINE_TYPE_LABELS[t]}
                        </Badge>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="due">Due</Label>
              <div className="relative">
                <Calendar className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  id="due"
                  type="datetime-local"
                  value={dueDate}
                  onChange={(e) => setDueDate(e.target.value)}
                  required
                  className="h-10 pl-9"
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="notes">Notes (optional)</Label>
              <Textarea
                id="notes"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                rows={3}
                className="resize-none"
              />
            </div>
            <DialogFooter>
              <Button type="submit" disabled={pending}>
                {pending ? "Saving…" : deadline ? "Save changes" : "Create"}
              </Button>
            </DialogFooter>
          </form>
        )}
      </DialogContent>
    </Dialog>
  );
}
