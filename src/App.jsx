import { useEffect, useMemo, useState } from "react";
import "./App.css";

const seedTransactions = [
  {
    id: "tx-001",
    date: "2026-03-28",
    description: "Salary - March",
    category: "Salary",
    type: "income",
    amount: 92000,
  },
  {
    id: "tx-002",
    date: "2026-03-26",
    description: "Apartment Rent",
    category: "Rent",
    type: "expense",
    amount: 28000,
  },
  {
    id: "tx-003",
    date: "2026-03-24",
    description: "Grocery Run",
    category: "Groceries",
    type: "expense",
    amount: 4200,
  },
  {
    id: "tx-004",
    date: "2026-03-20",
    description: "Freelance Project",
    category: "Freelance",
    type: "income",
    amount: 18000,
  },
  {
    id: "tx-005",
    date: "2026-03-18",
    description: "Metro & Ride Share",
    category: "Transport",
    type: "expense",
    amount: 1800,
  },
  {
    id: "tx-006",
    date: "2026-02-27",
    description: "Salary - February",
    category: "Salary",
    type: "income",
    amount: 91000,
  },
  {
    id: "tx-007",
    date: "2026-02-21",
    description: "Streaming Subscriptions",
    category: "Subscriptions",
    type: "expense",
    amount: 1200,
  },
  {
    id: "tx-008",
    date: "2026-02-13",
    description: "Dining with Friends",
    category: "Dining",
    type: "expense",
    amount: 2600,
  },
  {
    id: "tx-009",
    date: "2026-02-10",
    description: "Health Checkup",
    category: "Healthcare",
    type: "expense",
    amount: 3500,
  },
  {
    id: "tx-010",
    date: "2026-01-31",
    description: "Salary - January",
    category: "Salary",
    type: "income",
    amount: 90000,
  },
  {
    id: "tx-011",
    date: "2026-01-20",
    description: "Weekend Trip",
    category: "Travel",
    type: "expense",
    amount: 12000,
  },
  {
    id: "tx-012",
    date: "2026-01-12",
    description: "Online Course",
    category: "Education",
    type: "expense",
    amount: 6000,
  },
];

const incomeCategories = [
  "Salary",
  "Bonus",
  "Freelance",
  "Interest",
  "Investment",
];
const expenseCategories = [
  "Rent",
  "Groceries",
  "Transport",
  "Utilities",
  "Entertainment",
  "Healthcare",
  "Dining",
  "Travel",
  "Education",
  "Subscriptions",
];

const currencyFormatter = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  maximumFractionDigits: 0,
});

const formatCurrency = (value) => currencyFormatter.format(value);

const formatDate = (value) =>
  new Date(value).toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });

const getMonthKey = (date) => `${date.getFullYear()}-${date.getMonth()}`;

const buildMonthLabel = (date) =>
  date.toLocaleString("en-US", { month: "short" });

