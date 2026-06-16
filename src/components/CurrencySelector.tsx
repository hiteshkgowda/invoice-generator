"use client";

import { Currency } from "@/types/invoice";

interface Props {
  value: Currency;
  onChange: (currency: Currency) => void;
}

const CURRENCIES: { value: Currency; label: string; symbol: string }[] = [
  { value: "INR", label: "Indian Rupee", symbol: "₹" },
  { value: "USD", label: "US Dollar", symbol: "$" },
  { value: "EUR", label: "Euro", symbol: "€" },
];

export default function CurrencySelector({ value, onChange }: Props) {
  return (
    <div className="flex items-center gap-2">
      <label className="text-sm font-medium text-gray-700">Currency</label>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value as Currency)}
        className="rounded-lg border border-gray-300 bg-white px-3 py-1.5 text-sm font-medium text-gray-800 shadow-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-200 transition"
      >
        {CURRENCIES.map((c) => (
          <option key={c.value} value={c.value}>
            {c.symbol} {c.value} — {c.label}
          </option>
        ))}
      </select>
    </div>
  );
}
