"use client";

import { signOut, useSession } from "next-auth/react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { LogOut, User } from "lucide-react";

const roleLabels: Record<string, string> = {
  employee: "Employee",
  approver: "Approver",
  finance_admin: "Finance",
  super_admin: "Admin",
};

export function Header() {
  const { data: session } = useSession();

  return (
    <header className="h-14 border-b bg-background flex items-center justify-end px-6 gap-4 shrink-0">
      {session?.user && (
        <>
          <div className="flex items-center gap-2 text-sm">
            <User className="h-4 w-4 text-muted-foreground" />
            <span className="font-medium">{session.user.name}</span>
            <Badge variant="secondary" className="text-xs">
              {roleLabels[session.user.role] ?? session.user.role}
            </Badge>
          </div>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => signOut({ callbackUrl: "/login" })}
            className="text-muted-foreground"
          >
            <LogOut className="h-4 w-4 mr-1" />
            Sign out
          </Button>
        </>
      )}
    </header>
  );
}
