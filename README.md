# Finance Dashboard UI – Zorvyn Assignment

A clean, interactive finance dashboard built with React to demonstrate UI design, component structure, and frontend data handling.

## ✨ Overview
This dashboard helps users:
- View a high‑level financial summary
- Explore transactions with filters, sorting, and search
- Understand spending patterns with simple visualizations
- Switch roles (Viewer/Admin) to simulate role‑based UI behavior
- Read quick insights generated from the data

## ✅ Features (mapped to requirements)

### 1) Dashboard Overview
- Summary cards: **Total Balance**, **Income**, **Expenses**
- Time-based visualization: **Balance Trend (last 6 months)**
- Categorical visualization: **Spending Breakdown by category**

### 2) Transactions Section
- Table listing Date, Amount, Category, Type
- **Search**, **Filter by type/category**, **Sort**
- Clear filters
- **Empty state** when no results

### 3) Basic Role‑Based UI
- **Viewer:** read-only
- **Admin:** can add, edit, and delete transactions
- Role toggle in the top‑right

### 4) Insights Section
- Highest spending category
- Monthly comparison
- Savings rate

### 5) State Management
- Managed using React state + derived state via `useMemo`
- Transactions, filters, role, and theme are stateful
- Uses **localStorage** for persistence

### 6) UI & UX
- Responsive layout (desktop → mobile)
- Clean cards, readable typography, clear labels
- Light/Dark mode toggle
- Handles empty/no data cases gracefully

## 🧠 Tech Stack
- React (Vite)
- Vanilla CSS (custom design system)

## 📦 Setup Instructions

```bash
npm install
npm run dev
```

## 🧪 How to Use

1. Use the **Role** dropdown (top right).
2. Switch to **Admin** to add/edit/delete transactions.
3. Use **Search**, **Filters**, and **Sort** to explore data.
4. Toggle **Dark mode** for theme switch.

## 📁 Project Notes
- Transactions are stored in `localStorage`
- Charts are created using lightweight HTML/SVG (no external chart library)
- All data is mock/static, no backend required

## 📌 Assumptions & Decisions
- Currency shown in INR for realistic Indian financial context
- Charts prioritize clarity over complexity (simple, readable visual cues)

---

**Built for Zorvyn Finance Dashboard UI Assessment**