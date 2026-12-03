// Front-end invoice / payment receipt templates for /accounting/invoices/:id.
// Builds an A4 HTML document from the GET /lock_account_bills/:id.json data and turns it into a
// PDF in the browser with html2pdf.js — no backend PDF endpoint involved.

export interface PdfCharge {
  name: string;
  charge_type?: string;
  total_amount: number;
}

export interface PdfLateFee {
  name: string;
  period: string;
  total_amount: number;
  paid_amount: number;
  outstanding_amount: number;
  status: string;
  invoice?: string; // earlier invoice number (late fees carried from an older invoice)
}

export interface PdfPayment {
  id: number;
  date: string;
  amount: number;
  method: string;
  transaction_id?: string;
}

export interface SocietyInfo {
  name: string;
  address: string;
}

export interface InvoicePdfData {
  society: SocietyInfo;
  billNumber: string;
  status: string;
  flat: string;
  billPeriod: string;
  dueDate: string;
  note?: string;
  charges: PdfCharge[];
  totalAmount: number;
  principalPaid: number;
  principalBalanceDue: number;
  lateFeePayable: number;
  totalPayable: number;
  amountInWords: string;
  lateFees: PdfLateFee[];
  payments: PdfPayment[];
}

export interface ReceiptPdfData {
  society: SocietyInfo;
  billNumber: string;
  flat: string;
  billPeriod: string;
  payment: PdfPayment;
  amountInWords: string;
  invoiceTotal: number;
  totalPaid: number;
  balanceDue: number;
}

const esc = (value: unknown): string =>
  String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");

