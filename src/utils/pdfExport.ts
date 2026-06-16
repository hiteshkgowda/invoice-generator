import { InvoiceData } from "@/types/invoice";
import { calculateTotals, formatCurrency } from "./calculations";

/**
 * Exports the invoice preview DOM element to a PDF.
 *
 * Uses html-to-image (SVG foreignObject) instead of html2canvas so the browser
 * renders the element natively — oklch/lab CSS colors (Tailwind v4) are handled
 * without any manual conversion or library patching.
 */
export async function exportToPDF(elementId: string, filename: string): Promise<void> {
  const element = document.getElementById(elementId);
  if (!element) throw new Error("Invoice preview element not found");

  const { toPng } = await import("html-to-image");
  const { jsPDF } = await import("jspdf");

  const dataUrl = await toPng(element, {
    pixelRatio: 2,
    backgroundColor: "#ffffff",
  });

  const pdf = new jsPDF({ orientation: "portrait", unit: "mm", format: "a4" });

  const img = new Image();
  img.src = dataUrl;
  await new Promise<void>((res) => { img.onload = () => res(); });

  const pdfWidth = pdf.internal.pageSize.getWidth();
  const pdfHeight = pdf.internal.pageSize.getHeight();
  const ratio = Math.min(pdfWidth / img.naturalWidth, pdfHeight / img.naturalHeight);
  const imgX = (pdfWidth - img.naturalWidth * ratio) / 2;

  pdf.addImage(dataUrl, "PNG", imgX, 0, img.naturalWidth * ratio, img.naturalHeight * ratio);
  pdf.save(filename);
}

/**
 * Generates a plain-text summary of the invoice for clipboard copy.
 */
export function buildInvoiceSummary(data: InvoiceData): string {
  const { subtotal, taxAmount, grandTotal } = calculateTotals(data.items, data.taxRate);
  const fmt = (n: number) => formatCurrency(n, data.currency);

  const lines = [
    `INVOICE ${data.info.number}`,
    `Date: ${data.info.date}   Due: ${data.info.dueDate}`,
    ``,
    `FROM: ${data.business.name}`,
    `${data.business.address}`,
    `${data.business.email}  |  ${data.business.phone}`,
    ``,
    `TO: ${data.client.name}${data.client.company ? ` (${data.client.company})` : ""}`,
    `${data.client.address}`,
    `${data.client.email}`,
    ``,
    `ITEMS:`,
    ...data.items.map(
      (item, i) =>
        `${i + 1}. ${item.description}  ×${item.quantity}  @ ${fmt(item.unitPrice)}  = ${fmt(item.quantity * item.unitPrice)}`
    ),
    ``,
    `Subtotal: ${fmt(subtotal)}`,
    `Tax (${data.taxRate}%): ${fmt(taxAmount)}`,
    `TOTAL: ${fmt(grandTotal)}`,
    data.notes ? `\nNotes: ${data.notes}` : "",
  ];

  return lines.join("\n").trim();
}
