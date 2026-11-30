"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { AdminLayout, PageHeader } from "@/components/admin/AdminLayout.jsx";
import { isEditorRole, articlesApi, categoriesApi } from "@/lib/api-client.js";
import { useAdminAuth } from "@/lib/admin-auth.js";
import { Button, Input, Label, Textarea, Select, Switch } from "@/components/admin/ui.jsx";
import { districts } from "@/lib/districts.js";
import { categoryDisplayName } from "@/lib/brand.js";
import { Save, Send, CheckCircle2, ImagePlus, X, ArrowLeft } from "lucide-react";

const MAX_IMAGE_SIZE = 8 * 1024 * 1024;
const ACCEPTED_IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp"];

export default function EditArticlePage() {
  const params = useParams();
  const slug = params?.slug ? decodeURIComponent(params.slug) : "";
  const router = useRouter();
  const { user } = useAdminAuth();

  const [article, setArticle] = useState(null);
  const [cats, setCats] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(false);

  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [districtSlug, setDistrictSlug] = useState("none");
  const [isBreaking, setIsBreaking] = useState(false);
  const [aiSummary, setAiSummary] = useState("");
  const [audioFileUrl, setAudioFileUrl] = useState("");
  const [currentImage, setCurrentImage] = useState("");
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState("");

  const isEditor = isEditorRole(user?.role);

  useEffect(() => {
    if (!slug) return;
    Promise.all([articlesApi.get(slug), categoriesApi.list()])
      .then(([art, c]) => {
        setArticle(art);
        setCats(Array.isArray(c) ? c : []);
        setTitle(art.title || "");
        setContent(art.content || "");
        setCategoryId(art.category ? String(art.category.id) : "");
        setDistrictSlug(art.districts?.[0]?.slug || "none");
        setIsBreaking(Boolean(art.is_breaking));
        setAiSummary(art.ai_summary || "");
        setAudioFileUrl(art.audio_file_url || "");
        setCurrentImage(art.featured_image_url || "");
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
      setError("Image size must not exceed 8 MB.");
      return;
    }
    setImageFile(file);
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
      if (imageFile) {
        const form = new FormData();
        form.append("title", title.trim());
        form.append("content", content.trim());
        form.append("category_id", categoryId);
        if (districtSlug && districtSlug !== "none") {
          form.append("districts", districtSlug);
        }
        form.append("is_breaking", String(isBreaking));
        form.append("ai_summary", aiSummary.trim());
        form.append("audio_file_url", audioFileUrl.trim());
        form.append("image", imageFile);
        await articlesApi.updateWithImage(slug, form);
      } else {
        await articlesApi.update(slug, {
          title: title.trim(),
          content: content.trim(),
          category_id: Number(categoryId),
          is_breaking: isBreaking,
          ai_summary: aiSummary.trim(),
          audio_file_url: audioFileUrl.trim(),
        });
      }

      if (mode === "SUBMIT") {
        await articlesApi.submit(slug);
      } else if (mode === "PUBLISH" && isEditor) {
        await articlesApi.submit(slug);
        await articlesApi.approve(slug);
      }

      setSuccess(true);
      setTimeout(() => {
        router.push("/admin/articles");
      }, 1200);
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
          <Label htmlFor="title">Headline *</Label>
          <Input
            id="title"
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="text-base font-semibold"
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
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
            <Label htmlFor="district">Region / District (optional)</Label>
            <Select
              id="district"
              value={districtSlug}
              onChange={setDistrictSlug}
              options={[
                { value: "none", label: "International / National (No specific district)" },
                ...districts.map((d) => ({ value: d.slug, label: d.name })),
              ]}
            />
          </div>
        </div>

        <div>
          <Label>Featured Photograph</Label>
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
                }}
                className="absolute top-2 right-2 bg-black/70 hover:bg-black text-white p-1 rounded-full cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <label className="flex flex-col items-center justify-center border-2 border-dashed border-neutral-300 hover:border-neutral-400 rounded-lg p-6 cursor-pointer bg-neutral-50/50 hover:bg-neutral-50 transition-colors">
              <ImagePlus className="w-8 h-8 text-neutral-400 mb-2" />
              <span className="text-sm font-medium text-neutral-700">Select new image</span>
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

        <div className="border-t pt-4 space-y-4">
          <div>
            <Label htmlFor="ai_summary">AI Summary / At a Glance</Label>
            <Textarea
              id="ai_summary"
              rows={3}
              value={aiSummary}
              onChange={(e) => setAiSummary(e.target.value)}
            />
          </div>
          <div>
            <Label htmlFor="audio_url">Audio Edition URL</Label>
            <Input
              id="audio_url"
              type="url"
              value={audioFileUrl}
              onChange={(e) => setAudioFileUrl(e.target.value)}
            />
          </div>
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

          {article?.status === "DRAFT" && (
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
              className="bg-[#006A4E] hover:bg-[#004D38]"
              disabled={submitting}
              onClick={(e) => handleUpdate(e, "PUBLISH")}
            >
              <CheckCircle2 className="w-4 h-4" />
              Publish
            </Button>
          )}
        </div>
      </form>
    </AdminLayout>
  );
}
