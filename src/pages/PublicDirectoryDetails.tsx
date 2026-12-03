import React, { useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ArrowLeft, Flag, Pencil, Phone, Clock, Trash2, User } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import {
  REPORT_REASONS,
  deleteDirectory,
  fetchDirectory,
  fullName,
  iconOf,
  isActive,
  reportDirectory,
} from "@/services/publicDirectoryApi";

const LIST = "/bms/business-directory/public-directory";
const tabCls =
  "min-w-0 rounded-lg border-0 bg-transparent px-4 py-2 text-[13px] font-medium text-[rgba(26,26,24,.68)] data-[state=active]:bg-white data-[state=active]:text-[#1A1A18] data-[state=active]:shadow-sm";

const Field = ({ label, children }: { label: string; children?: React.ReactNode }) => (
  <div className="flex min-w-0 flex-col items-start gap-1">
    <span className="text-[11px] font-medium text-[rgba(26,26,24,.48)]">{label}</span>
    <span className="break-words text-[13.5px] font-medium text-[#1A1A18]">{children || "—"}</span>
  </div>
);

const Section = ({ icon: Icon, title, children }: { icon: React.ElementType; title: string; children: React.ReactNode }) => (
  <div className="w-full rounded-2xl border border-[rgba(26,26,24,.09)] bg-white px-6 py-5">
    <div className="mb-4 flex items-center gap-3 text-[14px] font-semibold text-[#1A1A18]">
      <div className="flex h-8 w-8 items-center justify-center rounded-full bg-[#F5F4F0]">
        <Icon className="h-[14px] w-[14px]" />
      </div>
      <span>{title}</span>
    </div>
    {children}
  </div>
);

