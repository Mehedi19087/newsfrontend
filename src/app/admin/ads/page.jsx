"use client";

import { useEffect, useState } from "react";
import { Plus, Trash2, Pencil, ImagePlus, RefreshCw, X, ExternalLink } from "lucide-react";
import { AdminLayout, PageHeader } from "@/components/admin/AdminLayout.jsx";
import { adsApi } from "@/lib/api-client.js";
import { Button, Input, Label, Select, Switch, Badge } from "@/components/admin/ui.jsx";

const MAX_IMAGE_SIZE = 5 * 1024 * 1024;
const ACCEPTED_IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp"];

const SLOTS = [
  { value: "BANNER_TOP", label: "Header Leaderboard (BANNER_TOP)" },
  { value: "SIDEBAR", label: "Right Rail Sidebar (SIDEBAR)" },
  { value: "IN_ARTICLE", label: "In-Article Placement (IN_ARTICLE)" },
  { value: "HOME_IN_FEED", label: "Home In-Feed Banner (HOME_IN_FEED)" },
  { value: "HOME_BOTTOM", label: "Home Bottom Banner (HOME_BOTTOM)" },
];

export default function AdsPage() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [filter, setFilter] = useState("ALL");

  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [title, setTitle] = useState("");
  const [slot, setSlot] = useState("BANNER_TOP");
  const [targetUrl, setTargetUrl] = useState("");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [isActive, setIsActive] = useState(true);
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState("");
  const [saving, setSaving] = useState(false);

  const load = () => {
    setLoading(true);
    setError(null);
    adsApi
      .adminList(filter === "ALL" ? undefined : filter)
      .then((data) => setItems(Array.isArray(data) ? data : []))
      .catch((e) => setError(e.message || "Failed to load advertisements."))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    let active = true;
    adsApi
      .adminList(filter === "ALL" ? undefined : filter)
      .then((data) => {
        if (active) setItems(Array.isArray(data) ? data : []);
      })
      .catch((e) => {
        if (active) setError(e.message || "Failed to load advertisements.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [filter]);

  const resetForm = () => {
    setEditingId(null);
    setTitle("");
    setSlot("BANNER_TOP");
    setTargetUrl("");
    setStartDate("");
    setEndDate("");
    setIsActive(true);
    setImageFile(null);
    setImagePreview("");
    setShowForm(false);
  };

  const startEdit = (ad) => {
    setEditingId(ad.id);
    setTitle(ad.title || "");
    setSlot(ad.slot || "BANNER_TOP");
    setTargetUrl(ad.target_url || "");
    setStartDate(ad.start_date ? String(ad.start_date).slice(0, 10) : "");
    setEndDate(ad.end_date ? String(ad.end_date).slice(0, 10) : "");
    setIsActive(Boolean(ad.is_active));
    setImagePreview(ad.image || ad.image_url || "");
    setShowForm(true);
  };

  const handleImageChange = (file) => {
    if (!file) return;
    if (!ACCEPTED_IMAGE_TYPES.includes(file.type)) {
      setError("Please upload a JPG, PNG, or WebP image.");
      return;
    }
    if (file.size > MAX_IMAGE_SIZE) {
      setError("Advertisement image size must not exceed 5 MB.");
      return;
    }
    setError(null);
    setImageFile(file);
    setImagePreview(URL.createObjectURL(file));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!title.trim()) {
      setError("Advertisement title is required.");
      return;
    }
    if (!targetUrl.trim()) {
      setError("Destination URL is required.");
      return;
    }
    if (!endDate) {
      setError("End date is required.");
      return;
    }
    if (startDate && endDate < startDate) {
      setError("End date must be on or after start date.");
      return;
    }
    if (!editingId && !imageFile) {
      setError("Please upload an advertisement image.");
      return;
    }

    setSaving(true);
    setError(null);

    try {
      if (imageFile) {
        const form = new FormData();
        form.append("title", title.trim());
        form.append("slot", slot);
        form.append("target_url", targetUrl.trim());
        if (startDate) form.append("start_date", startDate);
        if (endDate) form.append("end_date", endDate);
        form.append("is_active", String(isActive));
        form.append("image", imageFile);

        if (editingId) {
          await adsApi.updateWithImage(editingId, form);
        } else {
          await adsApi.createWithImage(form);
        }
      } else {
        await adsApi.update(editingId, {
          title: title.trim(),
          slot,
          target_url: targetUrl.trim(),
          ...(startDate ? { start_date: startDate } : {}),
          ...(endDate ? { end_date: endDate } : {}),
          is_active: isActive,
        });
      }

      resetForm();
      load();
    } catch (err) {
      setError(err.message || "Failed to save advertisement.");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    if (!confirm("Are you sure you wish to delete this advertisement?")) return;
    try {
      await adsApi.remove(id);
      setItems((prev) => prev.filter((a) => a.id !== id));
    } catch (err) {
      alert(err.message || "Failed to delete advertisement.");
    }
  };

  const handleToggle = async (ad) => {
    try {
      const updated = await adsApi.update(ad.id, { is_active: !ad.is_active });
      setItems((prev) =>
        prev.map((a) => (a.id === ad.id ? { ...a, is_active: updated.is_active } : a))
      );
    } catch (err) {
      alert(err.message || "Failed to update status.");
    }
  };

  return (
    <AdminLayout>
      <PageHeader
        title="Advertisement Management"
        description="Control leaderboard, sidebar, in-feed, in-article, and bottom slots"
      >
        <Button variant="outline" size="sm" onClick={load} disabled={loading}>
          <RefreshCw className={`w-4 h-4 ${loading ? "animate-spin" : ""}`} />
          Refresh
        </Button>
        {!showForm && (
          <Button
            variant="default"
            size="sm"
            className="bg-[#167A37] hover:bg-[#0F5C28]"
            onClick={() => setShowForm(true)}
          >
            <Plus className="w-4 h-4" />
            New Advertisement
          </Button>
        )}
      </PageHeader>

      {error && (
        <div className="mb-4 p-3 rounded border border-red-200 bg-red-50 text-sm text-red-700">
          {error}
        </div>
      )}

      {showForm && (
        <form
          onSubmit={handleSubmit}
          className="mb-8 bg-white border border-neutral-200 rounded-lg p-6 shadow-sm space-y-4 max-w-2xl"
        >
          <div className="flex items-center justify-between border-b pb-3">
            <h2 className="font-bold text-neutral-900 text-sm">
              {editingId ? "Edit Advertisement" : "Create Advertisement"}
            </h2>
            <button
              type="button"
              onClick={resetForm}
              className="p-1 text-neutral-400 hover:text-neutral-700"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div>
            <Label htmlFor="title">Campaign Title *</Label>
            <Input
              id="title"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Padma News Special Campaign"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <Label htmlFor="slot">Placement Slot *</Label>
              <Select id="slot" value={slot} onChange={setSlot} options={SLOTS} />
            </div>
            <div>
              <Label htmlFor="target_url">Destination URL *</Label>
              <Input
                id="target_url"
                type="url"
                required
                value={targetUrl}
                onChange={(e) => setTargetUrl(e.target.value)}
                placeholder="https://example.com"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <Label htmlFor="start_date">Start Date (optional)</Label>
              <Input
                id="start_date"
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
              />
            </div>
            <div>
              <Label htmlFor="end_date">End Date *</Label>
              <Input
                id="end_date"
                type="date"
                required
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
              />
            </div>
          </div>

          <div>
            <Label>Creative Image * (JPG, PNG, WebP · max 5 MB)</Label>
            {imagePreview ? (
              <div className="relative border rounded p-2 bg-neutral-50 max-w-sm">
                <img src={imagePreview} alt="" className="max-h-40 object-contain mx-auto" />
                <button
                  type="button"
                  onClick={() => {
                    setImageFile(null);
                    setImagePreview("");
                  }}
                  className="absolute top-2 right-2 p-1 bg-black/70 text-white rounded-full hover:bg-black"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <label className="flex flex-col items-center justify-center border-2 border-dashed border-neutral-300 rounded-lg p-4 cursor-pointer hover:bg-neutral-50">
                <ImagePlus className="w-6 h-6 text-neutral-400 mb-1" />
                <span className="text-xs text-neutral-600">Select image file</span>
                <input
                  type="file"
                  accept={ACCEPTED_IMAGE_TYPES.join(",")}
                  onChange={(e) => handleImageChange(e.target.files?.[0] || null)}
                  className="hidden"
                />
              </label>
            )}
          </div>

          <div className="flex items-center justify-between border-t pt-3">
            <div>
              <span className="text-xs font-semibold text-neutral-700 block">Active Campaign</span>
              <span className="text-[11px] text-neutral-400">
                Enable to display immediately across matching slots
              </span>
            </div>
            <Switch checked={isActive} onCheckedChange={setIsActive} />
          </div>

          <div className="flex justify-end gap-2 border-t pt-4">
            <Button type="button" variant="outline" onClick={resetForm}>
              Cancel
            </Button>
            <Button type="submit" disabled={saving} className="bg-[#167A37] hover:bg-[#0F5C28]">
              {saving ? "Saving…" : editingId ? "Update Campaign" : "Publish Campaign"}
            </Button>
          </div>
        </form>
      )}

      <div className="flex flex-wrap gap-2 mb-4">
        {[{ value: "ALL", label: "All Slots" }, ...SLOTS].map((s) => (
          <button
            key={s.value}
            type="button"
            onClick={() => setFilter(s.value)}
            className={`px-3 py-1.5 text-xs font-semibold rounded-md border transition-colors cursor-pointer ${
              filter === s.value
                ? "bg-[#167A37] text-white border-[#167A37]"
                : "bg-white text-neutral-600 hover:bg-neutral-100"
            }`}
          >
            {s.label}
          </button>
        ))}
      </div>

      <div className="bg-white border border-neutral-200 rounded-lg overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b bg-neutral-50/80 text-neutral-600 font-semibold uppercase tracking-wider">
                <th className="px-4 py-3">Advertisement</th>
                <th className="px-4 py-3">Slot</th>
                <th className="px-4 py-3">Impressions / Clicks</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-200">
              {loading ? (
                <tr>
                  <td colSpan={5} className="px-4 py-8 text-center text-neutral-400">
                    Loading…
                  </td>
                </tr>
              ) : items.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-4 py-8 text-center text-neutral-400">
                    No advertisements found.
                  </td>
                </tr>
              ) : (
                items.map((ad) => {
                  const thumb = ad.image || ad.image_url;
                  return (
                    <tr key={ad.id} className="hover:bg-neutral-50 transition-colors">
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-3">
                          {thumb && (
                            <img
                              src={thumb}
                              alt=""
                              className="w-12 h-12 rounded border object-contain bg-neutral-50 shrink-0"
                            />
                          )}
                          <div className="min-w-0">
                            <p className="font-semibold text-neutral-900 text-sm truncate">
                              {ad.title}
                            </p>
                            {ad.target_url && (
                              <a
                                href={ad.target_url}
                                target="_blank"
                                rel="noreferrer"
                                className="text-[11px] text-blue-600 hover:underline inline-flex items-center gap-1 mt-0.5 truncate max-w-xs"
                              >
                                <ExternalLink className="w-3 h-3 shrink-0" />
                                {ad.target_url}
                              </a>
                            )}
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3 text-neutral-600 font-mono whitespace-nowrap">
                        {ad.slot}
                      </td>
                      <td className="px-4 py-3 text-neutral-600 whitespace-nowrap">
                        <span>{(ad.impressions || 0).toLocaleString("en-GB")} views</span> •{" "}
                        <span>{(ad.clicks || 0).toLocaleString("en-GB")} clicks</span>
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() => handleToggle(ad)}
                          className="cursor-pointer"
                        >
                          {ad.is_active ? (
                            <Badge variant="success">Active</Badge>
                          ) : (
                            <Badge variant="secondary">Paused</Badge>
                          )}
                        </button>
                      </td>
                      <td className="px-4 py-3 text-right whitespace-nowrap">
                        <div className="flex items-center justify-end gap-1">
                          <button
                            type="button"
                            onClick={() => startEdit(ad)}
                            className="p-1.5 text-neutral-500 hover:text-neutral-900 rounded hover:bg-neutral-100"
                            title="Edit"
                          >
                            <Pencil className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDelete(ad.id)}
                            className="p-1.5 text-red-500 hover:text-red-700 rounded hover:bg-red-50"
                            title="Delete"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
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
