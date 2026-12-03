import React, { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Pencil, Plus } from "lucide-react";
import { toast } from "sonner";
import { EnhancedTable } from "@/components/enhanced-table/EnhancedTable";
import { ColumnConfig } from "@/hooks/useEnhancedTable";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import {
  QuickCallIcon,
  createQuickCallIcon,
  fetchQuickCallIcons,
  updateQuickCallIcon,
} from "@/services/publicDirectoryApi";

const columns: ColumnConfig[] = [
  { key: "srNo", label: "Sr No", sortable: false, hideable: true, draggable: true },
  { key: "icon_url", label: "Icon", sortable: false, hideable: true, draggable: true },
  { key: "icon_name", label: "Icon name", sortable: true, hideable: true, draggable: true },
];

const QuickCallIcons: React.FC = () => {
  const qc = useQueryClient();
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<QuickCallIcon | null>(null);
  const [name, setName] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);

  const chooseFile = (f: File | null) => {
    if (preview) URL.revokeObjectURL(preview);
    setFile(f);
    setPreview(f ? URL.createObjectURL(f) : null);
  };

  const { data = [], isLoading } = useQuery({ queryKey: ["quick-call-icons"], queryFn: fetchQuickCallIcons });

  const openDialog = (icon: QuickCallIcon | null) => {
    setEditing(icon);
    setName(icon?.icon_name ?? "");
    chooseFile(null);
    setOpen(true);
  };

  const save = useMutation({
    mutationFn: async () => {
      const icon_name = name.trim();
      if (editing) return updateQuickCallIcon(editing.id, { icon_name, icon: file });
      return createQuickCallIcon({ icon_name, icon: file as File, active: true });
    },
    onSuccess: () => {
      toast.success(editing ? "Icon updated." : "Icon added.");
      qc.invalidateQueries({ queryKey: ["quick-call-icons"] });
      setOpen(false);
    },
    onError: (e) => toast.error((e as Error).message || "Could not save"),
  });

  const submit = () => {
    if (!name.trim()) return void toast.error("Enter the icon name.");
    if (!file && !editing) return void toast.error("Upload an icon.");
    save.mutate();
  };

  const renderCell = (item: QuickCallIcon, col: string, index: number) => {
    if (col === "srNo") return <span>{index + 1}</span>;
    if (col === "icon_url")
      return item.icon_url ? (
        <img src={item.icon_url} alt={item.icon_name ?? ""} className="h-8 w-8 object-contain" />
      ) : (
        <span>—</span>
      );
    return <span className="text-sm text-gray-700">{String(item[col as keyof QuickCallIcon] ?? "—")}</span>;
  };

  return (
    <div className="p-6">
      <div className="mb-4">
        <h1 className="text-xl font-semibold text-gray-900">Quick Call Icons</h1>
        <p className="text-sm text-gray-500">Icons available to pick for a public directory contact.</p>
      </div>
      <EnhancedTable
        data={data}
        columns={columns}
        renderCell={renderCell}
        renderActions={(item: QuickCallIcon) => (
          <Button variant="ghost" size="sm" className="h-8 w-8 p-0" title="Edit" onClick={() => openDialog(item)}>
            <Pencil className="h-4 w-4" />
          </Button>
        )}
        storageKey="quick-call-icons-table"
        enableSearch={true}
        searchPlaceholder="Search icons..."
        emptyMessage="No icons found"
        loading={isLoading}
        pagination={true}
        pageSize={20}
        leftActions={
          <Button className="h-9 bg-[#C72030] px-4 text-sm font-medium text-white hover:bg-[#C72030]/90" onClick={() => openDialog(null)}>
            <Plus className="mr-1 h-4 w-4" /> Add Icon
          </Button>
        }
      />

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>{editing ? "Edit icon" : "Add icon"}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <Input placeholder="Icon name" value={name} onChange={(e) => setName(e.target.value)} />
            <div>
              <p className="mb-2 text-sm font-medium text-[#1A1A18]">Icon</p>
              <div className="flex items-center gap-3">
                <input type="file" accept="image/*" onChange={(e) => chooseFile(e.target.files?.[0] ?? null)} className="text-sm" />
                {(preview || editing?.icon_url) && <img src={preview ?? editing?.icon_url ?? ""} alt="" className="h-8 w-8 object-contain" />}
              </div>
            </div>
            <div className="flex justify-end gap-2">
              <Button variant="outline" onClick={() => setOpen(false)}>
                Cancel
              </Button>
              <Button className="bg-[#C72030] text-white hover:bg-[#C72030]/90" disabled={save.isPending} onClick={submit}>
                {save.isPending ? "Saving..." : "Save"}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default QuickCallIcons;
