"use client";

import { useEffect, useState } from "react";
import { Trash2, Pencil, Plus, X, RefreshCw } from "lucide-react";
import { AdminLayout, PageHeader } from "@/components/admin/AdminLayout.jsx";
import { categoriesApi } from "@/lib/api-client.js";
import { Button, Input, Label } from "@/components/admin/ui.jsx";
import { categoryDisplayName } from "@/lib/brand.js";

export default function CategoriesPage() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [editing, setEditing] = useState(null);
  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");
  const [serial, setSerial] = useState("");

  const load = () => {
    setLoading(true);
    setError(null);
    categoriesApi
      .list()
      .then((data) => setItems(Array.isArray(data) ? data : []))
      .catch((e) => setError(e.message || "Failed to load categories."))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    let active = true;
    categoriesApi
      .list()
      .then((data) => {
        if (active) setItems(Array.isArray(data) ? data : []);
      })
      .catch((e) => {
        if (active) setError(e.message || "Failed to load categories.");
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
    setName("");
    setSlug("");
    setSerial("");
  };

  const startEdit = (cat) => {
    setEditing(cat);
    setName(cat.name || "");
    setSlug(cat.slug || "");
    setSerial(
      cat.serial !== null && cat.serial !== undefined ? String(cat.serial) : ""
    );
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    const payload = {
      name: name.trim(),
      ...(slug.trim() ? { slug: slug.trim() } : {}),
      ...(serial !== "" ? { serial: Number(serial) } : {}),
    };
    try {
      if (editing) {
        await categoriesApi.update(editing.slug, payload);
      } else {
        await categoriesApi.create(payload);
      }
      reset();
      load();
    } catch (err) {
      setError(err.message || "Failed to save category.");
    }
  };

  const onDelete = async (c) => {
    if (!confirm(`Delete the category "${categoryDisplayName(c.slug, c.name)}"?`)) return;
    setError(null);
    try {
      await categoriesApi.remove(c.slug);
      load();
    } catch (err) {
      setError(err.message || "Failed to delete category.");
    }
  };

  return (
    <AdminLayout>
      <PageHeader
        title="Sections & Categories"
        description="Create, edit, and order your publication's editorial sections"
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
          className="bg-white rounded-lg border border-neutral-200 p-5 space-y-4 h-fit shadow-sm"
        >
          <div className="flex items-center justify-between">
            <h2 className="font-bold text-neutral-900 text-sm">
              {editing ? "Edit Category" : "Add New Category"}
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
            <Label htmlFor="name">Section Name *</Label>
            <Input
              id="name"
              required
              placeholder="e.g. জাতীয়"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label htmlFor="slug">URL Slug (optional)</Label>
              <Input
                id="slug"
                placeholder="e.g. national"
                value={slug}
                onChange={(e) => setSlug(e.target.value)}
              />
            </div>
            <div>
              <Label htmlFor="serial">Order Serial</Label>
              <Input
                id="serial"
                type="number"
                min={0}
                placeholder="e.g. 1"
                value={serial}
                onChange={(e) => setSerial(e.target.value)}
              />
            </div>
          </div>
          <div className="flex items-center gap-2 pt-2">
            <Button type="submit" className="w-full bg-[#167A37] hover:bg-[#0F5C28]">
              {editing ? (
                <>
                  <Pencil className="w-4 h-4" />
                  Update Category
                </>
              ) : (
                <>
                  <Plus className="w-4 h-4" />
                  Create Category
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
                  <th className="px-4 py-3 w-16">Serial</th>
                  <th className="px-4 py-3">Section</th>
                  <th className="px-4 py-3">Slug</th>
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
                      No categories created yet.
                    </td>
                  </tr>
                ) : (
                  items.map((c) => (
                    <tr key={c.id || c.slug} className="hover:bg-neutral-50 transition-colors">
                      <td className="px-4 py-3 font-mono text-neutral-500">
                        {c.serial ?? "—"}
                      </td>
                      <td className="px-4 py-3 font-semibold text-neutral-900">
                        {categoryDisplayName(c.slug, c.name)}
                      </td>
                      <td className="px-4 py-3 font-mono text-neutral-500">{c.slug}</td>
                      <td className="px-4 py-3 text-right whitespace-nowrap">
                        <div className="flex items-center justify-end gap-1">
                          <button
                            type="button"
                            onClick={() => startEdit(c)}
                            className="p-1.5 text-neutral-500 hover:text-neutral-900 rounded hover:bg-neutral-100"
                            title="Edit"
                          >
                            <Pencil className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => onDelete(c)}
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