const inr = (value: unknown) =>
  `₹${(Number(value) || 0).toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

const PAYMENT_MODE_LABEL: Record<string, string> = {
  cash: "Cash",
  credit_card: "Credit Card",
  neft: "NEFT",
  card_swipe: "Card Swipe",
  cheque: "Cheque",
  rtgs: "RTGS",
};
export const paymentModeLabel = (mode?: string) =>
  (mode && (PAYMENT_MODE_LABEL[mode.toLowerCase()] || mode.replace(/_/g, " ").replace(/\b\w/g, (c) => c.toUpperCase()))) || "-";

const todayDMY = () => {
  const d = new Date();
  return `${String(d.getDate()).padStart(2, "0")}/${String(d.getMonth() + 1).padStart(2, "0")}/${d.getFullYear()}`;
};

/** Society name / address of the society picked in the header (stored by HiSocietyHeader). */
export const getSocietyInfo = (): SocietyInfo => {
  const read = (key: string) => {
    try {
      return JSON.parse(localStorage.getItem(key) || "null");
    } catch {
      return null;
    }
  };
  const selectedId = localStorage.getItem("selectedSocietyId") || "";
  const approved = read("hiSocietyApprovedSocieties");
  const account = read("hiSocietyAccount");
  const match = Array.isArray(approved)
    ? approved.find((s: { id_society?: unknown }) => String(s?.id_society) === selectedId)
    : null;
  const society = match?.society || account?.society || {};
  const address = [society.address1 || society.address, society.address2, society.area, society.city, society.state, society.postcode || society.pincode]
    .filter((p) => p && String(p).trim())
    .join(", ");
  return { name: society.building_name || society.name || "", address };
};

const BASE_CSS = `
  * { box-sizing: border-box; margin: 0; padding: 0; }
  .doc { width: 760px; padding: 32px 36px; font-family: Poppins, Arial, sans-serif; color: #1A1A18; font-size: 12px; line-height: 1.5; background: #fff; }
  .head { display: flex; justify-content: space-between; align-items: flex-start; border-bottom: 2px solid #DA7756; padding-bottom: 16px; margin-bottom: 18px; }
  .soc-name { font-size: 18px; font-weight: 700; }
  .soc-addr { color: #666; margin-top: 2px; max-width: 420px; }
  .title { text-align: right; }
  .title h1 { font-size: 22px; letter-spacing: 1px; color: #DA7756; font-weight: 700; }
  /* fixed height + equal line-height: html2canvas otherwise draws the text low inside the pill */
  .pill { display: inline-block; margin-top: 8px; height: 22px; line-height: 22px; padding: 0 12px; border-radius: 11px; font-size: 11px; font-weight: 600; text-align: center; vertical-align: middle; white-space: nowrap; background: #F2EBC9; color: #7A5B00; }
  .pill.paid { background: #C7EDDA; color: #1A6B44; }
  .status { display: inline-block; height: 20px; line-height: 20px; padding: 0 10px; border-radius: 10px; font-size: 10.5px; font-weight: 600; text-align: center; white-space: nowrap; background: #F2EBC9; color: #7A5B00; }
  .status.paid { background: #C7EDDA; color: #1A6B44; }
  .status.part { background: #DBE7FF; color: #2B4C8C; }
  .status.waived { background: #EEE; color: #666; }
  td.c, th.c { text-align: center; vertical-align: middle; }
  /* PDF only: html2canvas draws Poppins text ~4px lower than the browser, which pushes the badge
     text to the bottom of the pill. Nudge it back up while the PDF is drawn (preview is unaffected). */
  .pdf-render .pill .t, .pdf-render .status .t { position: relative; top: -4px; }
  .meta { display: grid; grid-template-columns: repeat(4, 1fr); gap: 10px; background: #F6F4EE; border-radius: 8px; padding: 12px 14px; margin-bottom: 18px; }
  .meta .k { font-size: 10px; color: #777; text-transform: uppercase; letter-spacing: .5px; }
  .meta .v { font-weight: 600; margin-top: 2px; word-break: break-word; }
  h3 { font-size: 12px; font-weight: 700; margin: 16px 0 6px; text-transform: uppercase; letter-spacing: .5px; color: #444; }
  table { width: 100%; border-collapse: collapse; }
  th { background: #F6F4EE; text-align: left; font-size: 10.5px; color: #555; font-weight: 600; padding: 7px 8px; border-bottom: 1px solid #E2DED3; }
  td { padding: 7px 8px; border-bottom: 1px solid #EEE; vertical-align: top; }
  .r { text-align: right; white-space: nowrap; }
  .totals { width: 320px; margin-left: auto; margin-top: 10px; }
  .totals td { border: none; padding: 4px 8px; }
  .totals .grand td { border-top: 2px solid #1A1A18; font-size: 14px; font-weight: 700; padding-top: 8px; }
  .words { margin-top: 10px; padding: 8px 12px; background: #F6F4EE; border-radius: 6px; font-weight: 500; }
  .note { margin-top: 12px; color: #444; }
  .foot { margin-top: 28px; padding-top: 10px; border-top: 1px solid #E2DED3; display: flex; justify-content: space-between; color: #888; font-size: 10.5px; }
  .sign { margin-top: 40px; text-align: right; font-weight: 600; }
  .muted { color: #888; }
`;

const statusChip = (status: string) => {
  const s = (status || "").toLowerCase();
  const cls = s === "paid" ? "paid" : s.includes("part") ? "part" : s.includes("waived") ? "waived" : "";
  return status && status !== "-" ? `<span class="status ${cls}"><span class="t">${esc(status)}</span></span>` : "-";
};

const header = (society: SocietyInfo, title: string, sub: string, pill?: { text: string; paid: boolean }) => `
  <div class="head">
    <div>
      <div class="soc-name">${esc(society.name || "Society")}</div>
      ${society.address ? `<div class="soc-addr">${esc(society.address)}</div>` : ""}
    </div>
    <div class="title">
      <h1>${esc(title)}</h1>
      <div class="muted"># ${esc(sub)}</div>
      ${pill ? `<span class="pill ${pill.paid ? "paid" : ""}"><span class="t">${esc(pill.text)}</span></span>` : ""}
    </div>
  </div>`;

export const buildInvoiceHtml = (d: InvoicePdfData): string => {
  const isPaid = d.status.toLowerCase() === "paid";
  const chargeRows = d.charges.length
    ? d.charges
        .map(
          (c, i) => `<tr><td>${i + 1}</td><td>${esc(c.name)}${c.charge_type ? `<div class="muted">${esc(c.charge_type)}</div>` : ""}</td><td class="r">${inr(c.total_amount)}</td></tr>`
        )
        .join("")
    : `<tr><td colspan="3" class="muted">No charges</td></tr>`;

  const lateFeeTable = d.lateFees.length
    ? `<h3>Late Fees</h3>
      <table>
        <thead><tr><th>Fee</th><th>Period</th><th class="r">Amount</th><th class="r">Paid</th><th class="r">Outstanding</th><th class="c">Status</th></tr></thead>
        <tbody>${d.lateFees
          .map(
            (f) => `<tr><td>${esc(f.name)}${f.invoice ? `<div class="muted">Invoice ${esc(f.invoice)}</div>` : ""}</td><td>${esc(f.period)}</td><td class="r">${inr(f.total_amount)}</td><td class="r">${inr(f.paid_amount)}</td><td class="r">${inr(f.outstanding_amount)}</td><td class="c">${statusChip(f.status)}</td></tr>`
          )
          .join("")}</tbody>
      </table>`
    : "";

  const paymentTable = d.payments.length
    ? `<h3>Payments Received</h3>
      <table>
        <thead><tr><th>Receipt ID</th><th>Date</th><th>Mode</th><th>Transaction No.</th><th class="r">Amount</th></tr></thead>
        <tbody>${d.payments
          .map(
            (p) => `<tr><td>${esc(p.id)}</td><td>${esc(p.date)}</td><td>${esc(paymentModeLabel(p.method))}</td><td>${esc(p.transaction_id || "-")}</td><td class="r">${inr(p.amount)}</td></tr>`
          )
          .join("")}</tbody>
      </table>`
    : "";

  return `<div class="doc"><style>${BASE_CSS}</style>
    ${header(d.society, "INVOICE", d.billNumber, { text: d.status || "Pending", paid: isPaid })}
    <div class="meta">
      <div><div class="k">Bill To (Flat)</div><div class="v">${esc(d.flat || "-")}</div></div>
      <div><div class="k">Bill Period</div><div class="v">${esc(d.billPeriod || "-")}</div></div>
      <div><div class="k">Invoice Date</div><div class="v">${esc(todayDMY())}</div></div>
      <div><div class="k">Due Date</div><div class="v">${esc(d.dueDate || "-")}</div></div>
    </div>
    <h3>Charges</h3>
    <table>
      <thead><tr><th style="width:40px">#</th><th>Particular</th><th class="r">Amount</th></tr></thead>
      <tbody>${chargeRows}</tbody>
    </table>
    <table class="totals">
      <tr><td>Invoice Amount</td><td class="r">${inr(d.totalAmount)}</td></tr>
      <tr><td>Principal Paid</td><td class="r">${inr(d.principalPaid)}</td></tr>
      <tr><td>Principal Outstanding</td><td class="r">${inr(d.principalBalanceDue)}</td></tr>
      <tr><td>Late Fees Payable</td><td class="r">${inr(d.lateFeePayable)}</td></tr>
      <tr class="grand"><td>Total Payable</td><td class="r">${inr(d.totalPayable)}</td></tr>
    </table>
    <div class="words">Amount in words: ${esc(d.amountInWords)}</div>
    ${lateFeeTable}
    ${paymentTable}
    ${d.note ? `<div class="note"><b>Notes:</b> ${esc(d.note)}</div>` : ""}
    <div class="sign">Authorised Signatory</div>
    <div class="foot"><span>This is a computer generated invoice.</span><span>Generated on ${esc(todayDMY())}</span></div>
  </div>`;
};

export const buildReceiptHtml = (d: ReceiptPdfData): string => `<div class="doc"><style>${BASE_CSS}</style>
    ${header(d.society, "PAYMENT RECEIPT", String(d.payment.id))}
    <div class="meta">
      <div><div class="k">Received From (Flat)</div><div class="v">${esc(d.flat || "-")}</div></div>
      <div><div class="k">Invoice No.</div><div class="v">${esc(d.billNumber)}</div></div>
      <div><div class="k">Bill Period</div><div class="v">${esc(d.billPeriod || "-")}</div></div>
      <div><div class="k">Payment Date</div><div class="v">${esc(d.payment.date || "-")}</div></div>
    </div>
    <h3>Payment Details</h3>
    <table>
      <thead><tr><th>Receipt ID</th><th>Payment Mode</th><th>Cheque / Transaction No.</th><th class="r">Amount Received</th></tr></thead>
      <tbody><tr>
        <td>${esc(d.payment.id)}</td>
        <td>${esc(paymentModeLabel(d.payment.method))}</td>
        <td>${esc(d.payment.transaction_id || "-")}</td>
        <td class="r"><b>${inr(d.payment.amount)}</b></td>
      </tr></tbody>
    </table>
    <div class="words">Received with thanks a sum of ${esc(d.amountInWords)}</div>
    <table class="totals">
      <tr><td>Invoice Amount</td><td class="r">${inr(d.invoiceTotal)}</td></tr>
      <tr><td>Total Paid</td><td class="r">${inr(d.totalPaid)}</td></tr>
      <tr class="grand"><td>Balance Due</td><td class="r">${inr(d.balanceDue)}</td></tr>
    </table>
    <div class="sign">Authorised Signatory</div>
    <div class="foot"><span>This is a computer generated receipt.</span><span>Generated on ${esc(todayDMY())}</span></div>
  </div>`;

/** Renders the HTML off-screen into an A4 PDF blob (for the preview dialog). */
export const renderHtmlToPdfBlob = async (html: string): Promise<Blob> => {
  const html2pdf = (await import("html2pdf.js")).default;
  const holder = document.createElement("div");
  holder.style.position = "fixed";
  holder.style.left = "-10000px";
  holder.style.top = "0";
  holder.className = "pdf-render";
  holder.innerHTML = html;
  document.body.appendChild(holder);
  try {
    return (await html2pdf()
      .set({
        margin: [8, 8, 8, 8],
        image: { type: "jpeg", quality: 0.98 },
        html2canvas: { scale: 2, useCORS: true, backgroundColor: "#ffffff" },
        jsPDF: { unit: "mm", format: "a4", orientation: "portrait" },
      })
      .from(holder.firstElementChild as HTMLElement)
      .outputPdf("blob")) as Blob;
  } finally {
    holder.remove();
  }
};

/** Renders the HTML off-screen and downloads it as an A4 PDF. */
export const downloadHtmlAsPdf = async (html: string, fileName: string) => {
  const html2pdf = (await import("html2pdf.js")).default;
  const holder = document.createElement("div");
  holder.style.position = "fixed";
  holder.style.left = "-10000px";
  holder.style.top = "0";
  holder.className = "pdf-render";
  holder.innerHTML = html;
  document.body.appendChild(holder);
  try {
    await html2pdf()
      .set({
        margin: [8, 8, 8, 8],
        filename: fileName,
        image: { type: "jpeg", quality: 0.98 },
        html2canvas: { scale: 2, useCORS: true, backgroundColor: "#ffffff" },
        jsPDF: { unit: "mm", format: "a4", orientation: "portrait" },
      })
      .from(holder.firstElementChild as HTMLElement)
      .save();
  } finally {
    holder.remove();
  }
};
