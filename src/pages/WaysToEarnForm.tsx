import React, { useEffect, useRef, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, Award, FileText, ImageIcon } from "lucide-react";
import { Switch, FormControl as MuiFormControl, InputLabel, Select as MuiSelect, MenuItem, TextField } from "@mui/material";
import { toast } from "sonner";
import BulletTextarea from "@/components/BulletTextarea";
import { fieldStyles, menuProps } from "@/components/ticket-management/fieldStyles";
import { getFullUrl, getAuthHeader, API_CONFIG } from "@/config/apiConfig";

interface WaysToEarn {
  id: number;
  title: string;
  description: string;
  points: string;
  position: number;
  active: string | boolean;
  image_url: string | null;
  terms_and_conditions?: string | null;
  how_it_works?: string | null;
}

interface FormState {
  title: string;
  description: string;
  points: string;
  position: string;
  active: boolean;
  image: File | null;
  terms_and_conditions: string;
  how_it_works: string;
}

const TITLE_OPTIONS = ["Refer a friend", "Pay a milestone", "Play & earn"];
const LIST_PATH = "/settings/ways-to-earn";

const emptyForm: FormState = {
  title: "",
  description: "",
  points: "",
  position: "",
  active: true,
  image: null,
  terms_and_conditions: "",
  how_it_works: "",
};

const CARD = "bg-white rounded-2xl border border-[rgba(26,26,24,.09)] overflow-hidden";

// Defined at module level: a component defined inside the page remounts on every keystroke and drops input focus
const Section = ({ icon, title, children }: { icon: React.ReactNode; title: string; children: React.ReactNode }) => (
  <div className={CARD}>
    <div className="px-6 pt-[22px]">
      <h2 className="flex items-center text-sm font-semibold leading-[1.4] text-[#1A1A18]">
        <span className="mr-3 flex h-8 w-8 items-center justify-center rounded-full" style={{ backgroundColor: "#F5F4F0" }}>
          {icon}
        </span>
        {title}
      </h2>
    </div>
    <div className="space-y-6 p-6">{children}</div>
  </div>
);

