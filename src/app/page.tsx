"use client";

import { useRef, useState, useCallback, useEffect } from "react";
import InvoiceForm from "@/components/InvoiceForm";
import InvoicePreview from "@/components/InvoicePreview";
import LineItems from "@/components/LineItems";
import CurrencySelector from "@/components/CurrencySelector";
import Footer from "@/components/Footer";
import {
  PrinterIcon,
  DownloadIcon,
  ClipboardIcon,
  CheckIcon,
  EyeIcon,
  SpinnerIcon,
} from "@/components/Icons";
import { InvoiceData, LineItem, Currency, ValidationErrors } from "@/types/invoice";
import {
  generateInvoiceNumber,
  getTodayString,
  getDueDateString,
  calculateTotals,
  formatCurrency,
} from "@/utils/calculations";
import { exportToPDF, buildInvoiceSummary } from "@/utils/pdfExport";

// ─── Helpers ──────────────────────────────────────────────────────────────────

function createEmptyItem(id = "item-0"): LineItem {
  return { id, description: "", quantity: 1, unitPrice: 0 };
}

// Static defaults used for SSR — no random/date calls here to avoid hydration mismatch.
// Dynamic values (invoice number, dates, UUID) are injected client-side in useEffect.
const SSR_DEFAULT: InvoiceData = {
  business: { name: "", address: "", email: "", phone: "" },
  client: { name: "", company: "", email: "", address: "" },
  info: { number: "", date: "", dueDate: "" },
  items: [createEmptyItem("item-0")],
  taxRate: 18,
  currency: "INR",
  notes: "",
};

const PREVIEW_ID = "invoice-preview-area";

// ─── Validation ───────────────────────────────────────────────────────────────

function validate(data: InvoiceData): ValidationErrors {
  const errors: ValidationErrors = {};

  if (!data.business.name.trim()) errors["business.name"] = "Business name is required.";
  if (!data.business.email.trim()) errors["business.email"] = "Business email is required.";
  else if (!/\S+@\S+\.\S+/.test(data.business.email))
    errors["business.email"] = "Enter a valid email.";

  if (!data.client.name.trim()) errors["client.name"] = "Client name is required.";
  if (data.client.email && !/\S+@\S+\.\S+/.test(data.client.email))
    errors["client.email"] = "Enter a valid email.";

  if (!data.info.number.trim()) errors["info.number"] = "Invoice number is required.";
  if (!data.info.date) errors["info.date"] = "Invoice date is required.";
  if (!data.info.dueDate) errors["info.dueDate"] = "Due date is required.";

  data.items.forEach((item, i) => {
    if (!item.description.trim())
      errors[`item-${i}-description`] = "Description required.";
    if (item.quantity <= 0)
      errors[`item-${i}-quantity`] = "Must be > 0.";
    if (item.unitPrice < 0)
      errors[`item-${i}-unitPrice`] = "Cannot be negative.";
  });

  if (data.taxRate < 0 || data.taxRate > 100) errors["taxRate"] = "Tax must be 0–100%.";

  return errors;
}

// ─── Page ─────────────────────────────────────────────────────────────────────

