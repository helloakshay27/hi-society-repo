import { useEffect, useState } from "react";
// import { useNavigate } from "react-router-dom"; // for the "View in …" buttons (commented out for now)
import { Box, Typography } from "@mui/material";
import { Car, PawPrint } from "lucide-react";
import { ApiVehicle, fetchVehicles } from "@/services/userVehicleApi";
import { DEFAULT_SETTINGS, Pet } from "@/features/pets/types";
import { apiErrorMessage, fetchPetSettings, fetchPetsForUserSociety } from "@/features/pets/petsApi";
import { PetsTable } from "@/features/pets/PetsTable";
import { VehiclesTable } from "@/components/user-vehicles/VehiclesTable";

// View User › Pets / Vehicles tabs. The tables are the same components the
// modules use (Settings › Pets and Settings › User Vehicles) and share their
// column layout (same storageKey), so both places always look identical.

// Module routes — used by the "View in …" buttons (commented out for now)
// const PETS_MODULE = "/settings/pets";
// const VEHICLES_MODULE = "/settings/user-vehicles";

const cardSx = {
  background: "#FFFFFF",
  border: "1px solid rgba(26, 26, 24, 0.09)",
  borderRadius: "16px",
  p: "22px 24px",
};

const CardTitle = ({ icon: Icon, title }: { icon: React.ElementType; title: string }) => (
  <Box sx={{ display: "flex", alignItems: "center", gap: 1.5, mb: 2 }}>
    <span className="flex h-8 w-8 flex-none items-center justify-center rounded-full bg-[#F5F4F0]">
      <Icon className="h-[14px] w-[14px]" style={{ color: "#1A1A18" }} />
    </span>
    <Typography sx={{ fontSize: "14px", fontWeight: 600, lineHeight: 1.4, color: "#1A1A18", m: 0, flex: 1 }}>{title}</Typography>
    {/* "View in Pets" / "View in User Vehicles" — commented out for now
    {actionLabel && onAction && (
      <button type="button" onClick={onAction} className="btn-cancel inline-flex h-9 items-center gap-1.5 rounded-lg px-4 text-sm font-medium">
        <ExternalLink className="h-4 w-4" />
        {actionLabel}
      </button>
    )} */}
  </Box>
);

const ErrorText = ({ text }: { text: string }) => (
  <Typography sx={{ fontSize: "13px", color: "rgba(26, 26, 24, 0.48)", mb: 1 }}>{text}</Typography>
);

// ── Pets — GET /my_pets.json?q[user_society_id_eq]=… ────────────────────────
export const UserPetsTab = ({ userSocietyId }: { userSocietyId?: string | number }) => {
  const [pets, setPets] = useState<Pet[]>([]);
  const [dueSoonWindow, setDueSoonWindow] = useState(DEFAULT_SETTINGS.due_soon_window);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!userSocietyId) return;
    setLoading(true);
    setError("");
    fetchPetSettings()
      .then((s) => setDueSoonWindow(s.due_soon_window))
      .catch(() => undefined);
    fetchPetsForUserSociety(userSocietyId)
      .then(setPets)
      .catch((err) => setError(apiErrorMessage(err, "Could not load pets")))
      .finally(() => setLoading(false));
  }, [userSocietyId]);

  return (
    <Box sx={cardSx}>
      <CardTitle icon={PawPrint} title={`Pets${loading ? "" : ` (${pets.length})`}`} />
      {/* <button onClick={() => navigate(`${PETS_MODULE}?search=…`)}>View in Pets</button> */}
      {error && <ErrorText text={error} />}
      <PetsTable
        pets={pets}
        dueSoonWindow={dueSoonWindow}
        loading={loading}
        storageKey="pets_register_v2"
        emptyMessage="No pets registered for this user"
        hideActions // Actions column commented out on View User for now
        tableProps={{ pagination: true, pageSize: 10, hideTableExport: true, searchPlaceholder: "Search pets..." }}
      />
    </Box>
  );
};

// ── Vehicles — GET /my_vehicles.json?q[user_society_id_eq]=… (User Vehicles module API) ─
const fetchVehiclesForUserSociety = async (userSocietyId: string | number): Promise<ApiVehicle[]> => {
  const all: ApiVehicle[] = [];
  let page = 1;
  let totalPages = 1;
  do {
    const res = await fetchVehicles({ page, per_page: 100, "q[user_society_id_eq]": userSocietyId });
    all.push(...(res.my_vehicles ?? []));
    totalPages = res.total_pages ?? 1;
    page += 1;
  } while (page <= totalPages && page <= 20);
  return all;
};

export const UserVehiclesTab = ({ userSocietyId }: { userSocietyId?: string | number }) => {
  const [vehicles, setVehicles] = useState<ApiVehicle[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!userSocietyId) return;
    let cancelled = false;
    setLoading(true);
    setError("");
    fetchVehiclesForUserSociety(userSocietyId)
      .then((list) => !cancelled && setVehicles(list))
      .catch((err) => !cancelled && setError((err as Error)?.message || "Could not load vehicles"))
      .finally(() => !cancelled && setLoading(false));
    return () => {
      cancelled = true;
    };
  }, [userSocietyId]);

  return (
    <Box sx={cardSx}>
      <CardTitle icon={Car} title={`Vehicles${loading ? "" : ` (${vehicles.length})`}`} />
      {/* <button onClick={() => navigate(`${VEHICLES_MODULE}?search=…`)}>View in User Vehicles</button> */}
      {error && <ErrorText text={error} />}
      <VehiclesTable
        vehicles={vehicles}
        loading={loading}
        storageKey="user-vehicles-table"
        emptyMessage="No vehicles registered for this user"
        hideActions // Actions column commented out on View User for now
        tableProps={{ pagination: true, pageSize: 10, searchPlaceholder: "Search vehicles..." }}
      />
    </Box>
  );
};
