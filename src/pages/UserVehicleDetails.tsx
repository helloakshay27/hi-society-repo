import React, { useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  ArrowLeft,
  Car,
  User,
  FileText,
  ParkingCircle,
  History,
  Pencil,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  fetchFlatSlots,
  fetchVehicle,
  fetchVehicleOptions,
  linkParking,
  removeVehicle,
  verifyRc,
} from "@/services/userVehicleApi";
import { PARKING_STYLES } from "./userVehicleStyles";

const RC_BADGE: Record<string, string> = {
  Verified: "bg-[#C7EDDA] text-[#1B6B3A]",
  Pending: "bg-[#F9E3B8] text-[#8A5A00]",
  Rejected: "bg-[#F2C8C4] text-[#B42318]",
  Missing: "bg-[#F2C8C4] text-[#B42318]",
};

const Field = ({
  label,
  children,
}: {
  label: string;
  children?: React.ReactNode;
}) => (
  <div className="flex min-w-0 flex-col items-start gap-1">
    <span className="min-w-0 text-[11px] font-medium text-[rgba(26,26,24,.48)]">
      {label}
    </span>
    <span className="text-[13.5px] font-medium text-[#1A1A18] break-words">
      {children || "—"}
    </span>
  </div>
);

const Section = ({
  icon: Icon,
  title,
  children,
}: {
  icon: React.ElementType;
  title: string;
  children: React.ReactNode;
}) => (
  <div className="w-full rounded-2xl border border-[rgba(26,26,24,.09)] bg-white px-6 py-5">
    <div className="mb-4 flex items-center gap-3 text-[14px] font-semibold text-[#1A1A18]">
      <div className="flex h-8 w-8 items-center justify-center rounded-full bg-[#F5F4F0]">
        <Icon className="h-[14px] w-[14px] text-[#1A1A18]" />
      </div>
      <span>{title}</span>
    </div>
    {children}
  </div>
);

const tabCls =
  "min-w-0 rounded-lg border-0 bg-transparent px-4 py-2 text-[13px] font-medium text-[rgba(26,26,24,.68)] data-[state=active]:bg-white data-[state=active]:text-[#1A1A18] data-[state=active]:shadow-sm";

const grid = "grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6";
const selectCls = "h-9 rounded border border-gray-300 bg-white px-2 text-sm";

const isPdf = (u: string) => /\.pdf(\?|$)/i.test(u);
const doc = (url: string | null, alt: string) =>
  url ? (
    <a href={url} target="_blank" rel="noreferrer" className="inline-block">
      {isPdf(url) ? (
        <span className="text-[#C72030] underline">View PDF</span>
      ) : (
        <img
          src={url}
          alt={alt}
          className="h-28 w-40 rounded border border-gray-200 object-cover"
        />
      )}
    </a>
  ) : null;

const fmt = (iso?: string | null) =>
  iso ? new Date(iso).toLocaleString("en-GB") : "";

