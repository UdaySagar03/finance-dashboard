import { useState, useEffect } from "react";
import { transactionsData } from "./Data/mockData";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  PieChart,
  Pie,
  Cell,
  Legend,
  CartesianGrid,
  ResponsiveContainer,
} from "recharts";
import "./App.css";

function App() {
  const [role, setRole] = useState("viewer");
  const [transactions, setTransactions] = useState(transactionsData);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all");
  const [isDarkTheme, setIsDarkTheme] = useState(true);
  const [sortBy, setSortBy] = useState("date-desc");
  const [groupBy, setGroupBy] = useState("none");
  const [dateRange, setDateRange] = useState({ start: "", end: "" });
  const [activePage, setActivePage] = useState("overview");
  const [showAddForm, setShowAddForm] = useState(false);
  const [newTransaction, setNewTransaction] = useState({
    type: "expense",
    category: "Food",
    amount: "",
    date: new Date().toISOString().split("T")[0]
  });

  // Handle theme change
  const handleThemeToggle = () => {
    const newTheme = !isDarkTheme;
    setIsDarkTheme(newTheme);
    if (newTheme) {
      document.body.classList.remove("light-theme");
    } else {
      document.body.classList.add("light-theme");
    }
    localStorage.setItem("theme", newTheme ? "dark" : "light");
  };

  // Load theme from localStorage on mount
  useEffect(() => {
    const savedTheme = localStorage.getItem("theme");
    if (savedTheme === "light") {
      document.body.classList.add("light-theme");
      setIsDarkTheme(false);
    }
  }, []);

  // Export functions
  const exportToCSV = () => {
    const headers = ["Date", "Amount", "Category", "Type"];
    const csvContent = [
      headers.join(","),
      ...filteredAndSortedTransactions.map(tx =>
        `${tx.date},${tx.amount},${tx.category},${tx.type}`
      )
    ].join("\n");

    const blob = new Blob([csvContent], { type: "text/csv" });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `transactions-${new Date().toISOString().split("T")[0]}.csv`;
    a.click();
  };

  const exportToJSON = () => {
    const jsonContent = JSON.stringify(filteredAndSortedTransactions, null, 2);
    const blob = new Blob([jsonContent], { type: "application/json" });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `transactions-${new Date().toISOString().split("T")[0]}.json`;
    a.click();
  };

  // Add transaction handler
  const handleAddTransaction = () => {
    if (!newTransaction.amount || parseFloat(newTransaction.amount) <= 0) {
      alert("Please enter a valid amount");
      return;
    }

    const transaction = {
      id: Math.max(...transactions.map(t => t.id), 0) + 1,
      type: newTransaction.type,
      category: newTransaction.category,
      amount: parseFloat(newTransaction.amount),
      date: newTransaction.date
    };

    setTransactions([...transactions, transaction]);
    setNewTransaction({
      type: "expense",
      category: "Food",
      amount: "",
      date: new Date().toISOString().split("T")[0]
    });
    setShowAddForm(false);
    alert("Transaction added successfully!");
  };

  // Calculations
  const income = transactions
    .filter((t) => t.type === "income")
    .reduce((a, t) => a + t.amount, 0);

  const expense = transactions
    .filter((t) => t.type === "expense")
    .reduce((a, t) => a + t.amount, 0);

  const balance = income - expense;

  // Filter logic with date range and sorting
  const filteredAndSortedTransactions = transactions
    .filter((t) => {
      const matchSearch = t.category
        .toLowerCase()
        .includes(search.toLowerCase());

      const matchFilter = filter === "all" ? true : t.type === filter;

      // Date range filter
      let matchDate = true;
      if (dateRange.start || dateRange.end) {
        const tDate = new Date(t.date);
        if (dateRange.start) {
          matchDate = matchDate && tDate >= new Date(dateRange.start);
        }
        if (dateRange.end) {
          matchDate = matchDate && tDate <= new Date(dateRange.end);
        }
      }

      return matchSearch && matchFilter && matchDate;
    })
    .sort((a, b) => {
      switch (sortBy) {
        case "amount-high":
          return b.amount - a.amount;
        case "amount-low":
          return a.amount - b.amount;
        case "date-recent":
          return new Date(b.date) - new Date(a.date);
        case "date-oldest":
          return new Date(a.date) - new Date(b.date);
        default: // date-desc
          return new Date(b.date) - new Date(a.date);
      }
    });

  // Group transactions if needed
  let displayTransactions = filteredAndSortedTransactions;
  const groupedTransactions = {};

  if (groupBy !== "none") {
    filteredAndSortedTransactions.forEach((tx) => {
      let key = "";
      if (groupBy === "type") {
        key = tx.type;
      } else if (groupBy === "category") {
        key = tx.category;
      } else if (groupBy === "date") {
        key = tx.date;
      }

      if (!groupedTransactions[key]) {
        groupedTransactions[key] = [];
      }
      groupedTransactions[key].push(tx);
    });
  }

  // Chart data
  const chartData = transactions.map((t) => ({
    date: t.date,
    amount: t.amount,
  }));

  const categoryData = {};
  transactions.forEach((t) => {
    if (t.type === "expense") {
      categoryData[t.category] =
        (categoryData[t.category] || 0) + t.amount;
    }
  });

  const pieData = Object.keys(categoryData).map((key) => ({
    name: key,
    value: categoryData[key],
  }));

  useEffect(() => {
    localStorage.setItem("transactions", JSON.stringify(transactions));
  }, [transactions]);

  return (
    <div className="app">

      {/* Sidebar */}
      <div className="sidebar">
        <div style={{ marginBottom: "20px", minWidth: "auto" }}>
          <div className="logo" style={{ marginBottom: "4px" }}>Zorvyn</div>
          <div style={{
            fontSize: "10px",
            fontWeight: "600",
            textTransform: "uppercase",
            letterSpacing: "1.2px",
            color: "var(--text-tertiary)"
          }}>
            fintech
          </div>
        </div>

        {/* Navigation Items */}
        <div style={{ 
          display: "flex", 
          flexDirection: "column", 
          gap: "6px", 
          marginBottom: "20px",
          borderBottom: "1px solid rgba(255, 255, 255, 0.1)",
          paddingBottom: "16px"
        }}>
          <div 
            className={`nav-item ${activePage === "overview" ? "active" : ""}`}
            onClick={() => setActivePage("overview")}
            style={{ cursor: "pointer" }}
          >
            📊 Overview
          </div>
          <div 
            className={`nav-item ${activePage === "transactions" ? "active" : ""}`}
            onClick={() => setActivePage("transactions")}
            style={{ cursor: "pointer" }}
          >
            💳 Transactions
          </div>
          <div 
            className={`nav-item ${activePage === "insights" ? "active" : ""}`}
            onClick={() => setActivePage("insights")}
            style={{ cursor: "pointer" }}
          >
            📈 Insights
          </div>
        </div>

        <div style={{ marginTop: "auto", display: "flex", flexDirection: "column", gap: "8px", minWidth: "120px" }}>
          <button 
            onClick={handleThemeToggle}
            style={{
              padding: "6px 10px",
              fontSize: "11px",
              backgroundColor: isDarkTheme ? "#00bfff" : "#1e90ff",
              border: "none",
              borderRadius: "6px",
              color: "white",
              cursor: "pointer",
              fontWeight: "600",
              transition: "all 0.3s ease",
              width: "100%"
            }}
          >
            {isDarkTheme ? "☀️ Light" : "🌙 Dark"}
          </button>
          <select onChange={(e) => setRole(e.target.value)} style={{ width: "100%" }}>
            <option value="viewer">Viewer</option>
            <option value="admin">Admin</option>
          </select>
        </div>
      </div>

      {/* Main Content */}
      <div className="main">

        {/* Dashboard Title */}
        <div style={{
          marginBottom: "20px",
          paddingBottom: "15px",
          borderBottom: "2px solid rgba(255, 255, 255, 0.15)"
        }}>
          <h1 style={{
            margin: "0",
            fontSize: "28px",
            fontWeight: "800",
            color: "var(--text-primary)"
          }}>
            💼 Finance Dashboard
          </h1>
          <p style={{
            margin: "5px 0 0 0",
            fontSize: "12px",
            color: "var(--text-tertiary)",
            fontWeight: "500"
          }}>
            Manage and track your financial transactions and insights
          </p>
        </div>

        {/* Page Content */}
        {activePage === "overview" && (
          <>
            {/* Topbar */}
            <div className="topbar">
              <h2>Overview</h2>
          <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
            <span style={{
              fontSize: "11px",
              padding: "6px 12px",
              borderRadius: "6px",
              fontWeight: "700",
              backgroundColor: role === "admin" ? "rgba(255, 107, 107, 0.2)" : "rgba(135, 206, 235, 0.2)",
              border: `1px solid ${role === "admin" ? "rgba(255, 107, 107, 0.5)" : "rgba(135, 206, 235, 0.5)"}`,
              color: role === "admin" ? "#ff6b6b" : "#87ceeb"
            }}>
              {role === "admin" ? "👤 ADMIN" : "👁️ VIEWER"}
            </span>
            {role === "admin" && (
              <div style={{
                fontSize: "10px",
                color: "var(--text-tertiary)",
                padding: "4px 8px",
                backgroundColor: "rgba(135, 206, 235, 0.1)",
                borderRadius: "4px"
              }}>
                Full Access
              </div>
            )}
          </div>
        </div>

            {/* Cards */}
        <div className="dashboard-grid">
          <div className="card balance">
            <h4>Total Balance</h4>
            <p>₹ {balance}</p>
          </div>

          <div className="card income">
            <h4>Monthly Income</h4>
            <p>₹ {income}</p>
          </div>

          <div className="card expense">
            <h4>Monthly Expenses</h4>
            <p>₹ {expense}</p>
          </div>

          <div className="card">
            <h4>Net Earnings</h4>
            <p>₹ {balance}</p>
          </div>
        </div>

        {/* Charts */}
        <div className="chart-grid">

          <div className="chart-box">
            <h4 style={{ marginBottom: "10px" }}>📈 Balance Trend Over Time</h4>
            <p style={{ margin: "0 0 10px 0", fontSize: "11px", color: "var(--text-tertiary)" }}>
              Visualize your account balance progression throughout the month
            </p>
            <LineChart width={500} height={250} data={chartData} margin={{ top: 5, right: 30, left: 0, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(6, 182, 212, 0.1)" />
              <XAxis 
                dataKey="date" 
                stroke="var(--text-tertiary)"
                style={{ fontSize: "11px" }}
                label={{ value: "Date", position: "insideBottomRight", offset: -5, fill: "var(--text-tertiary)" }}
              />
              <YAxis 
                stroke="var(--text-tertiary)"
                style={{ fontSize: "11px" }}
                label={{ value: "Amount (₹)", angle: -90, position: "insideLeft", fill: "var(--text-tertiary)" }}
              />
              <Tooltip 
                contentStyle={{
                  backgroundColor: "rgba(26, 26, 26, 0.95)",
                  border: "1px solid rgba(236, 72, 153, 0.3)",
                  borderRadius: "8px",
                  color: "var(--text-primary)"
                }}
                formatter={(value) => `₹ ${value}`}
                labelStyle={{ color: "var(--text-primary)" }}
              />
              <Legend 
                wrapperStyle={{ paddingTop: "15px" }}
                contentStyle={{
                  color: "var(--text-primary)",
                  fontSize: "12px"
                }}
              />
              <Line
                type="monotone"
                dataKey="amount"
                name="Balance"
                stroke="#06b6d4"
                strokeWidth={2}
                dot={{ fill: "#06b6d4", r: 4 }}
                activeDot={{ r: 6 }}
              />
            </LineChart>
          </div>

          <div className="chart-box">
            <h4 style={{ marginBottom: "10px" }}>🥧 Spending Breakdown by Category</h4>
            <p style={{ margin: "0 0 10px 0", fontSize: "11px", color: "var(--text-tertiary)" }}>
              Distribution of expenses across different spending categories
            </p>
            <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "15px" }}>
              <PieChart width={300} height={240}>
                <Pie 
                  data={pieData} 
                  dataKey="value" 
                  outerRadius={70}
                  label={({ name, percent }) => `${(percent * 100).toFixed(0)}%`}
                  labelLine={false}
                >
                  {pieData.map((_, i) => (
                    <Cell
                      key={i}
                      fill={["#06b6d4", "#10b981", "#f59e0b", "#ef4444", "#8b5cf6"][i % 5]}
                    />
                  ))}
                </Pie>
                <Tooltip 
                  formatter={(value) => `₹ ${value}`}
                  contentStyle={{
                    backgroundColor: "rgba(26, 26, 26, 0.95)",
                    border: "1px solid rgba(236, 72, 153, 0.3)",
                    borderRadius: "8px",
                    color: "var(--text-primary)"
                  }}
                />
              </PieChart>
              
              {/* Custom Legend Indicator */}
              <div style={{
                display: "grid",
                gridTemplateColumns: "1fr 1fr",
                gap: "10px",
                width: "100%",
                maxHeight: "120px",
                overflowY: "auto"
              }}>
                {pieData.map((item, index) => {
                  const colors = ["#06b6d4", "#10b981", "#f59e0b", "#ef4444", "#8b5cf6"];
                  const total = pieData.reduce((sum, d) => sum + d.value, 0);
                  const percent = ((item.value / total) * 100).toFixed(1);
                  return (
                    <div key={index} style={{
                      display: "flex",
                      alignItems: "center",
                      gap: "8px",
                      padding: "8px",
                      borderRadius: "6px",
                      backgroundColor: "rgba(6, 182, 212, 0.08)",
                      fontSize: "11px"
                    }}>
                      <div style={{
                        width: "12px",
                        height: "12px",
                        borderRadius: "2px",
                        backgroundColor: colors[index % 5],
                        flexShrink: 0
                      }} />
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <div style={{ 
                          color: "var(--text-primary)",
                          fontWeight: "600",
                          whiteSpace: "nowrap",
                          overflow: "hidden",
                          textOverflow: "ellipsis"
                        }}>
                          {item.name}
                        </div>
                        <div style={{ 
                          color: "var(--text-tertiary)",
                          fontSize: "10px"
                        }}>
                          ₹{item.value} ({percent}%)
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

        </div>

        {/* Insights Section */}
        <div style={{ marginTop: "30px" }}>
          <h3>📊 Financial Insights</h3>
          <div style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
            gap: "12px"
          }}>
            {/* Insight 1: Average Transaction */}
            <div style={{
              background: "rgba(135, 206, 235, 0.15)",
              border: "1px solid rgba(135, 206, 235, 0.3)",
              borderRadius: "10px",
              padding: "16px",
              transition: "all 0.3s ease"
            }}>
              <div style={{ fontSize: "10px", color: "var(--text-tertiary)", textTransform: "uppercase", fontWeight: "600" }}>
                Avg Transaction
              </div>
              <div style={{ fontSize: "18px", color: "var(--text-primary)", fontWeight: "700", marginTop: "8px" }}>
                ₹ {(filteredAndSortedTransactions.length > 0 ? (filteredAndSortedTransactions.reduce((sum, t) => sum + t.amount, 0) / filteredAndSortedTransactions.length).toFixed(0) : 0)}
              </div>
            </div>

            {/* Insight 2: Top Expense Category */}
            <div style={{
              background: "rgba(135, 206, 235, 0.15)",
              border: "1px solid rgba(135, 206, 235, 0.3)",
              borderRadius: "10px",
              padding: "16px",
              transition: "all 0.3s ease"
            }}>
              <div style={{ fontSize: "10px", color: "var(--text-tertiary)", textTransform: "uppercase", fontWeight: "600" }}>
                Top Expense Category
              </div>
              <div style={{ fontSize: "18px", color: "var(--text-primary)", fontWeight: "700", marginTop: "8px" }}>
                {pieData.length > 0 ? pieData[0].name : "N/A"} ({pieData.length > 0 ? `₹${pieData[0].value}` : "N/A"})
              </div>
            </div>

            {/* Insight 3: Save Rate */}
            <div style={{
              background: "rgba(135, 206, 235, 0.15)",
              border: "1px solid rgba(135, 206, 235, 0.3)",
              borderRadius: "10px",
              padding: "16px",
              transition: "all 0.3s ease"
            }}>
              <div style={{ fontSize: "10px", color: "var(--text-tertiary)", textTransform: "uppercase", fontWeight: "600" }}>
                Savings Rate
              </div>
              <div style={{ fontSize: "18px", color: "var(--text-primary)", fontWeight: "700", marginTop: "8px" }}>
                {income > 0 ? ((balance / income) * 100).toFixed(1) : 0}%
              </div>
            </div>

            {/* Insight 4: Total Transactions */}
            <div style={{
              background: "rgba(135, 206, 235, 0.15)",
              border: "1px solid rgba(135, 206, 235, 0.3)",
              borderRadius: "10px",
              padding: "16px",
              transition: "all 0.3s ease"
            }}>
              <div style={{ fontSize: "10px", color: "var(--text-tertiary)", textTransform: "uppercase", fontWeight: "600" }}>
                Total Transactions
              </div>
              <div style={{ fontSize: "18px", color: "var(--text-primary)", fontWeight: "700", marginTop: "8px" }}>
                {filteredAndSortedTransactions.length}
              </div>
            </div>

            {/* Insight 5: Expense Ratio */}
            <div style={{
              background: "rgba(135, 206, 235, 0.15)",
              border: "1px solid rgba(135, 206, 235, 0.3)",
              borderRadius: "10px",
              padding: "16px",
              transition: "all 0.3s ease"
            }}>
              <div style={{ fontSize: "10px", color: "var(--text-tertiary)", textTransform: "uppercase", fontWeight: "600" }}>
                Expense Ratio
              </div>
              <div style={{ fontSize: "18px", color: "var(--text-primary)", fontWeight: "700", marginTop: "8px" }}>
                {income > 0 ? ((expense / income) * 100).toFixed(1) : 0}%
              </div>
            </div>

            {/* Insight 6: Categories Count */}
            <div style={{
              background: "rgba(135, 206, 235, 0.15)",
              border: "1px solid rgba(135, 206, 235, 0.3)",
              borderRadius: "10px",
              padding: "16px",
              transition: "all 0.3s ease"
            }}>
              <div style={{ fontSize: "10px", color: "var(--text-tertiary)", textTransform: "uppercase", fontWeight: "600" }}>
                Spending Categories
              </div>
              <div style={{ fontSize: "18px", color: "var(--text-primary)", fontWeight: "700", marginTop: "8px" }}>
                {pieData.length} Categories
              </div>
            </div>
          </div>
        </div>
          </>
        )}

        {activePage === "transactions" && (
          <>
        {/* Transactions */}
        <div style={{ marginTop: "0" }}>
          <div className="topbar">
            <h2>Transactions</h2>
            <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
              <span style={{
                fontSize: "11px",
                padding: "6px 12px",
                borderRadius: "6px",
                fontWeight: "700",
                backgroundColor: role === "admin" ? "rgba(255, 68, 68, 0.2)" : "rgba(255, 255, 255, 0.1)",
                border: `1px solid ${role === "admin" ? "rgba(255, 68, 68, 0.5)" : "rgba(255, 255, 255, 0.3)"}`,
                color: role === "admin" ? "#ff4444" : "var(--text-secondary)"
              }}>
                {role === "admin" ? "👤 ADMIN" : "👁️ VIEWER"}
              </span>
            </div>
          </div>
          <div className="controls" style={{ flexWrap: "wrap", gap: "10px", marginBottom: "16px" }}>
          <input
            placeholder="Search..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />

          <select onChange={(e) => setFilter(e.target.value)}>
            <option value="all">All Types</option>
            <option value="income">Income</option>
            <option value="expense">Expense</option>
          </select>

          <select onChange={(e) => setSortBy(e.target.value)} value={sortBy}>
            <option value="date-desc">Latest First</option>
            <option value="date-recent">Recent</option>
            <option value="date-oldest">Oldest</option>
            <option value="amount-high">Highest Amount</option>
            <option value="amount-low">Lowest Amount</option>
          </select>

          <select onChange={(e) => setGroupBy(e.target.value)} value={groupBy}>
            <option value="none">No Grouping</option>
            <option value="type">Group by Type</option>
            <option value="category">Group by Category</option>
            <option value="date">Group by Date</option>
          </select>

          <input
            type="date"
            title="Start Date"
            value={dateRange.start}
            onChange={(e) => setDateRange({ ...dateRange, start: e.target.value })}
            style={{ maxWidth: "150px" }}
          />

          <input
            type="date"
            title="End Date"
            value={dateRange.end}
            onChange={(e) => setDateRange({ ...dateRange, end: e.target.value })}
            style={{ maxWidth: "150px" }}
          />

          {role === "admin" && (
            <button onClick={() => setShowAddForm(!showAddForm)} style={{
              background: "linear-gradient(135deg, #ff4444, #cc0000)",
              boxShadow: "0 4px 12px rgba(255, 68, 68, 0.3)"
            }} title="Add Transaction">
              ➕ Add Transaction
            </button>
          )}
          
          <button onClick={exportToCSV} style={{
            background: "linear-gradient(135deg, #10b981, #059669)",
            boxShadow: "0 4px 12px rgba(16, 185, 129, 0.3)"
          }} title="Export as CSV">
            📥 CSV
          </button>

          <button onClick={exportToJSON} style={{
            background: "linear-gradient(135deg, #f59e0b, #d97706)",
            boxShadow: "0 4px 12px rgba(245, 158, 11, 0.3)"
          }} title="Export as JSON">
            📥 JSON
          </button>
        </div>

        {/* Add Transaction Form */}
        {showAddForm && (
          <div style={{
            background: "var(--card-bg)",
            border: "2px solid var(--card-border)",
            borderRadius: "12px",
            padding: "20px",
            marginBottom: "20px",
            animation: "slideDown 0.3s ease"
          }}>
            <h3 style={{ marginTop: 0, color: "var(--text-primary)" }}>Add New Transaction</h3>
            <div style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
              gap: "16px",
              marginBottom: "16px"
            }}>
              <div>
                <label style={{ fontSize: "12px", color: "var(--text-tertiary)", fontWeight: "600", display: "block", marginBottom: "6px" }}>
                  Type
                </label>
                <select
                  value={newTransaction.type}
                  onChange={(e) => setNewTransaction({ ...newTransaction, type: e.target.value })}
                  style={{
                    width: "100%",
                    padding: "10px 12px",
                    borderRadius: "8px",
                    border: "1px solid var(--card-border)",
                    background: "var(--bg-secondary)",
                    color: "var(--text-primary)",
                    fontSize: "13px",
                    cursor: "pointer"
                  }}
                >
                  <option value="income">Income</option>
                  <option value="expense">Expense</option>
                </select>
              </div>

              <div>
                <label style={{ fontSize: "12px", color: "var(--text-tertiary)", fontWeight: "600", display: "block", marginBottom: "6px" }}>
                  Category
                </label>
                <select
                  value={newTransaction.category}
                  onChange={(e) => setNewTransaction({ ...newTransaction, category: e.target.value })}
                  style={{
                    width: "100%",
                    padding: "10px 12px",
                    borderRadius: "8px",
                    border: "1px solid var(--card-border)",
                    background: "var(--bg-secondary)",
                    color: "var(--text-primary)",
                    fontSize: "13px",
                    cursor: "pointer"
                  }}
                >
                  {newTransaction.type === "income" ? (
                    <>
                      <option value="Salary">Salary</option>
                      <option value="Bonus">Bonus</option>
                      <option value="Investment">Investment</option>
                    </>
                  ) : (
                    <>
                      <option value="Food">Food</option>
                      <option value="Transport">Transport</option>
                      <option value="Entertainment">Entertainment</option>
                      <option value="Shopping">Shopping</option>
                      <option value="Utilities">Utilities</option>
                      <option value="Other">Other</option>
                    </>
                  )}
                </select>
              </div>

              <div>
                <label style={{ fontSize: "12px", color: "var(--text-tertiary)", fontWeight: "600", display: "block", marginBottom: "6px" }}>
                  Amount (₹)
                </label>
                <input
                  type="number"
                  placeholder="0.00"
                  value={newTransaction.amount}
                  onChange={(e) => setNewTransaction({ ...newTransaction, amount: e.target.value })}
                  style={{
                    width: "100%",
                    padding: "10px 12px",
                    borderRadius: "8px",
                    border: "1px solid var(--card-border)",
                    background: "var(--bg-secondary)",
                    color: "var(--text-primary)",
                    fontSize: "13px"
                  }}
                />
              </div>

              <div>
                <label style={{ fontSize: "12px", color: "var(--text-tertiary)", fontWeight: "600", display: "block", marginBottom: "6px" }}>
                  Date
                </label>
                <input
                  type="date"
                  value={newTransaction.date}
                  onChange={(e) => setNewTransaction({ ...newTransaction, date: e.target.value })}
                  style={{
                    width: "100%",
                    padding: "10px 12px",
                    borderRadius: "8px",
                    border: "1px solid var(--card-border)",
                    background: "var(--bg-secondary)",
                    color: "var(--text-primary)",
                    fontSize: "13px"
                  }}
                />
              </div>
            </div>

            <div style={{ display: "flex", gap: "10px", justifyContent: "flex-end" }}>
              <button
                onClick={() => {
                  setShowAddForm(false);
                  setNewTransaction({
                    type: "expense",
                    category: "Food",
                    amount: "",
                    date: new Date().toISOString().split("T")[0]
                  });
                }}
                style={{
                  padding: "10px 20px",
                  borderRadius: "8px",
                  border: "1px solid var(--card-border)",
                  background: "var(--bg-secondary)",
                  color: "var(--text-secondary)",
                  fontSize: "13px",
                  fontWeight: "600",
                  cursor: "pointer",
                  transition: "all 0.3s ease"
                }}
              >
                Cancel
              </button>
              <button
                onClick={handleAddTransaction}
                style={{
                  padding: "10px 24px",
                  borderRadius: "8px",
                  background: "linear-gradient(135deg, #10b981, #059669)",
                  color: "white",
                  border: "none",
                  fontSize: "13px",
                  fontWeight: "600",
                  cursor: "pointer",
                  boxShadow: "0 4px 12px rgba(16, 185, 129, 0.3)",
                  transition: "all 0.3s ease"
                }}
              >
                ✓ Add Transaction
              </button>
            </div>
          </div>
        )}

        <table>
          <thead>
            <tr>
              <th>Date</th>
              <th>Amount</th>
              <th>Category</th>
              <th>Type</th>
            </tr>
          </thead>

          <tbody>
            {groupBy === "none" ? (
              filteredAndSortedTransactions.length > 0 ? (
                filteredAndSortedTransactions.map((tx) => (
                  <tr key={tx.id}>
                    <td>{tx.date}</td>
                    <td>₹ {tx.amount}</td>
                    <td>{tx.category}</td>
                    <td>{tx.type}</td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="4">No transactions found</td>
                </tr>
              )
            ) : (
              Object.entries(groupedTransactions).map(([groupKey, groupTxs]) => [
                <tr key={`group-${groupKey}`} style={{
                  backgroundColor: "rgba(135, 206, 235, 0.15)",
                  fontWeight: "700",
                  fontSize: "12px"
                }}>
                  <td colSpan="4" style={{ textAlign: "left", padding: "10px" }}>
                    {groupBy === "type" && `📌 ${groupKey.toUpperCase()}`}
                    {groupBy === "category" && `📂 ${groupKey}`}
                    {groupBy === "date" && `📅 ${groupKey}`}
                    {` (${groupTxs.length} transactions | ₹${groupTxs.reduce((sum, tx) => sum + tx.amount, 0)})`}
                  </td>
                </tr>
              ,
                ...groupTxs.map((tx) => (
                  <tr key={tx.id} style={{ fontSize: "12px" }}>
                    <td>{tx.date}</td>
                    <td>₹ {tx.amount}</td>
                    <td>{tx.category}</td>
                    <td>{tx.type}</td>
                  </tr>
                ))
              ]).flat()
            )}
          </tbody>
        </table>
        </div>
          </>
        )}

        {activePage === "insights" && (
          <>
          <div className="topbar">
            <h2>Financial Insights</h2>
            <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
              <span style={{
                fontSize: "11px",
                padding: "6px 12px",
                borderRadius: "6px",
                fontWeight: "700",
                backgroundColor: role === "admin" ? "rgba(255, 68, 68, 0.2)" : "rgba(255, 255, 255, 0.1)",
                border: `1px solid ${role === "admin" ? "rgba(255, 68, 68, 0.5)" : "rgba(255, 255, 255, 0.3)"}`,
                color: role === "admin" ? "#ff4444" : "var(--text-secondary)"
              }}>
                {role === "admin" ? "👤 ADMIN" : "👁️ VIEWER"}
              </span>
            </div>
          </div>
          <div style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(250px, 1fr))",
            gap: "16px",
            marginTop: "20px"
          }}>
            {/* Insight 1: Average Transaction */}
            <div style={{
              background: "var(--card-bg)",
              border: "1px solid var(--card-border)",
              borderRadius: "10px",
              padding: "20px",
              transition: "all 0.3s ease"
            }}>
              <div style={{ fontSize: "11px", color: "var(--text-tertiary)", textTransform: "uppercase", fontWeight: "700", letterSpacing: "0.5px" }}>
                📊 Average Transaction
              </div>
              <div style={{ fontSize: "24px", color: "var(--accent-primary)", fontWeight: "700", marginTop: "12px" }}>
                ₹ {(filteredAndSortedTransactions.length > 0 ? (filteredAndSortedTransactions.reduce((sum, t) => sum + t.amount, 0) / filteredAndSortedTransactions.length).toFixed(0) : 0)}
              </div>
            </div>

            {/* Insight 2: Top Expense Category */}
            <div style={{
              background: "var(--card-bg)",
              border: "1px solid var(--card-border)",
              borderRadius: "10px",
              padding: "20px",
              transition: "all 0.3s ease"
            }}>
              <div style={{ fontSize: "11px", color: "var(--text-tertiary)", textTransform: "uppercase", fontWeight: "700", letterSpacing: "0.5px" }}>
                💰 Top Expense Category
              </div>
              <div style={{ fontSize: "18px", color: "var(--accent-primary)", fontWeight: "700", marginTop: "12px", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                {filteredAndSortedTransactions.filter(t => t.type === "expense").length > 0
                  ? Object.entries(
                      filteredAndSortedTransactions
                        .filter(t => t.type === "expense")
                        .reduce((acc, t) => {
                          acc[t.category] = (acc[t.category] || 0) + t.amount;
                          return acc;
                        }, {})
                    ).sort(([, a], [, b]) => b - a)[0][0]
                  : "N/A"}
              </div>
            </div>

            {/* Insight 3: Savings Rate */}
            <div style={{
              background: "var(--card-bg)",
              border: "1px solid var(--card-border)",
              borderRadius: "10px",
              padding: "20px",
              transition: "all 0.3s ease"
            }}>
              <div style={{ fontSize: "11px", color: "var(--text-tertiary)", textTransform: "uppercase", fontWeight: "700", letterSpacing: "0.5px" }}>
                🎯 Savings Rate
              </div>
              <div style={{ fontSize: "24px", color: "var(--accent-primary)", fontWeight: "700", marginTop: "12px" }}>
                {income > 0 ? ((income - expense) / income * 100).toFixed(1) : 0}%
              </div>
            </div>

            {/* Insight 4: Total Transactions */}
            <div style={{
              background: "var(--card-bg)",
              border: "1px solid var(--card-border)",
              borderRadius: "10px",
              padding: "20px",
              transition: "all 0.3s ease"
            }}>
              <div style={{ fontSize: "11px", color: "var(--text-tertiary)", textTransform: "uppercase", fontWeight: "700", letterSpacing: "0.5px" }}>
                📝 Total Transactions
              </div>
              <div style={{ fontSize: "24px", color: "var(--accent-primary)", fontWeight: "700", marginTop: "12px" }}>
                {filteredAndSortedTransactions.length}
              </div>
            </div>

            {/* Insight 5: Expense Ratio */}
            <div style={{
              background: "var(--card-bg)",
              border: "1px solid var(--card-border)",
              borderRadius: "10px",
              padding: "20px",
              transition: "all 0.3s ease"
            }}>
              <div style={{ fontSize: "11px", color: "var(--text-tertiary)", textTransform: "uppercase", fontWeight: "700", letterSpacing: "0.5px" }}>
                📈 Expense Ratio
              </div>
              <div style={{ fontSize: "24px", color: "var(--accent-primary)", fontWeight: "700", marginTop: "12px" }}>
                {income > 0 ? ((expense / income) * 100).toFixed(1) : 0}%
              </div>
            </div>

            {/* Insight 6: Categories Count */}
            <div style={{
              background: "var(--card-bg)",
              border: "1px solid var(--card-border)",
              borderRadius: "10px",
              padding: "20px",
              transition: "all 0.3s ease"
            }}>
              <div style={{ fontSize: "11px", color: "var(--text-tertiary)", textTransform: "uppercase", fontWeight: "700", letterSpacing: "0.5px" }}>
                📂 Spending Categories
              </div>
              <div style={{ fontSize: "24px", color: "var(--accent-primary)", fontWeight: "700", marginTop: "12px" }}>
                {pieData.length} Categories
              </div>
            </div>
          </div>
          </>
        )}

      </div>
    </div>
  );
}

export default App;