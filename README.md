# Debonair Salon Management System — Production Guide & Architecture

> **Document Version:** 1.0.0  
> **Last Updated:** November 9, 2026  
> **Status:** 100% Production Ready  

---

## 📌 1. Debonair Codebase Architecture

* **Production Codebase Folder:** `Debonear/`
* **Structure:**
  - `Debonear/frontend/` — React 19 + TypeScript + Vite + Tailwind CSS (Optimized for Safari WebKit & Chrome).
  - `Debonear/backend/` — Node.js + Express 5 + Prisma ORM (MySQL Multi-Branch Engine).
  - `Debonear/scripts/` — Packaging utilities.
* **Key Architecture & Capabilities:**
  - **Signature Theme:** Rose Velvet (`#9D2558`) High-Performance Solid Theme.
  - **Zero GPU Overhead:** Hardware backdrop-filter disabled for 60–120 FPS on iOS and mobile devices.
  - **Cash Custody & Till Isolation:** Branch manager / admin physical drawers are isolated from cashiers and safe vaults.
  - **Fast Static Routing:** Fast route transitions with zero `<Suspense>` spinner flash.
  - **In-Memory Cache:** 10-second backend TTL cache eliminates duplicate concurrent queries.
  - **100% Debonair Branding:** Login, receipts, thermal printouts, PDF statements, and browser metadata.

---

## 🌐 2. Production URLs & Endpoints

| Service | Production Domain / URL |
|---|---|
| **Frontend Web App** | `https://debonear.isywarecloud.com` |
| **Backend API Gateway** | `https://api.debonear.isywarecloud.com/api/v1` |
| **CORS Whitelist** | `https://debonear.isywarecloud.com`, `*.isywarecloud.com` |

---

## ⚙️ 3. Features & Database Schema Scope

1. **Appointments Calendar (ACTIVE):**
   - Appointments management, staff assignment, and queue scheduling fully functional.
2. **Bookings (Bridal / Event Bookings) (REMOVED FOR DEBONAIR):**
   - Debonair ke production MySQL database me `Booking` aur `BookingPayment` tables shamil nahi hain.
   - Is liye Debonair build me se Bookings feature ko frontend menu se hata diya gaya hai aur backend me iske queries bypass kar diye gaye hain taake production DB par `Table 'Booking' doesn't exist` ka koi error na aaye.
   - Agar koi user browser me `/bookings` open kare ga to woh automatically **Appointments Calendar** par redirect ho jata hai.
3. **Core Modules (ACTIVE):**
   - Point of Sale (POS) Billing & Invoices (Thermal & PDF Receipts)
   - Staff Attendance, Leaves & Overtime Management
   - Payroll & Staff Commissions
   - Client CRM & Loyalty Directory
   - Inventory Management, Stock-In & Vendor Khata
   - Financial Balance Sheet, Cash Settlements & Reports

---

## 📦 4. Production Deployment Files (Build Archives)

Production builds directly `Debonear/` se compile ho kar generate hoti hain:

| Archive Name | Approximate Size | Target cPanel Folder |
|---|:---:|---|
| **`frontend-build.zip`** | ~0.95 MB | Frontend Document Root (`public_html` / `debonear.isywarecloud.com`) |
| **`backend-build.zip`** | ~0.38 MB | Backend App Root (`api.debonear.isywarecloud.com`) |

---

## 🛠️ 5. Build Packaging Script

Agar mustaqbil (future) me dobara build banani ho, to `Debonear` directory se yeh PowerShell script run karein:

```powershell
cd Debonear
powershell -ExecutionPolicy Bypass -File scripts\package-build.ps1
```

Yeh script automated checks perform karta hai:
1. `Debonear/frontend` ko production API URL (`https://api.debonear.isywarecloud.com/api/v1`) ke sath build karta hai.
2. Verify karta hai ke bundle me `.htaccess` mojood hai (Apache HTML5 route support).
3. Backend runtime ko stage karta hai (local `.env` aur `node_modules` ko exclude karta hai taake live server credentials safe rahein).
4. Final `frontend-build.zip` aur `backend-build.zip` generate karta hai.

---

## 🚀 6. Step-by-Step cPanel Deployment Guide

1. **Frontend Deploy:**
   - cPanel File Manager me jayein.
   - Domain folder open karein (`debonear.isywarecloud.com` ya `public_html`).
   - `frontend-build.zip` upload karein aur **Extract** karein.
2. **Backend Deploy:**
   - cPanel me backend folder open karein (`api.debonear.isywarecloud.com`).
   - `backend-build.zip` upload karein aur **Extract** karein.
   - *(Note: Server ki existing `.env` file delete ya overwrite nahi hogi).*
   - cPanel me **Setup Node.js App** par jayein aur **Restart** button click karein.
3. **Browser Refresh:**
   - Browser me `https://debonear.isywarecloud.com/` open karein aur `Ctrl + Shift + R` (hard refresh) karein.

---

## ⚡ 7. Chrome & iOS Performance Speedup Architecture

### Google Chrome Slowness Causes & Solutions:
1. **Uncompressed Asset Delivery:** Pehle bina GZIP ke ~2.8MB raw JS aur CSS download ho raha tha. `.htaccess` me `mod_deflate` enable kar diya gaya hai, jis se transfer size **~500KB (80% chota)** ho gaya hai aur page 1 second ke andar load hota hai.
2. **GPU Compositing Lag (Fixed Blur Orbs):** Background me 4 bare fixed elements 700px ke blur filters ke sath the jo scroll par GPU ko continuously recompose kar rahe the. Inhe zero-overhead static CSS radial gradient overlays se replace kar diya gaya hai.
3. **Double Concurrent API Storms:** Header me bell icon aur Dashboard page ek hi millisecond me 36 heavy SQL queries run kar rahe the. Backend me 10-second in-memory server cache (`DASHBOARD_CACHE`) laga diya hai, jis se second request 0ms me instantly return hoti hai. Header polling interval bhi 15s se 45s kar diya gaya hai.

### iOS Safari / iPhone Slowness Causes & Solutions:
1. **Hardware `backdrop-filter: blur()` Overload:** iOS WebKit me `backdrop-filter: blur(20px)` FPS ko 60fps se gira kar 10-15fps par le aata hai. Isay globally disable kar ke lightweight luxury solid/clear alpha backgrounds me convert kar diya gaya hai.
2. **Momentum Touch Scrolling:** Safari ke liye `-webkit-overflow-scrolling: touch;` aur `touch-action: manipulation;` enable kiya gaya hai, jo tap delay ko khatam kar ke smooth native iOS scroll deta hai.
3. **Viewport Width Overflows:** `html, body` aur `AppShell` par `max-w-full overflow-x-hidden` enforce kiya gaya hai taake Safari me rubber-banding aur unnecessary layout reflow na ho.

