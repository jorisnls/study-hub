"use client";

import { LogOut } from "lucide-react";
import { Button } from "@/components/ui/button";
import { createClient } from "@/lib/supabase/client";
import { useRouter } from "next/navigation";

export function SignOutButton() {
  const router = useRouter();

  async function signOut() {
    const supabase = createClient();
    await supabase.auth.signOut();
    router.push("/login");
    router.refresh();
  }

  return (
    <Button
      variant="ghost"
      size="sm"
      onClick={signOut}
      className="h-8 gap-1.5 px-2.5 text-muted-foreground hover:text-foreground"
    >
      <LogOut className="h-3.5 w-3.5" />
      <span className="text-sm">Sign out</span>
    </Button>
  );
}