const PublicDirectoryDetails: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const qc = useQueryClient();
  const [reportOpen, setReportOpen] = useState(false);
  const [reason, setReason] = useState("");
  const [note, setNote] = useState("");

  const { data: d, isLoading, isError } = useQuery({
    queryKey: ["public-directory", id],
    queryFn: () => fetchDirectory(id as string),
    enabled: !!id,
  });

  const remove = useMutation({
    mutationFn: () => deleteDirectory(id as string),
    onSuccess: () => {
      toast.success("Directory deleted.");
      qc.invalidateQueries({ queryKey: ["public-directories"] });
      navigate(LIST);
    },
    onError: (e) => toast.error((e as Error).message || "Could not delete"),
  });

  const report = useMutation({
    mutationFn: () => reportDirectory(id as string, { reason_code: reason || undefined, note: note.trim() || undefined }),
    onSuccess: () => {
      toast.success("Report submitted.");
      setReportOpen(false);
      setReason("");
      setNote("");
    },
    onError: (e) => toast.error((e as Error).message || "Could not submit the report"),
  });

  if (isLoading) return <div className="p-6 text-sm text-gray-600">Loading...</div>;
  if (isError || !d) {
    return (
      <div className="p-6">
        <button onClick={() => navigate(LIST)} className="mb-4 text-sm text-gray-600">← Back to Public Directory</button>
        <p className="text-gray-600">Directory entry not found.</p>
      </div>
    );
  }

  const grid = "grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3";

  return (
    <div className="min-h-screen bg-[#FDFDFB] p-4 sm:p-6">
      <button
        onClick={() => navigate(LIST)}
        className="mb-4 flex items-center gap-1.5 text-[12.5px] font-semibold text-[rgba(26,26,24,.48)] hover:text-[#1A1A18]"
      >
        <ArrowLeft className="h-4 w-4" /> Back to Public Directory
      </button>

      <div className="my-4 flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h1 className="mb-2 text-[22px] font-semibold text-[#1A1A18]">Directory Details</h1>
          <div className="flex flex-wrap items-center gap-3 text-sm">
            {iconOf(d) && <img src={iconOf(d) as string} alt="" className="h-8 w-8 object-contain" />}
            <span className="font-semibold text-[#1A1A18]">{fullName(d)}</span>
            {d.nature && <span className="text-[rgba(26,26,24,.6)]">{d.nature}</span>}
            <span className={`rounded-md px-2.5 py-1 text-xs font-semibold ${isActive(d) ? "bg-[#C7EDDA] text-[#1B6B3A]" : "bg-[#F2C8C4] text-[#9A3412]"}`}>
              {isActive(d) ? "ACTIVE" : "INACTIVE"}
            </span>
            {d.emergency && <span className="rounded-md bg-[#F2C8C4] px-2.5 py-1 text-xs font-semibold text-[#B42318]">EMERGENCY</span>}
          </div>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" className="h-9" onClick={() => setReportOpen(true)}>
            <Flag className="mr-1 h-4 w-4" /> Report
          </Button>
          <Button className="h-9 bg-[#C72030] text-white hover:bg-[#C72030]/90" onClick={() => navigate(`${LIST}/${d.id}/edit`)}>
            <Pencil className="mr-1 h-4 w-4" /> Edit
          </Button>
          <Button
            variant="outline"
            className="h-9 border-[#C72030] text-[#C72030]"
            disabled={remove.isPending}
            onClick={() => window.confirm(`Delete ${fullName(d)}?`) && remove.mutate()}
          >
            <Trash2 className="mr-1 h-4 w-4" /> Delete
          </Button>
        </div>
      </div>

      <Tabs defaultValue="profile" className="w-full">
        <TabsList className="flex h-auto w-fit max-w-full flex-wrap justify-start gap-1 rounded-xl bg-[#1a1a180e] p-1 text-sm">
          <TabsTrigger value="profile" className={tabCls}>Basic Info</TabsTrigger>
          <TabsTrigger value="phones" className={tabCls}>Phones</TabsTrigger>
          <TabsTrigger value="timings" className={tabCls}>Timings</TabsTrigger>
        </TabsList>

        <TabsContent value="profile" className="mt-4 space-y-4 p-0">
          <Section icon={User} title="Contact">
            <div className={grid}>
              <Field label="First name">{d.firstname}</Field>
              <Field label="Last name">{d.lastname}</Field>
              <Field label="Nature / service">{d.nature}</Field>
              <Field label="Mobile">{d.mobile}</Field>
              <Field label="WhatsApp">{d.whatsapp}</Field>
              <Field label="Email">{d.email}</Field>
              <Field label="Category">{d.category}</Field>
              <Field label="Sort order">{d.sort_order}</Field>
              <Field label="Quick call icon">{iconOf(d) ? <img src={iconOf(d) as string} alt="" className="h-10 w-10 object-contain" /> : d.quick_call_icon?.icon_name || d.quick_call_icon_id}</Field>
              <Field label="Towers">{d.towers?.length ? d.towers.join(", ") : "All"}</Field>
              <Field label="Hours">{d.is_24x7 ? "24x7" : d.open_hours}</Field>
              <Field label="Map">
                {d.map_url && (
                  <a href={d.map_url} target="_blank" rel="noreferrer" className="text-[#C72030] underline">
                    Open map
                  </a>
                )}
              </Field>
              <div className="md:col-span-2 lg:col-span-3">
                <Field label="Sub line">{d.sub_line}</Field>
              </div>
            </div>
          </Section>
        </TabsContent>

        <TabsContent value="phones" className="mt-4 space-y-4 p-0">
          <Section icon={Phone} title="Phone numbers">
            {d.phones?.length ? (
              <div className={grid}>
                {d.phones.map((p, i) => (
                  <Field key={i} label={`${p.label || "Phone"}${p.primary ? " (primary)" : ""}`}>
                    {p.number}
                  </Field>
                ))}
              </div>
            ) : (
              <p className="text-sm text-gray-500">No extra phone numbers.</p>
            )}
          </Section>
        </TabsContent>

        <TabsContent value="timings" className="mt-4 space-y-4 p-0">
          <Section icon={Clock} title="Timings">
            {d.is_24x7 ? (
              <p className="text-sm">Available 24x7.</p>
            ) : d.timings?.length ? (
              <div className={grid}>
                {d.timings.map((t, i) => (
                  <Field key={i} label={t.days?.length ? t.days.join(", ") : "Every day"}>
                    {t.open} – {t.close}
                  </Field>
                ))}
              </div>
            ) : (
              <p className="text-sm text-gray-500">No timings set.</p>
            )}
          </Section>
        </TabsContent>
      </Tabs>

      <Dialog open={reportOpen} onOpenChange={setReportOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Report this contact</DialogTitle>
          </DialogHeader>
          <div className="space-y-3">
            <select className="h-9 w-full rounded border border-gray-300 bg-white px-2 text-sm" value={reason} onChange={(e) => setReason(e.target.value)}>
              <option value="">Select a reason (optional)</option>
              {REPORT_REASONS.map((r) => (
                <option key={r.value} value={r.value}>
                  {r.label}
                </option>
              ))}
            </select>
            <textarea
              className="min-h-[90px] w-full rounded border border-gray-300 p-2 text-sm"
              placeholder="Note"
              value={note}
              onChange={(e) => setNote(e.target.value)}
            />
            <div className="flex justify-end gap-2">
              <Button variant="outline" onClick={() => setReportOpen(false)}>
                Cancel
              </Button>
              <Button className="bg-[#C72030] text-white hover:bg-[#C72030]/90" disabled={report.isPending} onClick={() => report.mutate()}>
                Submit report
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default PublicDirectoryDetails;
