"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useSession } from "next-auth/react";
import {
  LayoutDashboard,
  PlusCircle,
  CheckSquare,
  Wallet,
  BarChart3,
  Users,
} from "lucide-react";
import { cn } from "@/lib/utils";

const navItems = [
  {
    href: "/dashboard",
    label: "Dashboard",
    icon: LayoutDashboard,
    roles: ["employee", "approver", "finance_admin", "super_admin"],
  },
  {
    href: "/requests/new",
    label: "New Request",
    icon: PlusCircle,
    roles: ["employee", "super_admin"],
  },
  {
    href: "/approvals",
    label: "Approvals",
    icon: CheckSquare,
    roles: ["approver", "super_admin"],
  },
  {
    href: "/finance",
    label: "Finance",
    icon: Wallet,
    roles: ["finance_admin", "super_admin"],
  },
  {
    href: "/reports",
    label: "Reports",
    icon: BarChart3,
    roles: ["finance_admin", "super_admin"],
  },
  {
    href: "/admin/users",
    label: "Users",
    icon: Users,
    roles: ["super_admin"],
  },
];

export function Sidebar() {
  const pathname = usePathname();
  const { data: session } = useSession();
  const role = session?.user?.role;

  const visibleItems = navItems.filter(
    (item) => role && item.roles.includes(role)
  );

  return (
    <aside className="w-56 shrink-0 border-r bg-muted/30 flex flex-col min-h-screen">
      <div className="px-6 py-5 border-b">
        <span className="font-semibold text-base tracking-tight">Reimbursements</span>
      </div>
      <nav className="flex-1 py-4 px-3 space-y-1">
        {visibleItems.map((item) => {
          const Icon = item.icon;
          const active = pathname === item.href || pathname.startsWith(item.href + "/");
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium transition-colors",
                active
                  ? "bg-primary text-primary-foreground"
                  : "text-muted-foreground hover:bg-accent hover:text-accent-foreground"
              )}
            >
              <Icon className="h-4 w-4 shrink-0" />
              {item.label}
            </Link>
          );
        })}
      </nav>
    </aside>
  );
}
