"use client";

import { useCallback, useEffect, useState } from "react";
import { RefreshCw, CheckCircle2, Shield, AlertCircle, UserCheck, Clock } from "lucide-react";
import { AdminLayout, PageHeader } from "@/components/admin/AdminLayout.jsx";
import { usersApi, isOwnerRole } from "@/lib/api-client.js";
import { useAdminAuth } from "@/lib/admin-auth.jsx";
import { Button, Input, Badge } from "@/components/admin/ui.jsx";

const ROLES = [
  { value: "OWNER", label: "Owner" },
  { value: "EIC", label: "Editor-in-Chief (EIC)" },
  { value: "EDITOR", label: "Editor" },
  { value: "REPORTER", label: "Correspondent (Reporter)" },
  { value: "READER", label: "Reader" },
];

export default function UsersManagementPage() {
  const { user: currentUser } = useAdminAuth();
  const [users, setUsers] = useState([]);
  const [pendingUsers, setPendingUsers] = useState([]);
  const [areaDrafts, setAreaDrafts] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [successMsg, setSuccessMsg] = useState(null);
  const [approvingId, setApprovingId] = useState(null);

  const isOwner = isOwnerRole(currentUser?.role);

  const loadUsers = useCallback(() => {
    setLoading(true);
    setError(null);
    Promise.all([usersApi.list(), usersApi.pending().catch(() => [])])
      .then(([allList, pendList]) => {
        const safeAll = Array.isArray(allList) ? allList : [];
        const safePend = Array.isArray(pendList) ? pendList : [];
        setUsers(safeAll);
        setPendingUsers(safePend);
        const drafts = {};
        for (const u of safeAll) drafts[u.id] = u.area || "";
        setAreaDrafts(drafts);
      })
      .catch((err) => setError(err.message || "Failed to load user directory."))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    let active = true;
    if (!isOwner) {
      Promise.resolve().then(() => {
        if (active) setLoading(false);
      });
      return () => {
        active = false;
      };
    }
    Promise.all([usersApi.list(), usersApi.pending().catch(() => [])])
      .then(([allList, pendList]) => {
        if (!active) return;
        const safeAll = Array.isArray(allList) ? allList : [];
        const safePend = Array.isArray(pendList) ? pendList : [];
        setUsers(safeAll);
        setPendingUsers(safePend);
        const drafts = {};
        for (const u of safeAll) drafts[u.id] = u.area || "";
        setAreaDrafts(drafts);
      })
      .catch((err) => {
        if (active) setError(err.message || "Failed to load user directory.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [isOwner]);

  const handleRoleOrAreaUpdate = async (userId, nextRole, nextArea) => {
    try {
      const updated = await usersApi.updateRole(userId, nextRole, nextArea || undefined);
      setUsers((prev) =>
        prev.map((u) =>
          u.id === userId
            ? { ...u, role: updated?.role || nextRole, area: updated?.area ?? nextArea }
            : u
        )
      );
      setSuccessMsg("User role & coverage area updated.");
      setTimeout(() => setSuccessMsg(null), 3000);
    } catch (err) {
      alert(err.message || "Failed to update role.");
    }
  };

  const handleApproveStaff = async (userId) => {
    setApprovingId(userId);
    try {
      await usersApi.approve(userId);
      setSuccessMsg("Staff account approved and activated.");
      setTimeout(() => setSuccessMsg(null), 3000);
      loadUsers();
    } catch (err) {
      alert(err.message || "Failed to approve staff account.");
    } finally {
      setApprovingId(null);
    }
  };

  if (!isOwner) {
    return (
      <AdminLayout>
        <div className="p-12 text-center bg-white rounded-lg border border-neutral-200">
          <Shield className="w-12 h-12 text-neutral-400 mx-auto mb-3" />
          <h2 className="text-lg font-bold text-neutral-800">Authorisation Required</h2>
          <p className="text-sm text-neutral-500 mt-1">
            Only portal owners and Editors-in-Chief may manage editorial staff and roles.
          </p>
        </div>
      </AdminLayout>
    );
  }

  return (
    <AdminLayout>
      <PageHeader
        title="Users & Editorial Roles"
        description="Approve staff applications, assign roles, and set coverage areas"
      >
        <Button variant="outline" size="sm" onClick={loadUsers} disabled={loading}>
          <RefreshCw className={`w-4 h-4 ${loading ? "animate-spin" : ""}`} />
          Refresh
        </Button>
      </PageHeader>

      {successMsg && (
        <div className="mb-4 p-3 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded text-sm flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
          {successMsg}
        </div>
      )}

      {error && (
        <div className="mb-4 p-3 bg-red-50 border border-red-200 text-red-800 rounded text-sm flex items-center gap-2">
          <AlertCircle className="w-4 h-4 text-red-600 shrink-0" />
          {error}
        </div>
      )}

      {/* Pending Staff Approval Queue (GET /api/accounts/users/pending/) */}
      {pendingUsers.length > 0 && (
        <div className="mb-6 bg-amber-50/70 border border-amber-200 rounded-lg overflow-hidden shadow-xs">
          <div className="px-4 py-3 border-b border-amber-200 flex items-center gap-2">
            <Clock className="w-4 h-4 text-amber-700" />
            <h2 className="text-xs font-bold uppercase tracking-wider text-amber-900">
              Pending Staff Approvals ({pendingUsers.length})
            </h2>
          </div>
          <div className="divide-y divide-amber-200/70 bg-white">
            {pendingUsers.map((u) => (
              <div
                key={u.id}
                className="px-4 py-3 flex flex-wrap items-center justify-between gap-3 text-xs"
              >
                <div>
                  <p className="font-bold text-neutral-900">
                    {[u.first_name, u.last_name].filter(Boolean).join(" ") || u.email}
                  </p>
                  <p className="text-neutral-500 font-mono">
                    {u.email} · {u.role}
                    {u.area ? ` · Area: ${u.area}` : ""}
                  </p>
                </div>
                <Button
                  size="sm"
                  onClick={() => handleApproveStaff(u.id)}
                  disabled={approvingId === u.id}
                  className="bg-[#167A37] hover:bg-[#0F5C28]"
                >
                  <UserCheck className="w-4 h-4" />
                  {approvingId === u.id ? "Approving…" : "Approve Staff"}
                </Button>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="bg-white border border-neutral-200 rounded-lg overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b bg-neutral-50/80 text-neutral-600 font-semibold uppercase tracking-wider">
                <th className="px-4 py-3">Name</th>
                <th className="px-4 py-3">Email</th>
                <th className="px-4 py-3">Current Role</th>
                <th className="px-4 py-3">Coverage Area</th>
                <th className="px-4 py-3">Assign Role</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-200">
              {loading ? (
                <tr>
                  <td colSpan={5} className="px-4 py-8 text-center text-neutral-400">
                    Loading…
                  </td>
                </tr>
              ) : users.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-4 py-8 text-center text-neutral-400">
                    No users found.
                  </td>
                </tr>
              ) : (
                users.map((u) => {
                  const fullName =
                    [u.first_name, u.last_name].filter(Boolean).join(" ") || "Unnamed Staff";
                  return (
                    <tr key={u.id} className="hover:bg-neutral-50 transition-colors">
                      <td className="px-4 py-3 font-semibold text-neutral-900">
                        {fullName}
                        {u.is_pending_approval && (
                          <span className="ml-2 inline-block rounded bg-amber-100 px-1.5 py-0.5 text-[10px] font-bold text-amber-800">
                            Pending
                          </span>
                        )}
                      </td>
                      <td className="px-4 py-3 font-mono text-neutral-600">{u.email}</td>
                      <td className="px-4 py-3">
                        <Badge variant={u.role === "OWNER" ? "default" : "secondary"}>
                          {u.role}
                        </Badge>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-1.5">
                          <Input
                            value={areaDrafts[u.id] ?? ""}
                            onChange={(e) =>
                              setAreaDrafts((prev) => ({ ...prev, [u.id]: e.target.value }))
                            }
                            placeholder="e.g. Dhaka"
                            disabled={u.id === currentUser?.id}
                            className="h-8 w-32 text-xs"
                          />
                          <Button
                            type="button"
                            size="sm"
                            variant="outline"
                            disabled={u.id === currentUser?.id}
                            onClick={() =>
                              handleRoleOrAreaUpdate(u.id, u.role, areaDrafts[u.id] || "")
                            }
                            className="h-8 text-[11px]"
                          >
                            Save
                          </Button>
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <select
                          value={u.role}
                          onChange={(e) =>
                            handleRoleOrAreaUpdate(u.id, e.target.value, areaDrafts[u.id] || "")
                          }
                          disabled={u.id === currentUser?.id}
                          className="h-8 border border-neutral-300 rounded px-2 text-xs bg-white focus:ring-2 focus:ring-neutral-400 outline-none disabled:opacity-50 cursor-pointer"
                        >
                          {ROLES.map((r) => (
                            <option key={r.value} value={r.value}>
                              {r.label}
                            </option>
                          ))}
                        </select>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </AdminLayout>
  );
}
