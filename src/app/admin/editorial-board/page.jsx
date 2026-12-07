"use client";

import { useEffect, useState } from "react";
import { Trash2, Pencil, Plus, X, RefreshCw, Star } from "lucide-react";
import { AdminLayout, PageHeader } from "@/components/admin/AdminLayout.jsx";
import { editorialBoardApi } from "@/lib/api-client.js";
import { Button, Input, Label, Switch, Badge } from "@/components/admin/ui.jsx";

export default function EditorialBoardAdminPage() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [editing, setEditing] = useState(null);

  const [role, setRole] = useState("");
  const [name, setName] = useState("");
  const [title, setTitle] = useState("");
  const [org, setOrg] = useState("");
  const [extra, setExtra] = useState("");
  const [serial, setSerial] = useState("");
  const [featured, setFeatured] = useState(false);

  const load = () => {
    setLoading(true);
    setError(null);
    editorialBoardApi
      .list()
      .then((data) => setItems(Array.isArray(data) ? data : []))
      .catch((e) => setError(e.message || "Failed to load editorial board."))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    let active = true;
    editorialBoardApi
      .list()
      .then((data) => {
        if (active) setItems(Array.isArray(data) ? data : []);
      })
      .catch((e) => {
        if (active) setError(e.message || "Failed to load editorial board.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const reset = () => {
    setEditing(null);
    setRole("");
    setName("");
    setTitle("");
    setOrg("");
    setExtra("");
    setSerial("");
    setFeatured(false);
  };

  const startEdit = (member) => {
    setEditing(member);
    setRole(member.role || "");
    setName(member.name || "");
    setTitle(member.title || "");
    setOrg(member.org || "");
    setExtra(member.extra || "");
    setSerial(member.serial !== null && member.serial !== undefined ? String(member.serial) : "");
    setFeatured(Boolean(member.featured));
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    const payload = {
      role: role.trim(),
      name: name.trim(),
      title: title.trim(),
      org: org.trim(),
      extra: extra.trim(),
      featured,
      ...(serial !== "" ? { serial: Number(serial) } : {}),
    };
    try {
      if (editing) {
        await editorialBoardApi.update(editing.id, payload);
      } else {
        await editorialBoardApi.create(payload);
      }
      reset();
      load();
    } catch (err) {
      setError(err.message || "Failed to save member.");
    }
  };

  const onDelete = async (member) => {
    if (!confirm(`Remove "${member.name}" from the Editorial Board?`)) return;
    setError(null);
    try {
      await editorialBoardApi.remove(member.id);
      load();
    } catch (err) {
      setError(err.message || "Failed to delete member.");
    }
  };

  return (
    <AdminLayout>
      <PageHeader
        title="Editorial Board"
        description="Manage senior editors and editorial board members shown on the About page"
      >
        <Button variant="outline" size="sm" onClick={load} disabled={loading}>
          <RefreshCw className={`w-4 h-4 ${loading ? "animate-spin" : ""}`} />
          Refresh
        </Button>
      </PageHeader>

      {error && (
        <div className="mb-4 p-3 rounded border border-red-200 bg-red-50 text-sm text-red-700">
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <form
          onSubmit={onSubmit}
          className="bg-white rounded-lg border border-neutral-200 p-5 space-y-3.5 h-fit shadow-sm"
        >
          <div className="flex items-center justify-between">
            <h2 className="font-bold text-neutral-900 text-sm">
              {editing ? "Edit Board Member" : "Add Board Member"}
            </h2>
            {editing && (
              <button
                type="button"
                onClick={reset}
                className="text-neutral-400 hover:text-neutral-700 p-1 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          <div>
            <Label htmlFor="name">Full Name *</Label>
            <Input
              id="name"
              required
              placeholder="e.g. Md. Karim Uddin"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          </div>

          <div>
            <Label htmlFor="role">Editorial Role *</Label>
            <Input
              id="role"
              required
              placeholder="e.g. Editor-in-Chief"
              value={role}
              onChange={(e) => setRole(e.target.value)}
            />
          </div>

          <div>
            <Label htmlFor="title">Title / Designation</Label>
            <Input
              id="title"
              placeholder="e.g. Senior Journalist"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label htmlFor="org">Organisation</Label>
              <Input
                id="org"
                placeholder="Padma News 24"
                value={org}
                onChange={(e) => setOrg(e.target.value)}
              />
            </div>
            <div>
              <Label htmlFor="serial">Display Order (Serial)</Label>
              <Input
                id="serial"
                type="number"
                min={0}
                placeholder="1"
                value={serial}
                onChange={(e) => setSerial(e.target.value)}
              />
            </div>
          </div>

          <div>
            <Label htmlFor="extra">Additional Notes</Label>
            <Input
              id="extra"
              placeholder="Desk, beats, or credentials"
              value={extra}
              onChange={(e) => setExtra(e.target.value)}
            />
          </div>

          <div className="flex items-center justify-between border-t pt-3">
            <span className="text-xs font-semibold text-neutral-700">Featured Member</span>
            <Switch checked={featured} onCheckedChange={setFeatured} />
          </div>

          <div className="flex items-center gap-2 pt-2">
            <Button type="submit" className="w-full bg-[#167A37] hover:bg-[#0F5C28]">
              {editing ? (
                <>
                  <Pencil className="w-4 h-4" />
                  Update Member
                </>
              ) : (
                <>
                  <Plus className="w-4 h-4" />
                  Add Member
                </>
              )}
            </Button>
            {editing && (
              <Button type="button" variant="outline" onClick={reset}>
                Cancel
              </Button>
            )}
          </div>
        </form>

        <div className="lg:col-span-2 bg-white rounded-lg border border-neutral-200 overflow-hidden shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b bg-neutral-50/80 text-neutral-600 font-semibold uppercase tracking-wider">
                  <th className="px-4 py-3 w-14">Order</th>
                  <th className="px-4 py-3">Member</th>
                  <th className="px-4 py-3">Role / Title</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-200">
                {loading ? (
                  <tr>
                    <td colSpan={4} className="px-4 py-8 text-center text-neutral-400">
                      Loading…
                    </td>
                  </tr>
                ) : items.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="px-4 py-8 text-center text-neutral-400">
                      No editorial board members added yet.
                    </td>
                  </tr>
                ) : (
                  items.map((m) => (
                    <tr key={m.id || m.name} className="hover:bg-neutral-50 transition-colors">
                      <td className="px-4 py-3 font-mono text-neutral-500">
                        {m.serial ?? "—"}
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-1.5 font-semibold text-neutral-900">
                          <span>{m.name}</span>
                          {m.featured && (
                            <Star className="w-3.5 h-3.5 text-amber-500 fill-amber-400 shrink-0" />
                          )}
                        </div>
                        {(m.org || m.extra) && (
                          <p className="text-[11px] text-neutral-500 mt-0.5">
                            {[m.org, m.extra].filter(Boolean).join(" · ")}
                          </p>
                        )}
                      </td>
                      <td className="px-4 py-3">
                        {m.role && <Badge variant="secondary">{m.role}</Badge>}
                        {m.title && (
                          <p className="text-[11px] text-neutral-600 mt-1">{m.title}</p>
                        )}
                      </td>
                      <td className="px-4 py-3 text-right whitespace-nowrap">
                        <div className="flex items-center justify-end gap-1">
                          <button
                            type="button"
                            onClick={() => startEdit(m)}
                            className="p-1.5 text-neutral-500 hover:text-neutral-900 rounded hover:bg-neutral-100"
                            title="Edit"
                          >
                            <Pencil className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => onDelete(m)}
                            className="p-1.5 text-red-500 hover:text-red-700 rounded hover:bg-red-50"
                            title="Delete"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </AdminLayout>
  );
}
