"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { LogOut, FileText } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { ThemeToggle } from "@/components/theme-toggle";
import { authApi } from "@/lib/api-client";

const navLinks = [
  { href: "/dashboard", label: "Dashboard" },
  { href: "/my-resumes", label: "My Resumes" },
  { href: "/profile", label: "Profile" },
];

export function AppHeader({ userName }: { userName?: string }) {
  const router = useRouter();

  async function handleLogout() {
    await authApi.logout();
    toast.success("Logged out successfully");
    router.push("/auth/login");
  }

  return (
    <header className="border-b border-line bg-surface">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-6">
        <div className="flex items-center gap-8">
          <Link href="/dashboard" className="flex items-center gap-2">
            <FileText className="h-4 w-4 text-accent" />
            <span className="font-display text-lg">Resume Builder</span>
          </Link>
          <nav className="hidden gap-6 sm:flex">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="text-sm text-muted transition-colors hover:text-ink"
              >
                {link.label}
              </Link>
            ))}
          </nav>
        </div>

        <div className="flex items-center gap-3">
          {userName && (
            <span className="hidden font-mono text-xs text-muted sm:inline">
              {userName}
            </span>
          )}
          <ThemeToggle />
          <Button variant="ghost" size="icon" aria-label="Log out" onClick={handleLogout}>
            <LogOut className="h-4 w-4" />
          </Button>
        </div>
      </div>
    </header>
  );
}