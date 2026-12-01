import React, { useEffect, useRef, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import {
  ArrowLeft,
  Bike,
  Car,
  FileText,
  ParkingSquare,
  Settings2,
  Upload,
  User,
  X,
  Zap,
} from "lucide-react";
import {
  FormControl,
  InputLabel,
  MenuItem,
  Select as MuiSelect,
  Switch,
  TextField,
} from "@mui/material";
import {
  COLOURS,
  FILE_TYPES,
  MAKES,
  REMOVE_REASONS,
  RC_OWNER_MATCH,
  RC_STATUSES,
  VEHICLE_STATUSES,
  formatRegistration,
  isValidRegistration,
} from "@/data/userVehicleData";
import {
  ParkingStatus,
  RcStatus,
  VehicleType,
  createVehicle,
  fetchFlatSlots,
  fetchNextVehicleCode,
  fetchOwnerOptions,
  fetchVehicle,
  fetchVehicleOptions,
  linkParking,
  removeVehicle,
  updateVehicle,
  verifyRc,
} from "@/services/userVehicleApi";

const fieldStyles = {
  height: "45px",
  backgroundColor: "#fff",
  borderRadius: "4px",
  "& .MuiOutlinedInput-notchedOutline": { borderColor: "#ddd" },
  "&:hover .MuiOutlinedInput-notchedOutline": { borderColor: "#C72030" },
  "&.Mui-focused .MuiOutlinedInput-notchedOutline": { borderColor: "#C72030" },
};

const MAX_RC_SIZE = 5 * 1024 * 1024; // 5 MB per side
const RC_TYPES = FILE_TYPES.flatMap((f) => f.mime);
const RC_FILE_LABELS = FILE_TYPES.map((f) => f.label).join(", ");

const Req = () => <span style={{ color: "var(--color-primary, #da7756)" }}>*</span>;

const Section: React.FC<{ title: string; icon: React.ReactNode; hint?: string; children: React.ReactNode }> = ({
  title,
  icon,
  hint,
  children,
}) => (
  <section className="bg-white rounded-2xl border border-[rgba(26,26,24,.09)] overflow-hidden">
    <div className="px-6 pt-[22px]">
      <h2 className="text-sm font-semibold leading-[1.4] text-[#1A1A18] flex items-center">
        <span
          className="w-8 h-8 rounded-full flex items-center justify-center mr-3"
          style={{ backgroundColor: "#F5F4F0" }}
        >
          {icon}
        </span>
        {title}
      </h2>
      {hint && <p className="mt-1 ml-11 text-xs text-[rgba(26,26,24,.55)]">{hint}</p>}
    </div>
    <div className="p-6">{children}</div>
  </section>
);

const ReadOnlyField: React.FC<{ label: string; value: string }> = ({ label, value }) => (
  <TextField
    label={label}
    value={value || "—"}
    fullWidth
    variant="outlined"
    slotProps={{ inputLabel: { shrink: true }, input: { readOnly: true } }}
    InputProps={{ sx: { ...fieldStyles, backgroundColor: "#F6F4EE" } }}
  />
);

interface FormState {
  residentId: string;
  vehicleType: VehicleType | "";
  registrationNo: string;
  make: string;
  makeOther: string;
  model: string;
  colour: string;
  colourOther: string;
  ev: boolean;
  rcFront: File | null;
  rcBack: File | null;
  rcOwnerMatch: string;
  parkingSlot: string;
  rcStatus: RcStatus;
  rcReason: string;
  remarks: string;
  vehicleStatus: string;
  removeReason: string;
}

const initialState: FormState = {
  residentId: "",
  vehicleType: "",
  registrationNo: "",
  make: "",
  makeOther: "",
  model: "",
  colour: "",
  colourOther: "",
  ev: false,
  rcFront: null,
  rcBack: null,
  rcOwnerMatch: "Yes",
  parkingSlot: "",
  rcStatus: "Pending",
  rcReason: "",
  remarks: "",
  vehicleStatus: "Active",
  removeReason: "",
};

const UserVehicleAdd: React.FC = () => {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const isEdit = !!id;
  const [form, setForm] = useState<FormState>(initialState);
  const [submitting, setSubmitting] = useState(false);
  const prefilledAt = useRef<string | null>(null);
  const qc = useQueryClient();

  const set = <K extends keyof FormState>(key: K, value: FormState[K]) =>
    setForm((prev) => ({ ...prev, [key]: value }));

  const { data: options } = useQuery({ queryKey: ["user-vehicle-options"], queryFn: fetchVehicleOptions, staleTime: 300000 });
  const { data: owners = [], isLoading: loadingOwners } = useQuery({
    queryKey: ["user-vehicle-owners"],
    queryFn: fetchOwnerOptions,
    staleTime: 300000,
  });
  const { data: nextCode } = useQuery({
    queryKey: ["user-vehicle-next-code"],
    queryFn: fetchNextVehicleCode,
    enabled: !isEdit,
    refetchOnMount: "always",
  });
  const { data: vehicle, isLoading: loadingVehicle } = useQuery({
    queryKey: ["user-vehicle", id],
    queryFn: () => fetchVehicle(id as string),
    enabled: isEdit,
    refetchOnMount: "always",
  });
  const { data: slotData } = useQuery({
    queryKey: ["user-vehicle-slots", id],
    queryFn: () => fetchFlatSlots(id as string),
    enabled: isEdit,
    refetchOnMount: "always",
  });
  // The linked slot must be an option even if the flat's slot list doesn't return it
  const flatSlots = (() => {
    const list = slotData?.parking_slots ?? [];
    const cur = vehicle?.parking_slot;
    return cur && !list.some((x) => x.id === cur.id)
      ? [{ ...cur, free: true, linked_to_this_vehicle: true }, ...list]
      : list;
  })();

  const makes = options?.makes?.length ? options.makes : MAKES;
  const colours = options?.colours?.length ? options.colours : COLOURS;
  const rcStatuses = (options?.rc_statuses?.length ? options.rc_statuses : RC_STATUSES) as RcStatus[];
  const rcOwnerMatches = options?.rc_owner_matches?.length ? options.rc_owner_matches : RC_OWNER_MATCH;
  const vehicleStatuses = options?.vehicle_statuses?.length ? options.vehicle_statuses : VEHICLE_STATUSES;
  const removeReasons = options?.remove_reasons?.length ? options.remove_reasons : REMOVE_REASONS;

  // Edit: prefill once the vehicle has loaded
  useEffect(() => {
    // Re-prefill whenever a newer copy of the vehicle arrives (cached data can be stale on mount)
    if (!vehicle || prefilledAt.current === vehicle.updated_at) return;
    prefilledAt.current = vehicle.updated_at;
    const knownMake = !vehicle.make || makes.includes(vehicle.make);
    const knownColour = !vehicle.colour || colours.includes(vehicle.colour);
    setForm({
      residentId: vehicle.user_society_id ? String(vehicle.user_society_id) : "",
      vehicleType: vehicle.vehicle_type,
      registrationNo: vehicle.registration_number,
      make: knownMake ? vehicle.make ?? "" : "Other",
      makeOther: knownMake ? "" : vehicle.make ?? "",
      model: vehicle.model ?? "",
      colour: knownColour ? vehicle.colour ?? "" : "Other",
      colourOther: vehicle.colour_other ?? (knownColour ? "" : vehicle.colour ?? ""),
      ev: vehicle.electric,
      rcFront: null,
      rcBack: null,
      rcOwnerMatch: vehicle.rc_owner_match ?? "Yes",
      parkingSlot: vehicle.parking_slot_id ? String(vehicle.parking_slot_id) : "",
      rcStatus: vehicle.rc_status,
      rcReason: "",
      remarks: vehicle.remarks ?? "",
      vehicleStatus: vehicle.vehicle_status,
      removeReason: vehicle.remove_reason ?? "",
    });
  }, [vehicle, makes, colours]);

  // The current owner must be an option even if the members list doesn't return it
  const ownerOptions =
    isEdit && vehicle?.user_society_id && !owners.some((o) => o.id === vehicle.user_society_id)
      ? [
          {
            id: vehicle.user_society_id,
            name: vehicle.owner_name ?? `User ${vehicle.user_society_id}`,
            role: vehicle.role ?? "",
            towerFlat: vehicle.tower_flat ?? "",
            mobile: vehicle.owner_mobile ?? "",
          },
          ...owners,
        ]
      : owners;
  const owner = ownerOptions.find((o) => String(o.id) === form.residentId);
  const ownerChanged = isEdit && !!owner && owner.id !== vehicle?.user_society_id;
  // Until the owner is changed, role comes from the saved vehicle (the members list has no role)
  // const ownerRole = ownerChanged ? owner?.role ?? "" : isEdit ? vehicle?.role ?? "" : owner?.role ?? "";
  const ownerFlat = owner?.towerFlat || (isEdit ? vehicle?.tower_flat ?? "" : "");
  const ownerMobile = owner?.mobile || (isEdit ? vehicle?.owner_mobile ?? "" : "");

  const selectedSlot = flatSlots.find((s) => String(s.id) === form.parkingSlot);
  const parkingStatus: ParkingStatus = selectedSlot
    ? form.vehicleType && selectedSlot.wheel_type && selectedSlot.wheel_type !== form.vehicleType
      ? "Slot type mismatch"
      : "Linked"
    : vehicle && !vehicle.parking_slot_id
      ? vehicle.parking_status
      : "No parking";
  const hasRc = form.rcFront || form.rcBack || vehicle?.rc_front_url || vehicle?.rc_back_url;

  const handleRcFile = (side: "rcFront" | "rcBack", file?: File) => {
    if (!file) return;
    if (!RC_TYPES.includes(file.type)) {
      toast.error(`RC must be a ${RC_FILE_LABELS} file.`);
      return;
    }
    if (file.size > MAX_RC_SIZE) {
      toast.error("Each RC side must be 5 MB or smaller.");
      return;
    }
    set(side, file);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting) return;

    if (!owner) return void toast.error("Select the resident this vehicle belongs to.");
    if (!form.vehicleType) return void toast.error("Select a vehicle type.");
    if (!form.registrationNo) return void toast.error("Registration number is required.");
    if (!isValidRegistration(form.registrationNo)) {
      return void toast.error("Enter a valid registration number, e.g. HR 26 AB 1234 or 22 BH 1234 AA.");
    }
    if (form.make === "Other" && !form.makeOther.trim()) return void toast.error("Enter the make.");
    if (form.colour === "Other" && !form.colourOther.trim()) return void toast.error("Enter the colour.");
    if (!isEdit && (!form.rcFront || !form.rcBack)) {
      return void toast.error("Upload both sides (front and back) of the RC.");
    }
    if (form.vehicleStatus === "Removed" && !form.removeReason) {
      return void toast.error("Select a remove reason.");
    }
    if (form.rcStatus === "Rejected" && !form.rcReason.trim() && vehicle?.rc_status !== "Rejected") {
      return void toast.error("Enter the reason for rejecting the RC.");
    }

    const values = {
      vehicle_type: form.vehicleType,
      registration_number: form.registrationNo,
      make: form.make === "Other" ? form.makeOther.trim() : form.make,
      model: form.model,
      colour: form.colour,
      colour_other: form.colour === "Other" ? form.colourOther.trim() : "",
      electric: form.ev,
      remarks: form.remarks,
      rc_front: form.rcFront,
      rc_back: form.rcBack,
    };

    setSubmitting(true);
    try {
      // Step 1: the vehicle itself (owner is the user society picked in the dropdown)
      const saved = isEdit
        ? await updateVehicle(id as string, { ...values, ...(ownerChanged ? { user_society_id: owner?.id } : {}) })
        : await createVehicle({ ...values, user_society_id: owner?.id });

      // Step 2: admin actions the add/update endpoints don't accept. Each is its own call.
      const warnings: string[] = [];
      const run = async (label: string, fn: () => Promise<unknown>) => {
        try {
          await fn();
        } catch (err) {
          warnings.push(`${label}: ${(err as Error).message}`);
        }
      };
      const currentRc = isEdit ? saved.rc_status : "Pending";
      if (form.rcStatus !== currentRc && (form.rcStatus === "Verified" || form.rcStatus === "Rejected")) {
        await run("RC status", () =>
          verifyRc(saved.id, {
            rc_status: form.rcStatus as "Verified" | "Rejected",
            reason: form.rcStatus === "Rejected" ? form.rcReason.trim() : undefined,
            rc_owner_match: form.rcOwnerMatch,
          })
        );
      }
      const wantSlot = form.parkingSlot ? Number(form.parkingSlot) : null;
      if (isEdit && wantSlot !== (vehicle?.parking_slot_id ?? null)) {
        await run("Parking slot", () => linkParking(saved.id, wantSlot));
      }
      if (form.vehicleStatus === "Removed" && saved.vehicle_status !== "Removed") {
        await run("Remove vehicle", () => removeVehicle(saved.id, form.removeReason));
      }

      qc.invalidateQueries({ queryKey: ["user-vehicle"] });
      qc.invalidateQueries({ queryKey: ["user-vehicle-slots"] });
      qc.invalidateQueries({ queryKey: ["user-vehicles"] });
      qc.invalidateQueries({ queryKey: ["user-vehicles-dashboard"] });

      if (warnings.length) {
        toast.warning(`Vehicle saved, but: ${warnings.join(" · ")}`);
      } else {
        toast.success(isEdit ? "Vehicle updated." : "Vehicle added.");
      }
      navigate(`/settings/user-vehicles/${saved.id}`);
    } catch (err) {
      toast.error((err as Error).message || "Could not save the vehicle.");
    } finally {
      setSubmitting(false);
    }
  };

  const labelWithStar = (text: string) => (
    <span>
      {text} <Req />
    </span>
  );

  const rcUpload = (side: "rcFront" | "rcBack", title: string) => {
    const file = form[side];
    const existingUrl = isEdit ? (side === "rcFront" ? vehicle?.rc_front_url : vehicle?.rc_back_url) : null;
    return (
      <div className="rounded-xl border border-dashed border-[rgba(26,26,24,.25)] bg-[#FDFDFB] p-4">
        <p className="mb-2 text-sm font-medium text-[#1A1A18]">
          {title} <Req />
        </p>
        {!file && existingUrl && (
          <a href={existingUrl} target="_blank" rel="noreferrer" className="mb-3 block">
            {/\.pdf(\?|$)/i.test(existingUrl) ? (
              <span className="text-sm text-[#C72030] underline">View uploaded PDF</span>
            ) : (
              <img src={existingUrl} alt={title} className="h-28 w-40 rounded border border-gray-200 object-cover" />
            )}
          </a>
        )}
        {file ? (
          <div className="flex items-center justify-between rounded-lg bg-white border border-[rgba(26,26,24,.09)] px-3 py-2 text-sm">
            <span className="truncate">{file.name}</span>
            <button type="button" onClick={() => set(side, null)} aria-label={`Remove ${title}`}>
              <X className="w-4 h-4 text-[#C72030]" />
            </button>
          </div>
        ) : (
          <label className="flex cursor-pointer flex-col items-center justify-center gap-1 py-4 text-sm text-[rgba(26,26,24,.6)]">
            <Upload className="w-5 h-5" />
            <span>{existingUrl ? "Replace file · " : ""}{RC_FILE_LABELS} · max 5 MB</span>
            <input
              type="file"
              accept={[...RC_TYPES, ".heic", ".heif"].join(",")}
              className="hidden"
              onChange={(e) => {
                handleRcFile(side, e.target.files?.[0]);
                e.target.value = "";
              }}
            />
          </label>
        )}
      </div>
    );
  };

  const tile = (value: VehicleType, label: string, Icon: React.ElementType) => {
    const active = form.vehicleType === value;
    return (
      <button
        type="button"
        key={value}
        onClick={() => {
          set("vehicleType", value);
          
        }}
        className={`flex flex-1 items-center justify-center gap-3 rounded-xl border px-4 py-5 text-sm font-semibold transition-colors ${
          active
            ? "border-[#C72030] bg-[#FDF1F2] text-[#C72030]"
            : "border-[rgba(26,26,24,.12)] bg-white text-[#1A1A18] hover:border-[rgba(26,26,24,.35)]"
        }`}
        aria-pressed={active}
      >
        <Icon className="w-6 h-6" />
        {label}
      </button>
    );
  };

  if (isEdit && loadingVehicle) {
    return <div className="p-6 text-sm text-gray-600">Loading vehicle...</div>;
  }

  return (
    <form onSubmit={handleSubmit} className="p-6 space-y-6 bg-[#FDFDFB] min-h-screen">
      <style>{`.user-vehicle-add .MuiFormLabel-asterisk { color: var(--color-primary, #da7756) !important; }`}</style>
      <header className="flex items-center space-x-2 text-sm text-gray-600">
        <button
          type="button"
          onClick={() => navigate("/settings/user-vehicles")}
          className="flex items-center justify-center w-8 h-8 rounded-md hover:bg-[#F7F6F2] transition-colors mr-2"
          aria-label="Go back"
        >
          <ArrowLeft className="w-4 h-4 text-gray-600" />
        </button>
        <span>User Vehicles</span>
        <span>{">"}</span>
        <span className="text-gray-900 font-medium">{isEdit ? "Edit Vehicle" : "Add Vehicle"}</span>
      </header>

      <div className="user-vehicle-add space-y-6">
        <Section
          title="Resident"
          icon={<User className="w-3.5 h-3.5" />}
          hint="Tagged automatically from the resident the vehicle belongs to."
        >
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <ReadOnlyField label="Vehicle ID" value={vehicle?.vehicle_code ?? nextCode ?? ""} />
            <FormControl fullWidth variant="outlined" sx={{ "& .MuiInputBase-root": fieldStyles }}>
              <InputLabel shrink>{labelWithStar("Owner name")}</InputLabel>
              <MuiSelect
                value={form.residentId}
                onChange={(e) => set("residentId", e.target.value as string)}
                label={labelWithStar("Owner name")}
                notched
                displayEmpty
              >
                <MenuItem value="">{loadingOwners ? "Loading..." : "Select resident"}</MenuItem>
                {ownerOptions.map((r) => (
                  <MenuItem key={r.id} value={String(r.id)}>
                    {r.name}
                    {r.towerFlat ? ` · ${r.towerFlat}` : ""}
                  </MenuItem>
                ))}
              </MuiSelect>
            </FormControl>
            {/* <ReadOnlyField label="Resident role" value={ownerRole} /> */}
            <ReadOnlyField label="Tower / flat" value={ownerFlat} />
            <ReadOnlyField label="Mobile number" value={ownerMobile} />
          </div>
        </Section>

        <Section title="Vehicle type" icon={<Car className="w-3.5 h-3.5" />}>
          <p className="mb-3 text-sm font-medium text-[#1A1A18]">
            Vehicle type <Req />
          </p>
          <div className="flex gap-4 max-w-xl">
            {tile("2-wheeler", "2-wheeler", Bike)}
            {tile("4-wheeler", "4-wheeler", Car)}
          </div>
        </Section>

        <Section title="Vehicle details" icon={<Car className="w-3.5 h-3.5" />}>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <TextField
              label={labelWithStar("Registration number")}
              placeholder="HR 26 AB 1234"
              value={form.registrationNo}
              onChange={(e) => set("registrationNo", formatRegistration(e.target.value))}
              fullWidth
              variant="outlined"
              helperText={
                form.registrationNo && !isValidRegistration(form.registrationNo)
                  ? "Format: HR 26 AB 1234 or BH series 22 BH 1234 AA"
                  : "Auto-formats as you type · must be unique in the project"
              }
              error={!!form.registrationNo && !isValidRegistration(form.registrationNo) && form.registrationNo.length >= 12}
              slotProps={{ inputLabel: { shrink: true } }}
              InputProps={{ sx: fieldStyles }}
            />
            <FormControl fullWidth variant="outlined" sx={{ "& .MuiInputBase-root": fieldStyles }}>
              <InputLabel shrink>Make</InputLabel>
              <MuiSelect
                value={form.make}
                onChange={(e) => set("make", e.target.value as string)}
                label="Make"
                notched
                displayEmpty
              >
                <MenuItem value="">Select make</MenuItem>
                {makes.map((m) => (
                  <MenuItem key={m} value={m}>
                    {m}
                  </MenuItem>
                ))}
              </MuiSelect>
            </FormControl>
            {form.make === "Other" && (
              <TextField
                label={labelWithStar("Make (if Other)")}
                placeholder="Enter make"
                value={form.makeOther}
                onChange={(e) => set("makeOther", e.target.value.slice(0, 20))}
                fullWidth
                variant="outlined"
                helperText="Max 20 characters"
                slotProps={{ inputLabel: { shrink: true } }}
                InputProps={{ sx: fieldStyles }}
              />
            )}
            <TextField
              label="Model"
              placeholder="e.g. Baleno"
              value={form.model}
              onChange={(e) => set("model", e.target.value.slice(0, 20))}
              fullWidth
              variant="outlined"
              helperText="Max 20 characters"
              slotProps={{ inputLabel: { shrink: true } }}
              InputProps={{ sx: fieldStyles }}
            />
            <div>
              <p className="mb-2 text-sm font-medium text-[#1A1A18]">Colour</p>
              <div className="flex flex-wrap gap-2">
                {colours.map((c) => {
                  const active = form.colour === c;
                  return (
                    <button
                      type="button"
                      key={c}
                      onClick={() => set("colour", active ? "" : c)}
                      aria-pressed={active}
                      className={`rounded-full border px-4 py-1.5 text-sm transition-colors ${
                        active
                          ? "border-[#1A1A18] bg-[#1A1A18] text-white"
                          : "border-[rgba(26,26,24,.15)] bg-white text-[#1A1A18] hover:border-[rgba(26,26,24,.4)]"
                      }`}
                    >
                      {c}
                    </button>
                  );
                })}
              </div>
            </div>
            {form.colour === "Other" && (
              <TextField
                label={labelWithStar("Colour (if Other)")}
                placeholder="e.g. Maroon"
                value={form.colourOther}
                onChange={(e) => set("colourOther", e.target.value.slice(0, 15))}
                fullWidth
                variant="outlined"
                helperText="Max 15 characters"
                slotProps={{ inputLabel: { shrink: true } }}
                InputProps={{ sx: fieldStyles }}
              />
            )}
            <div className="flex items-center justify-between rounded-xl border border-[rgba(26,26,24,.09)] bg-white px-4 py-3 md:col-span-2">
              <div className="flex items-center gap-3">
                <Zap className="w-4 h-4 text-[#798c5e]" />
                <div>
                  <p className="text-sm font-medium text-[#1A1A18]">Electric vehicle</p>
                  <p className="text-xs text-[rgba(26,26,24,.55)]">Helps us plan EV charging points</p>
                </div>
              </div>
              <Switch
                checked={form.ev}
                onChange={(e) => set("ev", e.target.checked)}
                sx={{
                  "& .MuiSwitch-switchBase.Mui-checked": { color: "#798c5e" },
                  "& .MuiSwitch-switchBase.Mui-checked + .MuiSwitch-track": { backgroundColor: "#798c5e" },
                }}
              />
            </div>
          </div>
        </Section>

        <Section
          title="RC document"
          icon={<FileText className="w-3.5 h-3.5" />}
          hint={`Registration certificate · 2 sides · ${RC_FILE_LABELS} · max 5 MB each`}
        >
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {rcUpload("rcFront", "RC – front")}
            {rcUpload("rcBack", "RC – back")}
          </div>
          {hasRc && (
            <div className="mt-6 max-w-md">
              <FormControl fullWidth variant="outlined" sx={{ "& .MuiInputBase-root": fieldStyles }}>
                <InputLabel shrink>RC owner name matches resident</InputLabel>
                <MuiSelect
                  value={form.rcOwnerMatch}
                  onChange={(e) => set("rcOwnerMatch", e.target.value as string)}
                  label="RC owner name matches resident"
                  notched
                >
                  {rcOwnerMatches.map((o) => (
                    <MenuItem key={o} value={o}>
                      {o}
                    </MenuItem>
                  ))}
                </MuiSelect>
              </FormControl>
              <p className="mt-1 text-xs text-[rgba(26,26,24,.55)]">Covers company-leased cars.</p>
            </div>
          )}
        </Section>

        <Section
          title="Parking"
          icon={<ParkingSquare className="w-3.5 h-3.5" />}
          hint={isEdit ? "System-managed — admin can link one of the slots allotted to this flat." : "Linking a slot is a separate admin step: save the vehicle, then link a slot from Edit."}
        >
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <ReadOnlyField label="Parking status" value={parkingStatus} />
            <FormControl fullWidth variant="outlined" sx={{ "& .MuiInputBase-root": fieldStyles }}>
              <InputLabel shrink>Parking slot no.</InputLabel>
              <MuiSelect
                disabled={!isEdit}
                value={form.parkingSlot}
                onChange={(e) => set("parkingSlot", e.target.value as string)}
                label="Parking slot no."
                notched
                displayEmpty
              >
                <MenuItem value="">Not linked</MenuItem>
                {flatSlots.map((sl) => (
                  <MenuItem
                    key={sl.id}
                    value={String(sl.id)}
                    disabled={sl.free === false && !sl.linked_to_this_vehicle}
                  >
                    {sl.slot_name}
                    {sl.parking_type ? ` · ${sl.parking_type}` : ""}
                    {sl.wheel_type ? ` · ${sl.wheel_type}` : ""}
                    {sl.free === false && !sl.linked_to_this_vehicle ? " (in use)" : ""}
                  </MenuItem>
                ))}
              </MuiSelect>
            </FormControl>
          </div>
          {parkingStatus === "Slot type mismatch" && (
            <p className="mt-3 text-xs font-medium text-[#8A5A00]">
              Mismatch: a {form.vehicleType} is linked to a {selectedSlot?.wheel_type} slot.
            </p>
          )}
        </Section>

        <Section title="Status & admin" icon={<Settings2 className="w-3.5 h-3.5" />}>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <FormControl fullWidth variant="outlined" sx={{ "& .MuiInputBase-root": fieldStyles }}>
              <InputLabel shrink>RC verification status</InputLabel>
              <MuiSelect
                value={form.rcStatus}
                onChange={(e) => set("rcStatus", e.target.value as RcStatus)}
                label="RC verification status"
                notched
              >
                {rcStatuses.map((s) => (
                  <MenuItem key={s} value={s}>
                    {s}
                  </MenuItem>
                ))}
              </MuiSelect>
            </FormControl>
            {vehicle?.rc_status === "Rejected" && vehicle.rc_reject_reason && (
              <ReadOnlyField label="RC rejection reason" value={vehicle.rc_reject_reason} />
            )}
            {form.rcStatus === "Rejected" && vehicle?.rc_status !== "Rejected" && (
              <TextField
                label={labelWithStar("RC rejection reason")}
                placeholder="Sent to the resident"
                value={form.rcReason}
                onChange={(e) => set("rcReason", e.target.value)}
                fullWidth
                variant="outlined"
                slotProps={{ inputLabel: { shrink: true } }}
                InputProps={{ sx: fieldStyles }}
              />
            )}
            <FormControl fullWidth variant="outlined" sx={{ "& .MuiInputBase-root": fieldStyles }}>
              <InputLabel shrink>{labelWithStar("Vehicle status")}</InputLabel>
              <MuiSelect
                value={form.vehicleStatus}
                onChange={(e) => set("vehicleStatus", e.target.value as string)}
                label={labelWithStar("Vehicle status")}
                notched
              >
                {vehicleStatuses.map((s) => (
                  <MenuItem key={s} value={s}>
                    {s}
                  </MenuItem>
                ))}
              </MuiSelect>
            </FormControl>
            {form.vehicleStatus === "Removed" && (
              <FormControl fullWidth variant="outlined" sx={{ "& .MuiInputBase-root": fieldStyles }}>
                <InputLabel shrink>{labelWithStar("Remove reason")}</InputLabel>
                <MuiSelect
                  value={form.removeReason}
                  onChange={(e) => set("removeReason", e.target.value as string)}
                  label={labelWithStar("Remove reason")}
                  notched
                  displayEmpty
                >
                  <MenuItem value="">Select reason</MenuItem>
                  {removeReasons.map((r) => (
                    <MenuItem key={r} value={r}>
                      {r}
                    </MenuItem>
                  ))}
                </MuiSelect>
              </FormControl>
            )}
            <TextField
              label="Remarks"
              value={form.remarks}
              onChange={(e) => set("remarks", e.target.value)}
              fullWidth
              multiline
              minRows={2}
              variant="outlined"
              slotProps={{ inputLabel: { shrink: true } }}
            />
            <ReadOnlyField
              label="Added / last updated"
              value={new Date(vehicle?.updated_at ?? Date.now()).toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" })}
            />
          </div>
        </Section>
      </div>

      <div className="flex justify-end gap-3 pb-8">
        <button
          type="button"
          onClick={() => navigate("/settings/user-vehicles")}
          className="inline-flex min-h-[42px] items-center justify-center rounded-lg border border-[rgba(26,26,24,.08)] bg-white px-[22px] text-[13px] font-semibold text-[rgba(26,26,24,.68)] transition-all hover:border-[rgba(26,26,24,.28)] hover:text-[#1A1A18]"
        >
          Cancel
        </button>
        <button
          type="submit"
          disabled={submitting}
          className="inline-flex min-h-[42px] items-center justify-center rounded-lg border border-[#1A1A18] bg-[#1A1A18] px-[22px] text-[13px] font-semibold text-white transition-colors hover:bg-[#12100E] disabled:opacity-60"
        >
          {submitting ? "Saving..." : isEdit ? "Update" : "Submit"}
        </button>
      </div>
    </form>
  );
};

export default UserVehicleAdd;
