
import React, { useState, useEffect, useMemo, useCallback } from "react";
import Navbar from "../../Navbar/Navbar";
import API from "../../../API";
import "./Adminlo.css";

// =========================================
// HELPER FUNCTIONS
// =========================================

// Normalize loan status
const getStatus = (status) =>
  String(status || "Pending").toLowerCase().trim();

// Display status labels
const getDisplayStatus = (status) => {
  const normalizedStatus = getStatus(status);

  const statusMap = {
    pending: "Pending",
    approved: "Completed",
    rejected: "Verified",
    credited: "Credited",
    completed: "Completed",
    verified: "Verified",
  };

  return statusMap[normalizedStatus] || status || "Unknown";
};

// Normalize statuses for filtering and statistics
const getStatusCategory = (status) => {
  const normalizedStatus = getStatus(status);

  if (normalizedStatus === "pending") {
    return "pending";
  }

  if (normalizedStatus === "credited") {
    return "credited";
  }

  if (["approved", "completed"].includes(normalizedStatus)) {
    return "completed";
  }

  if (["rejected", "verified"].includes(normalizedStatus)) {
    return "verified";
  }

  return normalizedStatus;
};

// Format Indian currency
const formatCurrency = (amount) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(Number(amount) || 0);

// =========================================
// ADMIN LOANS DASHBOARD
// =========================================

