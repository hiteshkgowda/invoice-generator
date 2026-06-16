"use client";

import { InvoiceData, ValidationErrors } from "@/types/invoice";

interface SectionProps {
  title: string;
  children: React.ReactNode;
}

function Section({ title, children }: SectionProps) {
  return (
    <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm space-y-4">
      <h2 className="text-base font-bold text-gray-800 flex items-center gap-2">
        <span className="h-1 w-4 rounded-full bg-indigo-500 inline-block" />
        {title}
      </h2>
      {children}
    </div>
  );
}

interface FieldProps {
  label: string;
  error?: string;
  children: React.ReactNode;
}

function Field({ label, error, children }: FieldProps) {
  return (
    <div>
      <label className="mb-1 block text-xs font-semibold uppercase tracking-wider text-gray-500">
        {label}
      </label>
      {children}
      {error && <p className="mt-1 text-xs text-red-500">{error}</p>}
    </div>
  );
}

const inputClass = (hasError?: boolean) =>
  `w-full rounded-lg border px-3 py-2.5 text-sm text-gray-800 placeholder-gray-400 transition focus:outline-none focus:ring-2 ${
    hasError
      ? "border-red-400 focus:border-red-400 focus:ring-red-200"
      : "border-gray-300 focus:border-indigo-500 focus:ring-indigo-200"
  }`;

interface Props {
  data: InvoiceData;
  errors: ValidationErrors;
  onChange: (path: string, value: string | number) => void;
}

export default function InvoiceForm({ data, errors, onChange }: Props) {
  return (
    <div className="space-y-5">
      {/* Business Details */}
      <Section title="Your Business">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Field label="Business Name" error={errors["business.name"]}>
            <input
              type="text"
              placeholder="Acme Corp"
              value={data.business.name}
              onChange={(e) => onChange("business.name", e.target.value)}
              className={inputClass(!!errors["business.name"])}
            />
          </Field>
          <Field label="Business Email" error={errors["business.email"]}>
            <input
              type="email"
              placeholder="hello@acme.com"
              value={data.business.email}
              onChange={(e) => onChange("business.email", e.target.value)}
              className={inputClass(!!errors["business.email"])}
            />
          </Field>
          <Field label="Phone" error={errors["business.phone"]}>
            <input
              type="tel"
              placeholder="+91 98765 43210"
              value={data.business.phone}
              onChange={(e) => onChange("business.phone", e.target.value)}
              className={inputClass(!!errors["business.phone"])}
            />
          </Field>
          <Field label="Business Address" error={errors["business.address"]}>
            <textarea
              rows={2}
              placeholder="123 Main Street, City, State 560001"
              value={data.business.address}
              onChange={(e) => onChange("business.address", e.target.value)}
              className={inputClass(!!errors["business.address"]) + " resize-none"}
            />
          </Field>
        </div>
      </Section>

      {/* Client Details */}
      <Section title="Client Details">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Field label="Client Name" error={errors["client.name"]}>
            <input
              type="text"
              placeholder="John Smith"
              value={data.client.name}
              onChange={(e) => onChange("client.name", e.target.value)}
              className={inputClass(!!errors["client.name"])}
            />
          </Field>
          <Field label="Company" error={errors["client.company"]}>
            <input
              type="text"
              placeholder="Client Co. Ltd."
              value={data.client.company}
              onChange={(e) => onChange("client.company", e.target.value)}
              className={inputClass(!!errors["client.company"])}
            />
          </Field>
          <Field label="Client Email" error={errors["client.email"]}>
            <input
              type="email"
              placeholder="john@clientco.com"
              value={data.client.email}
              onChange={(e) => onChange("client.email", e.target.value)}
              className={inputClass(!!errors["client.email"])}
            />
          </Field>
          <Field label="Client Address" error={errors["client.address"]}>
            <textarea
              rows={2}
              placeholder="456 Client Road, City, State 560002"
              value={data.client.address}
              onChange={(e) => onChange("client.address", e.target.value)}
              className={inputClass(!!errors["client.address"]) + " resize-none"}
            />
          </Field>
        </div>
      </Section>

      {/* Invoice Info */}
      <Section title="Invoice Information">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <Field label="Invoice Number" error={errors["info.number"]}>
            <input
              type="text"
              placeholder="INV-2024-0001"
              value={data.info.number}
              onChange={(e) => onChange("info.number", e.target.value)}
              className={inputClass(!!errors["info.number"])}
            />
          </Field>
          <Field label="Invoice Date" error={errors["info.date"]}>
            <input
              type="date"
              value={data.info.date}
              onChange={(e) => onChange("info.date", e.target.value)}
              className={inputClass(!!errors["info.date"])}
            />
          </Field>
          <Field label="Due Date" error={errors["info.dueDate"]}>
            <input
              type="date"
              value={data.info.dueDate}
              onChange={(e) => onChange("info.dueDate", e.target.value)}
              className={inputClass(!!errors["info.dueDate"])}
            />
          </Field>
        </div>
      </Section>

      {/* Tax */}
      <Section title="GST / Tax">
        <div className="max-w-xs">
          <Field label="Tax Rate (%)" error={errors["taxRate"]}>
            <div className="relative">
              <input
                type="number"
                min="0"
                max="100"
                step="0.5"
                placeholder="18"
                value={data.taxRate || ""}
                onChange={(e) => onChange("taxRate", parseFloat(e.target.value) || 0)}
                className={inputClass(!!errors["taxRate"]) + " pr-8"}
              />
              <span className="absolute right-3 top-1/2 -translate-y-1/2 text-sm text-gray-400 font-medium">
                %
              </span>
            </div>
          </Field>
        </div>
      </Section>

      {/* Notes */}
      <Section title="Notes (Optional)">
        <textarea
          rows={3}
          placeholder="Payment terms, bank details, thank-you message..."
          value={data.notes}
          onChange={(e) => onChange("notes", e.target.value)}
          className={inputClass() + " resize-none"}
        />
      </Section>
    </div>
  );
}
