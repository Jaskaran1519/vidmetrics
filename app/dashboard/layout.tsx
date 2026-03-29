"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { UserButton, useClerk } from "@clerk/nextjs";
import { Search, Radar, Play, PanelLeftClose, PanelLeft, Menu, LogOut } from "lucide-react";
import { useState } from "react";
import { cn } from "@/lib/utils";

const navItems = [
  {
    label: "Channel Research",
    href: "/dashboard/research",
    icon: Search,
  },
  {
    label: "Competition Radar",
    href: "/dashboard/competition",
    icon: Radar,
  },
];

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const { signOut } = useClerk();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <div className="flex flex-col lg:flex-row h-screen overflow-hidden bg-background">
      
      {/* Mobile Header Menu */}
      <div className="h-14 lg:hidden border-b border-sidebar-border flex items-center px-4 shrink-0 bg-background z-40 relative">
        <button onClick={() => setMobileOpen(true)} className="p-2 -ml-2 mr-2 text-muted-foreground hover:text-foreground">
          <Menu className="w-5 h-5" />
        </button>
        <div className="text-lg font-bold tracking-tight flex items-center gap-2">
          <div className="w-7 h-7 rounded-lg bg-brand flex items-center justify-center">
            <Play className="w-3.5 h-3.5 text-white fill-white ml-0.5" />
          </div>
          VidMetrics
        </div>
      </div>

      {/* Mobile Backdrop Overlay */}
      {mobileOpen && (
        <div 
          className="fixed inset-0 bg-background/80 backdrop-blur-sm z-40 lg:hidden"
          onClick={() => setMobileOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={cn(
          "fixed inset-y-0 left-0 flex flex-col border-r border-sidebar-border bg-sidebar transition-all duration-300 shrink-0 z-50 lg:static lg:translate-x-0",
          mobileOpen ? "translate-x-0 w-64" : "-translate-x-full lg:w-64",
          !mobileOpen && collapsed && "lg:w-16"
        )}
      >
        {/* Logo Desktop Only */}
        <div className="hidden lg:flex h-16 items-center px-4 border-b border-sidebar-border gap-3">
          <div className="w-8 h-8 rounded-lg bg-brand flex items-center justify-center shrink-0">
            <Play className="w-4 h-4 text-white fill-white ml-0.5" />
          </div>
          {!collapsed && (
            <span className="text-lg font-bold tracking-tight">VidMetrics</span>
          )}
        </div>

        {/* Nav */}
        <nav className="flex-1 py-4 px-2 flex flex-col gap-1 overflow-y-auto">
          {navItems.map((item) => {
            const isActive = pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className={cn(
                  "flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-200 min-h-[44px]",
                  isActive
                    ? "bg-sidebar-accent text-sidebar-primary border border-sidebar-border"
                    : "text-sidebar-foreground hover:bg-sidebar-accent/50 hover:text-sidebar-accent-foreground"
                )}
              >
                <item.icon className={cn("w-5 h-5 shrink-0", isActive && "text-brand")} />
                {!collapsed && <span>{item.label}</span>}
              </Link>
            );
          })}
          
          <div className="mt-auto pt-4">
            <button
              onClick={() => signOut({ redirectUrl: '/' })}
              className={cn(
                "w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-200 min-h-[44px]",
                "text-sidebar-foreground hover:bg-destructive/10 hover:text-destructive"
              )}
            >
              <LogOut className="w-5 h-5 shrink-0" />
              {!collapsed && <span>Logout</span>}
            </button>
          </div>
        </nav>

        {/* Footer */}
        <div className="p-4 border-t border-sidebar-border flex items-center gap-3">
          <UserButton
            appearance={{
              elements: {
                avatarBox: "w-8 h-8",
              },
            }}
          />
          {!collapsed && (
            <span className="text-sm text-sidebar-foreground truncate">Account</span>
          )}
          <button
            onClick={() => setCollapsed(!collapsed)}
            className="hidden lg:block ml-auto text-muted-foreground hover:text-foreground transition-colors min-h-[44px] px-2"
          >
            {collapsed ? (
              <PanelLeft className="w-4 h-4" />
            ) : (
              <PanelLeftClose className="w-4 h-4" />
            )}
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 overflow-auto">
        {children}
      </main>
    </div>
  );
}
