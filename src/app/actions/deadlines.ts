"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import type { DeadlineType } from "@/lib/types";

export type DeadlineInput = {
  course_id: string;
  title: string;
  type: DeadlineType;
  due_date: string;
  notes: string | null;
};

async function userId() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) throw new Error("Not authenticated");
  return { supabase, userId: user.id };
}

export async function createDeadline(input: DeadlineInput) {
  const { supabase, userId: uid } = await userId();
  const { error } = await supabase.from("deadlines").insert({
    ...input,
    user_id: uid,
  });
  if (error) throw error;
  revalidatePath("/dashboard");
}

export async function updateDeadline(id: string, input: DeadlineInput) {
  const { supabase } = await userId();
  const { error } = await supabase.from("deadlines").update(input).eq("id", id);
  if (error) throw error;
  revalidatePath("/dashboard");
}

export async function deleteDeadline(id: string) {
  const { supabase } = await userId();
  const { error } = await supabase.from("deadlines").delete().eq("id", id);
  if (error) throw error;
  revalidatePath("/dashboard");
}

export async function toggleDeadlineDone(id: string, done: boolean) {
  const { supabase } = await userId();
  const { error } = await supabase
    .from("deadlines")
    .update({ done })
    .eq("id", id);
  if (error) throw error;
  revalidatePath("/dashboard");
}
