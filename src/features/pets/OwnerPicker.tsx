import { memo, useDeferredValue, useEffect, useMemo, useRef, useState } from "react";
import { useVirtualizer } from "@tanstack/react-virtual";
import axios from "axios";
import { toast } from "sonner";
import { TextField } from "@mui/material";
import { X } from "lucide-react";
import { API_CONFIG, getAuthHeader } from "@/config/apiConfig";
import { MemberFilterPanel, MemberFilterState } from "@/components/MemberFilterPanel";

// Owner picker for Add Pet — same member list, search, role / tower filter and
// virtualized rows as Add Group (/bms/groups › AddHiSocGroupModal), but single selection.
// The member id from /usergroups/get_members_list.json is the user_society id.

export interface OwnerMember {
  id: number; // top-level "id" = user_society id → my_pet[user_society_id] (not id_user / society.id)
  id_user: number | string;
  firstname: string;
  lastname: string;
  email: string;
  mobile: string;
  flat: string;
  block: string;
  roles: string[];
  key: string;
  searchText: string;
}

type MemberItem = {
  id: number;
  id_user: number | string; // API sends it as a string, e.g. "108268"
  user_type?: string;
  user?: { firstname?: string; lastname?: string; email?: string; mobile?: string };
  user_flat?: { flat?: string; block?: string };
};

const transformMember = (item: MemberItem): OwnerMember => {
  const firstname = String(item.user?.firstname ?? "");
  const lastname = String(item.user?.lastname ?? "");
  const email = String(item.user?.email ?? "");
  const mobile = String(item.user?.mobile ?? "");
  const flat = String(item.user_flat?.flat || "N/A");
  const block = String(item.user_flat?.block || "N/A");
  return {
    id: item.id,
    id_user: item.id_user,
    firstname,
    lastname,
    email,
    mobile,
    flat,
    block,
    roles: item.user_type ? [item.user_type] : [],
    key: String(item.id),
    searchText: `${firstname} ${lastname}\n${email}\n${mobile}\n${flat}\n${block}`.toLowerCase(),
  };
};

export const ownerLabel = (m: OwnerMember) => `${m.firstname} ${m.lastname}`.trim() || m.email || `#${m.id}`;

const fieldStyles = {
  height: { xs: 28, sm: 36, md: 45 },
  "& .MuiInputBase-input, & .MuiSelect-select": { padding: { xs: "8px", sm: "10px", md: "12px" } },
};

const ROW_HEIGHT = 68;

const OwnerRow = memo(
  ({ member, checked, onSelect }: { member: OwnerMember; checked: boolean; onSelect: (m: OwnerMember) => void }) => (
    <label
      htmlFor={`pet-owner-${member.key}`}
      className={`flex cursor-pointer items-center space-x-3 rounded p-2 hover:bg-gray-50 ${checked ? "bg-[#F5F4F0]" : ""}`}
    >
      <input
        id={`pet-owner-${member.key}`}
        type="radio"
        name="pet-owner"
        checked={checked}
        onChange={() => onSelect(member)}
        className="h-4 w-4 shrink-0 cursor-pointer accent-[#1A1A18]"
      />
      <div className="flex min-w-0 flex-1 flex-col text-sm">
        <span className="truncate font-medium">
          {member.firstname} {member.lastname}
          <span className="ml-2 text-[11px] font-normal text-gray-400">ID {member.id}</span>
        </span>
        <span className="truncate text-xs text-gray-500">
          {member.email} {member.mobile && `• ${member.mobile}`}
        </span>
        <span className="truncate text-xs text-gray-400">
          {member.flat} {member.block && `• ${member.block}`}
        </span>
      </div>
    </label>
  )
);
OwnerRow.displayName = "OwnerRow";

interface Props {
  value: OwnerMember | null;
  onChange: (member: OwnerMember | null) => void;
  error?: string;
}

