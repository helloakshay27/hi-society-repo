import React, { useEffect, useRef, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { ArrowLeft, Plus, Trash2 } from "lucide-react";
import { Switch, TextField } from "@mui/material";
import { Button } from "@/components/ui/button";
import { fieldStyles } from "@/components/ticket-management/fieldStyles";
import {
  DirectoryPayload,
  DirectoryPhone,
  DirectoryTiming,
  createDirectory,
  fetchDirectory,
  fetchQuickCallIcons,
  getCurrentSocietyId,
  updateDirectory,
} from "@/services/publicDirectoryApi";

const DAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];
const LIST = "/bms/business-directory/public-directory";

const emptyForm = (): DirectoryPayload => ({
  firstname: "",
  lastname: "",
  nature: "",
  mobile: "",
  email: "",
  quick_call_icon_id: null,
  active: true,
  category: "",
  sort_order: null,
  sub_line: "",
  open_hours: "",
  whatsapp: "",
  map_url: "",
  emergency: false,
  is_24x7: false,
  towers: [],
  phones: [],
  timings: [],
});

const Card: React.FC<{ title: string; children: React.ReactNode }> = ({ title, children }) => (
  <section className="rounded-2xl border border-[rgba(26,26,24,.09)] bg-white p-6">
    <h2 className="mb-4 text-sm font-semibold text-[#1A1A18]">{title}</h2>
    {children}
  </section>
);

const Toggle: React.FC<{ label: string; hint?: string; checked: boolean; onChange: (v: boolean) => void }> = ({
  label,
  hint,
  checked,
  onChange,
}) => (
  <div className="flex items-center justify-between rounded-xl border border-[rgba(26,26,24,.09)] bg-white px-4 py-3">
    <div>
      <p className="text-sm font-medium text-[#1A1A18]">{label}</p>
      {hint && <p className="text-xs text-[rgba(26,26,24,.55)]">{hint}</p>}
    </div>
    <Switch checked={checked} onChange={(e) => onChange(e.target.checked)} />
  </div>
);

