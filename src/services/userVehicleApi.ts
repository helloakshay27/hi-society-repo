import { getFullUrl, getAuthHeader, HI_SOCIETY_CONFIG } from "@/config/apiConfig";

export type VehicleType = "2-wheeler" | "4-wheeler";
export type RcStatus = "Pending" | "Verified" | "Rejected" | "Missing";
export type ParkingStatus = "Linked" | "Allotted – not linked" | "No parking" | "Slot type mismatch";

export interface ApiParkingSlot {
  id: number;
  slot_name: string;
  vehicle_type?: string | null;
  parking_type?: string | null;
  sticker_number?: string | null;
  wheel_type?: VehicleType | null;
  free?: boolean;
  linked_to_this_vehicle?: boolean;
}

export interface VehicleHistory {
  id: number;
  changes: Record<string, [unknown, unknown]>;
  changed_by: number | null;
  created_at: string;
}

export interface ApiVehicle {
  id: number;
  vehicle_code: string;
  vehicle_type: VehicleType;
  registration_number: string;
  make: string | null;
  model: string | null;
  colour: string | null;
  colour_other: string | null;
  electric: boolean;
  rc_status: RcStatus;
  rc_owner_match: string | null;
  rc_reject_reason: string | null;
  parking_slot_id: number | null;
  parking_linked_at: string | null;
  sticker_number: string | null;
  vehicle_status: "Active" | "Removed";
  remove_reason: string | null;
  removed_at: string | null;
  remarks: string | null;
  created_at: string;
  updated_at: string;
  display_colour: string | null;
  owner_name: string | null;
  owner_mobile: string | null;
  role: string | null;
  tower: string | null;
  flat: string | null;
  tower_flat: string | null;
  parking_status: ParkingStatus;
  parking_slot: ApiParkingSlot | null;
  rc_front_url: string | null;
  rc_back_url: string | null;
  history?: VehicleHistory[];
}

export interface VehicleOptions {
  vehicle_types: VehicleType[];
  colours: string[];
  makes: string[];
  rc_statuses: RcStatus[];
  rc_owner_matches: string[];
  vehicle_statuses: string[];
  remove_reasons: string[];
  parking_statuses: ParkingStatus[];
  rc_file_types: string[];
  rc_max_mb: number;
}

export interface VehicleListResponse {
  my_vehicles: ApiVehicle[];
  total_count: number;
  total_pages: number;
  current_page: number;
}

export interface VehicleDashboard {
  total_vehicles: number;
  two_wheelers: number;
  four_wheelers: number;
  electric_vehicles: number;
  vehicles_with_parking: number;
  allotted_not_linked: number;
  no_parking: number;
  rc_pending_verification: number;
  free_allotted_slots: number;
}

export interface OwnerOption {
  id: number; // user_society id
  name: string;
  role: string;
  towerFlat: string;
  mobile: string;
}

const headers = (json = false): HeadersInit => ({
  Authorization: getAuthHeader(),
  Accept: "application/json",
  ...(json ? { "Content-Type": "application/json" } : {}),
});

// Surfaces the API's 422 body ({field: [msgs]} or {error}) as a readable message.
const parseError = async (res: Response): Promise<Error> => {
  let msg = `Request failed (${res.status})`;
  try {
    const body = await res.json();
    if (body?.error) msg = String(body.error);
    else if (body && typeof body === "object") {
      const parts = Object.entries(body).map(
        ([k, v]) => `${k.replace(/_/g, " ")} ${Array.isArray(v) ? v.join(", ") : v}`
      );
      if (parts.length) msg = parts.join("; ");
    }
  } catch {
    /* non-JSON error body */
  }
  return new Error(msg);
};

const request = async <T>(path: string, init: RequestInit = {}): Promise<T> => {
  const res = await fetch(getFullUrl(path), init);
  if (!res.ok) throw await parseError(res);
  if (res.status === 204) return undefined as T;
  return res.json();
};

export const fetchVehicleOptions = () => request<VehicleOptions>("/my_vehicles/options.json", { headers: headers() });

export const fetchVehicles = (params: Record<string, string | number | undefined>) => {
  const qs = new URLSearchParams();
  Object.entries(params).forEach(([k, v]) => v !== undefined && v !== "" && qs.set(k, String(v)));
  return request<VehicleListResponse>(`/my_vehicles.json?${qs.toString()}`, { headers: headers() });
};

// The API returns RC links percent-encoded and protocol-relative
// ("%2F%2Fs3.amazonaws.com%2F...?123"), which a browser can't open as-is.
export const normalizeDocUrl = (url?: string | null): string | null => {
  if (!url) return null;
  let u = url;
  try {
    u = decodeURIComponent(url);
  } catch {
    /* keep the raw value */
  }
  if (u.startsWith("//")) return `https:${u}`;
  if (u.startsWith("/")) return `${HI_SOCIETY_CONFIG.BASE_URL}${u}`;
  return u;
};

