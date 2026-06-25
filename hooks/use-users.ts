"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { User } from "@/types";
import { toast } from "sonner";

export function useUsers() {
  return useQuery<{ data: User[]; total: number }>({
    queryKey: ["users"],
    queryFn: () => fetch("/api/users").then((r) => r.json()),
  });
}

export function useEffectivePermissions(userId: string) {
  return useQuery({
    queryKey: ["effective-permissions", userId],
    queryFn: () =>
      fetch(`/api/users/${userId}/effective-permissions`).then((r) => r.json()),
    enabled: !!userId,
  });
}

export function useAssignRole(userId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (roleId: string) =>
      fetch(`/api/users/${userId}/roles`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ roleId }),
      }).then(async (r) => {
        const data = await r.json();
        if (!r.ok) throw new Error(data.error);
        return data;
      }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["users"] });
      qc.invalidateQueries({ queryKey: ["effective-permissions", userId] });
      toast.success("Role assigned successfully");
    },
    onError: (err: Error) => toast.error(err.message),
  });
}

export function useRemoveRole(userId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (roleId: string) =>
      fetch(`/api/users/${userId}/roles/${roleId}`, { method: "DELETE" }).then(
        async (r) => {
          const data = await r.json();
          if (!r.ok) throw new Error(data.error);
          return data;
        }
      ),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["users"] });
      qc.invalidateQueries({ queryKey: ["effective-permissions", userId] });
      toast.success("Role removed successfully");
    },
    onError: (err: Error) => toast.error(err.message),
  });
}
