"use client";

import { AppShell } from "@/components/layout/app-shell";
import { PermissionMatrix } from "@/components/roles/permission-matrix";
import { useCreateRole } from "@/hooks/use-roles";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, Save } from "lucide-react";
import Link from "next/link";
import { PermissionKey } from "@/lib/permissions";

const schema = z.object({
  name: z.string().min(1, "Name is required").max(50, "Max 50 characters"),
  description: z.string().max(200, "Max 200 characters").optional(),
});

type FormData = z.infer<typeof schema>;

export default function CreateRolePage() {
  const router = useRouter();
  const createRole = useCreateRole();
  const [permissions, setPermissions] = useState<PermissionKey[]>([]);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<FormData>({ resolver: zodResolver(schema) });

  const onSubmit = async (data: FormData) => {
    if (permissions.length === 0) return;
    await createRole.mutateAsync({
      name: data.name,
      description: data.description ?? "",
      permissions,
    });
    router.push("/roles");
  };

  return (
    <AppShell
      title="Create Role"
      description="Define a new role with a custom set of permissions."
    >
      <div className="max-w-2xl">
        <Link
          href="/roles"
          className="inline-flex items-center gap-1.5 text-xs text-[var(--color-muted-foreground)] hover:text-[var(--color-foreground)] transition-colors mb-5"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          Back to Roles
        </Link>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
          {/* Name + description */}
          <div className="glass rounded-xl p-5 space-y-4">
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-[var(--color-foreground)]">
                Role Name <span className="text-[var(--color-destructive)]">*</span>
              </label>
              <input
                {...register("name")}
                placeholder="e.g. Contractor, Reviewer..."
                className="w-full px-3 py-2 text-sm bg-[var(--color-input)] border border-[var(--color-border)] rounded-lg text-[var(--color-foreground)] placeholder:text-[var(--color-muted-foreground)] focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)]/40 transition-all"
              />
              {errors.name && (
                <p className="text-xs text-[var(--color-destructive)]">{errors.name.message}</p>
              )}
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-medium text-[var(--color-foreground)]">
                Description
              </label>
              <textarea
                {...register("description")}
                placeholder="What can members with this role do?"
                rows={2}
                className="w-full px-3 py-2 text-sm bg-[var(--color-input)] border border-[var(--color-border)] rounded-lg text-[var(--color-foreground)] placeholder:text-[var(--color-muted-foreground)] focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)]/40 transition-all resize-none"
              />
              {errors.description && (
                <p className="text-xs text-[var(--color-destructive)]">{errors.description.message}</p>
              )}
            </div>
          </div>

          {/* Permission Matrix */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-semibold text-[var(--color-foreground)]">
                Permission Matrix
              </h3>
              <span className="text-xs text-[var(--color-muted-foreground)]">
                {permissions.length} selected
              </span>
            </div>
            {permissions.length === 0 && (
              <p className="text-xs text-[var(--color-destructive)]">
                Select at least one permission.
              </p>
            )}
            <PermissionMatrix
              selectedPermissions={permissions}
              onChange={setPermissions}
            />
          </div>

          {/* Actions */}
          <div className="flex gap-2 pt-2">
            <Link
              href="/roles"
              className="flex-1 py-2.5 rounded-lg border border-[var(--color-border)] text-sm text-center text-[var(--color-muted-foreground)] hover:text-[var(--color-foreground)] hover:bg-[var(--color-accent)] transition-all"
            >
              Cancel
            </Link>
            <button
              type="submit"
              disabled={createRole.isPending || permissions.length === 0}
              className="flex-1 py-2.5 rounded-lg bg-[var(--color-primary)] text-white text-sm font-medium hover:bg-[var(--color-primary)]/90 disabled:opacity-40 disabled:cursor-not-allowed transition-all flex items-center justify-center gap-2"
            >
              <Save className="w-4 h-4" />
              {createRole.isPending ? "Creating..." : "Create Role"}
            </button>
          </div>
        </form>
      </div>
    </AppShell>
  );
}
