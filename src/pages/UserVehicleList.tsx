import React, { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import {
  Plus,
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
import { VehiclesTable } from "@/components/user-vehicles/VehiclesTable";
import { Button } from "@/components/ui/button";
import { StatsCard } from "@/components/StatsCard";
import {
  fetchVehicleDashboard,
  fetchVehicles,
} from "@/services/userVehicleApi";

const PER_PAGE = 20;

const UserVehicleList: React.FC = () => {
  const navigate = useNavigate();
  const [page, setPage] = useState(1);
  // ?search=… pre-fills the search (e.g. "View in User Vehicles" from View User › Vehicles)
  const [search, setSearch] = useState(() => new URLSearchParams(window.location.search).get("search") || "");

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
      <VehiclesTable
        vehicles={rows}
        loading={isLoading}
        storageKey="user-vehicles-table"
        srNoOffset={(page - 1) * PER_PAGE}
        tableProps={{
          enableGlobalSearch: true,
          searchTerm: search,
          onGlobalSearch: (term: string) => {
            setSearch(term);
            setPage(1);
          },
          searchPlaceholder: "Search by vehicle ID, registration, owner, flat or slot...",
          pagination: true,
          manualPagination: true,
          pageSize: PER_PAGE,
          currentPage: page,
          totalPages,
          onPageChange: setPage,
          leftActions: (
            <Button
              className="bg-[#C72030] hover:bg-[#C72030]/90 text-white h-9 px-4 text-sm font-medium"
              onClick={() => navigate("/settings/user-vehicles/add")}
            >
              <Plus className="w-4 h-4 mr-1" />
              Add Vehicle
            </Button>
          ),
        }}
      />
    </div>
  );
};

export default UserVehicleList;
