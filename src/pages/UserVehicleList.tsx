import React, { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import {
  Plus,
  Eye,
  Pencil,
  Car,
  Bike,
  Truck,
  Zap,
  ParkingCircle,
  Link2Off,
  CircleSlash,
  FileClock,
  SquareParking,
} from "lucide-react";
import { toast } from "sonner";
import { EnhancedTable } from "@/components/enhanced-table/EnhancedTable";
import { ColumnConfig } from "@/hooks/useEnhancedTable";
import { Button } from "@/components/ui/button";
import { StatsCard } from "@/components/StatsCard";
import {
  ApiVehicle,
  fetchVehicleDashboard,
  fetchVehicles,
} from "@/services/userVehicleApi";
import { PARKING_STYLES, RC_STYLES } from "./userVehicleStyles";

const PER_PAGE = 20;

const columns: ColumnConfig[] = [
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

const UserVehicleList: React.FC = () => {
  const navigate = useNavigate();
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");

  const { data: dash } = useQuery({
    queryKey: ["user-vehicles-dashboard"],
    queryFn: fetchVehicleDashboard,
    staleTime: 30000,
  });

  const { data, isLoading, isError, error } = useQuery({
    queryKey: ["user-vehicles", page, search],
    queryFn: () => fetchVehicles({ page, per_page: PER_PAGE, search }),
    staleTime: 30000,
  });

  React.useEffect(() => {
    if (isError) toast.error((error as Error)?.message || "Failed to load vehicles");
  }, [isError, error]);

  const rows = useMemo(() => data?.my_vehicles ?? [], [data]);
  const totalPages = data?.total_pages ?? 1;

  const counts = [
    { icon: Car, label: "Total vehicles", value: dash?.total_vehicles },
    { icon: Bike, label: "2-wheelers", value: dash?.two_wheelers },
    { icon: Truck, label: "4-wheelers", value: dash?.four_wheelers },
    { icon: Zap, label: "Electric vehicles", value: dash?.electric_vehicles },
    { icon: ParkingCircle, label: "Vehicles with parking", value: dash?.vehicles_with_parking },
    { icon: Link2Off, label: "Allotted – not linked", value: dash?.allotted_not_linked },
    { icon: CircleSlash, label: "No parking", value: dash?.no_parking },
    { icon: FileClock, label: "RC pending verification", value: dash?.rc_pending_verification },
    { icon: SquareParking, label: "Free allotted slots", value: dash?.free_allotted_slots },
  ];

  const renderCell = (item: ApiVehicle, columnKey: string, index: number) => {
    switch (columnKey) {
      case "srNo":
        return <span>{(page - 1) * PER_PAGE + index + 1}</span>;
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
    <div className="p-6">
      <div className="mb-4">
        <h1 className="text-xl font-semibold text-gray-900">User Vehicles</h1>
        <p className="text-sm text-gray-500">
          Vehicles added by residents. Parking slot, level and status are linked from parking allotment.
        </p>
      </div>
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-3 mb-6">
        {counts.map((c) => {
          const Icon = c.icon;
          return (
            <StatsCard
              key={c.label}
              title={c.label}
              value={c.value === undefined ? "—" : String(c.value)}
              icon={<Icon className="w-5 h-5 text-[#C72030]" />}
              downloadData={[]}
            />
          );
        })}
      </div>
      <EnhancedTable
        data={rows}
        columns={columns}
        renderCell={renderCell}
        renderActions={(item: ApiVehicle) => (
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
        storageKey="user-vehicles-table"
        enableGlobalSearch={true}
        onGlobalSearch={(term: string) => {
          setSearch(term);
          setPage(1);
        }}
        searchPlaceholder="Search by vehicle ID, registration, owner, flat or slot..."
        emptyMessage="No vehicles found"
        loading={isLoading}
        pagination={true}
        manualPagination={true}
        pageSize={PER_PAGE}
        currentPage={page}
        totalPages={totalPages}
        onPageChange={setPage}
        leftActions={
          <Button
            className="bg-[#C72030] hover:bg-[#C72030]/90 text-white h-9 px-4 text-sm font-medium"
            onClick={() => navigate("/settings/user-vehicles/add")}
          >
            <Plus className="w-4 h-4 mr-1" />
            Add Vehicle
          </Button>
        }
      />
    </div>
  );
};

export default UserVehicleList;
