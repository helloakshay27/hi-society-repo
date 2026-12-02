import React, { useState, useEffect, useMemo, useCallback, useRef } from "react";
import { Heading } from "@/components/ui/heading";
import { Button } from "@/components/ui/button";
import { Plus, Edit, Eye, Settings, Mail, Users, UserCheck, Clock, XCircle, X, ChevronDown, Search } from "lucide-react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { EnhancedTable } from "../components/enhanced-table/EnhancedTable";
import { Pagination, PaginationContent, PaginationEllipsis, PaginationItem, PaginationPrevious, PaginationLink, PaginationNext } from '@/components/ui/pagination';
import { toast } from "sonner";
import axios from "axios";
import { getFullUrl, getAuthHeader } from "@/config/apiConfig";
import { useDynamicPermissions } from "@/hooks/useDynamicPermissions";
import { UnifiedDateRangeFilter } from "@/components/dashboard/UnifiedDateRangeFilter";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { apiClient } from "@/utils/apiClient";

// option shape for the advance-filter dropdowns
interface FilterOption {
  id: number;
  name: string;
}

interface AdvanceFilters {
  categoryIds: number[];
  towerIds: number[];
  flatIds: number[];
  statusIds: number[];
}

const EMPTY_FILTERS: AdvanceFilters = { categoryIds: [], towerIds: [], flatIds: [], statusIds: [] };

// reads q[x][]=1&q[x][]=2 (or q[x]=1,2) from the page URL
const readIdsParam = (params: URLSearchParams, key: string): number[] => {
  const values = [...params.getAll(`q[${key}][]`), ...params.getAll(`q[${key}]`)];
  return values
    .flatMap((v) => v.split(","))
    .map((v) => Number(v.trim()))
    .filter((n) => Number.isFinite(n) && n > 0);
};

// MM/DD/YYYY
const formatFilterDate = (date: Date) =>
  `${(date.getMonth() + 1).toString().padStart(2, "0")}/${date.getDate().toString().padStart(2, "0")}/${date.getFullYear()}`;

