import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Eye, Pencil, Plus, Trash2, X } from "lucide-react";
import { TextField } from "@mui/material";
import { toast } from "sonner";
import { EnhancedTable } from "@/components/enhanced-table/EnhancedTable";
import { ColumnConfig } from "@/hooks/useEnhancedTable";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import {
  PublicDirectory,
  deleteDirectory,
  fetchDirectories,
  fullName,
  iconOf,
  isActive,
  getCurrentSocietyId,
} from "@/services/publicDirectoryApi";

const columns: ColumnConfig[] = [
  { key: "srNo", label: "Sr No", sortable: false, hideable: true, draggable: true },
  { key: "icon_url", label: "Icon", sortable: false, hideable: true, draggable: true },
  { key: "name", label: "Name", sortable: true, hideable: true, draggable: true },
  { key: "nature", label: "Nature", sortable: true, hideable: true, draggable: true },
  { key: "category", label: "Category", sortable: true, hideable: true, draggable: true },
  { key: "mobile", label: "Mobile", sortable: true, hideable: true, draggable: true },
  { key: "towers", label: "Towers", sortable: false, hideable: true, draggable: true },
  { key: "hours", label: "Hours", sortable: false, hideable: true, draggable: true },
  { key: "emergency", label: "Emergency", sortable: true, hideable: true, draggable: true },
  { key: "sort_order", label: "Order", sortable: true, hideable: true, draggable: true },
  { key: "active", label: "Status", sortable: true, hideable: true, draggable: true },
];

const Chip = ({ on, yes, no }: { on: boolean; yes: string; no: string }) => (
  <span
    className={`inline-block rounded-md px-2.5 py-1 text-xs font-semibold ${
      on ? "bg-[#C7EDDA] text-[#1B6B3A]" : "bg-[#F2C8C4] text-[#9A3412]"
    }`}
  >
    {on ? yes : no}
  </span>
);

