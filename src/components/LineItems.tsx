"use client";

import { LineItem, Currency } from "@/types/invoice";
import { calculateItemTotal, formatCurrency } from "@/utils/calculations";
import { PlusIcon, TrashIcon } from "./Icons";

interface Props {
  items: LineItem[];
  currency: Currency;
  onAdd: () => void;
  onRemove: (id: string) => void;
  onChange: (id: string, field: keyof LineItem, value: string | number) => void;
  errors: Record<string, string>;
}

export default function LineItems({ items, currency, onAdd, onRemove, onChange, errors }: Props) {
  return (
    <div className="space-y-4">
      {/* Table header — hidden on mobile */}
      <div className="hidden md:grid md:grid-cols-12 gap-3 px-1 text-xs font-semibold uppercase tracking-wider text-gray-500">
        <div className="col-span-5">Description</div>
        <div className="col-span-2 text-right">Qty</div>
        <div className="col-span-2 text-right">Unit Price</div>
        <div className="col-span-2 text-right">Total</div>
        <div className="col-span-1" />
      </div>

      <div className="space-y-3">
        {items.map((item, index) => {
          const total = calculateItemTotal(item.quantity, item.unitPrice);
          return (
            <div
              key={item.id}
              className="grid grid-cols-1 md:grid-cols-12 gap-3 rounded-xl border border-gray-200 bg-gray-50 p-3 md:p-2 md:border-0 md:bg-transparent md:rounded-none md:border-b md:border-gray-100 md:pb-3"
            >
              {/* Description */}
              <div className="md:col-span-5">
                <label className="mb-1 block text-xs font-medium text-gray-500 md:hidden">
                  Description
                </label>
                <input
                  type="text"
                  placeholder="Item description"
                  value={item.description}
                  onChange={(e) => onChange(item.id, "description", e.target.value)}
                  className={`w-full rounded-lg border px-3 py-2 text-sm text-gray-800 placeholder-gray-400 focus:outline-none focus:ring-2 transition ${
                    errors[`item-${index}-description`]
                      ? "border-red-400 focus:ring-red-200"
                      : "border-gray-300 focus:border-indigo-500 focus:ring-indigo-200"
                  }`}
                />
                {errors[`item-${index}-description`] && (
                  <p className="mt-1 text-xs text-red-500">{errors[`item-${index}-description`]}</p>
                )}
              </div>

              {/* Quantity */}
              <div className="md:col-span-2">
                <label className="mb-1 block text-xs font-medium text-gray-500 md:hidden">
                  Quantity
                </label>
                <input
                  type="number"
                  min="1"
                  placeholder="1"
                  value={item.quantity || ""}
                  onChange={(e) => onChange(item.id, "quantity", parseFloat(e.target.value) || 0)}
                  className={`w-full rounded-lg border px-3 py-2 text-sm text-gray-800 placeholder-gray-400 focus:outline-none focus:ring-2 transition md:text-right ${
                    errors[`item-${index}-quantity`]
                      ? "border-red-400 focus:ring-red-200"
                      : "border-gray-300 focus:border-indigo-500 focus:ring-indigo-200"
                  }`}
                />
                {errors[`item-${index}-quantity`] && (
                  <p className="mt-1 text-xs text-red-500">{errors[`item-${index}-quantity`]}</p>
                )}
              </div>

              {/* Unit Price */}
              <div className="md:col-span-2">
                <label className="mb-1 block text-xs font-medium text-gray-500 md:hidden">
                  Unit Price
                </label>
                <input
                  type="number"
                  min="0"
                  step="0.01"
                  placeholder="0.00"
                  value={item.unitPrice || ""}
                  onChange={(e) => onChange(item.id, "unitPrice", parseFloat(e.target.value) || 0)}
                  className={`w-full rounded-lg border px-3 py-2 text-sm text-gray-800 placeholder-gray-400 focus:outline-none focus:ring-2 transition md:text-right ${
                    errors[`item-${index}-unitPrice`]
                      ? "border-red-400 focus:ring-red-200"
                      : "border-gray-300 focus:border-indigo-500 focus:ring-indigo-200"
                  }`}
                />
                {errors[`item-${index}-unitPrice`] && (
                  <p className="mt-1 text-xs text-red-500">{errors[`item-${index}-unitPrice`]}</p>
                )}
              </div>

              {/* Total */}
              <div className="md:col-span-2 flex items-center md:justify-end">
                <span className="text-sm font-semibold text-gray-800" suppressHydrationWarning>
                  {formatCurrency(total, currency)}
                </span>
              </div>

              {/* Remove Button */}
              <div className="md:col-span-1 flex items-center md:justify-end">
                <button
                  type="button"
                  onClick={() => onRemove(item.id)}
                  disabled={items.length === 1}
                  title="Remove item"
                  className="rounded-lg p-1.5 text-gray-400 transition hover:bg-red-50 hover:text-red-500 disabled:cursor-not-allowed disabled:opacity-30"
                >
                  <TrashIcon className="h-4 w-4" />
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Add Item Button */}
      <button
        type="button"
        onClick={onAdd}
        className="flex items-center gap-2 rounded-lg border-2 border-dashed border-indigo-300 px-4 py-2.5 text-sm font-medium text-indigo-600 transition hover:border-indigo-500 hover:bg-indigo-50 active:scale-95"
      >
        <PlusIcon className="h-4 w-4" />
        Add Line Item
      </button>
    </div>
  );
}
