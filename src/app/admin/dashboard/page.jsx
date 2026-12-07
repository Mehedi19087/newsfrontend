"use client";

import Link from "@/lib/router";
import { useEffect, useState } from "react";
import { AdminLayout, PageHeader } from "@/components/admin/AdminLayout.jsx";
import { analyticsApi, isEditorRole } from "@/lib/api-client.js";
import { useAdminAuth } from "@/lib/admin-auth.jsx";
import { Button, Card, CardContent } from "@/components/admin/ui.jsx";
import {
  FilePlus2,
  FileText,
  Clock,
  Eye,
  Megaphone,
  FolderTree,
  Users2,
  BarChart3,
  ArrowRight,
} from "lucide-react";

export default function AdminDashboardPage() {
  const { user } = useAdminAuth();
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;
    let active = true;
    analyticsApi
      .overview()
      .then((data) => {
        if (active) setStats(data);
      })
      .catch(() => {
        if (active) setStats(null);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [user]);

  const isEditor = isEditorRole(user?.role);

  return (
    <AdminLayout>
      <PageHeader
        title="Editorial Overview"
        description={`Welcome back, ${user?.email || "Editor"}. Live status of your international newsroom.`}
      >
        <Link href="/admin/articles/new">
          <Button variant="default" className="bg-[#167A37] hover:bg-[#0F5C28]">
            <FilePlus2 className="w-4 h-4" />
            New Article
          </Button>
        </Link>
      </PageHeader>

      {/* Metrics Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <Card>
          <CardContent className="p-5 flex items-center justify-between">
            <div>
              <p className="text-xs font-semibold text-neutral-500 uppercase tracking-wider">
                Views (30 Days)
              </p>
              <h3 className="text-2xl font-bold mt-1 text-neutral-900">
                {loading
                  ? "…"
                  : (stats?.views_in_period ?? stats?.total_views ?? 0).toLocaleString("en-GB")}
              </h3>
            </div>
            <div className="w-10 h-10 rounded-full bg-blue-50 text-blue-600 grid place-items-center">
              <Eye className="w-5 h-5" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-5 flex items-center justify-between">
            <div>
              <p className="text-xs font-semibold text-neutral-500 uppercase tracking-wider">
                Published Dispatches
              </p>
              <h3 className="text-2xl font-bold mt-1 text-neutral-900">
                {loading
                  ? "…"
                  : (stats?.articles?.published ?? stats?.published_articles ?? 0).toLocaleString("en-GB")}
              </h3>
            </div>
            <div className="w-10 h-10 rounded-full bg-emerald-50 text-emerald-600 grid place-items-center">
              <FileText className="w-5 h-5" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-5 flex items-center justify-between">
            <div>
              <p className="text-xs font-semibold text-neutral-500 uppercase tracking-wider">
                Pending Approval
              </p>
              <h3 className="text-2xl font-bold mt-1 text-neutral-900">
                {loading
                  ? "…"
                  : (stats?.articles?.pending ?? stats?.pending_articles ?? 0).toLocaleString("en-GB")}
              </h3>
            </div>
            <div className="w-10 h-10 rounded-full bg-amber-50 text-amber-600 grid place-items-center">
              <Clock className="w-5 h-5" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-5 flex items-center justify-between">
            <div>
              <p className="text-xs font-semibold text-neutral-500 uppercase tracking-wider">
                Active Adverts
              </p>
              <h3 className="text-2xl font-bold mt-1 text-neutral-900">
                {loading
                  ? "…"
                  : (stats?.active_ads_count ?? stats?.active_ads ?? 0).toLocaleString("en-GB")}
              </h3>
            </div>
            <div className="w-10 h-10 rounded-full bg-purple-50 text-purple-600 grid place-items-center">
              <Megaphone className="w-5 h-5" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Quick Navigation Cards */}
      <h2 className="text-base font-bold text-neutral-900 mb-4">Quick Access</h2>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        <Link href="/admin/articles">
          <Card className="hover:border-neutral-400 transition-all cursor-pointer h-full">
            <CardContent className="p-5 flex items-start gap-4">
              <div className="p-2.5 rounded-lg bg-neutral-100 text-neutral-800">
                <FileText className="w-5 h-5" />
              </div>
              <div className="flex-1 min-w-0">
                <h3 className="font-semibold text-neutral-900 text-sm">Manage All Articles</h3>
                <p className="text-xs text-neutral-500 mt-1">
                  Browse, edit, and oversee drafts, pending submissions, and published dispatches.
                </p>
              </div>
              <ArrowRight className="w-4 h-4 text-neutral-400 shrink-0 self-center" />
            </CardContent>
          </Card>
        </Link>

        {isEditor && (
          <Link href="/admin/articles/pending">
            <Card className="hover:border-neutral-400 transition-all cursor-pointer h-full">
              <CardContent className="p-5 flex items-start gap-4">
                <div className="p-2.5 rounded-lg bg-amber-50 text-amber-700">
                  <Clock className="w-5 h-5" />
                </div>
                <div className="flex-1 min-w-0">
                  <h3 className="font-semibold text-neutral-900 text-sm">Editorial Approval Queue</h3>
                  <p className="text-xs text-neutral-500 mt-1">
                    Review correspondent submissions and approve or return articles for revision.
                  </p>
                </div>
                <ArrowRight className="w-4 h-4 text-neutral-400 shrink-0 self-center" />
              </CardContent>
            </Card>
          </Link>
        )}

        <Link href="/admin/categories">
          <Card className="hover:border-neutral-400 transition-all cursor-pointer h-full">
            <CardContent className="p-5 flex items-start gap-4">
              <div className="p-2.5 rounded-lg bg-neutral-100 text-neutral-800">
                <FolderTree className="w-5 h-5" />
              </div>
              <div className="flex-1 min-w-0">
                <h3 className="font-semibold text-neutral-900 text-sm">Sections &amp; Categories</h3>
                <p className="text-xs text-neutral-500 mt-1">
                  Create, rename, and organise your publication&apos;s editorial sections.
                </p>
              </div>
              <ArrowRight className="w-4 h-4 text-neutral-400 shrink-0 self-center" />
            </CardContent>
          </Card>
        </Link>

        <Link href="/admin/editorial-board">
          <Card className="hover:border-neutral-400 transition-all cursor-pointer h-full">
            <CardContent className="p-5 flex items-start gap-4">
              <div className="p-2.5 rounded-lg bg-emerald-50 text-[#167A37]">
                <Users2 className="w-5 h-5" />
              </div>
              <div className="flex-1 min-w-0">
                <h3 className="font-semibold text-neutral-900 text-sm">Editorial Board</h3>
                <p className="text-xs text-neutral-500 mt-1">
                  Manage editors, advisory roles, and About page editorial board profiles.
                </p>
              </div>
              <ArrowRight className="w-4 h-4 text-neutral-400 shrink-0 self-center" />
            </CardContent>
          </Card>
        </Link>

        <Link href="/admin/ads">
          <Card className="hover:border-neutral-400 transition-all cursor-pointer h-full">
            <CardContent className="p-5 flex items-start gap-4">
              <div className="p-2.5 rounded-lg bg-neutral-100 text-neutral-800">
                <Megaphone className="w-5 h-5" />
              </div>
              <div className="flex-1 min-w-0">
                <h3 className="font-semibold text-neutral-900 text-sm">Advertisement Slots</h3>
                <p className="text-xs text-neutral-500 mt-1">
                  Manage top leaderboard banners, sidebar placements, and in-article campaigns.
                </p>
              </div>
              <ArrowRight className="w-4 h-4 text-neutral-400 shrink-0 self-center" />
            </CardContent>
          </Card>
        </Link>

        <Link href="/admin/analytics">
          <Card className="hover:border-neutral-400 transition-all cursor-pointer h-full">
            <CardContent className="p-5 flex items-start gap-4">
              <div className="p-2.5 rounded-lg bg-neutral-100 text-neutral-800">
                <BarChart3 className="w-5 h-5" />
              </div>
              <div className="flex-1 min-w-0">
                <h3 className="font-semibold text-neutral-900 text-sm">Readership &amp; Analytics</h3>
                <p className="text-xs text-neutral-500 mt-1">
                  Inspect top dispatches, section performance, correspondents, and referral traffic.
                </p>
              </div>
              <ArrowRight className="w-4 h-4 text-neutral-400 shrink-0 self-center" />
            </CardContent>
          </Card>
        </Link>
      </div>
    </AdminLayout>
  );
}