// searchable multi-select with checkboxes. Self-contained (no MUI popper / portal) so it
// opens reliably inside the Radix filter dialog.
const SearchableMultiSelect: React.FC<{
  label: string;
  placeholder: string;
  options: FilterOption[];
  value: number[];
  onChange: (ids: number[]) => void;
  disabled?: boolean;
  loading?: boolean;
  noOptionsText?: string;
}> = ({ label, placeholder, options, value, onChange, disabled, loading, noOptionsText }) => {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const wrapRef = useRef<HTMLDivElement>(null);

  // close on click outside
  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", onDown);
    return () => document.removeEventListener("mousedown", onDown);
  }, [open]);

  useEffect(() => {
    if (!open) setQuery("");
  }, [open]);

  const selected = options.filter((o) => value.includes(o.id));
  const term = query.trim().toLowerCase();
  const visible = term ? options.filter((o) => o.name.toLowerCase().includes(term)) : options;
  const allVisibleSelected = visible.length > 0 && visible.every((o) => value.includes(o.id));

  const toggle = (id: number) =>
    onChange(value.includes(id) ? value.filter((v) => v !== id) : [...value, id]);
  const toggleAllVisible = () => {
    const ids = visible.map((o) => o.id);
    onChange(allVisibleSelected ? value.filter((v) => !ids.includes(v)) : Array.from(new Set([...value, ...ids])));
  };

  const summary =
    selected.length === 0
      ? placeholder
      : selected.length <= 2
      ? selected.map((o) => o.name).join(", ")
      : `${selected.length} selected`;

  return (
    <div className="flex flex-col gap-1.5 min-w-0 relative" ref={wrapRef}>
      <label className="text-xs font-semibold text-[rgba(26,26,24,.68)]">{label}</label>
      <button
        type="button"
        disabled={disabled}
        onClick={() => setOpen((o) => !o)}
        className={`w-full min-h-[44px] border border-[rgba(26,26,24,.08)] rounded-xl bg-white text-[13.5px] font-medium px-3.5 flex items-center justify-between gap-2 text-left outline-none transition-[border-color,box-shadow] focus:border-[#1A1A18] ${
          disabled ? "opacity-50 cursor-not-allowed" : "cursor-pointer"
        } ${selected.length ? "text-[#1A1A18]" : "text-[rgba(26,26,24,.48)]"}`}
      >
        <span className="truncate">{summary}</span>
        <span className="flex items-center gap-1 shrink-0">
          {selected.length > 0 && !disabled && (
            <span
              role="button"
              aria-label={`Clear ${label}`}
              onClick={(e) => {
                e.stopPropagation();
                onChange([]);
              }}
              className="p-0.5 rounded hover:bg-[#F5F4F0]"
            >
              <X className="w-3.5 h-3.5" />
            </span>
          )}
          <ChevronDown className={`w-4 h-4 transition-transform ${open ? "rotate-180" : ""}`} />
        </span>
      </button>

      {open && !disabled && (
        <div className="absolute left-0 right-0 top-full mt-1 z-[1100] rounded-xl border border-[rgba(26,26,24,.12)] bg-white shadow-lg">
          <div className="p-2 border-b border-[rgba(26,26,24,.08)]">
            <div className="relative">
              <Search className="w-3.5 h-3.5 absolute left-2.5 top-1/2 -translate-y-1/2 text-[rgba(26,26,24,.48)]" />
              <input
                autoFocus
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={`Search ${label.toLowerCase()}...`}
                className="w-full h-9 pl-8 pr-2 text-[13px] border border-[rgba(26,26,24,.12)] rounded-lg outline-none focus:border-[#1A1A18]"
              />
            </div>
          </div>
          <div className="max-h-[220px] overflow-y-auto py-1">
            {loading ? (
              <div className="px-3 py-2 text-[13px] text-[rgba(26,26,24,.48)]">Loading...</div>
            ) : visible.length === 0 ? (
              <div className="px-3 py-2 text-[13px] text-[rgba(26,26,24,.48)]">{noOptionsText || "No options"}</div>
            ) : (
              <>
                <label className="flex items-center gap-2 px-3 py-1.5 text-[13px] font-semibold cursor-pointer hover:bg-[#F5F4F0] border-b border-[rgba(26,26,24,.06)]">
                  <input type="checkbox" checked={allVisibleSelected} onChange={toggleAllVisible} className="w-4 h-4 accent-[#1A1A18]" />
                  Select All ({visible.length})
                </label>
                {visible.map((o) => (
                  <label key={o.id} className="flex items-center gap-2 px-3 py-1.5 text-[13px] cursor-pointer hover:bg-[#F5F4F0]">
                    <input
                      type="checkbox"
                      checked={value.includes(o.id)}
                      onChange={() => toggle(o.id)}
                      className="w-4 h-4 accent-[#1A1A18]"
                    />
                    <span className="truncate">{o.name}</span>
                  </label>
                ))}
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

interface FitoutRequestItem {
  id: number;
  fitout_category_id: number;
  description: string;
  society_id: number;
  user_society_id: number;
  user_id: number;
  site_id: number;
  unit_id: number;
  active: boolean | null;
  status_id: number;
  amount: number;
  created_at: string;
  updated_at: string;
  category_name: string;
  status_name: string;
  start_date: string;
  end_date: string;
  contactor_name: string | null;
  contactor_no: string | null;
  expiry_date: string | null;
  refund_date: string | null;
  fitout_type: string | null;
  deposit: string;
  convenience_charge: string;
  osr_logs: any[];
  lock_payment: any | null;
  user_name?: string;
  tower?: string;
  flat_no?: string;
}

interface DateRange {
  from?: Date;
  to?: Date;
}

interface FitoutCards {
  total: number;
  pending: number;
  rejected: number;
  closed: number;
  send_internal_approval: number;
  documents_approved: number;
  send_to_approval: number;
  need_modification: number;
}

const FitoutRequests: React.FC = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { shouldShow } = useDynamicPermissions();
  const [searchTerm, setSearchTerm] = useState(searchParams.get("q[search]") || "");
  const [allRequests, setAllRequests] = useState<FitoutRequestItem[]>([]);
  const [cards, setCards] = useState<FitoutCards | null>(null);
  const [loading, setLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalEntries, setTotalEntries] = useState(0);
  const [activeFilter, setActiveFilter] = useState<string | null>(searchParams.get("status_filter"));
  const [dateRange, setDateRange] = useState<DateRange | undefined>(() => {
    const dateRangeParam = searchParams.get("q[date_range]");
    if (dateRangeParam) {
      const parts = dateRangeParam.split(" - ");
      if (parts.length === 2) {
        // MM/DD/YYYY or YYYY-MM-DD
        const parse = (str: string) => {
          if (str.includes("-")) {
            const [y, m, d] = str.split("-").map(Number);
            return new Date(y, m - 1, d);
          }
          const [m, d, y] = str.split("/").map(Number);
          return new Date(y, m - 1, d);
        };
        const from = parse(parts[0].trim());
        const to = parse(parts[1].trim());
        if (!isNaN(from.getTime()) && !isNaN(to.getTime())) return { from, to };
      }
    }
    return undefined;
  });
  const perPage = 20;
  const [isFilterOpen, setIsFilterOpen] = useState(false);
  const [filterStartDate, setFilterStartDate] = useState("");
  const [filterEndDate, setFilterEndDate] = useState("");

  // advance filters: applied (sent to the API) + draft (edited inside the dialog)
  const [appliedFilters, setAppliedFilters] = useState<AdvanceFilters>(() => ({
    categoryIds: readIdsParam(searchParams, "category_ids"),
    towerIds: readIdsParam(searchParams, "tower_ids"),
    flatIds: readIdsParam(searchParams, "flat_ids"),
    statusIds: readIdsParam(searchParams, "status_ids"),
  }));
  const [draftFilters, setDraftFilters] = useState<AdvanceFilters>(EMPTY_FILTERS);
  const [categoryOptions, setCategoryOptions] = useState<FilterOption[]>([]);
  const [towerOptions, setTowerOptions] = useState<FilterOption[]>([]);
  const [statusOptions, setStatusOptions] = useState<FilterOption[]>([]);
  const [flatOptions, setFlatOptions] = useState<(FilterOption & { towerId: number })[]>([]);
  const [flatsLoading, setFlatsLoading] = useState(false);

  // category / tower / status options — loaded once
  useEffect(() => {
    const idSociety = localStorage.getItem("selectedSocietyId") || "";
    const toOptions = (list: any[], nameKey = "name"): FilterOption[] =>
      (Array.isArray(list) ? list : [])
        .filter((o) => o && o.id != null)
        .map((o) => ({ id: Number(o.id), name: String(o[nameKey] ?? o.name ?? o.id) }));

    apiClient
      .get("/crm/admin/fitout_categories.json")
      .then((res) => setCategoryOptions(toOptions(res.data?.fitout_categories ?? res.data)))
      .catch(() => setCategoryOptions([]));
    apiClient
      .get("/crm/admin/fitout_requests/fitout_statuses.json")
      .then((res) => setStatusOptions(toOptions(res.data?.data ?? res.data)))
      .catch(() => setStatusOptions([]));
    if (idSociety) {
      apiClient
        .get(`/get_society_blocks.json?society_id=${idSociety}`)
        .then((res) => setTowerOptions(toOptions(res.data?.society_blocks ?? res.data)))
        .catch(() => setTowerOptions([]));
    }
  }, []);

  // flats of the towers picked in the dialog
  const draftTowerKey = draftFilters.towerIds.join(",");
  useEffect(() => {
    if (!isFilterOpen) return;
    const idSociety = localStorage.getItem("selectedSocietyId") || "";
    const towerIds = draftTowerKey ? draftTowerKey.split(",").map(Number) : [];
    if (!towerIds.length || !idSociety) {
      setFlatOptions([]);
      return;
    }
    let ignore = false;
    setFlatsLoading(true);
    Promise.all(
      towerIds.map((towerId) =>
        apiClient
          .get(`/get_society_flats.json?society_block_id=${towerId}&society_id=${idSociety}`)
          .then((res) => {
            const towerName = towerOptions.find((t) => t.id === towerId)?.name;
            const list: any[] = res.data?.society_flats ?? [];
            return list
              .filter((f) => f && f.id != null)
              .map((f) => ({
                id: Number(f.id),
                name: towerIds.length > 1 && towerName ? `${towerName} - ${f.flat_no ?? f.id}` : String(f.flat_no ?? f.id),
                towerId,
              }));
          })
          .catch(() => [])
      )
    )
      .then((lists) => {
        if (ignore) return;
        const flats = lists.flat();
        setFlatOptions(flats);
        // drop picked flats that no longer belong to a picked tower
        const validIds = new Set(flats.map((f) => f.id));
        setDraftFilters((prev) => ({ ...prev, flatIds: prev.flatIds.filter((id) => validIds.has(id)) }));
      })
      .finally(() => {
        if (!ignore) setFlatsLoading(false);
      });
    return () => {
      ignore = true;
    };
  }, [draftTowerKey, isFilterOpen, towerOptions]);

  const fetchFitoutRequestsData = useCallback(async (page: number = 1, statusFilter: string | null = null, search: string = "", dateRangeValue?: DateRange, filters: AdvanceFilters = EMPTY_FILTERS) => {
    try {
      setLoading(true);

      let url = `/crm/admin/fitout_requests.json?page=${page}&per_page=${perPage}`;
      if (search) {
        url += `&q[search]=${encodeURIComponent(search)}`;
      }
      if (statusFilter) {
        url += `&status_filter=${encodeURIComponent(statusFilter)}`;
      }
      // q[category_ids][]=180&q[category_ids][]=181 …
      const addIds = (key: string, ids: number[]) => {
        ids.forEach((id) => {
          url += `&q[${key}][]=${id}`;
        });
      };
      addIds("category_ids", filters.categoryIds);
      addIds("tower_ids", filters.towerIds);
      addIds("flat_ids", filters.flatIds);
      addIds("status_ids", filters.statusIds);
      if (dateRangeValue?.from && dateRangeValue?.to) {
        // q[date_range]=11/01/2026 - 11/30/2026 (MM/DD/YYYY)
        url += `&q[date_range]=${encodeURIComponent(`${formatFilterDate(dateRangeValue.from)} - ${formatFilterDate(dateRangeValue.to)}`)}`;
      }

      const response = await axios.get(
        getFullUrl(url),
        {
          headers: {
            Authorization: getAuthHeader(),
            "Content-Type": "application/json",
          },
        }
      );

      console.log("Fitout Requests response:", response.data);
      const requestsData = response.data.fitout_requests || [];
      setCards(response.data?.cards || null);
      setTotalPages(response.data?.total_pages ?? 1);
      setTotalEntries(response.data?.total_entries ?? 0);

      const enrichedRequests = requestsData.map((request: any) => ({
        ...request,
        flat_no: request.flat || request.flat_no || '',
        tower: request.tower || '',
        user_name: request.user_name || '',
      }));

      setAllRequests(enrichedRequests);
    } catch (error) {
      console.error("Error fetching Fitout Requests data:", error);
      setAllRequests([]);
      setCards(null);
      toast.error("Failed to fetch Fitout Requests data", {
        position: 'top-right',
        duration: 3000,
        style: {
          background: '#fff',
          color: 'black',
          border: 'none',
        },
      });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchFitoutRequestsData(currentPage, activeFilter, searchTerm, dateRange, appliedFilters);
  }, [fetchFitoutRequestsData, currentPage, activeFilter, searchTerm, dateRange, appliedFilters]);

  const handleGlobalSearch = (term: string) => {
    setSearchTerm(term);
    setCurrentPage(1);
  };

  const handleDateRangeChange = (range: DateRange | undefined) => {
    setDateRange(range);
    setCurrentPage(1);
  };

  const formatDateToHTML = (date: Date): string => {
    const year = date.getFullYear();
    const month = (date.getMonth() + 1).toString().padStart(2, '0');
    const day = date.getDate().toString().padStart(2, '0');
    return `${year}-${month}-${day}`;
  };

  const parseHTMLDate = (dateString: string): Date | null => {
    if (!dateString) return null;
    const [year, month, day] = dateString.split('-').map(Number);
    return new Date(year, month - 1, day);
  };

  useEffect(() => {
    if (isFilterOpen) {
      setFilterStartDate(dateRange?.from ? formatDateToHTML(dateRange.from) : '');
      setFilterEndDate(dateRange?.to ? formatDateToHTML(dateRange.to) : '');
      setDraftFilters(appliedFilters);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isFilterOpen]);

  const handleFilterApply = () => {
    const fromDate = parseHTMLDate(filterStartDate);
    const toDate = parseHTMLDate(filterEndDate);
    // dates are optional, but if one is picked both are needed
    if ((fromDate && toDate) || (!filterStartDate && !filterEndDate)) {
      setDateRange(fromDate && toDate ? { from: fromDate, to: toDate } : undefined);
      setAppliedFilters(draftFilters);
      setCurrentPage(1);
      setIsFilterOpen(false);
    } else {
      toast.error("Please select both start and end dates", {
        position: 'top-right',
        duration: 3000,
        style: {
          background: '#fff',
          color: 'black',
          border: 'none',
        },
      });
    }
  };

  const handleFilterReset = () => {
    setFilterStartDate("");
    setFilterEndDate("");
    setDraftFilters(EMPTY_FILTERS);
    setFlatOptions([]);
    setAppliedFilters(EMPTY_FILTERS);
    setDateRange(undefined);
    setCurrentPage(1);
    setIsFilterOpen(false);
  };

  const handlePageChange = (page: number) => {
    if (page > 0 && page <= totalPages) {
      setCurrentPage(page);
    }
  };

  const renderPaginationItems = () => {
    if (!totalPages || totalPages <= 0) return null;
    const items = [];
    const showEllipsis = totalPages > 5;

    if (showEllipsis) {
      items.push(
        <PaginationItem key={1} className="cursor-pointer">
          <PaginationLink onClick={() => handlePageChange(1)} isActive={currentPage === 1}>
            1
          </PaginationLink>
        </PaginationItem>
      );

      if (currentPage > 4) {
        items.push(
          <PaginationItem key="ellipsis1">
            <PaginationEllipsis />
          </PaginationItem>
        );
      } else {
        for (let i = 2; i <= Math.min(3, totalPages - 1); i++) {
          items.push(
            <PaginationItem key={i} className="cursor-pointer">
              <PaginationLink onClick={() => handlePageChange(i)} isActive={currentPage === i}>
                {i}
              </PaginationLink>
            </PaginationItem>
          );
        }
      }

      if (currentPage > 3 && currentPage < totalPages - 2) {
        for (let i = currentPage - 1; i <= currentPage + 1; i++) {
          items.push(
            <PaginationItem key={i} className="cursor-pointer">
              <PaginationLink onClick={() => handlePageChange(i)} isActive={currentPage === i}>
                {i}
              </PaginationLink>
            </PaginationItem>
          );
        }
      }

      if (currentPage < totalPages - 3) {
        items.push(
          <PaginationItem key="ellipsis2">
            <PaginationEllipsis />
          </PaginationItem>
        );
      } else {
        for (let i = Math.max(totalPages - 2, 2); i < totalPages; i++) {
          if (!items.find((item) => item.key === i.toString())) {
            items.push(
              <PaginationItem key={i} className="cursor-pointer">
                <PaginationLink onClick={() => handlePageChange(i)} isActive={currentPage === i}>
                  {i}
                </PaginationLink>
              </PaginationItem>
            );
          }
        }
      }

      if (totalPages > 1) {
        items.push(
          <PaginationItem key={totalPages} className="cursor-pointer">
            <PaginationLink onClick={() => handlePageChange(totalPages)} isActive={currentPage === totalPages}>
              {totalPages}
            </PaginationLink>
          </PaginationItem>
        );
      }
    } else {
      for (let i = 1; i <= totalPages; i++) {
        items.push(
          <PaginationItem key={i} className="cursor-pointer">
            <PaginationLink onClick={() => handlePageChange(i)} isActive={currentPage === i}>
              {i}
            </PaginationLink>
          </PaginationItem>
        );
      }
    }

    return items;
  };

  const handleCardFilter = (statusFilter: string | null) => {
    if (statusFilter === null) {
      // Total card always clears the filter
      setActiveFilter(null);
    } else {
      // Non-total card: toggle off if already active, else activate
      setActiveFilter(prev => prev === statusFilter ? null : statusFilter);
    }
    setCurrentPage(1);
  };

  const handleAddRequest = () => {
    navigate(`/fitout/requests/add`);
  };

  const handleExportRequests = useCallback(async () => {
    try {
      // Import xlsx library dynamically
      const XLSX = await import('xlsx');
      
      // Prepare data for export
      const exportData = allRequests.map((request) => ({
        'ID': request.id,
        'Description': request.description || '-',
        'Fitout Type': request.fitout_type || '-',
        'Contractor Name': request.contactor_name || '-',
        'Contractor Mobile': request.contactor_no || '-',
        'User Name': request.user_name || '-',
        'Tower': request.tower || '-',
        'Flat No': request.flat_no || '-',
        'Status': request.status_name || '-',
        'Requested Date': request.start_date || '-',
        'Expiry Date': request.expiry_date 
          ? new Date(request.expiry_date).toLocaleDateString("en-IN", {
              day: "2-digit",
              month: "short",
              year: "numeric",
            })
          : '-',
        'Refund Date': request.refund_date
          ? new Date(request.refund_date).toLocaleDateString("en-IN", {
              day: "2-digit",
              month: "short",
              year: "numeric",
            })
          : '-',
        'Amount': request.amount ? `₹${request.amount.toLocaleString("en-IN")}` : '₹0',
        'Deposit': request.deposit ? `₹${parseFloat(request.deposit).toLocaleString("en-IN")}` : '₹0',
        'Convenience Charge': request.convenience_charge ? `₹${parseFloat(request.convenience_charge).toLocaleString("en-IN")}` : '₹0',
        'Request Date': request.created_at
          ? new Date(request.created_at).toLocaleDateString("en-IN", {
              day: "2-digit",
              month: "short",
              year: "numeric",
            })
          : '-',
      }));

      // Create worksheet and workbook
      const worksheet = XLSX.utils.json_to_sheet(exportData);
      const workbook = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(workbook, worksheet, 'Fitout Requests');

      // Generate Excel file and trigger download
      XLSX.writeFile(workbook, 'fitout-requests-data.xlsx');

      toast.success("Fitout Requests data has been exported successfully", {
        position: 'top-right',
        duration: 3000,
        style: {
          background: '#fff',
          color: 'black',
          border: 'none',
        },
      });
    } catch (error) {
      console.error("Error exporting requests:", error);
      toast.error("Failed to export requests data. Please try again.", {
        position: 'top-right',
        duration: 3000,
        style: {
          background: '#fff',
          color: 'black',
          border: 'none',
        },
      });
    }
  }, [allRequests, toast]);

  const handleResendEmail = async (requestId: number) => {
    try {
      const response = await axios.post(
        getFullUrl(`/fitout_requests/${requestId}/retrigger_email.json`),
        {},
        {
          headers: {
            Authorization: getAuthHeader(),
            "Content-Type": "application/json",
          },
        }
      );
      
      toast.success("Email resent successfully", {
        position: 'top-right',
        duration: 3000,
        style: {
          background: '#fff',
          color: 'black',
          border: 'none',
        },
      });
    } catch (error) {
      console.error("Error resending email:", error);
      toast.error("Failed to resend email. Please try again.", {
        position: 'top-right',
        duration: 3000,
        style: {
          background: '#fff',
          color: 'black',
          border: 'none',
        },
      });
    }
  };

  const handleRowAction = (action: string, requestId: number) => {
    console.log(`${action} action for Request ${requestId}`);
    if (action === "Edit") {
      navigate(`/fitout/requests/edit/${requestId}`);
    } else if (action === "View") {
      navigate(`/fitout/requests/details/${requestId}`);
    } else {
      toast.info(`${action} action performed for Request ${requestId}`, {
        position: 'top-right',
        duration: 3000,
        style: {
          background: '#fff',
          color: 'black',
          border: 'none',
        },
      });
    }
  };

  const columns = useMemo(
    () => [
      {
        key: "actions",
        label: "Actions",
        sortable: false,
        draggable: false,
        defaultVisible: true,
      },
      {
        key: "sr_no",
        label: "Sr. No.",
        sortable: false,
        draggable: true,
        defaultVisible: true,
      },

      {
        key: "id",
        label: "ID",
        sortable: true,
        draggable: true,
        defaultVisible: true,
      },
      {
        key: "user_name",
        label: "User Name",
        sortable: true,
        draggable: true,
        defaultVisible: true,
      },
      {
        key: "tower",
        label: "Tower",
        sortable: true,
        draggable: true,
        defaultVisible: true,
      },
      {
        key: "flat_no",
        label: "Flat No",
        sortable: true,
        draggable: true,
        defaultVisible: true,
      },
       {
        key: "created_at",
        label: "Request Date",
        sortable: true,
        draggable: true,
        defaultVisible: true,
      },
      {
        key: "description",
        label: "Description",
        sortable: true,
        draggable: true,
        defaultVisible: true,
      },
       {
        key: "status_name",
        label: "Status",
        sortable: true,
        draggable: true,
        defaultVisible: true,
      },
      {
        key: "fitout_type",
        label: "Fitout Type",
        sortable: true,
        draggable: true,
        defaultVisible: true,
      },
      // {
      //   key: "contactor_name",
      //   label: "Contractor Name",
      //   sortable: true,
      //   draggable: true,
      //   defaultVisible: false,
      // },
      // {
      //   key: "contactor_no",
      //   label: "Contractor Mobile",
      //   sortable: true,
      //   draggable: true,
      //   defaultVisible: false,
      // },
      {
        key: "start_date",
        label: "Requested Date",
        sortable: true,
        draggable: true,
        defaultVisible: true,
      },
      // {
      //   key: "expiry_date",
      //   label: "Expiry Date",
      //   sortable: true,
      //   draggable: true,
      //   defaultVisible: false,
      // },
      // {
      //   key: "refund_date",
      //   label: "Refund Date",
      //   sortable: true,
      //   draggable: true,
      //   defaultVisible: false,
      // },
      {
        key: "amount",
        label: "Amount",
        sortable: true,
        draggable: true,
        defaultVisible: true,
      },
      {
        key: "resend_email",
        label: "Resend Email",
        sortable: false,
        draggable: true,
        defaultVisible: true,
      },
    ],
    []
  );

  const renderCell = useCallback(
    (item: FitoutRequestItem, columnKey: string, index: number) => {
      switch (columnKey) {
        case "sr_no":
          return <span>{(currentPage - 1) * perPage + index + 1}</span>;
        case "actions":
          return (
            <div className="flex justify-center items-center gap-2 mb-2">
              {shouldShow("Fitout Requests", "show") && (
              <button
                onClick={() => handleRowAction("View", item.id)}
                className="p-1 text-black-600 hover:text-black-800"
                title="View"
              >
                <Eye className="w-4 h-4" />
              </button>
              )}
              {shouldShow("Fitout Requests", "update") && (
              <button
                onClick={() => handleRowAction("Edit", item.id)}
                className="p-1 text-black-600 hover:text-black-800"
                title="Edit"
              >
                <Edit className="w-4 h-4" />
              </button>
              )}
            </div>
          );
        case "resend_email":
          return (
            <div className="flex justify-center items-center">
              <button
                onClick={() => handleResendEmail(item.id)}
                className="flex items-center gap-2 bg-[#F2EEE9] text-[#BF213E] border-0 hover:bg-[#F2EEE9]/80"
                title="Resend Email"
              >
                <Mail className="w-4 h-4" />Resend Email
                
              </button>
            </div>
          );
        case "id":
          return <div className="text-center">{item.id}</div>;
        case "category_name":
          return <span>{item.category_name || "-"}</span>;
        case "description":
          const description = item.description || "-";
          const words = description.split(' ');
          const truncatedDescription = words.length > 10 
            ? words.slice(0, 10).join(' ') + '...' 
            : description;
          return (
            <span title={description} className="cursor-pointer">
              {truncatedDescription}
            </span>
          );
        case "status_name":
          return (
            <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
              item.status_name === "Assigned to Worker"
                ? "bg-blue-100 text-blue-800"
                : item.status_name === "Completed"
                ? "bg-green-100 text-green-800"
                : item.status_name === "Pending"
                ? "bg-yellow-100 text-yellow-800"
                : "bg-gray-100 text-gray-800"
            }`}>
              {item.status_name || "-"}
            </span>
          );
        case "fitout_type":
          return (
            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-purple-100 text-purple-800">
              {item.fitout_type || "-"}
            </span>
          );
        case "contactor_name":
          return <span>{item.contactor_name || "-"}</span>;
        case "contactor_no":
          return <span>{item.contactor_no || "-"}</span>;
        case "user_name":
          return <span>{item.user_name || "-"}</span>;
        case "tower":
          return <span>{item.tower || "-"}</span>;
        case "flat_no":
          return <span>{item.flat_no || "-"}</span>;
        case "start_date":
          return <span>{item.start_date || "-"}</span>;
        case "expiry_date":
          return (
            <span>
              {item.expiry_date
                ? new Date(item.expiry_date).toLocaleDateString("en-IN", {
                    day: "2-digit",
                    month: "short",
                    year: "numeric",
                  })
                : "-"}
            </span>
          );
        case "refund_date":
          return (
            <span>
              {item.refund_date
                ? new Date(item.refund_date).toLocaleDateString("en-IN", {
                    day: "2-digit",
                    month: "short",
                    year: "numeric",
                  })
                : "-"}
            </span>
          );
        case "end_date":
          return <span>{item.end_date || "-"}</span>;
        case "amount":
          return (
            <span>
              {item.amount 
                ? `₹${item.amount.toLocaleString("en-IN")}`
                : "₹0"}
            </span>
          );
        case "created_at":
          return (
            <span>
              {item.created_at
                ? new Date(item.created_at).toLocaleDateString("en-IN", {
                    day: "2-digit",
                    month: "short",
                    year: "numeric",
                  })
                : "-"}
            </span>
          );
        default:
          const value = item[columnKey as keyof FitoutRequestItem];
          return (
            <span>
              {value !== null && value !== undefined ? String(value) : "-"}
            </span>
          );
      }
    },
    [navigate, toast, currentPage, perPage, shouldShow]
  );

  const filteredRequests = useMemo(() => {
    if (!searchTerm) return allRequests;
    const term = searchTerm.toLowerCase();
    return allRequests.filter((request) =>
      request.category_name?.toLowerCase().includes(term) ||
      request.description?.toLowerCase().includes(term) ||
      request.status_name?.toLowerCase().includes(term) ||
      request.fitout_type?.toLowerCase().includes(term) ||
      request.contactor_name?.toLowerCase().includes(term) ||
      request.contactor_no?.includes(searchTerm) ||
      request.user_name?.toLowerCase().includes(term) ||
      request.tower?.toLowerCase().includes(term) ||
      request.flat_no?.toLowerCase().includes(term) ||
      request.id?.toString().includes(searchTerm)
    );
  }, [allRequests, searchTerm]);

  const fitoutStats = {
    total: cards?.total ?? 0,
    pending: cards?.pending ?? 0,
    rejected: cards?.rejected ?? 0,
    closed: cards?.closed ?? 0,
    send_internal_approval: cards?.send_internal_approval ?? 0,
    documents_approved: cards?.documents_approved ?? 0,
    send_to_approval: cards?.send_to_approval ?? 0,
    need_modification: cards?.need_modification ?? 0,
  };

  const statCards = [
    {
      label: "Total",
      value: fitoutStats.total,
      icon: Users,
      filterKey: null as string | null,
    },
    {
      label: "Pending",
      value: fitoutStats.pending,
      icon: Clock,
      filterKey: "Pending" as string | null,
    },
    {
      label: "Rejected",
      value: fitoutStats.rejected,
      icon: XCircle,
      filterKey: "Rejected" as string | null,
    },
    {
      label: "Closed",
      value: fitoutStats.closed,
      icon: UserCheck,
      filterKey: "Closed" as string | null,
    },
     {
      label: "Send Internal Approval",
      value: fitoutStats.send_internal_approval,
      icon: UserCheck,
      filterKey: "Send Internal Approval" as string | null,
    },
     {
      label: "Documents Approved",
      value: fitoutStats.documents_approved,
      icon: UserCheck,
      filterKey: "Documents Approved" as string | null,
    },
     {
      label: "Send to Approval",
      value: fitoutStats.send_to_approval,
      icon: UserCheck,
      filterKey: "Send to Approval" as string | null,
    },
     {
      label: "Need Modification",
      value: fitoutStats.need_modification,
      icon: UserCheck,
      filterKey: "Need Modification" as string | null,
    },
  ];

  return (
    <div className="flex-1 space-y-4 p-4 md:p-8 pt-6">

      {/* Date Range Filter */}
      <div className="flex items-center gap-4 mb-4">
        <div className="flex-1 max-w-md">
          <UnifiedDateRangeFilter
            dateRange={dateRange}
            onDateRangeChange={handleDateRangeChange}
          />
        </div>
      </div>

      {/* Fitout Request Statistics Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-2 lg:grid-cols-4 xl:grid-cols-4 gap-4 mb-6">
        {statCards.map((item, i) => {
          const IconComponent = item.icon;
          const isActive = activeFilter === item.filterKey;
          return (
            <div
              key={i}
              onClick={() => handleCardFilter(item.filterKey)}
              className={`p-6 rounded-lg shadow-[0px_1px_8px_rgba(45,45,45,0.05)] flex items-center gap-4 cursor-pointer transition-all ${
                isActive
                  ? "bg-[#F6F4EE] text-black"
                  : "bg-[#F6F4EE] hover:shadow-lg"
              }`}
            >
              <div className="w-14 h-14 flex items-center justify-center rounded bg-[#C4B89D54]">
                <IconComponent className={`w-6 h-6 ${isActive ? "text-[#C72030]" : "text-[#C72030]"}`} />
              </div>
              <div>
                <div className={`text-2xl font-semibold ${isActive ? "text-black" : "text-[#1A1A1A]"}`}>
                  {item.value.toLocaleString()}
                </div>
                <div className={`text-sm font-medium ${isActive ? "text-black" : "text-[#1A1A1A]"}`}>
                  {item.label}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <div>
        <EnhancedTable
          data={filteredRequests}
          columns={columns}
          selectable={false}
          getItemId={(item) => item.id.toString()}
          renderCell={renderCell}
          storageKey="fitout-requests-table-v2"
          enableExport={true}
          exportFileName="fitout-requests-data"
          enableGlobalSearch={true}
          onGlobalSearch={handleGlobalSearch}
          searchPlaceholder="Search requests..."
          onFilterClick={() => setIsFilterOpen(true)}
          pagination={false}
          leftActions={
            <div className="flex flex-wrap items-center gap-2 md:gap-4">
              {shouldShow("Fitout Requests", "create") && (
              <Button
                onClick={handleAddRequest}
variant="ghost"
           className="btn-primary h-9 px-4 text-sm font-medium"               >
                <Plus className="w-4 h-4" />
                Add
              </Button>
              )}
              {/* <Button
                onClick={() => navigate('/fitout/categories-subcategories')}
                className="flex items-center gap-2 bg-[#F2EEE9] text-[#BF213E] border-0 hover:bg-[#F2EEE9]/80"
              >
                <Settings className="w-4 h-4" />
                Add Categories & Subcategories
              </Button> */}
            </div>
          }
          handleExport={handleExportRequests}
          loading={loading}
        />
        {totalEntries > 0 && (
          <div className="mt-3 flex justify-center">
            <Pagination>
              <PaginationContent>
                <PaginationItem>
                  <PaginationPrevious
                    onClick={() => handlePageChange(currentPage - 1)}
                    className={currentPage === 1 ? "pointer-events-none opacity-50" : "cursor-pointer"}
                  />
                </PaginationItem>
                {renderPaginationItems()}
                <PaginationItem>
                  <PaginationNext
                    onClick={() => handlePageChange(currentPage + 1)}
                    className={currentPage === totalPages ? "pointer-events-none opacity-50" : "cursor-pointer"}
                  />
                </PaginationItem>
              </PaginationContent>
            </Pagination>
          </div>
        )}
      </div>

      <Dialog open={isFilterOpen} onOpenChange={setIsFilterOpen} modal={false}>
        <DialogContent
          className="max-w-xl bg-white rounded-3xl p-7 z-50"
          aria-describedby="fitout-filter-description"
        >
          <DialogHeader className="flex flex-row items-center justify-between space-y-0 pb-5">
            <DialogTitle className="text-[16px] font-semibold leading-6 text-[#1A1A18]">
              Filter By
            </DialogTitle>
            <button
              type="button"
              onClick={() => setIsFilterOpen(false)}
              className="w-8 h-8 rounded-lg flex items-center justify-center text-[rgba(26,26,24,.48)] transition-colors hover:bg-[#F5F4F0] hover:text-[#1A1A18]"
              aria-label="Close"
            >
              <X className="w-4 h-4" />
            </button>
            <div id="fitout-filter-description" className="sr-only">
              Filter fitout requests by category, tower, flat, status and date range
            </div>
          </DialogHeader>

          <div className="pt-1 mb-5">
            <div className="text-[10px] font-bold tracking-[0.09em] uppercase text-[rgba(26,26,24,.48)] mb-3.5">
              Request Details
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-[14px]">
              <SearchableMultiSelect
                label="Category"
                placeholder="Search category"
                options={categoryOptions}
                value={draftFilters.categoryIds}
                onChange={(ids) => setDraftFilters((prev) => ({ ...prev, categoryIds: ids }))}
              />
              <SearchableMultiSelect
                label="Status"
                placeholder="Search status"
                options={statusOptions}
                value={draftFilters.statusIds}
                onChange={(ids) => setDraftFilters((prev) => ({ ...prev, statusIds: ids }))}
              />
              <SearchableMultiSelect
                label="Tower"
                placeholder="Search tower"
                options={towerOptions}
                value={draftFilters.towerIds}
                onChange={(ids) => setDraftFilters((prev) => ({ ...prev, towerIds: ids }))}
              />
              <SearchableMultiSelect
                label="Flat"
                placeholder={draftFilters.towerIds.length ? "Search flat" : "Select tower first"}
                options={flatOptions}
                value={draftFilters.flatIds}
                loading={flatsLoading}
                disabled={!draftFilters.towerIds.length}
                noOptionsText={flatsLoading ? "Loading flats..." : "No flats found"}
                onChange={(ids) => setDraftFilters((prev) => ({ ...prev, flatIds: ids }))}
              />
            </div>
          </div>

          <div className="pt-1">
            <div className="text-[10px] font-bold tracking-[0.09em] uppercase text-[rgba(26,26,24,.48)] mb-3.5">
              Date Range
            </div>
            <div className="grid grid-cols-2 gap-[14px]">
              <div className="flex flex-col gap-1.5 min-w-0">
                <label className="text-xs font-semibold text-[rgba(26,26,24,.68)]">
                  Start Date
                </label>
                <input
                  type="date"
                  value={filterStartDate}
                  onChange={(e) => setFilterStartDate(e.target.value)}
                  className="w-full min-h-[44px] border border-[rgba(26,26,24,.08)] rounded-xl bg-white text-[13.5px] font-medium text-[#1A1A18] px-3.5 outline-none transition-[border-color,box-shadow] focus:border-[#1A1A18] focus:shadow-[0_0_0_4px_rgba(26,26,24,.1)]"
                />
              </div>
              <div className="flex flex-col gap-1.5 min-w-0">
                <label className="text-xs font-semibold text-[rgba(26,26,24,.68)]">
                  End Date
                </label>
                <input
                  type="date"
                  value={filterEndDate}
                  min={filterStartDate}
                  onChange={(e) => setFilterEndDate(e.target.value)}
                  className="w-full min-h-[44px] border border-[rgba(26,26,24,.08)] rounded-xl bg-white text-[13.5px] font-medium text-[#1A1A18] px-3.5 outline-none transition-[border-color,box-shadow] focus:border-[#1A1A18] focus:shadow-[0_0_0_4px_rgba(26,26,24,.1)]"
                />
              </div>
            </div>
          </div>

          <div className="flex justify-end gap-2.5 mt-6">
            <button
              onClick={handleFilterReset}
              className="inline-flex min-h-[42px] items-center justify-center rounded-lg border border-[rgba(26,26,24,.08)] bg-white px-[22px] text-[13px] font-semibold text-[rgba(26,26,24,.68)] transition-all hover:border-[rgba(26,26,24,.28)] hover:text-[#1A1A18]"
            >
              Reset
            </button>
            <button
              onClick={handleFilterApply}
              className="inline-flex min-h-[42px] items-center justify-center rounded-lg border border-[#1A1A18] bg-[#1A1A18] px-[22px] text-[13px] font-semibold text-white transition-colors hover:bg-[#12100E]"
            >
              Apply Filters
            </button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default FitoutRequests;
