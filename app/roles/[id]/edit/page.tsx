"use client";

import { use, useEffect, useState } from "react";
import { AppShell } from "@/components/layout/app-shell";
import { PermissionMatrix } from "@/components/roles/permission-matrix";
import { useRole, useUpdateRole } from "@/hooks/use-roles";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useRouter } from "next/navigation";
import { ArrowLeft, Save, Loader2 } from "lucide-react";
import Link from "next/link";
import { PermissionKey } from "@/lib/permissions";

const schema = z.object({
  name: z.string().min(1, "Name is required").max(50),
  description: z.string().max(200).optional(),
});

type FormData = z.infer<typeof schema>;

export default function EditRolePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const router = useRouter();
  const { data, isLoading } = useRole(id);
  const updateRole = useUpdateRole(id);
  const [permissions, setPermissions] = useState<PermissionKey[]>([]);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<FormData>({ resolver: zodResolver(schema) });

  const role = data?.data;

  useEffect(() => {
    if (role) {
      reset({ name: role.name, description: role.description });
      setPermissions(role.permissions as PermissionKey[]);
    }
  }, [role, reset]);

  const onSubmit = async (data: FormData) => {
    if (permissions.length === 0) return;
    await updateRole.mutateAsync({
      name: data.name,
      description: data.description ?? "",
      permissions,
    });
    router.push("/roles");
  };

  if (isLoading) {
    return (
      <AppShell title="Edit Role">
        <div className="flex items-center justify-center py-20">
          <Loader2 className="w-6 h-6 animate-spin text-[var(--color-muted-foreground)]" />
        </div>
      </AppShell>
    );
  }

  if (!role) {
    return (
      <AppShell title="Role Not Found">
        <div className="text-center py-12">
          <p className="text-[var(--color-muted-foreground)]">Role not found.</p>
          <Link href="/roles" className="text-sm text-[var(--color-primary)] hover:underline mt-2 inline-block">
            ← Back to Roles
          </Link>
        </div>
      </AppShell>
    );
  }

  return (
    <AppShell
      title={`Edit: ${role.name}`}
      description="Update role name, description and permissions."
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
          <div className="glass rounded-xl p-5 space-y-4">
            {role.isSystem && (
              <div className="flex items-center gap-2 p-3 rounded-lg bg-amber-500/10 border border-amber-500/20 text-xs text-amber-400">
                <span>⚠️</span>
                <span>This is a system role. Changes will affect all users with this role.</span>
              </div>
            )}

            <div className="space-y-1.5">
              <label className="text-xs font-medium text-[var(--color-foreground)]">
                Role Name <span className="text-[var(--color-destructive)]">*</span>
              </label>
              <input
                {...register("name")}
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
                rows={2}
                className="w-full px-3 py-2 text-sm bg-[var(--color-input)] border border-[var(--color-border)] rounded-lg text-[var(--color-foreground)] placeholder:text-[var(--color-muted-foreground)] focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)]/40 transition-all resize-none"
              />
            </div>
          </div>

          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-semibold text-[var(--color-foreground)]">
                Permission Matrix
              </h3>
              <span className="text-xs text-[var(--color-muted-foreground)]">
                {permissions.length} selected
              </span>
            </div>
            <PermissionMatrix
              selectedPermissions={permissions}
              onChange={setPermissions}
            />
          </div>

          <div className="flex gap-2 pt-2">
            <Link
              href="/roles"
              className="flex-1 py-2.5 rounded-lg border border-[var(--color-border)] text-sm text-center text-[var(--color-muted-foreground)] hover:text-[var(--color-foreground)] hover:bg-[var(--color-accent)] transition-all"
            >
              Cancel
            </Link>
            <button
              type="submit"
              disabled={updateRole.isPending || permissions.length === 0}
              className="flex-1 py-2.5 rounded-lg bg-[var(--color-primary)] text-white text-sm font-medium hover:bg-[var(--color-primary)]/90 disabled:opacity-40 disabled:cursor-not-allowed transition-all flex items-center justify-center gap-2"
            >
              <Save className="w-4 h-4" />
              {updateRole.isPending ? "Saving..." : "Save Changes"}
            </button>
          </div>
        </form>
      </div>
    </AppShell>
  );
}
