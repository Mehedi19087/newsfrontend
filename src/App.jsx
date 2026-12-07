import { BrowserRouter, Navigate, Outlet, Route, Routes } from "react-router-dom";
import { ThemeProvider } from "@/components/ThemeProvider";
import NewsProvider from "@/components/news/NewsProvider";
import { AdminAuthProvider } from "@/lib/admin-auth";

// Public pages
import HomePage from "@/app/page";
import CategoryPage from "@/app/category/[slug]/page";
import NewsDetailPage from "@/app/news/[id]/page";
import ArchivePage from "@/app/archive/page";
import ArchiveCalendarPage from "@/app/archive-calendar/page";
import NewsTodayPage from "@/app/newstoday/page";
import SearchPage from "@/app/search/page";
import PhotostoryPage from "@/app/photostory/page";
import TubePage from "@/app/tube/page";
import VideosPage from "@/app/videos/page";
import PrintPage from "@/app/print/page";
import EnPage from "@/app/en/page";
import HtmlSitemapPage from "@/app/sitemap-page/page";
import InfoSectionPage from "@/app/[section]/page";
import NotFound from "@/app/not-found";

// Admin pages
import AdminLoginPage from "@/app/admin/login/page";
import SignupPage from "@/app/admin/signup/page";
import AdminDashboardPage from "@/app/admin/dashboard/page";
import ArticlesPage from "@/app/admin/articles/page";
import NewArticlePage from "@/app/admin/articles/new/page";
import EditArticlePage from "@/app/admin/articles/[slug]/edit/page";
import PendingArticlesPage from "@/app/admin/articles/pending/page";
import CategoriesPage from "@/app/admin/categories/page";
import EditorialBoardAdminPage from "@/app/admin/editorial-board/page";
import AdsPage from "@/app/admin/ads/page";
import UsersManagementPage from "@/app/admin/users/page";
import AnalyticsOverviewPage from "@/app/admin/analytics/page";
import TopArticlesAnalyticsPage from "@/app/admin/analytics/articles/page";
import CategoriesAnalyticsPage from "@/app/admin/analytics/categories/page";
import ReportersAnalyticsPage from "@/app/admin/analytics/reporters/page";
import TrafficReferrersAnalyticsPage from "@/app/admin/analytics/referrers/page";

function AdminRoutesLayout() {
  return (
    <AdminAuthProvider>
      <Outlet />
    </AdminAuthProvider>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <ThemeProvider>
        <NewsProvider>
          <Routes>
            {/* Public News Routes */}
            <Route path="/" element={<HomePage />} />
            <Route path="/category/:slug" element={<CategoryPage />} />
            <Route path="/news/:id" element={<NewsDetailPage />} />
            <Route path="/article/:id" element={<NewsDetailPage />} />
            <Route path="/archive" element={<ArchivePage />} />
            <Route path="/archive-calendar" element={<ArchiveCalendarPage />} />
            <Route path="/newstoday" element={<NewsTodayPage />} />
            <Route path="/search" element={<SearchPage />} />
            <Route path="/photostory" element={<PhotostoryPage />} />
            <Route path="/tube" element={<TubePage />} />
            <Route path="/videos" element={<VideosPage />} />
            <Route path="/print" element={<PrintPage />} />
            <Route path="/en" element={<EnPage />} />
            <Route path="/sitemap-page" element={<HtmlSitemapPage />} />

            {/* Admin Portal Routes */}
            <Route path="/admin" element={<AdminRoutesLayout />}>
              <Route index element={<Navigate to="/admin/dashboard" replace />} />
              <Route path="login" element={<AdminLoginPage />} />
              <Route path="signup" element={<SignupPage />} />
              <Route path="dashboard" element={<AdminDashboardPage />} />
              <Route path="articles" element={<ArticlesPage />} />
              <Route path="articles/new" element={<NewArticlePage />} />
              <Route path="articles/pending" element={<PendingArticlesPage />} />
              <Route path="articles/:slug/edit" element={<EditArticlePage />} />
              <Route path="categories" element={<CategoriesPage />} />
              <Route path="editorial-board" element={<EditorialBoardAdminPage />} />
              <Route path="ads" element={<AdsPage />} />
              <Route path="users" element={<UsersManagementPage />} />
              <Route path="analytics" element={<AnalyticsOverviewPage />} />
              <Route path="analytics/articles" element={<TopArticlesAnalyticsPage />} />
              <Route path="analytics/categories" element={<CategoriesAnalyticsPage />} />
              <Route path="analytics/reporters" element={<ReportersAnalyticsPage />} />
              <Route path="analytics/referrers" element={<TrafficReferrersAnalyticsPage />} />
            </Route>

            {/* Static Info Pages (about, contact, privacy, terms, etc.) & 404 */}
            <Route path="/:section" element={<InfoSectionPage />} />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </NewsProvider>
      </ThemeProvider>
    </BrowserRouter>
  );
}
