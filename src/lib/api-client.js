// Admin & Staff REST API client for PADMA NEWS 24 (https://api.padmanews24.com)

export const API_BASE = (
  process.env.NEXT_PUBLIC_NEWS_API_BASE_URL ||
  process.env.NEWS_API_BASE_URL ||
  "https://api.padmanews24.com"
).replace(/\/+$/, "");

const TOKEN_KEY = "padma_access_token";
const REFRESH_KEY = "padma_refresh_token";
const USER_KEY = "padma_admin_session";

export function unwrapList(payload) {
  if (Array.isArray(payload)) return payload;
  if (payload && Array.isArray(payload.data)) return payload.data;
  if (payload && Array.isArray(payload.results)) return payload.results;
  return [];
}

export function unwrapEntity(payload) {
  if (
    payload &&
    typeof payload === "object" &&
    !Array.isArray(payload) &&
    payload.data &&
    typeof payload.data === "object" &&
    !Array.isArray(payload.data)
  ) {
    return payload.data;
  }
  return payload;
}

export function getAccessToken() {
  try {
    return typeof window !== "undefined" ? localStorage.getItem(TOKEN_KEY) : null;
  } catch {
    return null;
  }
}

export function setTokens(access, refresh) {
  try {
    if (access) localStorage.setItem(TOKEN_KEY, access);
    if (refresh) localStorage.setItem(REFRESH_KEY, refresh);
  } catch {
    /* noop */
  }
}

export function clearTokens() {
  try {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(REFRESH_KEY);
    localStorage.removeItem(USER_KEY);
  } catch {
    /* noop */
  }
}

export class ApiError extends Error {
  constructor(message, status, data) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.data = data;
  }
}

let tokenRefreshPromise = null;

async function refreshAccessToken(refreshToken) {
  const response = await fetch(`${API_BASE}/api/accounts/token/refresh/`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ refresh: refreshToken }),
  });

  const text = await response.text();
  const data = text ? safeJson(text) : null;
  if (!response.ok || !data || typeof data !== "object" || !("access" in data)) {
    throw new ApiError(
      "Your session has expired. Please sign in again.",
      response.status || 401,
      data
    );
  }

  setTokens(data.access, data.refresh);
  return data.access;
}

export async function apiFetch(path, opts = {}) {
  const { auth = false, isForm = false, headers, ...rest } = opts;
  const h = { ...(headers || {}) };
  if (!isForm) h["Content-Type"] = "application/json";
  if (auth) {
    const t = getAccessToken();
    if (t) h["Authorization"] = `Bearer ${t}`;
  }
  const url = path.startsWith("http") ? path : `${API_BASE}${path}`;
  const res = await fetch(url, { ...rest, headers: h });
  const text = await res.text();
  const data = text ? safeJson(text) : null;

  if (res.status === 401 && auth && !path.includes("/token/refresh/")) {
    const refreshToken =
      typeof window !== "undefined" ? localStorage.getItem(REFRESH_KEY) : null;
    if (refreshToken) {
      if (!tokenRefreshPromise) {
        tokenRefreshPromise = refreshAccessToken(refreshToken);
      }

      let newToken;
      try {
        newToken = await tokenRefreshPromise;
      } catch (refreshError) {
        clearTokens();
        if (typeof window !== "undefined") window.location.href = "/admin/login";
        throw refreshError;
      } finally {
        tokenRefreshPromise = null;
      }

      h["Authorization"] = `Bearer ${newToken}`;
      const retryRes = await fetch(url, { ...rest, headers: h });
      const retryText = await retryRes.text();
      const retryData = retryText ? safeJson(retryText) : null;
      if (!retryRes.ok) {
        throw new ApiError(
          extractErrorMessage(retryData, retryRes.statusText || `HTTP ${retryRes.status}`),
          retryRes.status,
          retryData
        );
      }
      return retryData;
    } else {
      clearTokens();
      if (typeof window !== "undefined") window.location.href = "/admin/login";
    }
  }

  if (!res.ok) {
    throw new ApiError(
      extractErrorMessage(data, res.statusText || `HTTP ${res.status}`),
      res.status,
      data
    );
  }
  return data;
}