const withDocs = <T extends ApiVehicle>(v: T): T => ({
  ...v,
  rc_front_url: normalizeDocUrl(v.rc_front_url),
  rc_back_url: normalizeDocUrl(v.rc_back_url),
});

// The API assigns the code on save, so the add page previews the next one:
// the newest vehicle (removed ones included) + 1.
export const fetchNextVehicleCode = async (): Promise<string> => {
  const res = await fetchVehicles({ per_page: 1, page: 1, include_removed: "true", "q[s]": "id desc" });
  const last = res.my_vehicles?.[0];
  const n = last ? Number(String(last.vehicle_code).replace(/\D/g, "")) || last.id : 0;
  return `VEH-${String(n + 1).padStart(4, "0")}`;
};

export const fetchVehicle = async (id: string | number) =>
  withDocs(await request<ApiVehicle>(`/my_vehicles/${id}.json`, { headers: headers() }));

export const fetchVehicleDashboard = () =>
  request<VehicleDashboard>("/my_vehicles/dashboard.json", { headers: headers() });

export interface VehicleFormValues {
  vehicle_type: string;
  registration_number: string;
  make: string;
  model: string;
  colour: string;
  colour_other: string;
  electric: boolean;
  remarks?: string;
  rc_front?: File | null;
  rc_back?: File | null;
  user_society_id?: number | null;
}

const toFormData = (v: Partial<VehicleFormValues>) => {
  const fd = new FormData();
  Object.entries(v).forEach(([k, val]) => {
    if (val === undefined || val === null) return;
    if (val instanceof File) fd.append(`my_vehicle[${k}]`, val);
    else fd.append(`my_vehicle[${k}]`, String(val));
  });
  return fd;
};

// No Content-Type header on purpose: the browser adds the multipart boundary itself.
export const createVehicle = (v: VehicleFormValues) =>
  request<ApiVehicle>("/my_vehicles.json", { method: "POST", headers: headers(), body: toFormData(v) });

export const updateVehicle = (id: string | number, v: Partial<VehicleFormValues>) =>
  request<ApiVehicle>(`/my_vehicles/${id}.json`, { method: "PATCH", headers: headers(), body: toFormData(v) });

export const fetchFlatSlots = (id: string | number) =>
  request<{ parking_slots: ApiParkingSlot[] }>(`/my_vehicles/${id}/parking_slots.json`, { headers: headers() });

export const linkParking = (id: string | number, parking_slot_id: number | null) =>
  request<ApiVehicle>(`/my_vehicles/${id}/link_parking.json`, {
    method: "PATCH",
    headers: headers(true),
    body: JSON.stringify({ parking_slot_id }),
  });

export const verifyRc = (
  id: string | number,
  body: { rc_status: "Verified" | "Rejected"; reason?: string; rc_owner_match?: string }
) =>
  request<ApiVehicle>(`/my_vehicles/${id}/verify_rc.json`, {
    method: "PATCH",
    headers: headers(true),
    body: JSON.stringify(body),
  });

export const removeVehicle = (id: string | number, remove_reason: string) =>
  request<ApiVehicle>(`/my_vehicles/${id}/remove.json`, {
    method: "PATCH",
    headers: headers(true),
    body: JSON.stringify({ remove_reason }),
  });

export const deleteVehicle = (id: string | number) =>
  request<void>(`/my_vehicles/${id}.json`, { method: "DELETE", headers: headers() });

// Owner dropdown: GET /usergroups/get_members_list.json. Each row is one user society
// (its id is what a vehicle stores as user_society_id); a person with several flats appears once per flat.
interface MemberRow {
  id: number;
  user?: { firstname?: string | null; lastname?: string | null; mobile?: string | null };
  user_flat?: { flat?: string | null; block?: string | null } | null;
}

export const fetchOwnerOptions = async (): Promise<OwnerOption[]> => {
  const rows = await request<MemberRow[] | { members?: MemberRow[] }>("/usergroups/get_members_list.json", {
    headers: headers(),
  });
  const list = Array.isArray(rows) ? rows : rows?.members ?? [];
  return list
    .map((m): OwnerOption => {
      const flat = m.user_flat;
      return {
        id: m.id,
        name: [m.user?.firstname, m.user?.lastname].map((x) => (x ?? "").trim()).filter(Boolean).join(" ") || `User ${m.id}`,
        role: "",
        towerFlat: flat ? [flat.block, flat.flat].filter(Boolean).join(" - ") : "",
        mobile: m.user?.mobile ?? "",
      };
    })
    .sort((a, b) => a.name.localeCompare(b.name));
};