const UserVehicleDetails: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const qc = useQueryClient();
  const [slotId, setSlotId] = useState("");
  const [rejectReason, setRejectReason] = useState("");
  const [removeReason, setRemoveReason] = useState("");

  const {
    data: vehicle,
    isLoading,
    isError,
  } = useQuery({
    queryKey: ["user-vehicle", id],
    queryFn: () => fetchVehicle(id as string),
    enabled: !!id,
  });
  const { data: slotData } = useQuery({
    queryKey: ["user-vehicle-slots", id],
    queryFn: () => fetchFlatSlots(id as string),
    enabled: !!id,
  });
  const { data: options } = useQuery({
    queryKey: ["user-vehicle-options"],
    queryFn: fetchVehicleOptions,
    staleTime: 300000,
  });

  const refresh = () => {
    qc.invalidateQueries({ queryKey: ["user-vehicle"] });
    qc.invalidateQueries({ queryKey: ["user-vehicle-slots"] });
    qc.invalidateQueries({ queryKey: ["user-vehicles"] });
    qc.invalidateQueries({ queryKey: ["user-vehicles-dashboard"] });
  };
  const onError = (e: unknown) =>
    toast.error((e as Error).message || "Action failed");

  const verify = useMutation({
    mutationFn: (rc_status: "Verified" | "Rejected") =>
      verifyRc(id as string, {
        rc_status,
        reason: rc_status === "Rejected" ? rejectReason.trim() : undefined,
      }),
    onSuccess: () => {
      toast.success("RC status updated.");
      setRejectReason("");
      refresh();
    },
    onError,
  });
  const link = useMutation({
    mutationFn: (slot: number | null) => linkParking(id as string, slot),
    onSuccess: () => {
      toast.success("Parking updated.");
      setSlotId("");
      refresh();
    },
    onError,
  });
  const remove = useMutation({
    mutationFn: () => removeVehicle(id as string, removeReason),
    onSuccess: () => {
      toast.success("Vehicle removed.");
      refresh();
    },
    onError,
  });

  const back = (
    <Button
      variant="ghost"
      className="mb-4 -ml-2 text-gray-700"
      onClick={() => navigate("/settings/user-vehicles")}
    >
      <ArrowLeft className="w-4 h-4 mr-1" /> Back to User Vehicles
    </Button>
  );

  if (isLoading)
    return <div className="p-6 text-sm text-gray-600">Loading vehicle...</div>;
  if (isError || !vehicle) {
    return (
      <div className="p-6">
        {back}
        <p className="text-gray-600">Vehicle not found.</p>
      </div>
    );
  }

  const slots = slotData?.parking_slots ?? [];
  const removed = vehicle.vehicle_status === "Removed";

  return (
    <div className="p-4 sm:p-6 min-h-screen bg-[#FDFDFB]">
      <div className="mb-6">
        <button
          onClick={() => navigate("/settings/user-vehicles")}
          className="mb-4 flex items-center gap-1.5 text-[12.5px] font-semibold text-[rgba(26,26,24,.48)] transition-colors hover:text-[#1A1A18]"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Vehicle List
        </button>

        <div className="my-4 flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <h1
              className="mb-2 text-[22px] font-semibold text-[#1A1A18]"
              style={{ letterSpacing: "-0.015em", lineHeight: 1.2 }}
            >
              Vehicle Details
            </h1>
            <div className="flex flex-wrap items-center gap-3 text-sm">
              <div className="flex items-center gap-2">
                <span className="font-medium text-[rgba(26,26,24,.48)]">
                  Vehicle ID:
                </span>
                <span className="font-semibold text-[#1A1A18]">
                  {vehicle.vehicle_code}
                </span>
              </div>
              <div className="flex items-center gap-2">
                <span className="font-medium text-[rgba(26,26,24,.48)]">
                  Registration No.:
                </span>
                <span className="font-semibold text-[#1A1A18]">
                  {vehicle.registration_number}
                </span>
              </div>
              <span
                className={`rounded-md px-2.5 py-1 text-xs font-semibold ${PARKING_STYLES[vehicle.parking_status] ?? ""}`}
              >
                {vehicle.parking_status}
              </span>
              {removed && (
                <span className="rounded-md px-2.5 py-1 text-xs font-semibold bg-[#F2C8C4] text-[#B42318]">
                  REMOVED
                </span>
              )}
            </div>
          </div>
          <Button
            className="bg-[#C72030] text-white hover:bg-[#C72030]/90 h-9 px-4 text-sm font-medium"
            onClick={() =>
              navigate(`/settings/user-vehicles/${vehicle.id}/edit`)
            }
          >
            <Pencil className="w-4 h-4 mr-1" /> Edit
          </Button>
        </div>
      </div>

      <Tabs defaultValue="profile" className="w-full">
        <TabsList className="flex h-auto w-fit max-w-full flex-wrap justify-start gap-1 rounded-xl bg-[#1a1a180e] p-1 text-sm">
          <TabsTrigger value="profile" className={tabCls}>
            Basic Info
          </TabsTrigger>
          <TabsTrigger value="rc" className={tabCls}>
            RC Document
          </TabsTrigger>
          <TabsTrigger value="parking" className={tabCls}>
            Parking
          </TabsTrigger>
          <TabsTrigger value="history" className={tabCls}>
            History
          </TabsTrigger>
        </TabsList>

        <TabsContent value="profile" className="mt-4 space-y-4 p-0">
          <Section icon={User} title="Resident">
            <div className={grid}>
              <Field label="Owner name">{vehicle.owner_name}</Field>
              <Field label="Role">{vehicle.role}</Field>
              <Field label="Tower · flat">{vehicle.tower_flat}</Field>
              <Field label="Mobile">{vehicle.owner_mobile}</Field>
            </div>
          </Section>
          <Section icon={Car} title="Vehicle details">
            <div className={grid}>
              <Field label="Registration no.">
                {vehicle.registration_number}
              </Field>
              <Field label="Type">{vehicle.vehicle_type}</Field>
              <Field label="Electric vehicle">
                {vehicle.electric ? "Yes" : "No"}
              </Field>
              <Field label="Make">{vehicle.make}</Field>
              <Field label="Model">{vehicle.model}</Field>
              <Field label="Colour">
                {vehicle.display_colour || vehicle.colour}
              </Field>
              <Field label="Status">{vehicle.vehicle_status}</Field>
              <Field label="Remove reason">{vehicle.remove_reason}</Field>
              <Field label="Sticker / RFID tag no.">
                {vehicle.sticker_number}
              </Field>
              <Field label="Removed at">{fmt(vehicle.removed_at)}</Field>
              <Field label="Remarks">{vehicle.remarks}</Field>
              <Field label="Added on">{fmt(vehicle.created_at)}</Field>
              <Field label="Last updated">{fmt(vehicle.updated_at)}</Field>
            </div>
          </Section>
        </TabsContent>

        <TabsContent value="rc" className="mt-4 space-y-4 p-0">
          <Section icon={FileText} title="RC document">
            <div className={grid}>
              <Field label="RC status">
                <span
                  className={`inline-block rounded-md px-2.5 py-1 text-xs font-semibold ${RC_BADGE[vehicle.rc_status] ?? ""}`}
                >
                  {vehicle.rc_status}
                </span>
              </Field>
              <Field label="RC owner matches">{vehicle.rc_owner_match}</Field>
              <Field label="Rejection reason">{vehicle.rc_reject_reason}</Field>
              <div />
              <Field label="RC – front">
                {doc(vehicle.rc_front_url, "RC front")}
              </Field>
              <Field label="RC – back">
                {doc(vehicle.rc_back_url, "RC back")}
              </Field>
            </div>
            {!removed && (
              <div className="mt-6 flex flex-wrap items-center gap-2 border-t pt-4">
                <Button
                  size="sm"
                  className="bg-[#798c5e] hover:bg-[#798c5e]/90 text-white"
                  disabled={
                    verify.isPending || vehicle.rc_status === "Verified"
                  }
                  onClick={() => verify.mutate("Verified")}
                >
                  Verify RC
                </Button>
                <input
                  className="h-9 w-64 rounded border border-gray-300 px-2 text-sm"
                  placeholder="Reason (required to reject)"
                  value={rejectReason}
                  onChange={(e) => setRejectReason(e.target.value)}
                />
                <Button
                  size="sm"
                  variant="outline"
                  className="border-[#C72030] text-[#C72030]"
                  disabled={verify.isPending || !rejectReason.trim()}
                  onClick={() => verify.mutate("Rejected")}
                >
                  Reject RC
                </Button>
              </div>
            )}
          </Section>
        </TabsContent>

        <TabsContent value="parking" className="mt-4 space-y-4 p-0">
          <Section icon={ParkingCircle} title="Parking">
            <div className={grid}>
              <Field label="Parking status">
                <span
                  className={`inline-block rounded-md px-2.5 py-1 text-xs font-semibold ${PARKING_STYLES[vehicle.parking_status] ?? ""}`}
                >
                  {vehicle.parking_status}
                </span>
              </Field>
              <Field label="Parking slot no.">
                {vehicle.parking_slot?.slot_name}
              </Field>
              <Field label="Parking type">
                {vehicle.parking_slot?.parking_type}
              </Field>
              <Field label="Slot for">
                {vehicle.parking_slot?.wheel_type ||
                  vehicle.parking_slot?.vehicle_type}
              </Field>
              <Field label="Linked at">{fmt(vehicle.parking_linked_at)}</Field>
            </div>
            {!removed && (
              <div className="mt-6 flex flex-wrap items-center gap-2 border-t pt-4">
                <select
                  className={selectCls}
                  value={slotId}
                  onChange={(e) => setSlotId(e.target.value)}
                >
                  <option value="">Select a slot allotted to this flat</option>
                  {slots.map((s) => (
                    <option
                      key={s.id}
                      value={s.id}
                      disabled={s.free === false && !s.linked_to_this_vehicle}
                    >
                      {s.slot_name}
                      {s.parking_type ? ` · ${s.parking_type}` : ""}
                      {s.free === false && !s.linked_to_this_vehicle
                        ? " (in use)"
                        : ""}
                    </option>
                  ))}
                </select>
                <Button
                  size="sm"
                  className="bg-[#C72030] hover:bg-[#C72030]/90 text-white"
                  disabled={!slotId || link.isPending}
                  onClick={() => link.mutate(Number(slotId))}
                >
                  Link slot
                </Button>
                {vehicle.parking_slot_id && (
                  <Button
                    size="sm"
                    variant="outline"
                    disabled={link.isPending}
                    onClick={() => link.mutate(null)}
                  >
                    Unlink
                  </Button>
                )}
              </div>
            )}
          </Section>
        </TabsContent>

        <TabsContent value="history" className="mt-4 space-y-4 p-0">
          {!removed && (
            <Section icon={Car} title="Remove vehicle">
              <div className="flex flex-wrap items-center gap-2">
                <select
                  className={selectCls}
                  value={removeReason}
                  onChange={(e) => setRemoveReason(e.target.value)}
                >
                  <option value="">Select reason</option>
                  {(
                    options?.remove_reasons ?? [
                      "Sold",
                      "Moved out",
                      "Scrapped",
                      "Added by mistake",
                      "Duplicate",
                      "Other",
                    ]
                  ).map((r) => (
                    <option key={r} value={r}>
                      {r}
                    </option>
                  ))}
                </select>
                <Button
                  size="sm"
                  variant="outline"
                  className="border-[#C72030] text-[#C72030]"
                  disabled={!removeReason || remove.isPending}
                  onClick={() =>
                    window.confirm(
                      "Remove this vehicle? Its parking slot will be unlinked."
                    ) && remove.mutate()
                  }
                >
                  Remove vehicle
                </Button>
              </div>
            </Section>
          )}
          <Section icon={History} title="History">
            {vehicle.history?.length ? (
              <ul className="space-y-3 text-sm">
                {vehicle.history.map((h) => (
                  <li key={h.id} className="border-b pb-2 last:border-0">
                    <p className="text-xs text-gray-500">{fmt(h.created_at)}</p>
                    {Object.entries(h.changes).map(([k, [from, to]]) => (
                      <p key={k}>
                        <span className="font-medium">
                          {k.replace(/_/g, " ")}
                        </span>
                        : {String(from ?? "—")} → {String(to ?? "—")}
                      </p>
                    ))}
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-sm text-gray-500">No history yet.</p>
            )}
          </Section>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default UserVehicleDetails;
