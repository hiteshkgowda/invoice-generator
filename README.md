# InvoiceKit — Free Professional Invoice Generator

A production-ready, client-side invoice generator built with **Next.js 16**, **React 19**, **TypeScript**, and **Tailwind CSS v4**.

No backend. No login. No paid APIs. Everything runs in the browser.

---

## Features

| Feature | Details |
|---|---|
| Business & client details | Name, address, email, phone |
| Invoice metadata | Number, issue date, due date |
| Unlimited line items | Description, quantity, unit price, auto-total |
| GST / Tax | Configurable %, auto-calculates tax amount & grand total |
| Currency selector | INR ₹, USD $, EUR € |
| Live preview | Side-by-side form + preview (updates as you type) |
| PDF download | Rendered via `html2canvas` + `jsPDF` — no server needed |
| Print | Browser print with print-optimised CSS |
| Copy summary | Plain-text invoice summary to clipboard |
| Form validation | Real-time error highlighting |
| Responsive | Full mobile + desktop support |
| "Built for Digital Heroes" | Links to https://digitalheroesco.com |

---

## Customise Footer

Open `src/components/Footer.tsx` and replace the two placeholder values at the top:

```ts
const FULL_NAME = "YOUR_NAME";   // <- your full name
const EMAIL     = "YOUR_EMAIL";  // <- your email address
```

---

## Quick Start

### Prerequisites

- Node.js 18+
- npm 9+

### 1. Install dependencies

```bash
npm install
```

### 2. Run locally (dev mode)

```bash
npm run dev
```

Open http://localhost:3000

### 3. Build for production

```bash
npm run build
npm start
```

---

## Deploy to Vercel (Recommended)

### Option A - GitHub + Vercel (one-click)

**Step 1: Push to GitHub**

```bash
# Inside the invoice-generator folder
git init
git add .
git commit -m "feat: initial invoice generator"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/invoice-generator.git
git push -u origin main
```

**Step 2: Deploy on Vercel**

1. Go to vercel.com -> New Project
2. Click Import next to your invoice-generator repository
3. Leave all settings as defaults - Vercel auto-detects Next.js
4. Click Deploy

Your app will be live at https://invoice-generator-[hash].vercel.app in ~60 seconds.

### Option B - Vercel CLI

```bash
npm i -g vercel
vercel login
vercel --prod
```

---

## Project Structure

```
src/
├── app/
│   ├── layout.tsx          # Root layout, metadata, fonts
│   ├── page.tsx            # Main page - state, logic, layout
│   └── globals.css         # Tailwind + print styles
├── components/
│   ├── InvoiceForm.tsx     # Business/client/info form sections
│   ├── InvoicePreview.tsx  # Rendered invoice (also captured for PDF)
│   ├── LineItems.tsx       # Dynamic line item table
│   ├── CurrencySelector.tsx
│   ├── Footer.tsx          # <- Edit YOUR_NAME / YOUR_EMAIL here
│   └── Icons.tsx           # Inline SVG icons (no dependency)
├── types/
│   └── invoice.ts          # All TypeScript interfaces
└── utils/
    ├── calculations.ts     # Subtotal / tax / grand total logic
    └── pdfExport.ts        # html2canvas + jsPDF export, clipboard summary
```

---

## Tech Stack

- Next.js 16 (App Router, Turbopack)
- React 19
- TypeScript 5
- Tailwind CSS v4
- html2canvas - DOM to canvas for PDF
- jsPDF - canvas to downloadable PDF
- Inter - Google Font via next/font

---

## License

MIT - free to use, modify, and deploy.