const WaysToEarnForm: React.FC = () => {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const isEdit = !!id;
  const token = API_CONFIG.TOKEN || "";

  const [form, setForm] = useState<FormState>(emptyForm);
  const [existing, setExisting] = useState<WaysToEarn[]>([]);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Load the list: used for the duplicate-title check and to prefill the edit form
  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const res = await fetch(getFullUrl(`/admin/ways_to_earn_configs?token=${token}`), {
          headers: { Authorization: getAuthHeader(), "Content-Type": "application/json" },
        });
        const json = await res.json();
        const list: WaysToEarn[] = Array.isArray(json.ways_to_earn) ? json.ways_to_earn : [];
        if (cancelled) return;
        setExisting(list);
        if (isEdit) {
          const item = list.find((i) => String(i.id) === id);
          if (!item) {
            toast.error("Entry not found");
            navigate(LIST_PATH);
            return;
          }
          setForm({
            title: item.title || "",
            description: item.description || "",
            points: item.points || "",
            position: String(item.position ?? ""),
            active: item.active === true || item.active === "true",
            image: null,
            terms_and_conditions: item.terms_and_conditions || "",
            how_it_works: item.how_it_works || "",
          });
          setImagePreview(item.image_url || null);
        }
      } catch {
        if (!cancelled) toast.error("Failed to load data");
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [id, isEdit, token, navigate]);

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0] || null;
    setForm((p) => ({ ...p, image: file }));
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => setImagePreview(reader.result as string);
      reader.readAsDataURL(file);
    }
  };

  const handleSave = async () => {
    if (!form.title.trim()) return void toast.error("Title is required");
    if (existing.some((i) => i.title === form.title && String(i.id) !== id)) {
      return void toast.error("This option has already been added");
    }
    setSaving(true);
    try {
      const payload = new FormData();
      payload.append("ways_to_earn_config[title]", form.title);
      payload.append("ways_to_earn_config[description]", form.description);
      payload.append("ways_to_earn_config[terms_and_conditions]", form.terms_and_conditions);
      payload.append("ways_to_earn_config[how_it_works]", form.how_it_works);
      payload.append("ways_to_earn_config[points]", form.points);
      payload.append("ways_to_earn_config[position]", form.position);
      payload.append("ways_to_earn_config[active]", form.active ? "true" : "false");
      if (form.image) payload.append("ways_to_earn_config[image]", form.image);

      const url = getFullUrl(
        isEdit ? `/admin/ways_to_earn_configs/${id}?token=${token}` : `/admin/ways_to_earn_configs?token=${token}`
      );
      const res = await fetch(url, {
        method: isEdit ? "PATCH" : "POST",
        headers: { Authorization: getAuthHeader() },
        body: payload,
      });
      if (!res.ok) throw new Error(`Request failed (${res.status})`);
      toast.success(isEdit ? "Updated successfully" : "Created successfully");
      navigate(LIST_PATH);
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Failed to save");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#FDFDFB] p-6">
      <style>{`.ways-to-earn-form-page .MuiFormLabel-asterisk { color: var(--color-primary, #1A1A18) !important; }`}</style>
      <div className="ways-to-earn-form-page">
        <div className="mb-8">
          <div className="mb-2 flex items-center space-x-2 text-sm text-gray-600">
            <button
              type="button"
              onClick={() => navigate(LIST_PATH)}
              className="mr-2 flex h-8 w-8 items-center justify-center rounded-md transition-colors hover:bg-gray-100"
              aria-label="Go back"
            >
              <ArrowLeft className="h-4 w-4 text-gray-600" />
            </button>
            <span>Ways to Earn</span>
            <span>{">"}</span>
            <span className="font-medium text-gray-900">{isEdit ? "Edit Ways to Earn" : "Add Ways to Earn"}</span>
          </div>
          <h1 className="text-2xl font-bold uppercase text-gray-900">{isEdit ? "Edit Ways to Earn" : "New Ways to Earn"}</h1>
        </div>

        {loading ? (
          <p className="text-sm text-gray-500">Loading...</p>
        ) : (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSave();
            }}
            className="space-y-6"
          >
            <Section icon={<Award size={14} color="#1A1A18" />} title="Basic Details">
              <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                <MuiFormControl fullWidth variant="outlined" required sx={{ "& .MuiInputBase-root": fieldStyles }}>
                  <InputLabel shrink>Title</InputLabel>
                  <MuiSelect
                    value={form.title}
                    onChange={(e) => setForm((p) => ({ ...p, title: e.target.value }))}
                    label="Title"
                    notched
                    displayEmpty
                    MenuProps={menuProps}
                  >
                    <MenuItem value="">Select Title*</MenuItem>
                    {TITLE_OPTIONS.map((o) => (
                      <MenuItem key={o} value={o}>
                        {o}
                      </MenuItem>
                    ))}
                  </MuiSelect>
                </MuiFormControl>
                <TextField
                  label="Points"
                  type="number"
                  placeholder="e.g. 1000"
                  value={form.points}
                  onChange={(e) => setForm((p) => ({ ...p, points: e.target.value }))}
                  fullWidth
                  variant="outlined"
                  slotProps={{ inputLabel: { shrink: true } }}
                  InputProps={{ sx: fieldStyles }}
                />
                <TextField
                  label="Position"
                  type="number"
                  placeholder="e.g. 1"
                  value={form.position}
                  onChange={(e) => setForm((p) => ({ ...p, position: e.target.value }))}
                  fullWidth
                  variant="outlined"
                  slotProps={{ inputLabel: { shrink: true } }}
                  InputProps={{ sx: fieldStyles }}
                />
              </div>
              <BulletTextarea
                label="Description"
                bullets={false}
                value={form.description}
                onChange={(v) => setForm((p) => ({ ...p, description: v }))}
                placeholder="Enter description"
                rows={3}
              />
            </Section>

            <Section icon={<FileText size={14} color="#1A1A18" />} title="Content">
              <BulletTextarea
                label="How it works"
                value={form.how_it_works}
                onChange={(v) => setForm((p) => ({ ...p, how_it_works: v }))}
                placeholder="Type normally, or click Bullets for a list"
                rows={5}
              />
              <BulletTextarea
                label="Terms and conditions"
                value={form.terms_and_conditions}
                onChange={(v) => setForm((p) => ({ ...p, terms_and_conditions: v }))}
                placeholder="Type normally, or click Bullets for a list"
                rows={5}
              />
            </Section>

            <Section icon={<ImageIcon size={14} color="#1A1A18" />} title="Image & Status">
              <div className="space-y-1">
                <p className="text-sm font-medium text-[#1A1A18]">Image</p>
                <div
                  onClick={() => fileInputRef.current?.click()}
                  className="flex cursor-pointer items-center gap-4 rounded-lg border-2 border-dashed border-[rgba(26,26,24,.15)] p-4 transition-colors hover:border-[#1A1A18]"
                >
                  {imagePreview ? (
                    <>
                      <img src={imagePreview} alt="Preview" className="h-14 w-14 rounded border border-[#e5e1d8] object-cover" />
                      <span className="text-sm text-gray-500">Click to change image</span>
                    </>
                  ) : (
                    <div className="flex items-center gap-3 text-gray-400">
                      <ImageIcon className="h-8 w-8" />
                      <span className="text-sm">Click to upload image</span>
                    </div>
                  )}
                </div>
                <input ref={fileInputRef} type="file" accept="image/*" title="Upload image" className="hidden" onChange={handleImageChange} />
              </div>
              <div className="flex items-center gap-3">
                <span className="text-sm font-medium text-[#1A1A18]">Active</span>
                <Switch
                  checked={form.active}
                  onChange={(e) => setForm((p) => ({ ...p, active: e.target.checked }))}
                  sx={{
                    "& .MuiSwitch-switchBase.Mui-checked": { color: "#04a231" },
                    "& .MuiSwitch-switchBase.Mui-checked + .MuiSwitch-track": { backgroundColor: "#7fce95" },
                    "& .MuiSwitch-track": { backgroundColor: "#d2d2d2" },
                    "& .MuiSwitch-switchBase": { color: "#c72030" },
                  }}
                />
              </div>
            </Section>

            <div className="flex justify-end gap-3 pb-8">
              <button
                type="button"
                onClick={() => navigate(LIST_PATH)}
                disabled={saving}
                className="inline-flex min-h-[42px] items-center justify-center rounded-lg border border-[rgba(26,26,24,.08)] bg-white px-[22px] text-[13px] font-semibold text-[rgba(26,26,24,.68)] transition-all hover:border-[rgba(26,26,24,.28)] hover:text-[#1A1A18]"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={saving}
                className="inline-flex min-h-[42px] items-center justify-center rounded-lg border border-[#1A1A18] bg-[#1A1A18] px-[22px] text-[13px] font-semibold text-white transition-colors hover:bg-[#12100E] disabled:opacity-60"
              >
                {saving ? "Saving..." : isEdit ? "Update" : "Create"}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};

export default WaysToEarnForm;