const AdminLoansDashboard = () => {
  const [loans, setLoans] = useState([]);
  const [loading, setLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [activeFilter, setActiveFilter] = useState("All");

  // =========================================
  // FETCH LOANS
  // =========================================

  const fetchLoans = useCallback(async () => {
    setLoading(true);

    try {
      const response = await API.get("/admin/loans");

      const loanData = Array.isArray(response.data)
        ? response.data
        : response.data?.loans || [];

      setLoans(loanData);
    } catch (error) {
      console.error("Error fetching loans:", error);
      setLoans([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchLoans();
  }, [fetchLoans]);

  // =========================================
  // DASHBOARD STATISTICS
  // =========================================

  const totalLoans = loans.length;

  const totalAmount = loans.reduce(
    (total, loan) => total + (Number(loan.amount) || 0),
    0
  );

  const pendingLoans = loans.filter(
    (loan) => getStatusCategory(loan.status) === "pending"
  ).length;

  const creditedLoans = loans.filter(
    (loan) => getStatusCategory(loan.status) === "credited"
  ).length;

  const completedLoans = loans.filter(
    (loan) => getStatusCategory(loan.status) === "completed"
  ).length;

  const verifiedLoans = loans.filter(
    (loan) => getStatusCategory(loan.status) === "verified"
  ).length;

  // =========================================
  // SEARCH AND FILTER
  // =========================================

  const filteredLoans = useMemo(() => {
    return loans.filter((loan) => {
      const farmName = loan.farm?.name || "";
      const loanId = loan._id || "";

      const matchesSearch =
        farmName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        loanId.toLowerCase().includes(searchTerm.toLowerCase());

      const matchesFilter =
        activeFilter === "All" ||
        getStatusCategory(loan.status) === activeFilter.toLowerCase();

      return matchesSearch && matchesFilter;
    });
  }, [loans, searchTerm, activeFilter]);

  // =========================================
  // FILTER OPTIONS
  // =========================================

  const filters = [
    { label: "All", count: totalLoans },
    { label: "Pending", count: pendingLoans },
    { label: "Credited", count: creditedLoans },
    { label: "Completed", count: completedLoans },
    { label: "Verified", count: verifiedLoans },
  ];

  // =========================================
  // UI
  // =========================================

  return (
    <>
      <Navbar UserType={"admin"} />

      <div className="agri-admin-page">
        <div className="agri-admin-container">

          {/* HEADER */}
          <div className="agri-dashboard-header">
            <div className="agri-header-content">
              <div className="agri-breadcrumb">
                <span>AgriVault</span>
                <span>/</span>
                <span>Administration</span>
                <span>/</span>
                <strong>Loans</strong>
              </div>

              <div className="agri-title-row">
                <div>
                  <div className="agri-title-icon">🌱</div>
                  <h1>Loan Management</h1>
                  <p>
                    Monitor agricultural loans, track financial activity
                    and manage loan applications.
                  </p>
                </div>

                <button
                  className="agri-refresh-btn"
                  onClick={fetchLoans}
                  disabled={loading}
                >
                  <span className={loading ? "refresh-spinning" : ""}>
                    ↻
                  </span>
                  {loading ? "Refreshing..." : "Refresh Data"}
                </button>
              </div>
            </div>
          </div>

          {/* STATISTICS */}
          <div className="agri-stats-grid">

            {/* TOTAL LOANS */}
            <div className="agri-stat-card total-stat">
              <div className="agri-stat-top">
                <div>
                  <span className="agri-stat-label">Total Loans</span>
                  <h2>{totalLoans}</h2>
                  <p>All loan applications</p>
                </div>
                <div className="agri-stat-icon">📋</div>
              </div>
              <div className="agri-stat-bottom">
                <span className="stat-dot green-dot"></span>
                Total applications received
              </div>
            </div>

            {/* TOTAL AMOUNT */}
            <div className="agri-stat-card amount-stat">
              <div className="agri-stat-top">
                <div>
                  <span className="agri-stat-label">Total Loan Amount</span>
                  <h2>{formatCurrency(totalAmount)}</h2>
                  <p>Combined requested amount</p>
                </div>
                <div className="agri-stat-icon">₹</div>
              </div>
              <div className="agri-stat-bottom">
                <span className="stat-dot blue-dot"></span>
                Overall loan portfolio
              </div>
            </div>

            {/* COMPLETED LOANS */}
            <div className="agri-stat-card approved-stat">
              <div className="agri-stat-top">
                <div>
                  <span className="agri-stat-label">Completed Loans</span>
                  <h2>{completedLoans}</h2>
                  <p>Successfully completed</p>
                </div>
                <div className="agri-stat-icon">✓</div>
              </div>
              <div className="agri-stat-bottom">
                <span className="stat-dot green-dot"></span>
                {totalLoans
                  ? `${((completedLoans / totalLoans) * 100).toFixed(1)}% of applications`
                  : "No applications yet"}
              </div>
            </div>

            {/* CREDITED LOANS */}
            <div className="agri-stat-card credited-stat pending-stat">
              <div className="agri-stat-top">
                <div>
                  <span className="agri-stat-label">Credited Loans</span>
                  <h2>{creditedLoans}</h2>
                  <p>Investment credited</p>
                </div>
                <div className="agri-stat-icon">₹</div>
              </div>
              <div className="agri-stat-bottom">
                <span className="stat-dot orange-dot"></span>
                {creditedLoans} credited applications
              </div>
            </div>

            {/* PENDING LOANS */}
            <div className="agri-stat-card pending-loan-stat">
              <div className="agri-stat-top">
                <div>
                  <span className="agri-stat-label">Pending Loans</span>
                  <h2>{pendingLoans}</h2>
                  <p>Awaiting loan processing</p>
                </div>
                <div className="agri-stat-icon">⏳</div>
              </div>
              <div className="agri-stat-bottom">
                <span className="stat-dot orange-dot"></span>
                {pendingLoans} applications awaiting action
              </div>
            </div>

            {/* VERIFIED LOANS */}
            <div className="agri-stat-card verified-stat">
              <div className="agri-stat-top">
                <div>
                  <span className="agri-stat-label">Verified Loans</span>
                  <h2>{verifiedLoans}</h2>
                  <p>Verified loan applications</p>
                </div>
                <div className="agri-stat-icon">✓</div>
              </div>
              <div className="agri-stat-bottom">
                <span className="stat-dot purple-dot"></span>
                {verifiedLoans} verified applications
              </div>
            </div>

          </div>

          {/* MAIN LOAN SECTION */}
          <div className="agri-loans-panel">

            <div className="agri-panel-header">
              <div>
                <div className="agri-panel-heading">
                  <span className="agri-panel-heading-icon">🌾</span>
                  <h2>Loan Applications</h2>
                </div>
                <p>View and monitor all farmer loan applications.</p>
              </div>

              <div className="agri-total-indicator">
                <span></span>
                {totalLoans} Records
              </div>
            </div>

            {/* SEARCH */}
            <div className="agri-loan-toolbar">
              <div className="agri-search-box">
                <span>⌕</span>

                <input
                  type="text"
                  placeholder="Search farm name or loan ID..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />

                {searchTerm && (
                  <button
                    className="agri-clear-search"
                    onClick={() => setSearchTerm("")}
                    aria-label="Clear search"
                  >
                    ×
                  </button>
                )}
              </div>

              <div className="agri-filter-group">
                {filters.map((filter) => (
                  <button
                    key={filter.label}
                    className={`agri-filter-btn ${
                      activeFilter === filter.label ? "active" : ""
                    }`}
                    onClick={() => setActiveFilter(filter.label)}
                  >
                    {filter.label}
                    <span>{filter.count}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* LOAN TABLE */}
            {loading ? (
              <div className="agri-loading-state">
                <div className="agri-loader"></div>
                <h3>Loading Loan Applications</h3>
                <p>
                  Please wait while we retrieve the latest loan records.
                </p>
              </div>
            ) : filteredLoans.length > 0 ? (
              <>
                <div className="agri-table-wrapper">
                  <table className="agri-loan-table">
                    <thead>
                      <tr>
                        <th>FARM DETAILS</th>
                        <th>LOAN ID</th>
                        <th>LOAN AMOUNT</th>
                        <th>INTEREST RATE</th>
                        <th>DURATION</th>
                        <th>APPLICATION STATUS</th>
                      </tr>
                    </thead>

                    <tbody>
                      {filteredLoans.map((loan) => {
                        const status = getStatus(loan.status);
                        const displayStatus = getDisplayStatus(loan.status);
                        const statusClass = getStatusCategory(loan.status);

                        return (
                          <tr key={loan._id}>
                            <td>
                              <div className="agri-farm-cell">
                                <div className="agri-farm-avatar">
                                  🌱
                                </div>
                                <div>
                                  <strong>
                                    {loan.farm?.name || "Unknown Farm"}
                                  </strong>
                                  <span>Agricultural Farm</span>
                                </div>
                              </div>
                            </td>

                            <td>
                              <span className="agri-loan-id">
                                #{loan._id || "N/A"}
                              </span>
                            </td>

                            <td>
                              <strong className="agri-amount">
                                {formatCurrency(loan.amount)}
                              </strong>
                            </td>

                            <td>
                              <span className="agri-interest">
                                {loan.interestRate ?? 0}%
                              </span>
                              <span className="agri-cell-subtext">
                                Annual interest
                              </span>
                            </td>

                            <td>
                              <strong className="agri-duration">
                                {loan.duration ?? 0}
                              </strong>
                              <span className="agri-cell-subtext">
                                Months
                              </span>
                            </td>

                            <td>
                              <span
                                className={`agri-status-badge ${statusClass}`}
                                title={`Backend status: ${status}`}
                              >
                                <span className="agri-status-dot"></span>
                                {displayStatus}
                              </span>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>

                <div className="agri-table-footer">
                  <span>
                    Showing <strong>{filteredLoans.length}</strong> of{" "}
                    <strong>{totalLoans}</strong> loan applications
                  </span>

                  <span className="agri-secure-label">
                    <span>🔒</span> Secure Admin View
                  </span>
                </div>
              </>
            ) : (
              <div className="agri-empty-state">
                <div className="agri-empty-icon">
                  {searchTerm ? "🔎" : "🌱"}
                </div>

                <h3>
                  {searchTerm || activeFilter !== "All"
                    ? "No Matching Loans Found"
                    : "No Loan Applications Yet"}
                </h3>

                <p>
                  {searchTerm || activeFilter !== "All"
                    ? "Try changing your search term or selecting another status filter."
                    : "Loan applications submitted by farmers will appear here."}
                </p>

                {(searchTerm || activeFilter !== "All") && (
                  <button
                    className="agri-reset-btn"
                    onClick={() => {
                      setSearchTerm("");
                      setActiveFilter("All");
                    }}
                  >
                    Clear Filters
                  </button>
                )}
              </div>
            )}

          </div>

          {/* FOOTER */}
          <div className="agri-dashboard-footer">
            <span>🌿 AgriVault Financial Management</span>
            <span>Admin Loan Monitoring Dashboard</span>
          </div>

        </div>
      </div>
    </>
  );
};

export default AdminLoansDashboard;
