import { getFullUrl, getAuthHeader } from "@/config/apiConfig";

export interface DirectoryPhone {
  label: string;
  number: string;
  primary: boolean;
}

export interface DirectoryTiming {
  open: string;
  close: string;
  days: string[];
}

export interface PublicDirectory {
  id: number;
  society_id?: number | string | null;
  firstname?: string | null;
  lastname?: string | null;
  nature?: string | null;
  mobile?: string | null;
  email?: string | null;
  quick_call_icon_id?: number | null;
  quick_call_icon?: { id: number; icon_name?: string; icon?: string } | null;
  icon_url?: string | null;
  active?: boolean | number | null;
  category?: string | null;
  sort_order?: number | null;
  sub_line?: string | null;
  open_hours?: string | null;
  whatsapp?: string | null;
  map_url?: string | null;
  emergency?: boolean | null;
  is_24x7?: boolean | null;
  towers?: string[] | null;
  phones?: DirectoryPhone[] | null;
  timings?: DirectoryTiming[] | null;
  created_at?: string | null;
  updated_at?: string | null;
}

export interface DirectoryPayload {
  society_id?: string | number;
  firstname: string;
  lastname: string;
  nature: string;
  mobile: string;
  email: string;
  quick_call_icon_id: number | null;
  active: boolean;
  category: string;
  sort_order: number | null;
  sub_line: string;
  open_hours: string;
  whatsapp: string;
  map_url: string;
  emergency: boolean;
  is_24x7: boolean;
  towers: string[];
  phones: DirectoryPhone[];
  timings: DirectoryTiming[];
}

export interface DirectoryFilters {
  society_id?: string;
  q?: string;
  category?: string;
  tower?: string;
}

export interface QuickCallIcon {
  id: number;
  icon_name?: string | null;
  icon?: string | null;
  icon_url?: string | null;
  active?: boolean | null;
}

const headers = (json = false): HeadersInit => ({
  Authorization: getAuthHeader(),
  Accept: "application/json",
  ...(json ? { "Content-Type": "application/json" } : {}),
});

const request = async <T>(path: string, init: RequestInit = {}): Promise<T> => {
  const res = await fetch(getFullUrl(path), init);
  if (!res.ok) {
    let msg = `Request failed (${res.status})`;
    try {
      const body = await res.json();
      if (body?.error) msg = String(body.error);
      else if (body?.errors) msg = Array.isArray(body.errors) ? body.errors.join(", ") : JSON.stringify(body.errors);
      else if (body && typeof body === "object") {
        const parts = Object.entries(body).map(([k, v]) => `${k} ${Array.isArray(v) ? v.join(", ") : v}`);
        if (parts.length) msg = parts.join("; ");
      }
    } catch {
      /* non-JSON error body */
    }
    throw new Error(msg);
  }
  if (res.status === 204) return undefined as T;
  const text = await res.text();
  return (text ? JSON.parse(text) : undefined) as T;
};

// The list/show payloads aren't documented, so accept a bare array/object or a common wrapper key.
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const unwrapList = <T>(body: any, keys: string[]): T[] => {
  if (Array.isArray(body)) return body;
  for (const k of keys) if (Array.isArray(body?.[k])) return body[k];
  return [];
};
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const unwrapOne = <T>(body: any, keys: string[]): T => {
  for (const k of keys) if (body?.[k] && typeof body[k] === "object" && !Array.isArray(body[k])) return body[k];
  return body as T;
};

const DIR_KEYS = ["public_directories", "public_directory", "directories", "data"];

export const fetchDirectories = async (f: DirectoryFilters = {}): Promise<PublicDirectory[]> => {
  const qs = new URLSearchParams();
  Object.entries(f).forEach(([k, v]) => v && qs.set(k, v));
  const body = await request<unknown>(`/public_directories.json${qs.toString() ? `?${qs}` : ""}`, {
    headers: headers(),
  });
  return unwrapList<PublicDirectory>(body, DIR_KEYS);
};

export const fetchDirectory = async (id: string | number): Promise<PublicDirectory> =>
  unwrapOne<PublicDirectory>(await request<unknown>(`/public_directories/${id}.json`, { headers: headers() }), [
    "public_directory",
    "data",
  ]);