function extractErrorMessage(data, fallback) {
  if (data && typeof data === "object") {
    if (typeof data.detail === "string" && data.detail) return data.detail;
    if (typeof data.message === "string" && data.message) return data.message;
    if (typeof data.error === "string" && data.error) return data.error;

    for (const [key, val] of Object.entries(data)) {
      if (Array.isArray(val) && val.length > 0 && typeof val[0] === "string") {
        return `${key}: ${val[0]}`;
      }
      if (typeof val === "string") return val;
    }
  }
  return fallback;
}

function safeJson(t) {
  try {
    return JSON.parse(t);
  } catch {
    return t;
  }
}

export function isEditorRole(role) {
  if (!role) return false;
  const r = String(role).toUpperCase();
  return (
    r === "OWNER" ||
    r === "ADMIN" ||
    r === "SUPERADMIN" ||
    r === "EIC" ||
    r === "EDITOR"
  );
}

export function isOwnerRole(role) {
  if (!role) return false;
  const r = String(role).toUpperCase();
  return r === "OWNER" || r === "ADMIN" || r === "SUPERADMIN" || r === "EIC";
}

function qs(params) {
  const p = new URLSearchParams();
  Object.entries(params || {}).forEach(([k, v]) => {
    if (v !== undefined && v !== null && v !== "") p.set(k, String(v));
  });
  const s = p.toString();
  return s ? `?${s}` : "";
}

// ---------- Auth APIs (/api/accounts/) ----------
export const authApi = {
  login: (email, password) =>
    apiFetch("/api/accounts/login/", {
      method: "POST",
      body: JSON.stringify({ email, password }),
    }),
  signup: (email, password, signal) =>
    apiFetch("/api/accounts/signup/", {
      method: "POST",
      body: JSON.stringify({ email, password }),
      signal,
    }),
  staffSignup: (payload, signal) =>
    apiFetch("/api/accounts/staff/signup/", {
      method: "POST",
      body: JSON.stringify(payload),
      signal,
    }),
  me: async () => unwrapEntity(await apiFetch("/api/accounts/me/", { auth: true })),
};

// ---------- Users APIs (/api/accounts/users/) ----------
export const usersApi = {
  list: async (params = {}) => {
    const res = await apiFetch(`/api/accounts/users/${qs(params)}`, { auth: true });
    return unwrapList(res);
  },
  pending: async () => {
    const res = await apiFetch("/api/accounts/users/pending/", { auth: true });
    return unwrapList(res);
  },
  approve: async (id) =>
    unwrapEntity(
      await apiFetch(`/api/accounts/users/${id}/approve/`, {
        method: "POST",
        auth: true,
      })
    ),
  updateRole: async (id, role, area) =>
    unwrapEntity(
      await apiFetch(`/api/accounts/users/${id}/role/`, {
        method: "PATCH",
        body: JSON.stringify(area !== undefined ? { role, area } : { role }),
        auth: true,
      })
    ),
};

// ---------- Categories APIs (/api/news/categories/) ----------
export const categoriesApi = {
  list: async () => unwrapList(await apiFetch("/api/news/categories/")),
  create: async (data) =>
    unwrapEntity(
      await apiFetch("/api/news/categories/", {
        method: "POST",
        body: JSON.stringify(data),
        auth: true,
      })
    ),
  get: async (slug) =>
    unwrapEntity(await apiFetch(`/api/news/categories/${encodeURIComponent(slug)}/`)),
  update: async (slug, data) =>
    unwrapEntity(
      await apiFetch(`/api/news/categories/${encodeURIComponent(slug)}/`, {
        method: "PATCH",
        body: JSON.stringify(data),
        auth: true,
      })
    ),
  remove: (slug) =>
    apiFetch(`/api/news/categories/${encodeURIComponent(slug)}/`, {
      method: "DELETE",
      auth: true,
    }),
};

