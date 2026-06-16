"use client";

import { InvoiceData } from "@/types/invoice";
import { calculateItemTotal, calculateTotals, formatCurrency } from "@/utils/calculations";

interface Props {
  data: InvoiceData;
  previewId: string;
}

export default function InvoicePreview({ data, previewId }: Props) {
  const { subtotal, taxAmount, grandTotal } = calculateTotals(data.items, data.taxRate);
  const fmt = (n: number) => formatCurrency(n, data.currency);

  const currencySymbol: Record<string, string> = { INR: "₹", USD: "$", EUR: "€" };
  const symbol = currencySymbol[data.currency] || "";

  return (
    <div
      id={previewId}
      className="bg-white rounded-2xl shadow-xl overflow-hidden font-sans"
      style={{ minHeight: 700 }}
    >
      {/* Header Band */}
      <div className="bg-gradient-to-br from-indigo-700 to-indigo-500 px-10 py-8 text-white">
        <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
          {/* Business Info */}
          <div>
            <h1 className="text-2xl font-extrabold tracking-tight">
              {data.business.name || "Your Business Name"}
            </h1>
            <p className="mt-1 text-indigo-200 text-sm whitespace-pre-line">
              {data.business.address || "Business Address"}
            </p>
            {data.business.email && (
              <p className="text-indigo-200 text-sm">{data.business.email}</p>
            )}
            {data.business.phone && (
              <p className="text-indigo-200 text-sm">{data.business.phone}</p>
            )}
          </div>

          {/* Invoice Badge */}
          <div className="text-right">
            <div className="inline-block rounded-xl bg-white/20 backdrop-blur px-5 py-3">
              <p className="text-xs font-semibold uppercase tracking-widest text-indigo-100">
                Invoice
              </p>
              <p className="text-xl font-bold">{data.info.number || "INV-000001"}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Meta Row */}
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 bg-indigo-50 px-10 py-5 border-b border-indigo-100">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-indigo-400">
            Issue Date
          </p>
          <p className="mt-0.5 text-sm font-semibold text-gray-800">
            {data.info.date || "—"}
          </p>
        </div>
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-indigo-400">
            Due Date
          </p>
          <p className="mt-0.5 text-sm font-semibold text-gray-800">
            {data.info.dueDate || "—"}
          </p>
        </div>
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-indigo-400">
            Currency
          </p>
          <p className="mt-0.5 text-sm font-semibold text-gray-800">
            {symbol} {data.currency}
          </p>
        </div>
      </div>

      {/* Bill To */}
      <div className="px-10 py-6 border-b border-gray-100">
        <p className="text-xs font-semibold uppercase tracking-wider text-gray-400 mb-2">
          Bill To
        </p>
        <p className="text-base font-bold text-gray-900">
          {data.client.name || "Client Name"}
        </p>
        {data.client.company && (
          <p className="text-sm text-gray-600">{data.client.company}</p>
        )}
        {data.client.email && (
          <p className="text-sm text-gray-500">{data.client.email}</p>
        )}
        {data.client.address && (
          <p className="text-sm text-gray-500 whitespace-pre-line">{data.client.address}</p>
        )}
      </div>

      {/* Line Items Table */}
      <div className="px-10 py-6">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b-2 border-gray-200 text-xs font-semibold uppercase tracking-wider text-gray-400">
              <th className="pb-3 text-left">Description</th>
              <th className="pb-3 text-right">Qty</th>
              <th className="pb-3 text-right">Unit Price</th>
              <th className="pb-3 text-right">Total</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {data.items.map((item, i) => (
              <tr key={item.id} className={i % 2 === 0 ? "bg-white" : "bg-gray-50/50"}>
                <td className="py-3 pr-4 text-gray-800 font-medium">
                  {item.description || <span className="text-gray-400 italic">No description</span>}
                </td>
                <td className="py-3 text-right text-gray-600">{item.quantity}</td>
                <td className="py-3 text-right text-gray-600" suppressHydrationWarning>{fmt(item.unitPrice)}</td>
                <td className="py-3 text-right font-semibold text-gray-800" suppressHydrationWarning>
                  {fmt(calculateItemTotal(item.quantity, item.unitPrice))}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Totals */}
      <div className="px-10 pb-6">
        <div className="ml-auto max-w-xs space-y-2 rounded-xl bg-gray-50 p-5 border border-gray-100">
          <div className="flex justify-between text-sm text-gray-600">
            <span>Subtotal</span>
            <span className="font-medium text-gray-800" suppressHydrationWarning>{fmt(subtotal)}</span>
          </div>
          <div className="flex justify-between text-sm text-gray-600">
            <span>GST / Tax ({data.taxRate}%)</span>
            <span className="font-medium text-gray-800" suppressHydrationWarning>{fmt(taxAmount)}</span>
          </div>
          <div className="border-t border-gray-200 pt-2 flex justify-between text-base font-extrabold text-indigo-700">
            <span>Total Due</span>
            <span suppressHydrationWarning>{fmt(grandTotal)}</span>
          </div>
        </div>
      </div>

      {/* Notes */}
      {data.notes && (
        <div className="px-10 pb-6">
          <p className="text-xs font-semibold uppercase tracking-wider text-gray-400 mb-1">
            Notes
          </p>
          <p className="text-sm text-gray-600 whitespace-pre-line">{data.notes}</p>
        </div>
      )}

      {/* Footer */}
      <div className="border-t border-gray-100 px-10 py-4 text-center text-xs text-gray-400">
        Thank you for your business!
      </div>
    </div>
  );
}
