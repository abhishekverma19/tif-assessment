"use client";

import { AppShell } from "@/components/layout/app-shell";
import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { AuditLog } from "@/types";
import { timeAgo } from "@/lib/utils";
import { CheckCircle2, XCircle, Shield, Clock } from "lucide-react";
import { ThemeToggle } from "@/components/layout/theme-toggle";

const tabs = ["General", "Team", "Permissions", "Audit Logs"] as const;
type Tab = (typeof tabs)[number];

const auditIcons: Record<string, React.ReactNode> = {
  role_assigned: <CheckCircle2 className="w-3.5 h-3.5 text-[var(--color-success)]" />,
  role_removed: <XCircle className="w-3.5 h-3.5 text-[var(--color-destructive)]" />,
  role_created: <Shield className="w-3.5 h-3.5 text-[var(--color-primary)]" />,
  role_updated: <Shield className="w-3.5 h-3.5 text-[var(--color-warning)]" />,
  role_deleted: <XCircle className="w-3.5 h-3.5 text-[var(--color-destructive)]" />,
};

export default function SettingsPage() {
  const [activeTab, setActiveTab] = useState<Tab>("General");
  const { data: auditData } = useQuery<{ data: AuditLog[] }>({
    queryKey: ["audit-logs"],
    queryFn: () => fetch("/api/audit-logs").then((r) => r.json()),
    enabled: activeTab === "Audit Logs",
  });

  return (
    <AppShell title="Settings" description="Manage your workspace settings.">
      {/* Tabs */}
      <div className="flex gap-1 border-b border-[var(--color-border)] mb-6">
        {tabs.map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`px-4 py-2 text-sm font-medium border-b-2 transition-all -mb-px ${
              activeTab === tab
                ? "border-[var(--color-primary)] text-[var(--color-primary)]"
                : "border-transparent text-[var(--color-muted-foreground)] hover:text-[var(--color-foreground)]"
            }`}
          >
            {tab}
          </button>
        ))}
      </div>

      {/* General */}
      {activeTab === "General" && (
        <div className="max-w-lg space-y-5 animate-fade-in">
          <div className="glass rounded-xl p-5 space-y-4">
            <h3 className="text-sm font-semibold text-[var(--color-foreground)]">Workspace</h3>
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-[var(--color-foreground)]">App Name</label>
              <input
                defaultValue="Workbench"
                className="w-full px-3 py-2 text-sm bg-[var(--color-input)] border border-[var(--color-border)] rounded-lg text-[var(--color-foreground)] focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)]/40 transition-all"
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-[var(--color-foreground)]">App URL</label>
              <input
                defaultValue="http://localhost:3000"
                className="w-full px-3 py-2 text-sm bg-[var(--color-input)] border border-[var(--color-border)] rounded-lg text-[var(--color-foreground)] focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)]/40 transition-all"
              />
            </div>
          </div>
          <div className="glass rounded-xl p-5 space-y-4">
            <h3 className="text-sm font-semibold text-[var(--color-foreground)]">Appearance</h3>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-[var(--color-foreground)]">Dark / Light Mode</p>
                <p className="text-xs text-[var(--color-muted-foreground)]">Toggle between dark and light theme</p>
              </div>
              <ThemeToggle />
            </div>
          </div>
          <button className="px-4 py-2 rounded-lg bg-[var(--color-primary)] text-white text-sm font-medium hover:bg-[var(--color-primary)]/90 transition-all">
            Save Changes
          </button>
        </div>
      )}

      {/* Team */}
      {activeTab === "Team" && (
        <div className="max-w-lg animate-fade-in">
          <div className="glass rounded-xl p-5 space-y-4">
            <h3 className="text-sm font-semibold text-[var(--color-foreground)]">Team Settings</h3>
            <div className="space-y-3">
              <div className="flex items-center justify-between py-3 border-b border-[var(--color-border)]">
                <div>
                  <p className="text-sm text-[var(--color-foreground)]">Allow self-service role requests</p>
                  <p className="text-xs text-[var(--color-muted-foreground)]">Members can request additional roles</p>
                </div>
                <label className="relative inline-flex items-center cursor-pointer">
                  <input type="checkbox" className="sr-only peer" />
                  <div className="w-9 h-5 rounded-full bg-[var(--color-border)] peer-checked:bg-[var(--color-primary)] transition-all" />
                </label>
              </div>
              <div className="flex items-center justify-between py-3 border-b border-[var(--color-border)]">
                <div>
                  <p className="text-sm text-[var(--color-foreground)]">Notify on role changes</p>
                  <p className="text-xs text-[var(--color-muted-foreground)]">Send email when roles are assigned</p>
                </div>
                <label className="relative inline-flex items-center cursor-pointer">
                  <input type="checkbox" defaultChecked className="sr-only peer" />
                  <div className="w-9 h-5 rounded-full bg-[var(--color-border)] peer-checked:bg-[var(--color-primary)] transition-all" />
                </label>
              </div>
              <div className="flex items-center justify-between py-3">
                <div>
                  <p className="text-sm text-[var(--color-foreground)]">Require 2FA for owners</p>
                  <p className="text-xs text-[var(--color-muted-foreground)]">Enforce two-factor for Owner role</p>
                </div>
                <label className="relative inline-flex items-center cursor-pointer">
                  <input type="checkbox" defaultChecked className="sr-only peer" />
                  <div className="w-9 h-5 rounded-full bg-[var(--color-border)] peer-checked:bg-[var(--color-primary)] transition-all" />
                </label>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Permissions */}
      {activeTab === "Permissions" && (
        <div className="max-w-lg animate-fade-in">
          <div className="glass rounded-xl p-5 space-y-4">
            <h3 className="text-sm font-semibold text-[var(--color-foreground)]">Permission Settings</h3>
            <div className="space-y-3">
              <div className="flex items-center justify-between py-3 border-b border-[var(--color-border)]">
                <div>
                  <p className="text-sm text-[var(--color-foreground)]">Permission resolution strategy</p>
                  <p className="text-xs text-[var(--color-muted-foreground)]">How overlapping role permissions are resolved</p>
                </div>
                <span className="px-2 py-1 rounded-md bg-[var(--color-primary)]/15 text-[var(--color-primary)] text-xs font-medium">
                  Union
                </span>
              </div>
              <div className="p-3 rounded-lg bg-[var(--color-accent)] text-xs text-[var(--color-muted-foreground)] leading-relaxed">
                <strong className="text-[var(--color-foreground)]">Union Strategy:</strong> If any assigned role grants a permission, the user receives it. No deny rules — permissions from all roles are combined.
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Audit Logs */}
      {activeTab === "Audit Logs" && (
        <div className="animate-fade-in">
          <div className="glass rounded-xl overflow-hidden">
            <div className="px-5 py-3 border-b border-[var(--color-border)] flex items-center gap-2">
              <Clock className="w-4 h-4 text-[var(--color-muted-foreground)]" />
              <span className="text-sm font-semibold text-[var(--color-foreground)]">Audit Log</span>
              <span className="ml-auto text-xs text-[var(--color-muted-foreground)]">
                {auditData?.data.length ?? 0} entries
              </span>
            </div>
            <div className="divide-y divide-[var(--color-border)]">
              {(auditData?.data ?? []).map((log) => (
                <div key={log.id} className="flex items-start gap-3 px-5 py-3 hover:bg-[var(--color-accent)]/50 transition-colors">
                  <div className="mt-0.5 p-1.5 rounded-md bg-[var(--color-accent)] shrink-0">
                    {auditIcons[log.action] ?? <Clock className="w-3.5 h-3.5" />}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-xs text-[var(--color-foreground)]">{log.details}</p>
                    <div className="flex items-center gap-2 mt-0.5">
                      <span className="text-[10px] text-[var(--color-muted-foreground)]">
                        by {log.actorName}
                      </span>
                      <span className="text-[10px] text-[var(--color-muted-foreground)]">·</span>
                      <span className="text-[10px] text-[var(--color-muted-foreground)]">
                        {timeAgo(log.timestamp)}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
              {(!auditData || auditData.data.length === 0) && (
                <div className="py-12 text-center">
                  <p className="text-xs text-[var(--color-muted-foreground)]">No audit entries yet.</p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </AppShell>
  );
}