// ---------- Districts APIs (/api/news/districts/) ----------
export const districtsApi = {
  list: async () => unwrapList(await apiFetch("/api/news/districts/")),
};

// ---------- Editorial Board APIs (/api/news/editorial-board/) ----------
export const editorialBoardApi = {
  list: async () => unwrapList(await apiFetch("/api/news/editorial-board/")),
  get: async (id) => unwrapEntity(await apiFetch(`/api/news/editorial-board/${id}/`)),
  create: async (data) =>
    unwrapEntity(
      await apiFetch("/api/news/editorial-board/", {
        method: "POST",
        body: JSON.stringify(data),
        auth: true,
      })
    ),
  update: async (id, data) =>
    unwrapEntity(
      await apiFetch(`/api/news/editorial-board/${id}/`, {
        method: "PATCH",
        body: JSON.stringify(data),
        auth: true,
      })
    ),
  remove: (id) =>
    apiFetch(`/api/news/editorial-board/${id}/`, {
      method: "DELETE",
      auth: true,
    }),
};

// ---------- Articles APIs (/api/news/articles/) ----------
export const articlesApi = {
  list: async (params = {}) => unwrapList(await apiFetch(`/api/news/articles/${qs(params)}`)),
  getPublic: async (slug) =>
    unwrapEntity(await apiFetch(`/api/news/articles/${encodeURIComponent(slug)}/`)),
  get: async (slug) =>
    unwrapEntity(
      await apiFetch(`/api/news/articles/${encodeURIComponent(slug)}/`, { auth: true })
    ),
  create: async (data) =>
    unwrapEntity(
      await apiFetch("/api/news/articles/", {
        method: "POST",
        body: JSON.stringify(data),
        auth: true,
      })
    ),
  createWithImage: async (form) =>
    unwrapEntity(
      await apiFetch("/api/news/articles/", {
        method: "POST",
        body: form,
        auth: true,
        isForm: true,
      })
    ),
  update: async (slug, data) =>
    unwrapEntity(
      await apiFetch(`/api/news/articles/${encodeURIComponent(slug)}/`, {
        method: "PATCH",
        body: JSON.stringify(data),
        auth: true,
      })
    ),
  updateWithImage: async (slug, form) =>
    unwrapEntity(
      await apiFetch(`/api/news/articles/${encodeURIComponent(slug)}/`, {
        method: "PATCH",
        body: form,
        auth: true,
        isForm: true,
      })
    ),
  remove: (slug) =>
    apiFetch(`/api/news/articles/${encodeURIComponent(slug)}/`, {
      method: "DELETE",
      auth: true,
    }),
  submit: async (slug) =>
    unwrapEntity(
      await apiFetch(`/api/news/articles/${encodeURIComponent(slug)}/submit/`, {
        method: "POST",
        auth: true,
      })
    ),
  approve: async (slug) =>
    unwrapEntity(
      await apiFetch(`/api/news/articles/${encodeURIComponent(slug)}/approve/`, {
        method: "POST",
        auth: true,
      })
    ),
  reject: async (slug, rejection_feedback) =>
    unwrapEntity(
      await apiFetch(`/api/news/articles/${encodeURIComponent(slug)}/reject/`, {
        method: "POST",
        body: JSON.stringify({ rejection_feedback }),
        auth: true,
      })
    ),
  recall: async (slug) =>
    unwrapEntity(
      await apiFetch(`/api/news/articles/${encodeURIComponent(slug)}/recall/`, {
        method: "POST",
        auth: true,
      })
    ),
  trackView: (slug, payload = {}) => {
    const body =
      typeof payload === "string"
        ? { referrer: "DIRECT", referrer_url: payload }
        : { referrer: payload.referrer || "DIRECT", ...(payload.referrer_url ? { referrer_url: payload.referrer_url } : {}) };
    return apiFetch(`/api/news/articles/${encodeURIComponent(slug)}/view/`, {
      method: "POST",
      body: JSON.stringify(body),
    }).catch(() => null);
  },
  editorList: async (status, extra = {}) => {
    const params = { ...(status ? { status } : {}), ...extra };
    return unwrapList(
      await apiFetch(`/api/news/editor/articles/${qs(params)}`, { auth: true })
    );
  },
};

