import { useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { BellRing, Edit, Eye } from "lucide-react";
import { EnhancedTable } from "@/components/enhanced-table/EnhancedTable";
import { ColumnConfig } from "@/hooks/useEnhancedTable";
import { Pet } from "./types";
import { certificateState, daysToNextDose, formatDate, getDueStatus } from "./petsApi";
import { PetPhoto, Tag } from "./PetTags";

// One pets table for every place that lists pets — Settings › Pets and
// View User › Pets — so columns, cells and actions stay identical.

// Columns in the order of sheet 7 "Sample admin register" (AR-09 … AR-19).
// Actions + SR.NO first, as on Manage Users. Extra register fields are hidden
// by default and can be switched on from the column menu.
export const PET_TABLE_COLUMNS: ColumnConfig[] = [
  { key: "actions", label: "Actions", sortable: false, hideable: false, draggable: false },
  { key: "srNo", label: "SR.NO", sortable: false, hideable: false, draggable: false },
  { key: "pet_code", label: "Pet ID", sortable: true, hideable: false, draggable: true },
  { key: "name", label: "Pet name", sortable: true, hideable: false, draggable: true },
  { key: "pet_type_label", label: "Pet type", sortable: true, hideable: true, draggable: true },
  { key: "breed_label", label: "Breed", sortable: true, hideable: true, draggable: true },
  { key: "owner_name", label: "Owner", sortable: true, hideable: true, draggable: true },
  { key: "resident_role", label: "Role", sortable: true, hideable: true, draggable: true },
  { key: "tower_flat", label: "Tower · flat", sortable: true, hideable: true, draggable: true },
  { key: "vaccination_status", label: "Vaccinated?", sortable: true, hideable: true, draggable: true },
  { key: "vaccination_date", label: "Date of vaccination", sortable: true, hideable: true, draggable: true },
  { key: "next_vaccination_date", label: "Next vaccination", sortable: true, hideable: true, draggable: true },
  { key: "certificate_name", label: "Certificate", sortable: true, hideable: true, draggable: true },
  { key: "has_photo", label: "Photo", sortable: true, hideable: true, draggable: true },
  { key: "days", label: "Days to next dose", sortable: true, hideable: true, draggable: true },
  { key: "due", label: "Due status", sortable: true, hideable: true, draggable: true },
  { key: "certificate_state", label: "Certificate status", sortable: true, hideable: true, draggable: true, defaultVisible: false },
  { key: "last_reminder_sent", label: "Last reminder sent", sortable: true, hideable: true, draggable: true, defaultVisible: false },
  { key: "registration_status", label: "Status", sortable: true, hideable: true, draggable: true, defaultVisible: false },
];

export type PetRow = Pet & {
  due: ReturnType<typeof getDueStatus>;
  days: number | null;
  pet_type_label: string;
  breed_label: string;
  has_photo: "Yes" | "No";
  certificate_state: string;
};

export const petTypeLabel = (p: Pet) => (p.pet_type === "Other" ? p.pet_type_other || "Other" : p.pet_type);
export const breedLabel = (p: Pet) => (p.breed === "Other" ? p.breed_other || "Other" : p.breed);

/** Adds the display values the table shows and sorts on. */
export const toPetRow = (p: Pet, dueSoonWindow: number): PetRow => ({
  ...p,
  due: getDueStatus(p, dueSoonWindow),
  days: p.vaccination_status === "Not taken" ? null : daysToNextDose(p),
  pet_type_label: petTypeLabel(p),
  breed_label: breedLabel(p),
  has_photo: p.photo_url ? "Yes" : "No",
  certificate_state: certificateState(p),
});

interface PetsTableProps {
  pets: Pet[];
  dueSoonWindow: number;
  loading?: boolean;
  storageKey: string;
  /** SR.NO of the first row minus one (server pages: (page - 1) * perPage). */
  srNoOffset?: number;
  /** Bell action — only when given and the pet can be reminded. */
  canRemind?: (p: Pet) => boolean;
  onRemind?: (p: Pet) => void;
  emptyMessage?: string;
  /** Leave out the Actions column (View User › Pets tab). */
  hideActions?: boolean;
  /** Any other EnhancedTable props (search, filters, selection, pagination, toolbar …). */
  tableProps?: Record<string, unknown>;
}

export const PetsTable = ({
  pets, dueSoonWindow, loading, storageKey, srNoOffset = 0, canRemind, onRemind, emptyMessage, hideActions, tableProps,
}: PetsTableProps) => {
  const navigate = useNavigate();
  const rows = useMemo(() => pets.map((p) => toPetRow(p, dueSoonWindow)), [pets, dueSoonWindow]);
  const columns = useMemo(
    () => (hideActions ? PET_TABLE_COLUMNS.filter((c) => c.key !== "actions") : PET_TABLE_COLUMNS),
    [hideActions]
  );

  const renderCell = (r: PetRow, key: string) => {
    switch (key) {
      case "actions":
        return (
          <div className="flex items-center justify-center gap-2" data-actions>
            <button onClick={() => navigate(`/settings/pets/${r.id}`)} className="rounded p-1 hover:bg-gray-100" title="View">
              <Eye className="h-4 w-4 text-[#1A1A1A]" />
            </button>
            {r.registration_status !== "Archived" && (
              <button onClick={() => navigate(`/settings/pets/edit/${r.id}`)} className="rounded p-1 hover:bg-gray-100" title="Edit">
                <Edit className="h-4 w-4 !text-[#1A1A1A]" />
              </button>
            )}
            {onRemind && canRemind?.(r) && (
              <button onClick={() => onRemind(r)} className="rounded p-1 hover:bg-gray-100" title="Remind owner">
                <BellRing className="h-4 w-4 text-[#1A1A1A]" />
              </button>
            )}
          </div>
        );
      case "srNo":
        return <span className="text-sm font-medium text-gray-600">{srNoOffset + rows.indexOf(r) + 1}</span>;
      case "pet_code":
        return <span className="whitespace-nowrap">{r.pet_code}</span>;
      case "name":
        return (
          <div className="flex items-center gap-2 whitespace-nowrap">
            <PetPhoto pet={r} size={28} />
            <span className="font-medium">{r.name}</span>
          </div>
        );
      case "pet_type_label":
        return r.pet_type_label;
      case "breed_label":
        return <span className="whitespace-nowrap">{r.breed_label || "—"}</span>;
      case "owner_name":
        return <span className="whitespace-nowrap">{r.owner_name || "—"}</span>;
      case "resident_role":
        return <span className="whitespace-nowrap">{r.resident_role || "—"}</span>;
      case "tower_flat":
        return <span className="whitespace-nowrap">{r.tower_flat || "—"}</span>;
      case "vaccination_status":
        return <span className="whitespace-nowrap">{r.vaccination_status}</span>;
      case "vaccination_date":
        return <span className="whitespace-nowrap">{r.vaccination_date ? formatDate(r.vaccination_date) : ""}</span>;
      case "next_vaccination_date":
        return <span className="whitespace-nowrap">{r.next_vaccination_date ? formatDate(r.next_vaccination_date) : ""}</span>;
      case "certificate_name":
        if (!r.certificate_url) return r.vaccination_status === "Not taken" ? "" : <Tag value="Missing" />;
        return (
          <a
            href={r.certificate_url}
            target="_blank"
            rel="noreferrer"
            data-actions
            title={r.certificate_name || "Certificate"}
            className="inline-block max-w-[180px] truncate align-middle text-[#1A1A18] hover:text-[#da7756] hover:underline"
          >
            {r.certificate_name || "Certificate"}
          </a>
        );
      case "has_photo":
        return r.photo_url ? (
          <a href={r.photo_url} target="_blank" rel="noreferrer" data-actions className="hover:text-[#da7756] hover:underline">
            Yes
          </a>
        ) : (
          "No"
        );
      case "days":
        return r.days === null ? (
          ""
        ) : (
          <span className={`block text-right tabular-nums ${r.days < 0 ? "font-semibold text-[#9b2c37]" : ""}`}>{r.days}</span>
        );
      case "due":
        return <Tag value={r.due} />;
      case "certificate_state":
        return <Tag value={r.certificate_state} />;
      case "last_reminder_sent":
        return formatDate(r.last_reminder_sent);
      case "registration_status":
        return <Tag value={r.registration_status} />;
      default:
        return null;
    }
  };

  return (
    <EnhancedTable
      data={rows}
      columns={columns}
      renderCell={renderCell}
      storageKey={storageKey}
      getItemId={(r: PetRow) => String(r.id)}
      onRowClick={(r: PetRow) => navigate(`/settings/pets/${r.id}`)}
      loading={loading}
      emptyMessage={emptyMessage ?? "No pets registered yet"}
      {...tableProps}
    />
  );
};