const PublicDirectoryForm: React.FC = () => {
  const navigate = useNavigate();
  const qc = useQueryClient();
  const { id } = useParams<{ id: string }>();
  const isEdit = !!id;
  const [form, setForm] = useState<DirectoryPayload>(emptyForm);
  const [towersText, setTowersText] = useState("");
  const prefilledAt = useRef<string | null>(null);

  const set = <K extends keyof DirectoryPayload>(k: K, v: DirectoryPayload[K]) => setForm((p) => ({ ...p, [k]: v }));
  const textProps = (k: keyof DirectoryPayload, label: string, required = false) => ({
    label: required ? `${label} *` : label,
    value: (form[k] as string) ?? "",
    onChange: (e: React.ChangeEvent<HTMLInputElement>) => set(k, e.target.value as never),
    fullWidth: true,
    variant: "outlined" as const,
    slotProps: { inputLabel: { shrink: true } },
    InputProps: { sx: fieldStyles },
  });

  const { data: icons = [] } = useQuery({ queryKey: ["quick-call-icons"], queryFn: fetchQuickCallIcons, staleTime: 300000 });
  const { data: existing, isLoading } = useQuery({
    queryKey: ["public-directory", id],
    queryFn: () => fetchDirectory(id as string),
    enabled: isEdit,
    refetchOnMount: "always",
  });

  useEffect(() => {
    if (!existing) return;
    const stamp = `${existing.id}:${existing.updated_at ?? ""}`;
    if (prefilledAt.current === stamp) return;
    prefilledAt.current = stamp;
    setForm({
      ...emptyForm(),
      firstname: existing.firstname ?? "",
      lastname: existing.lastname ?? "",
      nature: existing.nature ?? "",
      mobile: existing.mobile ?? "",
      email: existing.email ?? "",
      quick_call_icon_id: existing.quick_call_icon_id ?? existing.quick_call_icon?.id ?? null,
      active: existing.active === undefined || existing.active === null ? true : !!existing.active,
      category: existing.category ?? "",
      sort_order: existing.sort_order ?? null,
      sub_line: existing.sub_line ?? "",
      open_hours: existing.open_hours ?? "",
      whatsapp: existing.whatsapp ?? "",
      map_url: existing.map_url ?? "",
      emergency: !!existing.emergency,
      is_24x7: !!existing.is_24x7,
      towers: existing.towers ?? [],
      phones: existing.phones ?? [],
      timings: existing.timings ?? [],
    });
    setTowersText((existing.towers ?? []).join(", "));
  }, [existing]);

  const save = useMutation({
    mutationFn: (payload: DirectoryPayload) => (isEdit ? updateDirectory(id as string, payload) : createDirectory(payload)),
    onSuccess: () => {
      toast.success(isEdit ? "Directory updated." : "Directory added.");
      qc.invalidateQueries({ queryKey: ["public-directories"] });
      qc.invalidateQueries({ queryKey: ["public-directory"] });
      navigate(LIST);
    },
    onError: (e) => toast.error((e as Error).message || "Could not save"),
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.firstname.trim()) return void toast.error("First name is required.");
    if (!form.mobile.trim() && !form.phones.some((p) => p.number.trim())) {
      return void toast.error("Enter a mobile number or at least one phone.");
    }
    const towers = towersText.split(",").map((t) => t.trim()).filter(Boolean);
    const payload: DirectoryPayload = {
      ...form,
      towers,
      phones: form.phones.filter((p) => p.number.trim()),
      timings: form.timings.filter((t) => t.open && t.close),
    };
    if (!isEdit) payload.society_id = getCurrentSocietyId();
    save.mutate(payload);
  };

  const setPhone = (i: number, patch: Partial<DirectoryPhone>) =>
    set("phones", form.phones.map((p, idx) => (idx === i ? { ...p, ...patch } : patch.primary ? { ...p, primary: false } : p)));
  const setTiming = (i: number, patch: Partial<DirectoryTiming>) =>
    set("timings", form.timings.map((t, idx) => (idx === i ? { ...t, ...patch } : t)));

  if (isEdit && isLoading) return <div className="p-6 text-sm text-gray-600">Loading...</div>;

  return (
    <form onSubmit={handleSubmit} className="min-h-screen space-y-6 bg-[#FDFDFB] p-6">
      <header className="flex items-center space-x-2 text-sm text-gray-600">
        <button type="button" onClick={() => navigate(LIST)} className="mr-2 flex h-8 w-8 items-center justify-center rounded-md hover:bg-[#F7F6F2]" aria-label="Go back">
          <ArrowLeft className="h-4 w-4" />
        </button>
        <span>Public Directory</span>
        <span>{">"}</span>
        <span className="font-medium text-gray-900">{isEdit ? "Edit Contact" : "Add Contact"}</span>
      </header>

      <Card title="Contact">
        <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
          <TextField {...textProps("firstname", "First name", true)} />
          <TextField {...textProps("lastname", "Last name")} />
          <TextField {...textProps("nature", "Nature / service")} placeholder="e.g. Plumber" />
          <TextField {...textProps("mobile", "Mobile")} />
          <TextField {...textProps("whatsapp", "WhatsApp")} />
          <TextField {...textProps("email", "Email")} type="email" />
          <TextField {...textProps("category", "Category")} placeholder="e.g. Emergency, Maintenance" />
          <TextField
            label="Sort order"
            type="number"
            value={form.sort_order ?? ""}
            onChange={(e) => set("sort_order", e.target.value === "" ? null : Number(e.target.value))}
            fullWidth
            variant="outlined"
            slotProps={{ inputLabel: { shrink: true } }}
            InputProps={{ sx: fieldStyles }}
          />
          <div className="md:col-span-3">
            <p className="mb-2 text-sm font-medium text-[#1A1A18]">Quick call icon</p>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => set("quick_call_icon_id", null)}
                aria-pressed={form.quick_call_icon_id === null}
                className={`rounded-xl border px-3 py-2 text-xs ${form.quick_call_icon_id === null ? "border-[#C72030] bg-[#FDF1F2] text-[#C72030]" : "border-[rgba(26,26,24,.12)] bg-white"}`}
              >
                None
              </button>
              {icons.map((ic) => {
                const on = form.quick_call_icon_id === ic.id;
                return (
                  <button
                    type="button"
                    key={ic.id}
                    onClick={() => set("quick_call_icon_id", ic.id)}
                    aria-pressed={on}
                    title={ic.icon_name ?? ""}
                    className={`flex w-24 flex-col items-center gap-1 rounded-xl border px-2 py-2 text-center text-[11px] leading-tight ${on ? "border-[#C72030] bg-[#FDF1F2] text-[#C72030]" : "border-[rgba(26,26,24,.12)] bg-white hover:border-[rgba(26,26,24,.35)]"}`}
                  >
                    {ic.icon_url ? <img src={ic.icon_url} alt="" className="h-8 w-8 object-contain" /> : <span className="h-8 w-8" />}
                    <span className="line-clamp-2">{ic.icon_name || `Icon ${ic.id}`}</span>
                  </button>
                );
              })}
            </div>
          </div>
          <div className="md:col-span-3">
            <TextField {...textProps("sub_line", "Sub line")} placeholder="Short description shown under the name" />
          </div>
        </div>
      </Card>

      <Card title="Availability & location">
        <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
          <TextField {...textProps("open_hours", "Open hours")} placeholder="09:00 AM - 06:00 PM" disabled={form.is_24x7} />
          <TextField
            label="Towers"
            value={towersText}
            onChange={(e) => setTowersText(e.target.value)}
            fullWidth
            variant="outlined"
            placeholder="A, B, C (leave empty for all)"
            helperText="Comma separated"
            slotProps={{ inputLabel: { shrink: true } }}
            InputProps={{ sx: fieldStyles }}
          />
          <TextField {...textProps("map_url", "Map URL")} placeholder="https://maps.google.com/..." />
          <Toggle label="Available 24x7" checked={form.is_24x7} onChange={(v) => set("is_24x7", v)} />
          <Toggle label="Emergency contact" checked={form.emergency} onChange={(v) => set("emergency", v)} />
          <Toggle label="Active" hint="Inactive contacts are hidden from residents" checked={form.active} onChange={(v) => set("active", v)} />
        </div>
      </Card>

      <Card title="Phone numbers">
        <div className="space-y-3">
          {form.phones.map((p, i) => (
            <div key={i} className="grid grid-cols-1 items-center gap-3 md:grid-cols-[1fr_1fr_auto_auto]">
              <TextField label="Label" value={p.label} onChange={(e) => setPhone(i, { label: e.target.value })} fullWidth slotProps={{ inputLabel: { shrink: true } }} InputProps={{ sx: fieldStyles }} />
              <TextField label="Number" value={p.number} onChange={(e) => setPhone(i, { number: e.target.value })} fullWidth slotProps={{ inputLabel: { shrink: true } }} InputProps={{ sx: fieldStyles }} />
              <label className="flex items-center gap-2 text-sm">
                <input type="radio" name="primary-phone" checked={p.primary} onChange={() => setPhone(i, { primary: true })} />
                Primary
              </label>
              <Button type="button" variant="ghost" size="sm" className="text-[#C72030]" onClick={() => set("phones", form.phones.filter((_, idx) => idx !== i))}>
                <Trash2 className="h-4 w-4" />
              </Button>
            </div>
          ))}
          <Button type="button" variant="outline" size="sm" onClick={() => set("phones", [...form.phones, { label: "", number: "", primary: form.phones.length === 0 }])}>
            <Plus className="mr-1 h-4 w-4" /> Add phone
          </Button>
        </div>
      </Card>

      {!form.is_24x7 && (
        <Card title="Timings">
          <div className="space-y-4">
            {form.timings.map((t, i) => (
              <div key={i} className="rounded-xl border border-[rgba(26,26,24,.09)] p-4">
                <div className="grid grid-cols-1 items-center gap-3 md:grid-cols-[1fr_1fr_auto]">
                  <TextField label="Open" type="time" value={t.open} onChange={(e) => setTiming(i, { open: e.target.value })} fullWidth slotProps={{ inputLabel: { shrink: true } }} InputProps={{ sx: fieldStyles }} />
                  <TextField label="Close" type="time" value={t.close} onChange={(e) => setTiming(i, { close: e.target.value })} fullWidth slotProps={{ inputLabel: { shrink: true } }} InputProps={{ sx: fieldStyles }} />
                  <Button type="button" variant="ghost" size="sm" className="text-[#C72030]" onClick={() => set("timings", form.timings.filter((_, idx) => idx !== i))}>
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
                <div className="mt-3 flex flex-wrap gap-2">
                  {DAYS.map((d) => {
                    const on = t.days.includes(d);
                    return (
                      <button
                        type="button"
                        key={d}
                        aria-pressed={on}
                        onClick={() => setTiming(i, { days: on ? t.days.filter((x) => x !== d) : [...t.days, d] })}
                        className={`rounded-full border px-3 py-1 text-xs ${on ? "border-[#1A1A18] bg-[#1A1A18] text-white" : "border-[rgba(26,26,24,.15)] bg-white"}`}
                      >
                        {d.slice(0, 3)}
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
            <Button type="button" variant="outline" size="sm" onClick={() => set("timings", [...form.timings, { open: "09:00", close: "18:00", days: [] }])}>
              <Plus className="mr-1 h-4 w-4" /> Add timing
            </Button>
          </div>
        </Card>
      )}

      <div className="flex justify-end gap-3 pb-8">
        <Button type="button" variant="outline" onClick={() => navigate(LIST)}>
          Cancel
        </Button>
        <Button type="submit" disabled={save.isPending} className="bg-[#1A1A18] text-white hover:bg-[#12100E]">
          {save.isPending ? "Saving..." : isEdit ? "Update" : "Submit"}
        </Button>
      </div>
    </form>
  );
};

export default PublicDirectoryForm;