function App() {
  const [transactions, setTransactions] = useState(() => {
    const stored = localStorage.getItem("transactions");
    if (!stored) return seedTransactions;
    try {
      return JSON.parse(stored);
    } catch {
      return seedTransactions;
    }
  });
  const [role, setRole] = useState(
    () => localStorage.getItem("role") || "viewer",
  );
  const [theme, setTheme] = useState(
    () => localStorage.getItem("theme") || "light",
  );
  const [filters, setFilters] = useState({
    type: "all",
    category: "all",
    search: "",
    sort: "newest",
  });
  const [formData, setFormData] = useState({
    date: "",
    description: "",
    category: "",
    type: "expense",
    amount: "",
  });
  const [editingId, setEditingId] = useState(null);

  useEffect(() => {
    localStorage.setItem("transactions", JSON.stringify(transactions));
  }, [transactions]);

  useEffect(() => {
    localStorage.setItem("role", role);
  }, [role]);

  useEffect(() => {
    localStorage.setItem("theme", theme);
    document.body.dataset.theme = theme;
  }, [theme]);

  const isAdmin = role === "admin";

  const summary = useMemo(() => {
    const totals = transactions.reduce(
      (acc, transaction) => {
        if (transaction.type === "income") {
          acc.income += transaction.amount;
        } else {
          acc.expense += transaction.amount;
        }
        return acc;
      },
      { income: 0, expense: 0 },
    );
    return {
      income: totals.income,
      expense: totals.expense,
      balance: totals.income - totals.expense,
    };
  }, [transactions]);

  const categoryOptions = useMemo(() => {
    const set = new Set(transactions.map((item) => item.category));
    const merged = [
      ...new Set([...incomeCategories, ...expenseCategories, ...set]),
    ];
    return merged.sort();
  }, [transactions]);

  const filteredTransactions = useMemo(() => {
    const base = transactions.filter((transaction) => {
      const matchesType =
        filters.type === "all" || transaction.type === filters.type;
      const matchesCategory =
        filters.category === "all" || transaction.category === filters.category;
      const query = filters.search.trim().toLowerCase();
      const matchesSearch =
        !query ||
        transaction.description.toLowerCase().includes(query) ||
        transaction.category.toLowerCase().includes(query);
      return matchesType && matchesCategory && matchesSearch;
    });

    const sorted = [...base];
    switch (filters.sort) {
      case "oldest":
        sorted.sort((a, b) => new Date(a.date) - new Date(b.date));
        break;
      case "amount-desc":
        sorted.sort((a, b) => b.amount - a.amount);
        break;
      case "amount-asc":
        sorted.sort((a, b) => a.amount - b.amount);
        break;
      default:
        sorted.sort((a, b) => new Date(b.date) - new Date(a.date));
    }
    return sorted;
  }, [filters, transactions]);

  const trendData = useMemo(() => {
    const now = new Date();
    const months = [];
    const monthMap = new Map();

    for (let i = 5; i >= 0; i -= 1) {
      const date = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const key = getMonthKey(date);
      months.push({ key, label: buildMonthLabel(date) });
      monthMap.set(key, 0);
    }

    transactions.forEach((transaction) => {
      const key = getMonthKey(new Date(transaction.date));
      if (monthMap.has(key)) {
        const value =
          transaction.type === "income"
            ? transaction.amount
            : -transaction.amount;
        monthMap.set(key, monthMap.get(key) + value);
      }
    });

    let running = 0;
    return months.map((month) => {
      running += monthMap.get(month.key) || 0;
      return {
        label: month.label,
        value: running,
      };
    });
  }, [transactions]);

  const spendingBreakdown = useMemo(() => {
    const totals = transactions
      .filter((transaction) => transaction.type === "expense")
      .reduce((acc, transaction) => {
        acc[transaction.category] =
          (acc[transaction.category] || 0) + transaction.amount;
        return acc;
      }, {});

    const entries = Object.entries(totals)
      .map(([category, amount]) => ({ category, amount }))
      .sort((a, b) => b.amount - a.amount);

    const totalExpense = entries.reduce((acc, item) => acc + item.amount, 0);

    return entries.map((item) => ({
      ...item,
      percent: totalExpense
        ? Math.round((item.amount / totalExpense) * 100)
        : 0,
    }));
  }, [transactions]);

  const insights = useMemo(() => {
    const expenseByCategory = spendingBreakdown[0];
    const now = new Date();
    const currentKey = getMonthKey(now);
    const prevKey = getMonthKey(
      new Date(now.getFullYear(), now.getMonth() - 1, 1),
    );

    const monthlyExpense = transactions.reduce((acc, transaction) => {
      if (transaction.type === "expense") {
        const key = getMonthKey(new Date(transaction.date));
        acc[key] = (acc[key] || 0) + transaction.amount;
      }
      return acc;
    }, {});

    const current = monthlyExpense[currentKey] || 0;
    const previous = monthlyExpense[prevKey] || 0;
    const difference = previous
      ? Math.round(((current - previous) / previous) * 100)
      : 0;

    const savingsRate = summary.income
      ? Math.max(
          Math.round(
            ((summary.income - summary.expense) / summary.income) * 100,
          ),
          0,
        )
      : 0;

    return {
      highestCategory: expenseByCategory,
      monthlyComparison: {
        current,
        previous,
        difference,
      },
      savingsRate,
    };
  }, [spendingBreakdown, summary, transactions]);

  const trendMax = Math.max(...trendData.map((item) => item.value), 1);
  const trendMin = Math.min(...trendData.map((item) => item.value), 0);
  const trendRange = Math.max(trendMax - trendMin, 1);

  const trendPoints = trendData
    .map((item, index) => {
      const x = (index / (trendData.length - 1)) * 100;
      const y = 100 - ((item.value - trendMin) / trendRange) * 100;
      return `${x},${y}`;
    })
    .join(" ");

  const handleFormChange = (field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    if (!isAdmin) return;

    const amount = Number(formData.amount);
    if (
      !formData.description ||
      !formData.date ||
      !formData.category ||
      Number.isNaN(amount)
    ) {
      return;
    }

    if (editingId) {
      setTransactions((prev) =>
        prev.map((transaction) =>
          transaction.id === editingId
            ? {
                ...transaction,
                ...formData,
                amount,
              }
            : transaction,
        ),
      );
    } else {
      const newTransaction = {
        id: `tx-${Date.now()}`,
        ...formData,
        amount,
      };
      setTransactions((prev) => [newTransaction, ...prev]);
    }

    setFormData({
      date: "",
      description: "",
      category: "",
      type: "expense",
      amount: "",
    });
    setEditingId(null);
  };

  const handleEdit = (transaction) => {
    setEditingId(transaction.id);
    setFormData({
      date: transaction.date,
      description: transaction.description,
      category: transaction.category,
      type: transaction.type,
      amount: transaction.amount,
    });
  };

  const handleDelete = (transactionId) => {
    setTransactions((prev) =>
      prev.filter((transaction) => transaction.id !== transactionId),
    );
  };

  const handleClearFilters = () => {
    setFilters({
      type: "all",
      category: "all",
      search: "",
      sort: "newest",
    });
  };

  const formCategories =
    formData.type === "income" ? incomeCategories : expenseCategories;

  return (
    <div className="app">
      <header className="topbar">
        <div className="brand">
          <div className="logo">Z</div>
          <div>
            <p className="eyebrow">Assignment Portal · Finance Dashboard</p>
            <h1>Financial Overview</h1>
          </div>
        </div>
        <div className="top-actions">
          <div className="select-group">
            <label htmlFor="role">Role</label>
            <select
              id="role"
              className="select-control"
              value={role}
              onChange={(event) => setRole(event.target.value)}
            >
              <option value="viewer">Viewer</option>
              <option value="admin">Admin</option>
            </select>
          </div>
          <button
            type="button"
            className={`theme-toggle ${theme === "dark" ? "is-dark" : ""}`}
            onClick={() =>
              setTheme((prev) => (prev === "light" ? "dark" : "light"))
            }
            aria-pressed={theme === "dark"}
          >
            <span className="toggle-track">
              <span className="toggle-thumb" />
            </span>
            <span className="toggle-label">
              {theme === "light" ? "Light mode" : "Dark mode"}
            </span>
          </button>
        </div>
      </header>

      <section className="summary-grid">
        <div className="card">
          <p className="card-title">Total Balance</p>
          <h2>{formatCurrency(summary.balance)}</h2>
          <p className="muted">Updated with latest transactions</p>
        </div>
        <div className="card">
          <p className="card-title">Total Income</p>
          <h2>{formatCurrency(summary.income)}</h2>
          <p className="muted">YTD income recorded</p>
        </div>
        <div className="card">
          <p className="card-title">Total Expenses</p>
          <h2>{formatCurrency(summary.expense)}</h2>
          <p className="muted">YTD expenses recorded</p>
        </div>
      </section>

      <section className="visuals-grid">
        <div className="card chart-card">
          <div className="card-header">
            <div>
              <h2>Balance Trend</h2>
              <p className="muted">
                Cumulative net balance for the last 6 months
              </p>
            </div>
            <span className="chip">Monthly net</span>
          </div>
          <div className="trend-wrapper">
            <svg viewBox="0 0 100 100" className="trend-chart">
              <polyline points={trendPoints} className="trend-line" />
              <line x1="0" y1="100" x2="100" y2="100" className="trend-axis" />
            </svg>
          </div>
          <div className="trend-labels">
            {trendData.map((item) => (
              <div key={item.label} className="trend-label">
                <span>{item.label}</span>
                <strong>{formatCurrency(item.value)}</strong>
              </div>
            ))}
          </div>
        </div>

        <div className="card chart-card">
          <div className="card-header">
            <div>
              <h2>Spending Breakdown</h2>
              <p className="muted">Top expense categories this year</p>
            </div>
            <span className="chip">Expenses</span>
          </div>
          <div className="breakdown-list">
            {spendingBreakdown.length === 0 ? (
              <p className="empty">No expense data yet.</p>
            ) : (
              spendingBreakdown.map((item) => (
                <div key={item.category} className="breakdown-item">
                  <div className="breakdown-info">
                    <span>{item.category}</span>
                    <strong>{formatCurrency(item.amount)}</strong>
                  </div>
                  <div className="breakdown-bar">
                    <span style={{ width: `${item.percent}%` }} />
                  </div>
                  <span className="breakdown-percent">{item.percent}%</span>
                </div>
              ))
            )}
          </div>
        </div>
      </section>

      <section className="card transactions-section">
        <div className="card-header">
          <div>
            <h2>Transactions</h2>
            <p className="muted">Review, filter, and manage your activity</p>
          </div>
          <button
            type="button"
            className="ghost-button"
            onClick={handleClearFilters}
          >
            Clear filters
          </button>
        </div>

        <div className="filters">
          <div className="field">
            <label htmlFor="search">Search</label>
            <input
              id="search"
              type="search"
              placeholder="Search by description or category"
              value={filters.search}
              onChange={(event) =>
                setFilters((prev) => ({ ...prev, search: event.target.value }))
              }
            />
          </div>
          <div className="field">
            <label htmlFor="type">Type</label>
            <select
              id="type"
              value={filters.type}
              onChange={(event) =>
                setFilters((prev) => ({ ...prev, type: event.target.value }))
              }
            >
              <option value="all">All</option>
              <option value="income">Income</option>
              <option value="expense">Expense</option>
            </select>
          </div>
          <div className="field">
            <label htmlFor="category">Category</label>
            <select
              id="category"
              value={filters.category}
              onChange={(event) =>
                setFilters((prev) => ({
                  ...prev,
                  category: event.target.value,
                }))
              }
            >
              <option value="all">All</option>
              {categoryOptions.map((category) => (
                <option key={category} value={category}>
                  {category}
                </option>
              ))}
            </select>
          </div>
          <div className="field">
            <label htmlFor="sort">Sort</label>
            <select
              id="sort"
              value={filters.sort}
              onChange={(event) =>
                setFilters((prev) => ({ ...prev, sort: event.target.value }))
              }
            >
              <option value="newest">Newest first</option>
              <option value="oldest">Oldest first</option>
              <option value="amount-desc">Amount (high → low)</option>
              <option value="amount-asc">Amount (low → high)</option>
            </select>
          </div>
        </div>

        {isAdmin ? (
          <form className="transaction-form" onSubmit={handleSubmit}>
            <div className="form-header">
              <h3>{editingId ? "Edit transaction" : "Add new transaction"}</h3>
              {editingId && (
                <button
                  type="button"
                  className="ghost-button"
                  onClick={() => {
                    setEditingId(null);
                    setFormData({
                      date: "",
                      description: "",
                      category: "",
                      type: "expense",
                      amount: "",
                    });
                  }}
                >
                  Cancel edit
                </button>
              )}
            </div>
            <div className="form-grid">
              <div className="field">
                <label htmlFor="date">Date</label>
                <input
                  id="date"
                  type="date"
                  value={formData.date}
                  onChange={(event) =>
                    handleFormChange("date", event.target.value)
                  }
                />
              </div>
              <div className="field">
                <label htmlFor="description">Description</label>
                <input
                  id="description"
                  type="text"
                  placeholder="Add a note"
                  value={formData.description}
                  onChange={(event) =>
                    handleFormChange("description", event.target.value)
                  }
                />
              </div>
              <div className="field">
                <label htmlFor="type-select">Type</label>
                <select
                  id="type-select"
                  value={formData.type}
                  onChange={(event) =>
                    handleFormChange("type", event.target.value)
                  }
                >
                  <option value="income">Income</option>
                  <option value="expense">Expense</option>
                </select>
              </div>
              <div className="field">
                <label htmlFor="category-select">Category</label>
                <select
                  id="category-select"
                  value={formData.category}
                  onChange={(event) =>
                    handleFormChange("category", event.target.value)
                  }
                >
                  <option value="">Select category</option>
                  {formCategories.map((category) => (
                    <option key={category} value={category}>
                      {category}
                    </option>
                  ))}
                </select>
              </div>
              <div className="field">
                <label htmlFor="amount">Amount</label>
                <input
                  id="amount"
                  type="number"
                  min="0"
                  value={formData.amount}
                  onChange={(event) =>
                    handleFormChange("amount", event.target.value)
                  }
                />
              </div>
              <div className="field submit-field">
                <button type="submit" className="primary-button">
                  {editingId ? "Update transaction" : "Add transaction"}
                </button>
              </div>
            </div>
          </form>
        ) : (
          <div className="role-hint">
            Viewer role is active. Switch to Admin to add or edit transactions.
          </div>
        )}

        <div className="table-wrap">
          {filteredTransactions.length === 0 ? (
            <div className="empty">No transactions match your filters.</div>
          ) : (
            <table className="transactions-table">
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Description</th>
                  <th>Category</th>
                  <th>Type</th>
                  <th className="right">Amount</th>
                  {isAdmin && <th className="right">Actions</th>}
                </tr>
              </thead>
              <tbody>
                {filteredTransactions.map((transaction) => (
                  <tr key={transaction.id}>
                    <td>{formatDate(transaction.date)}</td>
                    <td>{transaction.description}</td>
                    <td>
                      <span className="tag">{transaction.category}</span>
                    </td>
                    <td>
                      <span className={`pill ${transaction.type}`}>
                        {transaction.type}
                      </span>
                    </td>
                    <td
                      className={`right ${
                        transaction.type === "income" ? "positive" : "negative"
                      }`}
                    >
                      {transaction.type === "income" ? "+" : "-"}
                      {formatCurrency(transaction.amount)}
                    </td>
                    {isAdmin && (
                      <td className="right">
                        <button
                          type="button"
                          className="link-button"
                          onClick={() => handleEdit(transaction)}
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          className="link-button danger"
                          onClick={() => handleDelete(transaction.id)}
                        >
                          Delete
                        </button>
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </section>

      <section className="insights-grid">
        <div className="card">
          <p className="card-title">Highest spending category</p>
          <h2>
            {insights.highestCategory
              ? insights.highestCategory.category
              : "No data"}
          </h2>
          <p className="muted">
            {insights.highestCategory
              ? `${formatCurrency(insights.highestCategory.amount)} spent`
              : "Add expense data to unlock insights."}
          </p>
        </div>
        <div className="card">
          <p className="card-title">Monthly expense change</p>
          <h2>
            {insights.monthlyComparison.previous === 0
              ? "—"
              : `${insights.monthlyComparison.difference}%`}
          </h2>
          <p className="muted">
            {insights.monthlyComparison.current === 0
              ? "No expenses recorded for this month."
              : `${formatCurrency(
                  insights.monthlyComparison.current,
                )} this month`}
          </p>
        </div>
        <div className="card">
          <p className="card-title">Savings rate</p>
          <h2>{insights.savingsRate}%</h2>
          <p className="muted">Income remaining after expenses</p>
        </div>
      </section>
    </div>
  );
}

export default App;
