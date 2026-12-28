import React, { useState, useEffect, useMemo } from "react";
import API from "../../API";
import "./UserTransactions.css";
import Navbar from "../Navbar/Navbar";
import { FiX } from "react-icons/fi";

const TransactionsPage = () => {
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState("all");
  const [sortBy, setSortBy] = useState("newest");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedTransaction, setSelectedTransaction] = useState(null);

  const itemsPerPage = 8;

  const fetchTransactions = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await API.get("/transactions/my-transactions", {
        headers: {
          Authorization: `Bearer ${localStorage.getItem("token")}`,
        },
      });

      const data = response.data;
      setTransactions(
        Array.isArray(data)
          ? data
          : Array.isArray(data?.transactions)
            ? data.transactions
            : [],
      );
    } catch (err) {
      setError("Unable to load transactions. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTransactions();
  }, []);

  const formatCurrency = (value) => {
    const amount = Number(value);
    if (!Number.isFinite(amount)) return "N/A";

    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 2,
    }).format(amount);
  };

  const formatDate = (date) => {
    if (!date) return "N/A";

    const parsed = new Date(date);
    if (Number.isNaN(parsed.getTime())) return "N/A";

    return parsed.toLocaleString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const getName = (person) => {
    if (!person) return "N/A";

    return (
      [person.firstName, person.lastName].filter(Boolean).join(" ") || "N/A"
    );
  };

  const getType = (transaction) =>
    String(transaction?.type || "").toLowerCase();

  const filteredTransactions = useMemo(() => {
    let result = [...transactions];

    if (typeFilter !== "all") {
      result = result.filter(
        (transaction) => getType(transaction) === typeFilter,
      );
    }

    if (search.trim()) {
      const query = search.toLowerCase().trim();

      result = result.filter((transaction) => {
        const loan = transaction.loan;

        const searchableValues = [
          transaction._id,
          getName(transaction.from),
          getName(transaction.to),
          transaction.type,
          transaction.amount,
          loan?.amount,
          loan?.interestRate,
          loan?._id,
        ];

        return searchableValues.some((value) =>
          String(value ?? "")
            .toLowerCase()
            .includes(query),
        );
      });
    }

    if (startDate) {
      const start = new Date(`${startDate}T00:00:00`);
      result = result.filter(
        (transaction) =>
          transaction.createdAt && new Date(transaction.createdAt) >= start,
      );
    }

    if (endDate) {
      const end = new Date(`${endDate}T23:59:59.999`);
      result = result.filter(
        (transaction) =>
          transaction.createdAt && new Date(transaction.createdAt) <= end,
      );
    }

    result.sort((a, b) => {
      if (sortBy === "oldest") {
        return new Date(a.createdAt || 0) - new Date(b.createdAt || 0);
      }

      if (sortBy === "highest") {
        return Number(b.amount || 0) - Number(a.amount || 0);
      }

      if (sortBy === "lowest") {
        return Number(a.amount || 0) - Number(b.amount || 0);
      }

      return new Date(b.createdAt || 0) - new Date(a.createdAt || 0);
    });

    return result;
  }, [transactions, search, typeFilter, startDate, endDate, sortBy]);

  const stats = useMemo(() => {
    const investments = transactions.filter(
      (item) => getType(item) === "investment",
    );

    const repayments = transactions.filter(
      (item) => getType(item) === "repayment",
    );

    const sum = (items) =>
      items.reduce((total, item) => {
        const amount = Number(item.amount);
        return total + (Number.isFinite(amount) ? amount : 0);
      }, 0);

    return {
      total: transactions.length,
      investmentCount: investments.length,
      repaymentCount: repayments.length,
      investmentAmount: sum(investments),
      repaymentAmount: sum(repayments),
      totalAmount: sum(transactions),
    };
  }, [transactions]);

  const totalPages = Math.max(
    1,
    Math.ceil(filteredTransactions.length / itemsPerPage),
  );

  const safePage = Math.min(currentPage, totalPages);

  const paginatedTransactions = filteredTransactions.slice(
    (safePage - 1) * itemsPerPage,
    safePage * itemsPerPage,
  );

  useEffect(() => {
    setCurrentPage(1);
  }, [search, typeFilter, startDate, endDate, sortBy]);

  const exportCSV = () => {
    if (!filteredTransactions.length) return;

    const headers = [
      "Transaction ID",
      "Loan Amount",
      "Interest Rate",
      "Investor",
      "Farmer",
      "Transaction Amount",
      "Transaction Type",
      "Date",
    ];

    const rows = filteredTransactions.map((transaction) => [
      transaction._id,
      transaction.loan?.amount ?? "N/A",
      transaction.loan?.interestRate ?? "N/A",
      getName(transaction.from),
      getName(transaction.to),
      transaction.amount ?? "N/A",
      transaction.type ?? "N/A",
      formatDate(transaction.createdAt),
    ]);

    const escapeCSV = (value) => `"${String(value ?? "").replace(/"/g, '""')}"`;

    const csv = [
      headers.map(escapeCSV).join(","),
      ...rows.map((row) => row.map(escapeCSV).join(",")),
    ].join("\n");

    const blob = new Blob(["\uFEFF" + csv], {
      type: "text/csv;charset=utf-8;",
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = "transaction-history.csv";
    link.click();

    URL.revokeObjectURL(url);
  };

  const clearFilters = () => {
    setSearch("");
    setTypeFilter("all");
    setStartDate("");
    setEndDate("");
    setSortBy("newest");
  };

  return (
    <div className="transactions-page">
      <Navbar UserType="admin" />

      {/* HERO */}
      <section className="transactions-hero">
        <div className="transactions-hero-content">
          <span className="transactions-eyebrow">FINANCIAL OVERVIEW</span>

          <h1>
            Transactions <span>History</span>
          </h1>

          <p>
            Monitor investments, repayments and financial activity with a
            complete view of your transaction history.
          </p>

          <div className="transactions-hero-info">
            <span>● Secure transactions</span>
            <span>● Live account data</span>
          </div>
        </div>

        <div className="transactions-hero-visual">
          <div className="transactions-visual-icon">₹</div>
          <span>TRANSACTION OVERVIEW</span>
          <h2>{formatCurrency(stats.totalAmount)}</h2>
          <p>Total transaction volume</p>
          <div className="transactions-visual-line">
            <span />
          </div>
        </div>
      </section>

      <main className="transactions-main">
        {/* HEADING */}
        <div className="transactions-heading">
          <div>
            <span className="transactions-section-label">YOUR FINANCES</span>
            <h2>Financial Summary</h2>
            <p>Track your investment and repayment activity.</p>
          </div>

          <button
            className="transactions-refresh"
            onClick={fetchTransactions}
            disabled={loading}
          >
            <span className={loading ? "refresh-animate" : ""}>↻</span>
            Refresh Data
          </button>
        </div>

        {/* STATISTICS */}
        <div className="transactions-stats-grid">
          <div className="transaction-stat-card stat-total">
            <div className="transaction-stat-top">
              <div className="transaction-stat-icon">⇄</div>
              <span className="transaction-stat-tag">ALL ACTIVITY</span>
            </div>
            <h3>{stats.total}</h3>
            <p>Total Transactions</p>
            <small>All recorded transactions</small>
          </div>

          <div className="transaction-stat-card stat-investment">
            <div className="transaction-stat-top">
              <div className="transaction-stat-icon">↗</div>
              <span className="transaction-stat-tag">INVESTMENTS</span>
            </div>
            <h3>{formatCurrency(stats.investmentAmount)}</h3>
            <p>Investment Volume</p>
            <small>{stats.investmentCount} investment transactions</small>
          </div>

          <div className="transaction-stat-card stat-repayment">
            <div className="transaction-stat-top">
              <div className="transaction-stat-icon">↙</div>
              <span className="transaction-stat-tag">REPAYMENTS</span>
            </div>
            <h3>{formatCurrency(stats.repaymentAmount)}</h3>
            <p>Repayment Volume</p>
            <small>{stats.repaymentCount} repayment transactions</small>
          </div>

          <div className="transaction-stat-card stat-volume">
            <div className="transaction-stat-top">
              <div className="transaction-stat-icon">₹</div>
              <span className="transaction-stat-tag">TOTAL VALUE</span>
            </div>
            <h3>{formatCurrency(stats.totalAmount)}</h3>
            <p>Combined Transaction Value</p>
            <small>Investments + repayments</small>
          </div>
        </div>

        {/* TRANSACTION SECTION */}
        <section className="transactions-record-section">
          <div className="transactions-record-heading">
            <div>
              <span className="transactions-section-label">
                TRANSACTION RECORDS
              </span>
              <h2>All Transactions</h2>
              <p>Search, filter and review your financial records.</p>
            </div>

            <button
              className="transactions-export"
              onClick={exportCSV}
              disabled={!filteredTransactions.length}
            >
              ↓ Export CSV
            </button>
          </div>

          {/* FILTERS */}
          <div className="transactions-filter-panel">
            <div className="transaction-search-box">
              <span>⌕</span>
              <input
                type="text"
                placeholder="Search ID, investor, farmer..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
              {search && (
                <button onClick={() => setSearch("")} aria-label="Clear search">
                  ×
                </button>
              )}
            </div>

            <select
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value)}
              aria-label="Filter transaction type"
            >
              <option value="all">All Transactions</option>
              <option value="investment">Investments</option>
              <option value="repayment">Repayments</option>
            </select>

            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              aria-label="Sort transactions"
            >
              <option value="newest">Newest First</option>
              <option value="oldest">Oldest First</option>
              <option value="highest">Highest Amount</option>
              <option value="lowest">Lowest Amount</option>
            </select>

            <div className="transaction-date-filter">
              <input
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                aria-label="Start date"
                title="Start date"
              />
              <span>to</span>
              <input
                type="date"
                value={endDate}
                min={startDate || undefined}
                onChange={(e) => setEndDate(e.target.value)}
                aria-label="End date"
                title="End date"
              />
            </div>

            <button className="transactions-clear" onClick={clearFilters}>
              Clear
            </button>
          </div>

          <div className="transactions-results-info">
            <span>
              Showing <strong>{filteredTransactions.length}</strong> records
            </span>
            <span>
              Page <strong>{safePage}</strong> of <strong>{totalPages}</strong>
            </span>
          </div>

          {/* LOADING */}
          {loading ? (
            <div className="transactions-state">
              <div className="transactions-spinner" />
              <h3>Loading transactions</h3>
              <p>Please wait while we retrieve your financial records.</p>
            </div>
          ) : error ? (
            <div className="transactions-state transactions-error">
              <div className="transactions-state-icon">!</div>
              <h3>Unable to load transactions</h3>
              <p>{error}</p>
              <button onClick={fetchTransactions}>Try Again</button>
            </div>
          ) : paginatedTransactions.length > 0 ? (
            <>
              <div className="transactions-table-container">
                <table className="transactions-table">
                  <thead>
                    <tr>
                      <th>Transaction</th>
                      <th>Investor</th>
                      <th>Farmer</th>
                      <th>Loan Details</th>
                      <th>Amount</th>
                      <th>Type</th>
                      <th>Date</th>
                      <th>Action</th>
                    </tr>
                  </thead>

                  <tbody>
                    {paginatedTransactions.map((transaction) => {
                      const type = getType(transaction);
                      const loan = transaction.loan;

                      return (
                        <tr key={transaction._id}>
                          <td>
                            <div className="transaction-id-cell">
                              <span className="transaction-row-icon">#</span>
                              <div>
                                <strong>
                                  {transaction._id
                                    ? `#${String(transaction._id).slice(-8)}`
                                    : "N/A"}
                                </strong>
                                <small>Transaction ID</small>
                              </div>
                            </div>
                          </td>

                          <td>
                            <span className="transaction-person">
                              {getName(transaction.from)}
                            </span>
                          </td>

                          <td>
                            <span className="transaction-person">
                              {getName(transaction.to)}
                            </span>
                          </td>

                          <td>
                            <div className="transaction-loan-cell">
                              <strong>
                                {loan ? formatCurrency(loan.amount) : "N/A"}
                              </strong>
                              <small>
                                Interest: {loan?.interestRate ?? "N/A"}
                                {loan?.interestRate != null ? "%" : ""}
                              </small>
                            </div>
                          </td>

                          <td>
                            <strong className="transaction-amount">
                              {formatCurrency(transaction.amount)}
                            </strong>
                          </td>

                          <td>
                            <span
                              className={`transaction-type-badge ${
                                type === "investment"
                                  ? "investment"
                                  : type === "repayment"
                                    ? "repayment"
                                    : "unknown"
                              }`}
                            >
                              {type === "investment"
                                ? "Investment"
                                : type === "repayment"
                                  ? "Repayment"
                                  : transaction.type || "Other"}
                            </span>
                          </td>

                          <td>
                            <div className="transaction-date-cell">
                              <strong>
                                {transaction.createdAt
                                  ? new Date(
                                      transaction.createdAt,
                                    ).toLocaleDateString("en-IN")
                                  : "N/A"}
                              </strong>
                              <small>
                                {transaction.createdAt
                                  ? new Date(
                                      transaction.createdAt,
                                    ).toLocaleTimeString("en-IN", {
                                      hour: "2-digit",
                                      minute: "2-digit",
                                    })
                                  : ""}
                              </small>
                            </div>
                          </td>

                          <td>
                            <button
                              className="transaction-view-btn"
                              onClick={() =>
                                setSelectedTransaction(transaction)
                              }
                            >
                              View
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              {/* PAGINATION */}
              <div className="transactions-pagination">
                <span>
                  Showing{" "}
                  {filteredTransactions.length
                    ? (safePage - 1) * itemsPerPage + 1
                    : 0}
                  {" - "}
                  {Math.min(
                    safePage * itemsPerPage,
                    filteredTransactions.length,
                  )}{" "}
                  of {filteredTransactions.length}
                </span>

                <div>
                  <button
                    disabled={safePage === 1}
                    onClick={() => setCurrentPage((page) => page - 1)}
                  >
                    ← Previous
                  </button>

                  <span className="transactions-page-number">{safePage}</span>

                  <button
                    disabled={safePage >= totalPages}
                    onClick={() => setCurrentPage((page) => page + 1)}
                  >
                    Next →
                  </button>
                </div>
              </div>
            </>
          ) : (
            <div className="transactions-state">
              <div className="transactions-state-icon">↔</div>
              <h3>No transactions found</h3>
              <p>
                No records match your current search or filters. Try changing
                your filters.
              </p>
              <button onClick={clearFilters}>Clear Filters</button>
            </div>
          )}
        </section>

        {/* FOOTER BANNER */}
        <section className="transactions-security-banner">
          <div className="transactions-security-icon">✓</div>
          <div>
            <h3>Your financial activity, organized.</h3>
            <p>
              Review your transaction history and keep track of investment and
              repayment records in one place.
            </p>
          </div>
        </section>
      </main>

      {/* TRANSACTION DETAILS MODAL */}
      {selectedTransaction && (
        <div
          className="transaction-modal-overlay"
          onClick={() => setSelectedTransaction(null)}
        >
          <div
            className="transaction-modal"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="transaction-modal-header">
              <div>
                <span>TRANSACTION DETAILS</span>
                <h2>Transaction Information</h2>
              </div>

              <button
                type="button"
                className="transaction-modal-close"
                onClick={() => setSelectedTransaction(null)}
                aria-label="Close transaction details"
              >
                <FiX />
              </button>
            </div>

            <div className="transaction-modal-body">
              <div className="transaction-modal-amount">
                <span>TRANSACTION AMOUNT</span>
                <h2>{formatCurrency(selectedTransaction.amount)}</h2>
                <span
                  className={`transaction-type-badge ${
                    getType(selectedTransaction) === "investment"
                      ? "investment"
                      : getType(selectedTransaction) === "repayment"
                        ? "repayment"
                        : "unknown"
                  }`}
                >
                  {selectedTransaction.type || "Other"}
                </span>
              </div>

              <div className="transaction-modal-grid">
                <div>
                  <span>Transaction ID</span>
                  <strong>{selectedTransaction._id || "N/A"}</strong>
                </div>

                <div>
                  <span>Transaction Date</span>
                  <strong>{formatDate(selectedTransaction.createdAt)}</strong>
                </div>

                <div>
                  <span>Investor / From</span>
                  <strong>{getName(selectedTransaction.from)}</strong>
                </div>

                <div>
                  <span>Farmer / To</span>
                  <strong>{getName(selectedTransaction.to)}</strong>
                </div>

                <div>
                  <span>Loan Amount</span>
                  <strong>
                    {selectedTransaction.loan
                      ? formatCurrency(selectedTransaction.loan.amount)
                      : "N/A"}
                  </strong>
                </div>

                <div>
                  <span>Interest Rate</span>
                  <strong>
                    {selectedTransaction.loan?.interestRate != null
                      ? `${selectedTransaction.loan.interestRate}%`
                      : "N/A"}
                  </strong>
                </div>

                <div>
                  <span>Loan ID</span>
                  <strong>{selectedTransaction.loan?._id || "N/A"}</strong>
                </div>

                <div>
                  <span>Transaction Type</span>
                  <strong>{selectedTransaction.type || "N/A"}</strong>
                </div>
              </div>
            </div>

            <div className="transaction-modal-footer">
              <span>Financial transaction record</span>
              <button onClick={() => setSelectedTransaction(null)}>
                Close Details
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default TransactionsPage;
