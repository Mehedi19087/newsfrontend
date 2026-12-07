"use client";

import Link from "@/lib/router";
import { useParams, useRouter } from "@/lib/router";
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
import { Save, Send, CheckCircle2, RotateCcw, ImagePlus, X, ArrowLeft } from "lucide-react";

const MAX_IMAGE_SIZE = 5 * 1024 * 1024;
const ACCEPTED_IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp"];

export default function EditArticlePage() {
  const params = useParams();
  const slug = params?.slug ? decodeURIComponent(params.slug) : "";
  const router = useRouter();
  const { user } = useAdminAuth();

  const [article, setArticle] = useState(null);
  const [cats, setCats] = useState([]);
  const [districtOptions, setDistrictOptions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(false);

  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [districtId, setDistrictId] = useState("none");
  const [authorLabel, setAuthorLabel] = useState("");
  const [isBreaking, setIsBreaking] = useState(false);
  const [currentImage, setCurrentImage] = useState("");
  const [imageRemoved, setImageRemoved] = useState(false);
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState("");

  const isEditor = isEditorRole(user?.role);

  useEffect(() => {
    if (!slug) return;
    Promise.all([
      articlesApi.get(slug),
      categoriesApi.list(),
      districtsApi.list().catch(() => []),
    ])
      .then(([art, c, d]) => {
        setArticle(art);
        setCats(Array.isArray(c) ? c : []);
        setDistrictOptions(Array.isArray(d) ? d : []);
        setTitle(art.title || "");
        setContent(art.content || "");
        setCategoryId(art.category ? String(art.category.id) : "");
        setDistrictId(art.districts?.[0]?.id ? String(art.districts[0].id) : "none");
        setAuthorLabel(art.author_label || "");
        setIsBreaking(Boolean(art.is_breaking));
        setCurrentImage(art.featured_image || art.featured_image_url || "");
        setImageRemoved(false);
      })
      .catch((err) => setError(err.message || "Failed to load article."))
      .finally(() => setLoading(false));
  }, [slug]);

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
    setImageFile(file);
    setImageRemoved(false);
    setImagePreview(URL.createObjectURL(file));
  };

  const handleUpdate = async (e, mode) => {
    e.preventDefault();
    if (!title.trim() || !content.trim() || !categoryId) {
      setError("Please complete all required fields.");
      return;
    }

    setSubmitting(true);
    setError(null);
    setSuccess(false);

    try {
      if (mode === "RECALL") {
        await articlesApi.recall(slug);
      } else {
        if (imageFile) {
          const form = new FormData();
          form.append("title", title.trim());
          form.append("content", content.trim());
          form.append("category_id", String(categoryId));
          if (districtId && districtId !== "none") {
            form.append("district_ids", String(districtId));
          }
          if (authorLabel) form.append("author_label", authorLabel);
          form.append("is_breaking", String(isBreaking));
          form.append("featured_image", imageFile);
          await articlesApi.updateWithImage(slug, form);
        } else {
          await articlesApi.update(slug, {
            title: title.trim(),
            content: content.trim(),
            category_id: Number(categoryId),
            district_ids:
              districtId && districtId !== "none" ? [Number(districtId)] : [],
            ...(authorLabel ? { author_label: authorLabel } : {}),
            ...(imageRemoved ? { featured_image: null } : {}),
            is_breaking: isBreaking,
          });
        }

        if (mode === "SUBMIT") {
          await articlesApi.submit(slug);
        } else if (mode === "PUBLISH" && isEditor) {
          if (article?.status === "REJECTED") {
            await articlesApi.recall(slug);
          }
          await articlesApi.approve(slug);
        }
      }

      setSuccess(true);
      setTimeout(() => {
        router.push("/admin/articles");
      }, 900);
    } catch (err) {
      setError(err.message || "Failed to update article.");
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <AdminLayout>
        <div className="p-12 text-center text-sm text-neutral-500">Loading…</div>
      </AdminLayout>
    );
  }

  return (
    <AdminLayout>
      <PageHeader title="Edit Article" description={article?.title}>
        <Link href="/admin/articles">
          <Button variant="outline" size="sm">
            <ArrowLeft className="w-4 h-4" />
            Back to Articles
          </Button>
        </Link>
      </PageHeader>

      <form className="space-y-6 max-w-4xl bg-white border border-neutral-200 rounded-lg p-6 shadow-sm">
        {success && (
          <div className="p-3 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded text-sm">
            Article updated successfully. Returning to article list…
          </div>
        )}
        {error && (
          <div className="p-3 bg-red-50 border border-red-200 text-red-700 rounded text-sm">
            {error}
          </div>
        )}

        <div>
          <Label htmlFor="title">Headline * (max 255 chars)</Label>
          <Input
            id="title"
            required
            maxLength={255}
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="text-base font-semibold"
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <Label htmlFor="category">Section *</Label>
            <Select
              id="category"
              value={categoryId}
              onChange={setCategoryId}
              options={cats.map((c) => ({
                value: String(c.id),
                label: categoryDisplayName(c.slug, c.name),
              }))}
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
            <Label htmlFor="author_label">Author Byline</Label>
            <Select
              id="author_label"
              value={authorLabel}
              onChange={setAuthorLabel}
              options={[
                { value: "", label: "Default" },
                { value: "REPORTER", label: "নিজস্ব প্রতিবেদক (REPORTER)" },
                { value: "EDITOR", label: "সম্পাদক (EDITOR)" },
              ]}
            />
          </div>
        </div>

        <div>
          <Label>Featured Image (max 5 MB)</Label>
          {imagePreview || currentImage ? (
            <div className="relative border rounded-lg overflow-hidden bg-neutral-100 max-w-md">
              <img
                src={imagePreview || currentImage}
                alt="Preview"
                className="w-full h-48 object-cover"
              />
              <button
                type="button"
                onClick={() => {
                  setImageFile(null);
                  setImagePreview("");
                  setCurrentImage("");
                  setImageRemoved(true);
                }}
                className="absolute top-2 right-2 bg-black/70 hover:bg-black text-white p-1 rounded-full cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <label className="flex flex-col items-center justify-center border-2 border-dashed border-neutral-300 hover:border-neutral-400 rounded-lg p-6 cursor-pointer bg-neutral-50/50 hover:bg-neutral-50 transition-colors">
              <ImagePlus className="w-8 h-8 text-neutral-400 mb-2" />
              <span className="text-sm font-medium text-neutral-700">
                Select new image (JPG, PNG, WebP · max 5 MB)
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
            className="font-serif text-base leading-relaxed"
          />
        </div>

        <div className="flex items-center justify-between border-t pt-4">
          <div>
            <span className="text-sm font-semibold text-neutral-800 block">Breaking News</span>
            <span className="text-xs text-neutral-500">
              Highlight this dispatch in the front-page breaking wire.
            </span>
          </div>
          <Switch checked={isBreaking} onCheckedChange={setIsBreaking} />
        </div>

        <div className="flex flex-wrap items-center justify-end gap-3 border-t pt-6">
          <Button
            type="button"
            variant="outline"
            disabled={submitting}
            onClick={(e) => handleUpdate(e, "SAVE")}
          >
            <Save className="w-4 h-4" />
            Save Changes
          </Button>

          {article?.status !== "DRAFT" && (
            <Button
              type="button"
              variant="outline"
              disabled={submitting}
              onClick={(e) => handleUpdate(e, "RECALL")}
            >
              <RotateCcw className="w-4 h-4" />
              Recall to Draft
            </Button>
          )}

          {(article?.status === "DRAFT" || article?.status === "REJECTED") && (
            <Button
              type="button"
              variant="secondary"
              disabled={submitting}
              onClick={(e) => handleUpdate(e, "SUBMIT")}
            >
              <Send className="w-4 h-4" />
              Submit for Review
            </Button>
          )}

          {isEditor && article?.status !== "PUBLISHED" && (
            <Button
              type="button"
              variant="default"
              className="bg-[#167A37] hover:bg-[#0F5C28]"
              disabled={submitting}
              onClick={(e) => handleUpdate(e, "PUBLISH")}
            >
              <CheckCircle2 className="w-4 h-4" />
              Approve &amp; Publish
            </Button>
          )}
        </div>
      </form>
    </AdminLayout>
  );
}
