"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";

async function userId() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) throw new Error("Not authenticated");
  return { supabase, userId: user.id };
}

export async function createCourse(input: { name: string; color: string }) {
  const { supabase, userId: uid } = await userId();
  const { error } = await supabase
    .from("courses")
    .insert({ name: input.name, color: input.color, user_id: uid });
  if (error) throw error;
  revalidatePath("/courses");
  revalidatePath("/dashboard");
}

export async function updateCourse(
  id: string,
  input: { name: string; color: string }
) {
  const { supabase } = await userId();
  const { error } = await supabase
    .from("courses")
    .update({ name: input.name, color: input.color })
    .eq("id", id);
  if (error) throw error;
  revalidatePath("/courses");
  revalidatePath("/dashboard");
}

export async function deleteCourse(id: string) {
  const { supabase } = await userId();
  const { error } = await supabase.from("courses").delete().eq("id", id);
  if (error) throw error;
  revalidatePath("/courses");
  revalidatePath("/dashboard");
}