export const createDirectory = (p: DirectoryPayload) =>
  request<unknown>("/public_directories.json", {
    method: "POST",
    headers: headers(true),
    body: JSON.stringify({ public_directory: p }),
  });

export const updateDirectory = (id: string | number, p: Partial<DirectoryPayload>) =>
  request<unknown>(`/public_directories/${id}.json`, {
    method: "PATCH",
    headers: headers(true),
    body: JSON.stringify({ public_directory: p }),
  });

// Soft delete
export const deleteDirectory = (id: string | number) =>
  request<void>(`/public_directories/${id}.json`, { method: "DELETE", headers: headers() });

export const REPORT_REASONS = [
  { value: "wrong_number", label: "Wrong number" },
  { value: "not_reachable", label: "Not reachable" },
  { value: "number_changed", label: "Number changed" },
  { value: "closed_down", label: "Closed down" },
  { value: "other", label: "Other" },
];

// Needs a custom POST /public_directories/:id/report route on the backend.
export const reportDirectory = (id: string | number, body: { reason_code?: string; note?: string }) =>
  request<unknown>(`/public_directories/${id}/report.json`, {
    method: "POST",
    headers: headers(true),
    body: JSON.stringify(body),
  });

// ---- Quick call icons (routes have no .json suffix and no :id segment; list is /quick_call_icon_listing) ----

export const fetchQuickCallIcons = async (): Promise<QuickCallIcon[]> =>
  unwrapList<QuickCallIcon>(await request<unknown>("/quick_call_icon_listing", { headers: headers() }), [
    "quick_call_icon",
    "quick_call_icons",
    "icons",
    "data",
  ]);

// Create/update are multipart: quick_call_icon[icon_name], quick_call_icon[icon] (file), quick_call_icon[active].
// No Content-Type header, so the browser adds the multipart boundary.
const iconForm = (v: { icon_name: string; icon?: File | null; active?: boolean }) => {
  const fd = new FormData();
  fd.append("quick_call_icon[icon_name]", v.icon_name);
  if (v.icon) fd.append("quick_call_icon[icon]", v.icon);
  if (v.active !== undefined) fd.append("quick_call_icon[active]", String(v.active));
  return fd;
};

export const createQuickCallIcon = (v: { icon_name: string; icon: File; active: boolean }) =>
  request<unknown>("/create_quick_call_icon", { method: "POST", headers: headers(), body: iconForm(v) });

export const updateQuickCallIcon = (id: number | string, v: { icon_name: string; icon?: File | null }) =>
  request<unknown>(`/update_quick_call_icon?id=${encodeURIComponent(String(id))}`, {
    method: "POST",
    headers: headers(),
    body: iconForm(v),
  });

// Turn an already-uploaded icon (picked from the list) back into a File so it can be re-sent.
export const iconUrlToFile = async (url: string, name: string): Promise<File> => {
  const res = await fetch(url.startsWith("//") ? `https:${url}` : url);
  if (!res.ok) throw new Error("Could not load the selected icon image");
  const blob = await res.blob();
  const ext = (blob.type.split("/")[1] || "png").replace("+xml", "");
  return new File([blob], `${name.replace(/\s+/g, "_") || "icon"}.${ext}`, { type: blob.type });
};

// Society the logged-in user is currently working in (approved societies + the selected user society).
export const getCurrentSocietyId = (): string | undefined => {
  try {
    const raw = sessionStorage.getItem("hiSocietyApprovedSocieties") || localStorage.getItem("hiSocietyApprovedSocieties");
    const selected = sessionStorage.getItem("selectedUserSociety");
    const list: { id: number; id_society?: string; society?: { id: number } }[] = raw ? JSON.parse(raw) : [];
    const match = (selected && list.find((s) => String(s.id) === selected)) || list[0];
    const id = match?.id_society ?? match?.society?.id;
    return id ? String(id) : undefined;
  } catch {
    return undefined;
  }
};

export const fullName = (d: PublicDirectory) => [d.firstname, d.lastname].filter(Boolean).join(" ") || "—";

// The API returns active as 1/0 (or null); treat missing as active.
export const isActive = (d: PublicDirectory) => (d.active === undefined || d.active === null ? true : !!d.active);
export const iconOf = (d: PublicDirectory) => d.icon_url || null;
