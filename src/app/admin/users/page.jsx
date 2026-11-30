"use client";

import { useEffect, useState } from "react";
import { UserPlus, RefreshCw, CheckCircle2, Shield, AlertCircle } from "lucide-react";
import { AdminLayout, PageHeader } from "@/components/admin/AdminLayout.jsx";
import { usersApi, isOwnerRole } from "@/lib/api-client.js";
import { useAdminAuth } from "@/lib/admin-auth.js";
import { Button, Input, Label, Select, Badge, Dialog } from "@/components/admin/ui.jsx";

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
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [successMsg, setSuccessMsg] = useState(null);

  const [createDialogOpen, setCreateDialogOpen] = useState(false);
  const [creating, setCreating] = useState(false);
  const [createError, setCreateError] = useState(null);
  const [formData, setFormData] = useState({
    first_name: "",
    last_name: "",
    email: "",
    password: "",
    role: "REPORTER",
  });

  const isOwner = isOwnerRole(currentUser?.role);

  const loadUsers = () => {
    setLoading(true);
    setError(null);
    usersApi
      .list()
      .then((data) => setUsers(Array.isArray(data) ? data : []))
      .catch((err) => setError(err.message || "Failed to load user directory."))
      .finally(() => setLoading(false));
  };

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
    usersApi
      .list()
      .then((data) => {
        if (active) setUsers(Array.isArray(data) ? data : []);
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

  const handleRoleChange = async (userId, newRole) => {
    try {
      const updated = await usersApi.updateRole(userId, newRole);
      setUsers((prev) =>
        prev.map((u) => (u.id === userId ? { ...u, role: updated.role } : u))
      );
      setSuccessMsg("Role updated successfully.");
      setTimeout(() => setSuccessMsg(null), 3000);
    } catch (err) {
      alert(err.message || "Failed to update role.");
    }
  };

  const handleCreateUser = async (e) => {
    e.preventDefault();
    if (!formData.email.trim() || !formData.password.trim()) {
      setCreateError("Email address and password are required.");
      return;
    }
    setCreating(true);
    setCreateError(null);
    try {
      const created = await usersApi.create({
        first_name: formData.first_name.trim(),
        last_name: formData.last_name.trim(),
        email: formData.email.trim(),
        password: formData.password.trim(),
        role: formData.role,
      });
      setUsers((prev) => [created, ...prev]);
      setCreateDialogOpen(false);
      setFormData({
        first_name: "",
        last_name: "",
        email: "",
        password: "",
        role: "REPORTER",
      });
      setSuccessMsg("New staff member created successfully.");
      setTimeout(() => setSuccessMsg(null), 3000);
    } catch (err) {
      setCreateError(err.message || "Failed to create user.");
    } finally {
      setCreating(false);
    }
  };

  if (!isOwner) {
    return (
      <AdminLayout>
        <div className="p-12 text-center bg-white rounded-lg border border-neutral-200">
          <Shield className="w-12 h-12 text-neutral-400 mx-auto mb-3" />
          <h2 className="text-lg font-bold text-neutral-800">Authorisation Required</h2>
          <p className="text-sm text-neutral-500 mt-1">
            Only portal owners and senior administrators may manage editorial staff and roles.
          </p>
        </div>
      </AdminLayout>
    );
  }

  return (
    <AdminLayout>
      <PageHeader
        title="Users & Editorial Roles"
        description="Manage correspondents, editors, and newsroom permissions"
      >
        <Button variant="outline" size="sm" onClick={loadUsers} disabled={loading}>
          <RefreshCw className={`w-4 h-4 ${loading ? "animate-spin" : ""}`} />
          Refresh
        </Button>
        <Button
          variant="default"
          size="sm"
          className="bg-[#006A4E] hover:bg-[#004D38]"
          onClick={() => setCreateDialogOpen(true)}
        >
          <UserPlus className="w-4 h-4" />
          Add Correspondent / Editor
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

      <div className="bg-white border border-neutral-200 rounded-lg overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b bg-neutral-50/80 text-neutral-600 font-semibold uppercase tracking-wider">
                <th className="px-4 py-3">Name</th>
                <th className="px-4 py-3">Email</th>
                <th className="px-4 py-3">Current Role</th>
                <th className="px-4 py-3">Assign Role</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-200">
              {loading ? (
                <tr>
                  <td colSpan={4} className="px-4 py-8 text-center text-neutral-400">
                    Loading…
                  </td>
                </tr>
              ) : users.length === 0 ? (
                <tr>
                  <td colSpan={4} className="px-4 py-8 text-center text-neutral-400">
                    No users found.
                  </td>
                </tr>
              ) : (
                users.map((u) => {
                  const fullName =
                    [u.first_name, u.last_name].filter(Boolean).join(" ") || "Unnamed Staff";
                  return (
                    <tr key={u.id} className="hover:bg-neutral-50 transition-colors">
                      <td className="px-4 py-3 font-semibold text-neutral-900">{fullName}</td>
                      <td className="px-4 py-3 font-mono text-neutral-600">{u.email}</td>
                      <td className="px-4 py-3">
                        <Badge variant={u.role === "OWNER" ? "default" : "secondary"}>
                          {u.role}
                        </Badge>
                      </td>
                      <td className="px-4 py-3">
                        <select
                          value={u.role}
                          onChange={(e) => handleRoleChange(u.id, e.target.value)}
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

      <Dialog
        open={createDialogOpen}
        onOpenChange={setCreateDialogOpen}
        title="Add New Staff Member"
        description="Enter details for the new correspondent or editor."
      >
        <form onSubmit={handleCreateUser} className="space-y-4 pt-2">
          {createError && (
            <div className="p-2 bg-red-50 text-red-700 text-xs rounded border border-red-200">
              {createError}
            </div>
          )}

          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label htmlFor="fname">First Name</Label>
              <Input
                id="fname"
                value={formData.first_name}
                onChange={(e) => setFormData({ ...formData, first_name: e.target.value })}
                placeholder="e.g. Arthur"
              />
            </div>
            <div>
              <Label htmlFor="lname">Surname</Label>
              <Input
                id="lname"
                value={formData.last_name}
                onChange={(e) => setFormData({ ...formData, last_name: e.target.value })}
                placeholder="e.g. Clarke"
              />
            </div>
          </div>

          <div>
            <Label htmlFor="uemail">Email Address *</Label>
            <Input
              id="uemail"
              type="email"
              required
              value={formData.email}
              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              placeholder="reporter@padmanews24.com"
            />
          </div>

          <div>
            <Label htmlFor="upassword">Password * (minimum 8 characters)</Label>
            <Input
              id="upassword"
              type="password"
              required
              minLength={8}
              value={formData.password}
              onChange={(e) => setFormData({ ...formData, password: e.target.value })}
              placeholder="••••••••"
            />
          </div>

          <div>
            <Label htmlFor="urole">Editorial Role *</Label>
            <Select
              id="urole"
              value={formData.role}
              onChange={(val) => setFormData({ ...formData, role: val })}
              options={ROLES}
            />
          </div>

          <div className="flex justify-end gap-2 pt-4 border-t">
            <Button
              type="button"
              variant="outline"
              onClick={() => setCreateDialogOpen(false)}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={creating} className="bg-[#006A4E] hover:bg-[#004D38]">
              {creating ? "Creating…" : "Create User"}
            </Button>
          </div>
        </form>
      </Dialog>
    </AdminLayout>
  );
}
