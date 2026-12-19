<<<<<<< HEAD
# AlcottCRM — Customer Relationship Management System

**Internship Task ID:** `WD-CRM-001`  
**Organization:** Data Alcott Systems (`www.dataalcott.com`)  
**Domain:** Customer Relationship Management (CRM) — Frontend Web Application

A complete, responsive, zero-backend Customer Relationship Management (CRM) web application built with **HTML5**, **CSS3**, **Vanilla JavaScript**, **Browser LocalStorage**, **Chart.js**, and **Font Awesome**.

---

## Features

### Core Features
- **Dashboard with Live Statistics**: Real-time KPI cards (Total, Active & Inactive Customers, Total & Converted Leads, Total Interactions, Conversion Rate), Activity Summary, and Recent Customer Activities.
- **Customer Management**: Full CRUD (Add, Edit, Delete), instant search, status filtering, sorting, pagination, form validation, duplicate email prevention, and cascading interaction cleanup.
- **Customer Detail View**: Dedicated profile page with contact/company details, account notes, and a chronological interaction history timeline.
- **Interaction / Activity Log**: Track **Phone Calls**, **Emails**, and **Meetings** with type filter pills, search, edit, and delete support.
- **Lead Management**: Sales pipeline stage strip (New, Contacted, Qualified, Converted, Lost), deal values, source/status filters, CRUD, and **One-Click Convert Qualified Lead to Customer** (with duplicate conversion & email checks).
- **User Management (Simulated Auth)**: Login, Registration, Logout, Profile Editor, Role Permissions Matrix, and Admin User Directory.
- **Settings**: Light/Dark theme persistence, storage record summary, Restore Demo Dataset, and Clear All Demo Data.
- **Responsive Design**: Collapsible desktop sidebar, mobile hamburger navigation drawer, and responsive tables/grids for desktop, tablet, and mobile screens.

### Bonus Features
- **Data Visualization**: 6-month Customer Growth line chart and Lead Status doughnut chart powered by **Chart.js** (theme-aware).
- **Report Generation (CSV / Excel & Print / PDF)**: 5 filterable reports (Customer Summary, Active vs Inactive, Lead Status, Converted Leads, Activity Report) with date range filtering, CSV download, and print-friendly A4 stylesheet (`css/print.css`).
- **Export / Import Backup (JSON)**: Full client-side JSON backup export and validated JSON restore in **Settings**.
- **Email Simulation**: Built-in **Simulate Email** composer accessible from the Interactions page and Customer Detail view that logs sent messages directly to the customer's timeline.
- **Role-Based Access Control (Simulated)**: Admin, Manager, and Agent roles with UI-level permissions.
- **Dark Mode Toggle**: Instant Light/Dark mode switch persisted in `LocalStorage`.

---

## Demo Credentials (Simulated Auth)

> **Notice:** Authentication and role permissions are simulated locally in browser `LocalStorage` for demonstration purposes. Do not enter real passwords; this is not secure production authentication.

| Role | Email | Password | Capabilities |
| :--- | :--- | :--- | :--- |
| **Admin** | `admin@alcott.com` | `admin123` | Full access, user role management, CSV/JSON exports, JSON import, delete records, clear/restore demo data |
| **Manager** | `manager@alcott.com` | `manager123` | Manage customers/leads/interactions, delete records, CSV/JSON exports |
| **Agent** | `agent@alcott.com` | `agent123` | View & add/edit customers/leads/interactions, simulate emails, convert qualified leads |

---

## Tech Stack
- **HTML5**: Semantic structure, accessible forms, modals, and views.
- **CSS3**: Custom properties (CSS variables), Flexbox/Grid layouts, responsive media queries, Light/Dark theme tokens, and print stylesheet.
- **JavaScript (ES6+)**: Modular IIFE architecture with zero external build tools.
- **Chart.js 4.4.7** (CDN): Interactive line and doughnut charts.
- **Font Awesome 6.5.2** (CDN): Clean UI iconography.
- **LocalStorage**: Zero-backend client-side persistence.

---

## Project Structure

```text
alcott-crm/
├── index.html          # Main SPA shell, all 8 views, and reusable modals
├── css/
│   ├── styles.css      # Core design system, themes, responsive layouts
│   └── print.css       # Print / PDF stylesheet for reports
├── js/
│   ├── data.js         # Default demo dataset generators
│   ├── storage.js      # LocalStorage CRUD, search, JSON export/import
│   ├── ui.js           # Escaping, formatters, toasts, modals, CSV export
│   ├── auth.js         # Simulated auth, registration, RBAC, user directory
│   ├── dashboard.js    # KPIs, Chart.js charts, recent activities
│   ├── customers.js    # Customer table, pagination, CRUD, detail view
│   ├── interactions.js # Activity timeline CRUD & simulated email composer
│   ├── leads.js        # Lead pipeline, CRUD, lead-to-customer conversion
│   ├── reports.js      # 5 filterable reports, CSV export, print trigger
│   ├── settings.js     # Theme toggle, JSON backup/restore, data reset
│   └── app.js          # App bootstrap, view router, navigation, global search
├── PROJECT_REPORT.md   # 1–2 page internship submission report
└── README.md           # Project documentation
```

---

## How to Run Locally
1. Clone or download this repository.
2. Open the `alcott-crm` folder in **Visual Studio Code**.
3. Right-click `index.html` and select **Open with Live Server** (or open `index.html` directly in a modern browser).
4. Click any demo credential card on the login screen to sign in, or register a new simulated account.

---

## Deployment (GitHub Pages / Netlify / Vercel)
This is a static frontend project — no build step or server is required:
- **GitHub Pages**: Push to a public GitHub repo → **Settings** → **Pages** → select `main` branch and `/ (root)` → **Save**.
- **Netlify**: Drag and drop the `alcott-crm` folder into Netlify Drop, or connect the GitHub repository with an empty build command and publish directory `.`.
- **Vercel**: Import the GitHub repository as a static site (Framework Preset: **Other**).

---

## Screenshots Checklist
Before final submission, capture and add screenshots to a `screenshots/` folder:
1. Login / Register Screen
2. Dashboard Overview (Light Mode)
3. Dashboard Overview (Dark Mode)
4. Customer Management List (Search & Filter)
5. Add / Edit Customer Modal
6. Customer Detail View with Interaction Timeline
7. Sales Leads Pipeline & Convert Action
8. Reports & CSV/Print View
9. Mobile Responsive View
=======
# CRS-website-project
>>>>>>> 876942ed8196cccdb9cc906b2dc24901b08d9f4b