// ---------- Ads APIs (/api/news/ads/) ----------
export const adsApi = {
  adminList: async (slot) => {
    const query = qs({ all: "true", ...(slot ? { slot } : {}) });
    return unwrapList(await apiFetch(`/api/news/ads/${query}`, { auth: true }));
  },
  list: async (slot) =>
    unwrapList(await apiFetch(`/api/news/ads/${qs(slot ? { slot } : {})}`)),
  get: async (id) => unwrapEntity(await apiFetch(`/api/news/ads/${id}/`)),
  create: async (data) =>
    unwrapEntity(
      await apiFetch("/api/news/ads/", {
        method: "POST",
        body: JSON.stringify(data),
        auth: true,
      })
    ),
  createWithImage: async (form) =>
    unwrapEntity(
      await apiFetch("/api/news/ads/", {
        method: "POST",
        body: form,
        auth: true,
        isForm: true,
      })
    ),
  update: async (id, data) =>
    unwrapEntity(
      await apiFetch(`/api/news/ads/${id}/`, {
        method: "PATCH",
        body: JSON.stringify(data),
        auth: true,
      })
    ),
  updateWithImage: async (id, form) =>
    unwrapEntity(
      await apiFetch(`/api/news/ads/${id}/`, {
        method: "PATCH",
        body: form,
        auth: true,
        isForm: true,
      })
    ),
  remove: (id) => apiFetch(`/api/news/ads/${id}/`, { method: "DELETE", auth: true }),
  impression: (id) =>
    apiFetch(`/api/news/ads/${id}/impression/`, { method: "POST" }).catch(() => null),
  click: (id) =>
    apiFetch(`/api/news/ads/${id}/click/`, {
      method: "POST",
    }).catch(() => null),
};

// ---------- Analytics APIs (/api/news/analytics/) ----------
export const analyticsApi = {
  overview: async (r = {}) =>
    unwrapEntity(await apiFetch(`/api/news/analytics/overview/${qs(r)}`, { auth: true })),
  articles: async (r = {}) =>
    unwrapList(await apiFetch(`/api/news/analytics/articles/${qs(r)}`, { auth: true })),
  reporters: async (r = {}) =>
    unwrapList(await apiFetch(`/api/news/analytics/reporters/${qs(r)}`, { auth: true })),
  referrers: async (r = {}) =>
    unwrapList(await apiFetch(`/api/news/analytics/referrers/${qs(r)}`, { auth: true })),
  categories: async (r = {}) =>
    unwrapList(await apiFetch(`/api/news/analytics/categories/${qs(r)}`, { auth: true })),
};

// ---------- Optional Facebook APIs (guarded if enabled on backend) ----------
export const facebookApi = {
  getAuthUrl: () => apiFetch("/api/news/facebook/connect/", { auth: true }),
  getPages: async () => unwrapList(await apiFetch("/api/news/facebook/pages/", { auth: true })),
  connectWithToken: (data) =>
    apiFetch("/api/news/facebook/pages/", {
      method: "POST",
      body: JSON.stringify(data),
      auth: true,
    }),
  updatePage: (id, data) =>
    apiFetch(`/api/news/facebook/pages/${id}/`, {
      method: "PATCH",
      body: JSON.stringify(data),
      auth: true,
    }),
  disconnectPage: (id) =>
    apiFetch(`/api/news/facebook/pages/${id}/`, {
      method: "DELETE",
      auth: true,
    }),
  generatePhotocard: (slug) =>
    apiFetch(`/api/news/articles/${encodeURIComponent(slug)}/photocard/`, {
      method: "POST",
      auth: true,
    }),
  publishToFacebook: (slug, pageId) =>
    apiFetch(`/api/news/articles/${encodeURIComponent(slug)}/facebook-publish/`, {
      method: "POST",
      body: JSON.stringify(pageId ? { page_id: pageId } : {}),
      auth: true,
    }),
};
