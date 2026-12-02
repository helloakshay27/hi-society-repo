import {
  memo,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import axios from "axios";
import { toast } from "sonner";
import { Check, ChevronDown, Download, Search, X } from "lucide-react";
import { cn } from "@/lib/utils";
import {
  Checkbox,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  FormControl,
  IconButton,
  MenuItem,
  Select,
} from "@mui/material";
import {
  fieldStyles,
  menuProps,
} from "@/components/ticket-management/fieldStyles";

interface SocietyOption {
  label: string;
  value: string;
}

interface ExportFilters {
  societies: string[];
  approve: string;
  ownership: string;
  livesHere: string;
  appDownload: boolean;
  flatWise: boolean;
}

const INITIAL_FILTERS: ExportFilters = {
  societies: [],
  approve: "",
  ownership: "",
  livesHere: "",
  appDownload: false,
  flatWise: false,
};

interface MultiSelectProps {
  options: SocietyOption[];
  selected: string[];
  onChange: (vals: string[]) => void;
  placeholder: string;
  disabled?: boolean;
}

const MultiSelectDropdown = ({
  options,
  selected,
  onChange,
  placeholder,
  disabled,
}: MultiSelectProps) => {
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState("");
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  useEffect(() => {
    if (!open) setSearch("");
  }, [open]);

  const filteredOptions = useMemo(() => {
    const term = search.trim().toLowerCase();
    return term
      ? options.filter((o) => o.label.toLowerCase().includes(term))
      : options;
  }, [options, search]);

  const toggle = (val: string) => {
    onChange(
      selected.includes(val)
        ? selected.filter((v) => v !== val)
        : [...selected, val]
    );
  };

  const label =
    selected.length === 0
      ? placeholder
      : selected.length === 1
        ? (options.find((o) => o.value === selected[0])?.label ?? placeholder)
        : `${selected.length} selected`;

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        disabled={disabled}
        onClick={() => setOpen((p) => !p)}
        className={cn(
          "w-full h-[45px] flex items-center justify-between border border-gray-200 rounded-md px-3 text-sm bg-white",
          disabled
            ? "opacity-50 cursor-not-allowed"
            : "hover:border-gray-400 cursor-pointer"
        )}
      >
        <span
          className={cn(
            "truncate",
            selected.length === 0 ? "text-gray-400" : "text-gray-800"
          )}
        >
          {label}
        </span>
        <ChevronDown className="w-4 h-4 text-gray-400 shrink-0 ml-2" />
      </button>
      {open && (
        <div className="absolute z-50 w-full mt-1 bg-white border border-gray-200 rounded-md shadow-md max-h-64 overflow-y-auto">
          <div className="sticky top-0 bg-white p-2 border-b border-gray-100">
            <div className="flex items-center gap-2 h-9 px-2 border border-gray-200 rounded-md focus-within:border-gray-400">
              <Search className="w-4 h-4 text-gray-400 shrink-0" />
              <input
                autoFocus
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search..."
                className="w-full text-sm bg-transparent outline-none"
              />
            </div>
          </div>
          {filteredOptions.length === 0 && (
            <div className="px-3 py-2 text-sm text-gray-400">
              No results found
            </div>
          )}
          {filteredOptions.map((opt) => (
            <div
              key={opt.value}
              onClick={() => toggle(opt.value)}
              className="flex items-center gap-2 px-3 py-2 text-sm hover:bg-gray-50 cursor-pointer"
            >
              <div
                className={cn(
                  "w-4 h-4 border rounded flex items-center justify-center shrink-0",
                  selected.includes(opt.value)
                    ? "bg-[#C72030] border-[#C72030]"
                    : "border-gray-300"
                )}
              >
                {selected.includes(opt.value) && (
                  <Check className="w-3 h-3 text-white" />
                )}
              </div>
              <span className="truncate">{opt.label}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

const SELECT_FIELDS = [
  {
    label: "Approval Status",
    key: "approve" as const,
    options: [
      { label: "All", value: "" },
      { label: "Approved", value: "true" },
      { label: "Rejected", value: "false" },
      { label: "Pending", value: "null" },
    ],
  },
  {
    label: "Resident Type",
    key: "ownership" as const,
    options: [
      { label: "All", value: "" },
      { label: "Owner", value: "owner" },
      { label: "Tenant", value: "tenant" },
    ],
  },
  {
    label: "Lives Here",
    key: "livesHere" as const,
    options: [
      { label: "All", value: "" },
      { label: "Yes", value: "yes" },
      { label: "No", value: "no" },
    ],
  },
];

const OPTION_CARDS = [
  {
    key: "appDownload" as const,
    title: "App Download Users Only",
    desc: "Only users who have installed the app",
  },
  {
    key: "flatWise" as const,
    title: "Flat Wise",
    desc: "Group the report by flat",
  },
];

const sectionHeading =
  "text-[11px] font-semibold uppercase tracking-wider text-[rgba(26,26,24,.5)]";

interface ExportUsersDialogProps {
  open: boolean;
  onClose: () => void;
  onExport: (params: Record<string, unknown>) => void;
}

const ExportUsersDialogComponent = ({
  open,
  onClose,
  onExport,
}: ExportUsersDialogProps) => {
  const [filters, setFilters] = useState<ExportFilters>(INITIAL_FILTERS);
  const [societies, setSocieties] = useState<SocietyOption[]>([]);
  const [loading, setLoading] = useState(false);
  const fetchedRef = useRef(false);

  useEffect(() => {
    if (!open || fetchedRef.current) return;
    fetchedRef.current = true;

    const baseUrl = localStorage.getItem("baseUrl");
    const token = localStorage.getItem("token");
    if (!baseUrl || !token) return;

    setLoading(true);
    axios
      .get(`https://${baseUrl}/user_approved_societies.json`, {
        headers: { Authorization: `Bearer ${token}` },
      })
      .then((res) => {
        const list: any[] = res.data?.user_societies || [];
        const unique = new Map<string, SocietyOption>();
        list.forEach((us) => {
          const id = String(us.id_society ?? us.society?.id ?? "");
          if (!id || unique.has(id)) return;
          unique.set(id, {
            label: String(us.society?.building_name || `Society ${id}`),
            value: id,
          });
        });
        setSocieties(
          Array.from(unique.values()).sort((a, b) =>
            a.label.localeCompare(b.label)
          )
        );
      })
      .catch((error) => {
        fetchedRef.current = false;
        console.error("Failed to fetch societies for export:", error);
        toast.error("Failed to load societies");
      })
      .finally(() => setLoading(false));
  }, [open]);

  const update = useCallback(
    <K extends keyof ExportFilters>(key: K, value: ExportFilters[K]) =>
      setFilters((prev) => ({ ...prev, [key]: value })),
    []
  );

  const handleSubmit = () => {
    const params: Record<string, unknown> = {};
    if (filters.societies.length) {
      params["q[id_society_in][]"] = filters.societies;
    }
    if (filters.approve) params["q[approve_eq]"] = filters.approve;
    if (filters.ownership === "tenant") {
      params["q[user_flat_ownership_eq]"] = "tenant";
    } else if (filters.ownership === "owner") {
      params["q[user_flat_ownership_not_eq]"] = "tenant";
    }
    if (filters.livesHere) {
      params["q[user_flat_lives_here_eq]"] = filters.livesHere;
    }
    if (filters.appDownload) params.app_download = "yes";
    if (filters.flatWise) params.flat_wise = 1;
    onExport(params);
  };

  return (
    <Dialog
      open={open}
      onClose={onClose}
      fullWidth
      maxWidth="sm"
      PaperProps={{ sx: { borderRadius: "16px" } }}
    >
      <DialogTitle sx={{ p: 0 }}>
        <div className="flex items-start justify-between gap-4 px-6 pt-5 pb-4">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#C72030]/10 text-[#C72030]">
              <Download className="h-5 w-5" />
            </span>
            <div>
              <h2 className="text-lg font-semibold leading-tight text-[#1A1A18]">
                Export Users
              </h2>
              <p className="text-xs font-normal text-[rgba(26,26,24,.6)]">
                Choose filters to narrow down the exported file
              </p>
            </div>
          </div>
          <IconButton onClick={onClose} aria-label="Close" size="small">
            <X className="h-5 w-5" />
          </IconButton>
        </div>
      </DialogTitle>

      <DialogContent dividers sx={{ px: 3, py: 3 }}>
        <div className="space-y-6">
          <section className="space-y-3">
            <h3 className={sectionHeading}>Society</h3>
            <MultiSelectDropdown
              options={societies}
              selected={filters.societies}
              onChange={(vals) => update("societies", vals)}
              placeholder={loading ? "Loading societies..." : "All societies"}
              disabled={loading}
            />
          </section>

          <section className="space-y-3">
            <h3 className={sectionHeading}>Filters</h3>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              {SELECT_FIELDS.map((field) => (
                <div key={field.key} className="space-y-1.5">
                  <label className="text-xs font-medium text-[rgba(26,26,24,.72)]">
                    {field.label}
                  </label>
                  <FormControl fullWidth variant="outlined">
                    <Select
                      displayEmpty
                      value={filters[field.key]}
                      onChange={(e) => update(field.key, e.target.value as string)}
                      sx={fieldStyles}
                      MenuProps={menuProps}
                    >
                      {field.options.map((opt) => (
                        <MenuItem key={opt.value} value={opt.value}>
                          {opt.label}
                        </MenuItem>
                      ))}
                    </Select>
                  </FormControl>
                </div>
              ))}
            </div>
          </section>

          <section className="space-y-3">
            <h3 className={sectionHeading}>Options</h3>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {OPTION_CARDS.map((opt) => (
                <label
                  key={opt.key}
                  className={`flex cursor-pointer items-start gap-2 rounded-lg border p-3 transition-colors ${
                    filters[opt.key]
                      ? "border-[#C72030] bg-[#C72030]/5"
                      : "border-[rgba(26,26,24,.12)] hover:bg-[#FAFAF8]"
                  }`}
                >
                  <Checkbox
                    size="small"
                    checked={filters[opt.key]}
                    onChange={(e) => update(opt.key, e.target.checked)}
                    sx={{
                      p: 0,
                      mt: "2px",
                      "&.Mui-checked": { color: "#C72030" },
                    }}
                  />
                  <span>
                    <span className="block text-sm font-medium text-[#1A1A18]">
                      {opt.title}
                    </span>
                    <span className="block text-xs text-[rgba(26,26,24,.6)]">
                      {opt.desc}
                    </span>
                  </span>
                </label>
              ))}
            </div>
          </section>
        </div>
      </DialogContent>

      <DialogActions sx={{ px: 3, py: 2, gap: 1 }}>
        <button
          type="button"
          onClick={() => setFilters(INITIAL_FILTERS)}
          className="inline-flex min-h-[42px] items-center justify-center rounded-lg border border-[rgba(26,26,24,.18)] bg-white px-[22px] text-[13px] font-semibold text-[#1A1A18] hover:bg-[#F5F4F0]"
        >
          Reset
        </button>
        <button
          type="button"
          onClick={handleSubmit}
          className="inline-flex min-h-[42px] items-center justify-center gap-2 rounded-lg border border-[#C72030] bg-[#C72030] px-[22px] text-[13px] font-semibold text-white transition-colors hover:bg-[#C72030]/90"
        >
          <Download className="h-4 w-4" />
          Export
        </button>
      </DialogActions>
    </Dialog>
  );
};

export const ExportUsersDialog = memo(ExportUsersDialogComponent);
