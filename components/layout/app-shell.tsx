import { Sidebar } from "@/components/layout/sidebar";
import { Breadcrumbs } from "@/components/layout/breadcrumbs";

interface AppShellProps {
  children: React.ReactNode;
  title?: string;
  description?: string;
  action?: React.ReactNode;
}

export function AppShell({ children, title, description, action }: AppShellProps) {
  return (
    <div className="flex min-h-screen bg-[var(--color-background)]">
      <Sidebar />
      <div className="flex-1 flex flex-col min-h-screen overflow-hidden">
        {/* Top bar */}
        <header className="h-[60px] border-b border-[var(--color-border)] bg-[var(--color-card)] flex items-center px-8 gap-4 shrink-0">
          <Breadcrumbs />
          {action && <div className="ml-auto flex items-center gap-2">{action}</div>}
        </header>

        {/* Page content */}
        <main className="flex-1 px-8 py-6 overflow-auto">
          {(title || description) && (
            <div className="mb-6">
              {title && (
                <h1 className="text-xl font-bold text-[var(--color-foreground)] tracking-tight">
                  {title}
                </h1>
              )}
              {description && (
                <p className="mt-1 text-sm text-[var(--color-muted-foreground)] leading-relaxed">
                  {description}
                </p>
              )}
            </div>
          )}
          <div className="animate-fade-in">{children}</div>
        </main>
      </div>
    </div>
  );
}
