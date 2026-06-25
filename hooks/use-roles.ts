"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Role } from "@/types";
import { toast } from "sonner";

export function useRoles() {
  return useQuery<{ data: Role[]; total: number }>({
    queryKey: ["roles"],
    queryFn: () => fetch("/api/roles").then((r) => r.json()),
  });
}

export function useRole(id: string) {
  return useQuery<{ data: Role }>({
    queryKey: ["roles", id],
    queryFn: () => fetch(`/api/roles/${id}`).then((r) => r.json()),
    enabled: !!id,
  });
}

export function useCreateRole() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data: { name: string; description: string; permissions: string[] }) =>
      fetch("/api/roles", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      }).then(async (r) => {
        const json = await r.json();
        if (!r.ok) throw new Error(json.error);
        return json;
      }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["roles"] });
      toast.success("Role created successfully");
    },
    onError: (err: Error) => toast.error(err.message),
  });
}

export function useUpdateRole(id: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data: { name?: string; description?: string; permissions?: string[] }) =>
      fetch(`/api/roles/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      }).then(async (r) => {
        const json = await r.json();
        if (!r.ok) throw new Error(json.error);
        return json;
      }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["roles"] });
      qc.invalidateQueries({ queryKey: ["roles", id] });
      toast.success("Role updated successfully");
    },
    onError: (err: Error) => toast.error(err.message),
  });
}

export function useDeleteRole() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) =>
      fetch(`/api/roles/${id}`, { method: "DELETE" }).then(async (r) => {
        const json = await r.json();
        if (!r.ok) throw new Error(json.error);
        return json;
      }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["roles"] });
      qc.invalidateQueries({ queryKey: ["users"] });
      toast.success("Role deleted successfully");
    },
    onError: (err: Error) => toast.error(err.message),
  });
}