export default function Home() {
  const [data, setData] = useState<InvoiceData>(SSR_DEFAULT);
  const [errors, setErrors] = useState<ValidationErrors>({});
  const [activeTab, setActiveTab] = useState<"form" | "preview">("form");
  const [copied, setCopied] = useState(false);
  const [pdfLoading, setPdfLoading] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  const printRef = useRef<HTMLDivElement>(null);

  // Runs only on the client after hydration — safe to use Math.random(), Date, crypto.
  useEffect(() => {
    setData((prev) => ({
      ...prev,
      info: {
        number: generateInvoiceNumber(),
        date: getTodayString(),
        dueDate: getDueDateString(30),
      },
      items: [{ id: crypto.randomUUID(), description: "", quantity: 1, unitPrice: 0 }],
    }));
  }, []);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3000);
  };

  // Generic nested setter: "business.name" → data.business.name = value
  const handleChange = useCallback((path: string, value: string | number) => {
    setData((prev) => {
      const next = structuredClone(prev) as unknown as Record<string, unknown>;
      const keys = path.split(".");
      let cursor = next;
      for (let i = 0; i < keys.length - 1; i++) {
        cursor = cursor[keys[i]] as Record<string, unknown>;
      }
      cursor[keys[keys.length - 1]] = value;
      return next as unknown as InvoiceData;
    });
    setErrors((e) => {
      const next = { ...e };
      delete next[path];
      return next;
    });
  }, []);

  const handleItemChange = useCallback(
    (id: string, field: keyof LineItem, value: string | number) => {
      setData((prev) => ({
        ...prev,
        items: prev.items.map((item) =>
          item.id === id ? { ...item, [field]: value } : item
        ),
      }));
    },
    []
  );

  const handleAddItem = useCallback(() => {
    setData((prev) => ({
      ...prev,
      items: [...prev.items, { id: crypto.randomUUID(), description: "", quantity: 1, unitPrice: 0 }],
    }));
  }, []);

  const handleRemoveItem = useCallback((id: string) => {
    setData((prev) => ({
      ...prev,
      items: prev.items.length > 1 ? prev.items.filter((i) => i.id !== id) : prev.items,
    }));
  }, []);

  // ── Actions ──────────────────────────────────────────────────────────────────

  const handlePreview = () => {
    const errs = validate(data);
    if (Object.keys(errs).length > 0) {
      setErrors(errs);
      showToast("Please fix the highlighted errors before previewing.");
      setActiveTab("form");
      return;
    }
    setErrors({});
    setActiveTab("preview");
  };

  const handlePrint = () => {
    const errs = validate(data);
    if (Object.keys(errs).length > 0) {
      setErrors(errs);
      showToast("Fix errors before printing.");
      setActiveTab("form");
      return;
    }
    setActiveTab("preview");
    setTimeout(() => window.print(), 400);
  };

  const handleDownloadPDF = async () => {
    const errs = validate(data);
    if (Object.keys(errs).length > 0) {
      setErrors(errs);
      showToast("Fix errors before downloading.");
      setActiveTab("form");
      return;
    }
    if (activeTab !== "preview") {
      setActiveTab("preview");
      await new Promise((r) => setTimeout(r, 400));
    }
    setPdfLoading(true);
    try {
      await exportToPDF(PREVIEW_ID, `${data.info.number || "invoice"}.pdf`);
      showToast("PDF downloaded successfully!");
    } catch (err) {
      console.error(err);
      showToast("PDF export failed — try Print instead.");
    } finally {
      setPdfLoading(false);
    }
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(buildInvoiceSummary(data));
      setCopied(true);
      showToast("Invoice summary copied!");
      setTimeout(() => setCopied(false), 2500);
    } catch {
      showToast("Copy failed — please try manually.");
    }
  };

  const { subtotal, taxAmount, grandTotal } = calculateTotals(data.items, data.taxRate);
  const fmt = (n: number) => formatCurrency(n, data.currency);

  // ── Render ───────────────────────────────────────────────────────────────────

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-indigo-50/40 to-white">

      {/* ── Sticky Header ── */}
      <header className="sticky top-0 z-30 border-b border-gray-200 bg-white/80 backdrop-blur-md shadow-sm">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">

          {/* Logo */}
          <div className="flex items-center gap-3 flex-shrink-0">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-600 to-violet-600 shadow-md shadow-indigo-200">
              <svg className="h-5 w-5 text-white" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M4 4a2 2 0 012-2h4.586A2 2 0 0112 2.586L15.414 6A2 2 0 0116 7.414V16a2 2 0 01-2 2H6a2 2 0 01-2-2V4zm2 6a1 1 0 011-1h6a1 1 0 110 2H7a1 1 0 01-1-1zm1 3a1 1 0 100 2h6a1 1 0 100-2H7z" clipRule="evenodd" />
              </svg>
            </div>
            <div>
              <p className="text-base font-extrabold text-gray-900 leading-none">InvoiceKit</p>
              <p className="text-[10px] text-gray-400 leading-none mt-0.5">Free Invoice Generator</p>
            </div>
          </div>

          {/* Controls */}
          <div className="flex items-center gap-2 sm:gap-3 flex-wrap justify-end">
            <CurrencySelector
              value={data.currency}
              onChange={(c: Currency) => setData((p) => ({ ...p, currency: c }))}
            />
            <button
              onClick={handleCopy}
              title="Copy summary"
              className="hidden sm:flex items-center gap-1.5 rounded-lg border border-gray-300 px-3 py-2 text-xs font-medium text-gray-700 hover:bg-gray-50 transition active:scale-95"
            >
              {copied
                ? <CheckIcon className="h-3.5 w-3.5 text-green-500" />
                : <ClipboardIcon className="h-3.5 w-3.5" />}
              {copied ? "Copied!" : "Copy"}
            </button>
            <button
              onClick={handlePrint}
              title="Print invoice"
              className="hidden sm:flex items-center gap-1.5 rounded-lg border border-gray-300 px-3 py-2 text-xs font-medium text-gray-700 hover:bg-gray-50 transition active:scale-95"
            >
              <PrinterIcon className="h-3.5 w-3.5" />
              Print
            </button>
            <button
              onClick={handleDownloadPDF}
              disabled={pdfLoading}
              className="flex items-center gap-1.5 rounded-lg bg-indigo-600 px-4 py-2 text-xs font-semibold text-white shadow-sm hover:bg-indigo-700 transition active:scale-95 disabled:opacity-60"
            >
              {pdfLoading
                ? <SpinnerIcon className="h-3.5 w-3.5" />
                : <DownloadIcon className="h-3.5 w-3.5" />}
              {pdfLoading ? "Generating…" : "Download PDF"}
            </button>
          </div>
        </div>
      </header>

      {/* ── Main ── */}
      <main className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8">

        {/* Mobile Tab Bar */}
        <div className="flex rounded-xl border border-gray-200 bg-white p-1 mb-6 shadow-sm lg:hidden">
          <button
            onClick={() => setActiveTab("form")}
            className={`flex-1 rounded-lg py-2.5 text-sm font-semibold transition ${
              activeTab === "form"
                ? "bg-indigo-600 text-white shadow"
                : "text-gray-600 hover:text-gray-900"
            }`}
          >
            Edit Invoice
          </button>
          <button
            onClick={handlePreview}
            className={`flex-1 rounded-lg py-2.5 text-sm font-semibold transition flex items-center justify-center gap-1.5 ${
              activeTab === "preview"
                ? "bg-indigo-600 text-white shadow"
                : "text-gray-600 hover:text-gray-900"
            }`}
          >
            <EyeIcon className="h-4 w-4" />
            Preview
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-start">

          {/* ── Left: Form ── */}
          <div className={activeTab === "preview" ? "hidden lg:block" : "block"}>
            <div className="space-y-5">

              <InvoiceForm data={data} errors={errors} onChange={handleChange} />

              {/* Line Items */}
              <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm space-y-4">
                <h2 className="text-base font-bold text-gray-800 flex items-center gap-2">
                  <span className="h-1 w-4 rounded-full bg-indigo-500 inline-block" />
                  Line Items
                </h2>
                <LineItems
                  items={data.items}
                  currency={data.currency}
                  onAdd={handleAddItem}
                  onRemove={handleRemoveItem}
                  onChange={handleItemChange}
                  errors={errors}
                />
              </div>

              {/* Totals Card */}
              <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
                <h2 className="text-base font-bold text-gray-800 flex items-center gap-2 mb-4">
                  <span className="h-1 w-4 rounded-full bg-indigo-500 inline-block" />
                  Summary
                </h2>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between text-gray-600">
                    <span>Subtotal</span>
                    <span className="font-medium text-gray-800" suppressHydrationWarning>{fmt(subtotal)}</span>
                  </div>
                  <div className="flex justify-between text-gray-600">
                    <span>GST / Tax ({data.taxRate}%)</span>
                    <span className="font-medium text-gray-800" suppressHydrationWarning>{fmt(taxAmount)}</span>
                  </div>
                  <div className="border-t border-gray-200 pt-3 flex justify-between font-extrabold text-indigo-700 text-base">
                    <span>Total Due</span>
                    <span suppressHydrationWarning>{fmt(grandTotal)}</span>
                  </div>
                </div>
              </div>

              {/* Mobile-only action buttons */}
              <div className="flex gap-3 sm:hidden">
                <button
                  onClick={handleCopy}
                  className="flex-1 flex items-center justify-center gap-2 rounded-xl border border-gray-300 py-3 text-sm font-medium text-gray-700 hover:bg-gray-50 transition"
                >
                  {copied
                    ? <CheckIcon className="h-4 w-4 text-green-500" />
                    : <ClipboardIcon className="h-4 w-4" />}
                  Copy
                </button>
                <button
                  onClick={handlePrint}
                  className="flex-1 flex items-center justify-center gap-2 rounded-xl border border-gray-300 py-3 text-sm font-medium text-gray-700 hover:bg-gray-50 transition"
                >
                  <PrinterIcon className="h-4 w-4" />
                  Print
                </button>
              </div>
            </div>
          </div>

          {/* ── Right: Live Preview ── */}
          <div className={`${activeTab === "form" ? "hidden lg:block" : "block"} lg:sticky lg:top-24`}>
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-base font-bold text-gray-800">Live Preview</h2>
              <span className="text-xs text-gray-400">Updates as you type</span>
            </div>
            <div ref={printRef} className="print-area">
              <InvoicePreview data={data} previewId={PREVIEW_ID} />
            </div>
          </div>
        </div>
      </main>

      {/* ── Toast ── */}
      {toast && (
        <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50">
          <div className="rounded-xl bg-gray-900 px-5 py-3 text-sm font-medium text-white shadow-xl whitespace-nowrap">
            {toast}
          </div>
        </div>
      )}

      <Footer />
    </div>
  );
}