const PublicDirectoryList: React.FC = () => {
  const navigate = useNavigate();
  const qc = useQueryClient();
  const [search, setSearch] = useState("");
  const [filterOpen, setFilterOpen] = useState(false);
  const [draft, setDraft] = useState({ category: "", tower: "" });
  const [filters, setFilters] = useState({ category: "", tower: "" });
  const { category, tower } = filters;
  const societyId = getCurrentSocietyId();

  const { data = [], isLoading, isError, error } = useQuery({
    queryKey: ["public-directories", societyId, search, category, tower],
    queryFn: () => fetchDirectories({ society_id: societyId, q: search, category, tower }),
  });

  React.useEffect(() => {
    if (isError) toast.error((error as Error)?.message || "Failed to load directories");
  }, [isError, error]);

  const remove = useMutation({
    mutationFn: (id: number) => deleteDirectory(id),
    onSuccess: () => {
      toast.success("Directory deleted.");
      qc.invalidateQueries({ queryKey: ["public-directories"] });
    },
    onError: (e) => toast.error((e as Error).message || "Could not delete"),
  });

  const inputSx = {
    "& .MuiOutlinedInput-root": {
      height: 50,
      borderRadius: "12px",
      fontSize: "13.5px",
      "& fieldset": { borderColor: "rgba(26,26,24,.10)" },
      "&:hover fieldset": { borderColor: "rgba(26,26,24,.24)" },
      "&.Mui-focused fieldset": { borderColor: "#1A1A18" },
    },
  };

  const apply = () => {
    setFilters({ category: draft.category.trim(), tower: draft.tower.trim() });
    setFilterOpen(false);
  };
  const reset = () => {
    setDraft({ category: "", tower: "" });
    setFilters({ category: "", tower: "" });
    setFilterOpen(false);
  };

  const renderCell = (item: PublicDirectory, key: string, index: number) => {
    switch (key) {
      case "srNo":
        return <span>{index + 1}</span>;
      case "icon_url":
        return iconOf(item) ? <img src={iconOf(item) as string} alt="" className="h-8 w-8 object-contain" /> : <span>—</span>;
      case "name":
        return <span className="font-semibold text-gray-900">{fullName(item)}</span>;
      case "towers":
        return <span className="text-sm text-gray-700">{item.towers?.length ? item.towers.join(", ") : "All"}</span>;
      case "hours":
        return <span className="text-sm text-gray-700">{item.is_24x7 ? "24x7" : item.open_hours || "—"}</span>;
      case "emergency":
        return <Chip on={!!item.emergency} yes="Emergency" no="No" />;
      case "active":
        return <Chip on={isActive(item)} yes="Active" no="Inactive" />;
      default:
        return <span className="text-sm text-gray-700">{String(item[key as keyof PublicDirectory] ?? "—")}</span>;
    }
  };

  return (
    <div className="p-6">
      <div className="mb-4">
        <h1 className="text-xl font-semibold text-gray-900">Public Directory</h1>
        <p className="text-sm text-gray-500">Contacts residents can call: emergency, maintenance and service numbers.</p>
      </div>
      <EnhancedTable
        data={data}
        columns={columns}
        renderCell={renderCell}
        renderActions={(item: PublicDirectory) => (
          <div className="flex items-center gap-1">
            <Button variant="ghost" size="sm" className="h-8 w-8 p-0" title="View" onClick={() => navigate(`/bms/business-directory/public-directory/${item.id}`)}>
              <Eye className="w-4 h-4" />
            </Button>
            <Button variant="ghost" size="sm" className="h-8 w-8 p-0" title="Edit" onClick={() => navigate(`/bms/business-directory/public-directory/${item.id}/edit`)}>
              <Pencil className="w-4 h-4" />
            </Button>
            <Button
              variant="ghost"
              size="sm"
              className="h-8 w-8 p-0 text-[#C72030]"
              title="Delete"
              disabled={remove.isPending}
              onClick={() => window.confirm(`Delete ${fullName(item)}?`) && remove.mutate(item.id)}
            >
              <Trash2 className="w-4 h-4" />
            </Button>
          </div>
        )}
        onRowClick={(item: PublicDirectory) => navigate(`/bms/business-directory/public-directory/${item.id}`)}
        storageKey="public-directory-table"
        enableGlobalSearch={true}
        onGlobalSearch={setSearch}
        searchPlaceholder="Search by name, nature or mobile..."
        emptyMessage="No directory entries found"
        loading={isLoading}
        pagination={true}
        pageSize={20}
        onFilterClick={() => {
          setDraft(filters);
          setFilterOpen(true);
        }}
        leftActions={
          <Button
            className="bg-[#C72030] hover:bg-[#C72030]/90 text-white h-9 px-4 text-sm font-medium"
            onClick={() => navigate("/bms/business-directory/public-directory/add")}
          >
            <Plus className="w-4 h-4 mr-1" />
            Add Contact
          </Button>
        }
      />
      <Dialog open={filterOpen} modal={false} onOpenChange={setFilterOpen}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto bg-white rounded-2xl sm:rounded-2xl border border-[rgba(26,26,24,.09)] p-0 gap-0 [&>button]:hidden">
          <DialogHeader className="flex flex-row items-center justify-between space-y-0 px-6 pt-[22px] pb-4">
            <DialogTitle className="text-sm font-semibold leading-[1.4] text-[#1A1A18]">Filter By</DialogTitle>
            <Button variant="ghost" size="sm" onClick={() => setFilterOpen(false)} className="h-8 w-8 p-0 rounded-md hover:bg-[#F7F6F2]" aria-label="Close">
              <X className="h-4 w-4 text-gray-600" />
            </Button>
          </DialogHeader>
          <div className="space-y-5 px-6 pb-6">
            <div>
              <div className="mb-3 text-[10.5px] font-bold uppercase tracking-[.09em] text-[rgba(26,26,24,.48)]">Directory Details</div>
              <div className="grid grid-cols-1 gap-x-4 gap-y-5 sm:grid-cols-2">
                <div className="space-y-2">
                  <label className="block text-[12.5px] font-semibold text-[rgba(26,26,24,.68)]">Category</label>
                  <TextField
                    placeholder="e.g. Emergency"
                    value={draft.category}
                    onChange={(e) => setDraft((p) => ({ ...p, category: e.target.value }))}
                    fullWidth
                    variant="outlined"
                    sx={inputSx}
                    inputProps={{ "aria-label": "Category" }}
                  />
                </div>
                <div className="space-y-2">
                  <label className="block text-[12.5px] font-semibold text-[rgba(26,26,24,.68)]">Tower</label>
                  <TextField
                    placeholder="e.g. C"
                    value={draft.tower}
                    onChange={(e) => setDraft((p) => ({ ...p, tower: e.target.value }))}
                    fullWidth
                    variant="outlined"
                    sx={inputSx}
                    inputProps={{ "aria-label": "Tower" }}
                  />
                </div>
              </div>
            </div>
          </div>
          <div className="flex justify-end gap-3 px-6 py-4 border-t border-[rgba(26,26,24,.08)]">
            <button type="button" onClick={reset} className="inline-flex min-h-[42px] items-center justify-center rounded-lg border border-[rgba(26,26,24,.08)] bg-white px-[22px] text-[13px] font-semibold text-[rgba(26,26,24,.68)] transition-all hover:border-[rgba(26,26,24,.28)] hover:text-[#1A1A18]">
              Reset
            </button>
            <button type="button" onClick={apply} className="inline-flex min-h-[42px] items-center justify-center rounded-lg border border-[#1A1A18] bg-[#1A1A18] px-[22px] text-[13px] font-semibold text-white transition-colors hover:bg-[#12100E]">
              Apply Filters
            </button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default PublicDirectoryList;
