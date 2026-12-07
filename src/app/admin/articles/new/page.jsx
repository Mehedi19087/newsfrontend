"use client";

import Link from "@/lib/router";
import { useRouter } from "@/lib/router";
import { useEffect, useState } from "react";
import { AdminLayout, PageHeader } from "@/components/admin/AdminLayout.jsx";
import {
  isEditorRole,
  articlesApi,
  categoriesApi,
  districtsApi,
} from "@/lib/api-client.js";
import { useAdminAuth } from "@/lib/admin-auth.jsx";
import { Button, Input, Label, Textarea, Select, Switch } from "@/components/admin/ui.jsx";
import { categoryDisplayName } from "@/lib/brand.js";
import { Send, CheckCircle2, Save, ImagePlus, X, ArrowLeft } from "lucide-react";

const MAX_IMAGE_SIZE = 5 * 1024 * 1024;
const ACCEPTED_IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp"];

export default function NewArticlePage() {
  const router = useRouter();
  const { user } = useAdminAuth();
  const [cats, setCats] = useState([]);
  const [districtOptions, setDistrictOptions] = useState([]);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);

  const [title, setTitle] = useState("");
  const [slugInput, setSlugInput] = useState("");
  const [content, setContent] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [districtId, setDistrictId] = useState("none");
  const [authorLabel, setAuthorLabel] = useState("");
  const [isBreaking, setIsBreaking] = useState(false);
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState("");

  const isEditor = isEditorRole(user?.role);

  useEffect(() => {
    Promise.all([
      categoriesApi.list(),
      districtsApi.list().catch(() => []),
    ])
      .then(([c, d]) => {
        const catList = Array.isArray(c) ? c : [];
        const distList = Array.isArray(d) ? d : [];
        setCats(catList);
        setDistrictOptions(distList);
        if (catList.length > 0) setCategoryId(String(catList[0].id));
      })
      .catch((err) => setError(err.message || "Failed to load sections."));
  }, []);

  useEffect(() => {
    return () => {
      if (imagePreview) URL.revokeObjectURL(imagePreview);
    };
  }, [imagePreview]);

  const handleImageChange = (file) => {
    if (!file) return;
    if (!ACCEPTED_IMAGE_TYPES.includes(file.type)) {
      setError("Please upload a JPG, PNG, or WebP image.");
      return;
    }
    if (file.size > MAX_IMAGE_SIZE) {
      setError("Image size must not exceed 5 MB.");
      return;
    }

    setError(null);
    setImageFile(file);
    setImagePreview(URL.createObjectURL(file));
  };

  const clearImage = () => {
    setImageFile(null);
    setImagePreview("");
  };

  const handleCreate = async (e, mode) => {
    e.preventDefault();
    if (!title.trim() || !content.trim() || !categoryId) {
      setError("Please complete Headline, Section, and Article Body.");
      return;
    }
    if (title.trim().length > 255) {
      setError("Headline must not exceed 255 characters.");
      return;
    }

    setSubmitting(true);
    setError(null);

    const status = mode === "PUBLISH" && isEditor ? "PUBLISHED" : "DRAFT";

    try {
      let created;
      if (imageFile) {
        const form = new FormData();
        form.append("title", title.trim());
        if (slugInput.trim()) form.append("slug", slugInput.trim());
        form.append("content", content.trim());
        form.append("category_id", String(categoryId));
        if (districtId && districtId !== "none") {
          form.append("district_ids", String(districtId));
        }
        if (authorLabel) form.append("author_label", authorLabel);
        form.append("is_breaking", String(isBreaking));
        form.append("status", status);
        form.append("featured_image", imageFile);
        created = await articlesApi.createWithImage(form);
      } else {
        created = await articlesApi.create({
          title: title.trim(),
          ...(slugInput.trim() ? { slug: slugInput.trim() } : {}),
          content: content.trim(),
          category_id: Number(categoryId),
          ...(districtId && districtId !== "none"
            ? { district_ids: [Number(districtId)] }
            : {}),
          ...(authorLabel ? { author_label: authorLabel } : {}),
          is_breaking: isBreaking,
          status,
        });
      }

      if (mode === "SUBMIT" && created?.slug) {
        await articlesApi.submit(created.slug);
      }

      router.push(
        `/admin/articles?status=${
          mode === "SUBMIT" ? "PENDING" : status === "PUBLISHED" ? "PUBLISHED" : "DRAFT"
        }`
      );
    } catch (err) {
      setError(err.message || "Failed to save article.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AdminLayout>
      <PageHeader
        title="Compose New Article"
        description="Draft a Padma News 24 dispatch with featured photography"
      >
        <Link href="/admin/articles">
          <Button variant="outline" size="sm">
            <ArrowLeft className="w-4 h-4" />
            Back to Articles
          </Button>
        </Link>
      </PageHeader>

      <form className="space-y-6 max-w-4xl bg-white border border-neutral-200 rounded-lg p-6 shadow-sm">
        {error && (
          <div className="p-3 bg-red-50 border border-red-200 text-red-700 rounded text-sm">
            {error}
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="md:col-span-2">
            <Label htmlFor="title">Headline * (max 255 chars)</Label>
            <Input
              id="title"
              required
              maxLength={255}
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="সংবাদের শিরোনাম লিখুন…"
              className="text-base font-semibold"
            />
          </div>
          <div>
            <Label htmlFor="slug">URL Slug (optional)</Label>
            <Input
              id="slug"
              value={slugInput}
              onChange={(e) => setSlugInput(e.target.value)}
              placeholder="Auto-generated if blank"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <Label htmlFor="category">Section *</Label>
            <Select
              id="category"
              value={categoryId}
              onChange={setCategoryId}
              options={
                cats.length > 0
                  ? cats.map((c) => ({
                      value: String(c.id),
                      label: categoryDisplayName(c.slug, c.name),
                    }))
                  : [{ value: "", label: "Create a category first" }]
              }
            />
          </div>
          <div>
            <Label htmlFor="district">District (optional)</Label>
            <Select
              id="district"
              value={districtId}
              onChange={setDistrictId}
              options={[
                { value: "none", label: "National / No specific district" },
                ...districtOptions.map((d) => ({
                  value: String(d.id),
                  label: d.name,
                })),
              ]}
            />
          </div>
          <div>
            <Label htmlFor="author_label">Author Byline (optional)</Label>
            <Select
              id="author_label"
              value={authorLabel}
              onChange={setAuthorLabel}
              options={[
                { value: "", label: "Auto (based on role)" },
                { value: "REPORTER", label: "নিজস্ব প্রতিবেদক (REPORTER)" },
                { value: "EDITOR", label: "সম্পাদক (EDITOR)" },
              ]}
            />
          </div>
        </div>

        <div>
          <Label>Featured Image (1200×650 recommended · max 5 MB)</Label>
          {imagePreview ? (
            <div className="relative border rounded-lg overflow-hidden bg-neutral-100 max-w-md">
              <img src={imagePreview} alt="Preview" className="w-full h-48 object-cover" />
              <button
                type="button"
                onClick={clearImage}
                className="absolute top-2 right-2 bg-black/70 hover:bg-black text-white p-1 rounded-full cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <label className="flex flex-col items-center justify-center border-2 border-dashed border-neutral-300 hover:border-neutral-400 rounded-lg p-6 cursor-pointer bg-neutral-50/50 hover:bg-neutral-50 transition-colors">
              <ImagePlus className="w-8 h-8 text-neutral-400 mb-2" />
              <span className="text-sm font-medium text-neutral-700">
                Click to upload featured image
              </span>
              <span className="text-xs text-neutral-400 mt-1">
                Maximum 5 MB (JPG, PNG, WebP)
              </span>
              <input
                type="file"
                accept={ACCEPTED_IMAGE_TYPES.join(",")}
                onChange={(e) => handleImageChange(e.target.files?.[0] || null)}
                className="hidden"
              />
            </label>
          )}
        </div>

        <div>
          <Label htmlFor="content">Article Body *</Label>
          <Textarea
            id="content"
            required
            rows={12}
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder="পূর্ণ সংবাদ লিখুন…"
            className="font-serif text-base leading-relaxed"
          />
          <p className="text-xs text-neutral-400 mt-1 text-right">
            Characters: {content.length}
          </p>
        </div>

        <div className="flex items-center justify-between border-t pt-4">
          <div>
            <span className="text-sm font-semibold text-neutral-800 block">Breaking News</span>
            <span className="text-xs text-neutral-500">
              Feature prominently in the front-page live breaking ticker.
            </span>
          </div>
          <Switch checked={isBreaking} onCheckedChange={setIsBreaking} />
        </div>

        <div className="flex flex-wrap items-center justify-end gap-3 border-t pt-6">
          <Button
            type="button"
            variant="outline"
            disabled={submitting}
            onClick={(e) => handleCreate(e, "DRAFT")}
          >
            <Save className="w-4 h-4" />
            Save Draft
          </Button>

          <Button
            type="button"
            variant="secondary"
            disabled={submitting}
            onClick={(e) => handleCreate(e, "SUBMIT")}
          >
            <Send className="w-4 h-4" />
            Submit for Review
          </Button>

          {isEditor && (
            <Button
              type="button"
              variant="default"
              className="bg-[#167A37] hover:bg-[#0F5C28]"
              disabled={submitting}
              onClick={(e) => handleCreate(e, "PUBLISH")}
            >
              <CheckCircle2 className="w-4 h-4" />
              Publish Immediately
            </Button>
          )}
        </div>
      </form>
    </AdminLayout>
  );
}