export const OwnerPicker = ({ value, onChange, error }: Props) => {
  const [members, setMembers] = useState<OwnerMember[]>([]);
  const [loading, setLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [filters, setFilters] = useState<MemberFilterState>({ roles: [], towers: [] });
  const requestId = useRef(0);
  const listRef = useRef<HTMLDivElement>(null);

  // GET /usergroups/get_members_list.json — no params returns everyone; filters add values[] / block_ids[]
  const fetchMembers = async (active: MemberFilterState) => {
    const params = new URLSearchParams();
    active.roles.forEach((r) => params.append("values[]", r));
    active.towers.forEach((t) => params.append("block_ids[]", t));
    const qs = params.toString();
    const id = ++requestId.current;
    setLoading(true);
    try {
      const res = await axios.get(`${API_CONFIG.BASE_URL}/usergroups/get_members_list.json${qs ? `?${qs}` : ""}`, {
        headers: { Authorization: getAuthHeader() },
      });
      const raw: unknown = res.data;
      const list: MemberItem[] = Array.isArray(raw)
        ? (raw as MemberItem[])
        : Array.isArray((raw as { members?: MemberItem[] })?.members)
          ? (raw as { members: MemberItem[] }).members
          : [];
      if (id !== requestId.current) return;
      setMembers(list.filter((m) => m?.id != null).map(transformMember));
    } catch (err) {
      if (id !== requestId.current) return;
      console.error("Error fetching members:", err);
      toast.error("Failed to fetch members");
    } finally {
      if (id === requestId.current) setLoading(false);
    }
  };

  useEffect(() => {
    fetchMembers({ roles: [], towers: [] });
  }, []);

  // Edit mode starts with an owner built from the pet record — swap in the full member once the list has it
  useEffect(() => {
    if (!value || value.searchText) return;
    const full = members.find((m) => m.id === value.id);
    if (full) onChange(full);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [members, value?.id]);

  const handleFilterChange = (next: MemberFilterState) => {
    setFilters(next);
    fetchMembers(next);
  };

  // filtering thousands of rows per keystroke blocks typing — defer it
  const deferredSearch = useDeferredValue(searchTerm);
  const filtered = useMemo(() => {
    const q = deferredSearch.trim().toLowerCase();
    return q ? members.filter((m) => m.searchText.includes(q)) : members;
  }, [members, deferredSearch]);

  const rowVirtualizer = useVirtualizer({
    count: filtered.length,
    getScrollElement: () => listRef.current,
    estimateSize: () => ROW_HEIGHT,
    overscan: 8,
  });

  useEffect(() => {
    rowVirtualizer.scrollToOffset(0);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [deferredSearch, members]);

  return (
    <div className="space-y-3">
      <div className="flex items-start justify-between gap-3">
        <span className="pt-2.5 text-sm font-medium text-gray-700">
          Select Owner <span className="text-[#1A1A18]">*</span>
        </span>
        <MemberFilterPanel value={filters} onChange={handleFilterChange} className="text-right" />
      </div>

      {/* Selected owner */}
      {value && (
        <div className="flex items-center justify-between gap-3 rounded-md border border-[#1A1A18] bg-[#F5F4F0] p-3">
          <div className="min-w-0 text-sm">
            <div className="truncate font-semibold text-[#1A1A18]">
              {ownerLabel(value)}
              <span className="ml-2 text-[11px] font-normal text-gray-500">user_society_id {value.id}</span>
            </div>
            <div className="truncate text-xs text-gray-500">
              {[value.email, value.mobile].filter(Boolean).join(" • ")}
              {(value.flat || value.block) && ` · ${[value.flat, value.block].filter((x) => x && x !== "N/A").join(" • ")}`}
            </div>
          </div>
          <button
            type="button"
            onClick={() => onChange(null)}
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md text-[rgba(26,26,24,.68)] hover:bg-white hover:text-[#1A1A18]"
            aria-label="Clear owner"
            title="Clear owner"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      <TextField
        value={searchTerm}
        onChange={(e) => setSearchTerm(e.target.value)}
        placeholder="Search members..."
        fullWidth
        variant="outlined"
        InputProps={{ sx: fieldStyles }}
      />

      {/* Virtualized list — container always exists so the virtualizer can measure it */}
      <div
        ref={listRef}
        className={`overflow-y-auto rounded-md border p-1 ${error ? "border-[#d32f2f]" : ""}`}
        style={{ height: filtered.length > 0 ? Math.min(280, filtered.length * ROW_HEIGHT + 8) : undefined }}
      >
        {filtered.length > 0 ? (
          <div style={{ height: rowVirtualizer.getTotalSize(), position: "relative", width: "100%" }}>
            {rowVirtualizer.getVirtualItems().map((row) => {
              const member = filtered[row.index];
              return (
                <div
                  key={member.key}
                  data-index={row.index}
                  ref={rowVirtualizer.measureElement}
                  style={{ position: "absolute", top: 0, left: 0, width: "100%", transform: `translateY(${row.start}px)` }}
                >
                  <OwnerRow member={member} checked={value?.id === member.id} onSelect={onChange} />
                </div>
              );
            })}
          </div>
        ) : (
          <div className="py-4 text-center text-gray-500">{loading ? "Loading members..." : "No members found"}</div>
        )}
      </div>
    </div>
  );
};
