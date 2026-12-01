import { useNavigate } from "react-router-dom";
import { Eye, Pencil } from "lucide-react";
import { Button } from "@/components/ui/button";
import { EnhancedTable } from "@/components/enhanced-table/EnhancedTable";
import { ColumnConfig } from "@/hooks/useEnhancedTable";
import { ApiVehicle } from "@/services/userVehicleApi";
import { PARKING_STYLES, RC_STYLES } from "@/pages/userVehicleStyles";

// One vehicles table for every place that lists vehicles — Settings › User Vehicles
// and View User › Vehicles — so columns, cells and actions stay identical.

export const VEHICLE_TABLE_COLUMNS: ColumnConfig[] = [
  { key: "srNo", label: "Sr No", sortable: false, hideable: true, draggable: true },
  { key: "vehicle_code", label: "Vehicle ID", sortable: true, hideable: true, draggable: true },
  { key: "registration_number", label: "Registration no.", sortable: true, hideable: true, draggable: true },
  { key: "vehicle_type", label: "Type", sortable: true, hideable: true, draggable: true },
  { key: "electric", label: "EV", sortable: true, hideable: true, draggable: true },
  { key: "make", label: "Make", sortable: true, hideable: true, draggable: true },
  { key: "model", label: "Model", sortable: true, hideable: true, draggable: true },
  { key: "display_colour", label: "Colour", sortable: true, hideable: true, draggable: true },
  { key: "owner_name", label: "Owner", sortable: true, hideable: true, draggable: true },
  { key: "role", label: "Role", sortable: true, hideable: true, draggable: true },
  { key: "tower_flat", label: "Tower · flat", sortable: true, hideable: true, draggable: true },
  { key: "rc_status", label: "RC", sortable: true, hideable: true, draggable: true },
  { key: "slot", label: "Parking slot no.", sortable: false, hideable: true, draggable: true },
  { key: "parking_status", label: "Parking status", sortable: true, hideable: true, draggable: true },
  { key: "vehicle_status", label: "Status", sortable: true, hideable: true, draggable: true },
];

interface VehiclesTableProps {
  vehicles: ApiVehicle[];
  loading?: boolean;
  storageKey: string;
  /** Sr No of the first row minus one (server pages: (page - 1) * perPage). */
  srNoOffset?: number;
  emptyMessage?: string;
  /** Leave out the View / Edit actions (View User › Vehicles tab). */
  hideActions?: boolean;
  /** Any other EnhancedTable props (search, pagination, toolbar …). */
  tableProps?: Record<string, unknown>;
}

export const VehiclesTable = ({
  vehicles, loading, storageKey, srNoOffset = 0, emptyMessage, hideActions, tableProps,
}: VehiclesTableProps) => {
  const navigate = useNavigate();

  const renderCell = (item: ApiVehicle, columnKey: string, index: number) => {
    switch (columnKey) {
      case "srNo":
        return <span>{srNoOffset + index + 1}</span>;
      case "vehicle_code":
        return <span className="font-semibold text-gray-900">{item.vehicle_code}</span>;
      case "registration_number":
        return <span className="font-medium tracking-wide">{item.registration_number}</span>;
      case "electric":
        return <span className="text-sm text-gray-700">{item.electric ? "Yes" : "No"}</span>;
      case "rc_status":
        return <span className={`font-semibold ${RC_STYLES[item.rc_status] ?? ""}`}>{item.rc_status}</span>;
      case "slot":
        return <span className="text-sm text-gray-700">{item.parking_slot?.slot_name ?? "—"}</span>;
      case "parking_status":
        return (
          <span
            className={`inline-block rounded-md px-2.5 py-1 text-xs font-semibold whitespace-nowrap ${PARKING_STYLES[item.parking_status] ?? ""}`}
          >
            {item.parking_status}
          </span>
        );
      default:
        return <span className="text-sm text-gray-700">{String(item[columnKey as keyof ApiVehicle] ?? "—")}</span>;
    }
  };

  return (
    <EnhancedTable
      data={vehicles}
      columns={VEHICLE_TABLE_COLUMNS}
      renderCell={renderCell}
      renderActions={hideActions ? undefined : (item: ApiVehicle) => (
        <div className="flex items-center gap-1">
          <Button
            variant="ghost"
            size="sm"
            className="h-8 w-8 p-0"
            title="View details"
            onClick={() => navigate(`/settings/user-vehicles/${item.id}`)}
          >
            <Eye className="w-4 h-4" />
          </Button>
          <Button
            variant="ghost"
            size="sm"
            className="h-8 w-8 p-0"
            title="Edit"
            onClick={() => navigate(`/settings/user-vehicles/${item.id}/edit`)}
          >
            <Pencil className="w-4 h-4" />
          </Button>
        </div>
      )}
      onRowClick={(item: ApiVehicle) => navigate(`/settings/user-vehicles/${item.id}`)}
      storageKey={storageKey}
      emptyMessage={emptyMessage ?? "No vehicles found"}
      loading={loading}
      {...tableProps}
    />
  );
};
