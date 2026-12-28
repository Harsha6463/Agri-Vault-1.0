
import React, { useState, useEffect, useMemo, useCallback } from "react";
import { toast } from "sonner";
import {
  FiActivity,
  FiSearch,
  FiRefreshCw,
  FiCheckCircle,
  FiClock,
  FiDollarSign,
  FiTrendingUp,
  FiShield,
  FiArrowUpRight,
  FiArrowDownRight,
  FiUser,
  FiMapPin,
  FiCalendar,
  FiPercent,
  FiCreditCard,
  FiCheck,
  FiAlertCircle,
  FiFilter,
  FiX,
  FiEye,
  FiBriefcase,
} from "react-icons/fi";

import API from "../../../API";
import Navbar from "../../Navbar/Navbar";
import "./Verified.css";

const formatCurrency = (amount) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(Number(amount) || 0);

const normalizeStatus = (status) =>
  String(status || "pending").toLowerCase().trim();

const AdminVerifyInvestments = () => {
  const [investments, setInvestments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [search, setSearch] = useState("");
  const [activeFilter, setActiveFilter] = useState("all");
  const [sortBy, setSortBy] = useState("newest");
  const [selectedInvestment, setSelectedInvestment] = useState(null);
  const [actionLoading, setActionLoading] = useState({});

  // FETCH INVESTMENTS
  const getPendingLoans = useCallback(async (showRefresh = false) => {
    if (showRefresh) {
      setRefreshing(true);
    } else {
      setLoading(true);
    }

    try {
      const response = await API.get("/loans/pending-investments");
      const data = response.data?.data ?? response.data;

      setInvestments(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error("Error fetching investments:", error);

      toast.error(
        error.response?.data?.message ||
          "Unable to load investment records."
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    getPendingLoans();
  }, [getPendingLoans]);

  // GET INVESTORS
  const getInvestors = (loan) => {
    if (!Array.isArray(loan?.investors)) return [];

    return loan.investors.map((item) => {
      const investor =
        item?.investor && typeof item.investor === "object"
          ? item.investor
          : {
              _id: item?.investor,
              name: "Investor",
            };

      return {
        ...item,
        investor,
        amount: Number(item?.amount) || 0,
      };
    });
  };

  // GET FIRST INVESTOR FOR EXISTING LOAN-BASED ACTIONS
  const getInvestor = (loan) => {
    return getInvestors(loan)[0]?.investor || {};
  };

  const getInvestorName = (loan) => {
    const investor = getInvestor(loan);

    return (
      investor.name ||
      investor.fullName ||
      investor.firstName ||
      investor.email ||
      "Investor"
    );
  };

  const getInvestorEmail = (loan) => {
    return getInvestor(loan).email || "Email not available";
  };

  const getFarmName = (loan) =>
    loan.farm?.name || loan.farmName || "Unnamed Farm";

  // INVESTMENT AMOUNT
  // Handle negative stored values without displaying negative contributions.
  const getInvestmentAmount = (loan) => {
    const investors = getInvestors(loan);

    if (investors.length > 0) {
      return investors.reduce(
        (sum, investor) =>
          sum + Math.abs(Number(investor.amount) || 0),
        0
      );
    }

    return Math.abs(Number(loan?.amount) || 0);
  };

  // ACTION LOADING
  const setActionState = (loanId, action, value) => {
    setActionLoading((prev) => ({
      ...prev,
      [`${loanId}-${action}`]: value,
    }));
  };

  // VERIFY INVESTMENT
  const verifyInvestment = async (loan) => {
    const loanId = loan._id;
    const investorId = getInvestor(loan)._id;

    if (!investorId) {
      toast.error("Investor information is missing.");
      return;
    }

    if (normalizeStatus(loan.status) !== "pending") {
      toast.error("Only pending investments can be verified.");
      return;
    }

    setActionState(loanId, "verify", true);

    try {
      const response = await API.post("/loans/verify-investment", {
        loanId,
        investorId,
      });

      const updatedLoan = response.data?.loan;

      setInvestments((prev) =>
        prev.map((item) =>
          item._id === loanId
            ? {
                ...item,
                ...(updatedLoan || {}),
                status: updatedLoan?.status || "verified",
              }
            : item
        )
      );

      toast.success("Investment verified successfully!");

      await getPendingLoans(true);
    } catch (error) {
      console.error("Verification error:", error);

      toast.error(
        error.response?.data?.message ||
          "Unable to verify this investment."
      );
    } finally {
      setActionState(loanId, "verify", false);
    }
  };

  // CREDIT INVESTMENT
  const creditInvestment = async (loan) => {
    const loanId = loan._id;
    const investorId = getInvestor(loan)._id;
    const investmentAmount = getInvestmentAmount(loan);

    if (!investorId) {
      toast.error("Investor information is missing.");
      return;
    }

    if (normalizeStatus(loan.status) !== "verified") {
      toast.error("Verify the investment before crediting it.");
      return;
    }

    const confirmed = window.confirm(
      `Are you sure you want to credit ${formatCurrency(
        investmentAmount
      )} for ${getFarmName(loan)}?`
    );

    if (!confirmed) return;

    setActionState(loanId, "credit", true);

    try {
      const response = await API.post("/loans/credit-investment", {
        loanId,
        investorId,
      });

      const updatedLoan = response.data?.loan;

      // UPDATE STATUS IMMEDIATELY AFTER SUCCESSFUL API RESPONSE
      setInvestments((prev) =>
        prev.map((item) =>
          item._id === loanId
            ? {
                ...item,
                ...(updatedLoan || {}),
                status: "credited",
              }
            : item
        )
      );

      // UPDATE OPEN DETAILS MODAL IF IT BELONGS TO THIS INVESTMENT
      setSelectedInvestment((prev) =>
        prev && prev._id === loanId
          ? {
              ...prev,
              ...(updatedLoan || {}),
              status: "credited",
            }
          : prev
      );

      toast.success("Investment credited successfully!");

    } catch (error) {
      console.error("Credit error:", error);

      toast.error(
        error.response?.data?.message ||
          "Unable to credit this investment."
      );
    } finally {
      setActionState(loanId, "credit", false);
    }
  };

  // DASHBOARD STATISTICS
  const stats = useMemo(() => {
    let pending = 0;
    let verified = 0;
    let credited = 0;

    let totalAmount = 0;
    let pendingAmount = 0;
    let creditedAmount = 0;

    investments.forEach((loan) => {
      const status = normalizeStatus(loan.status);
      const amount = getInvestmentAmount(loan);

      totalAmount += amount;

      if (status === "pending") {
        pending++;
        pendingAmount += amount;
      } else if (status === "verified") {
        verified++;
      } else if (status === "credited") {
        credited++;
        creditedAmount += amount;
      }
    });

    return {
      total: investments.length,
      pending,
      verified,
      credited,
      totalAmount,
      pendingAmount,
      creditedAmount,
    };
  }, [investments]);

  // FILTER AND SEARCH
  const filteredInvestments = useMemo(() => {
    let result = [...investments];

    if (activeFilter !== "all") {
      result = result.filter(
        (loan) => normalizeStatus(loan.status) === activeFilter
      );
    }

    if (search.trim()) {
      const term = search.toLowerCase();

      result = result.filter((loan) => {
        const investorNames = getInvestors(loan)
          .map((item) =>
            (
              item.investor.name ||
              item.investor.fullName ||
              item.investor.firstName ||
              ""
            ).toLowerCase()
          )
          .join(" ");

        const investorEmails = getInvestors(loan)
          .map((item) => (item.investor.email || "").toLowerCase())
          .join(" ");

        const farmName = getFarmName(loan).toLowerCase();
        const loanId = String(loan._id || "").toLowerCase();

        return (
          investorNames.includes(term) ||
          investorEmails.includes(term) ||
          farmName.includes(term) ||
          loanId.includes(term)
        );
      });
    }

    result.sort((a, b) => {
      if (sortBy === "highest") {
        return getInvestmentAmount(b) - getInvestmentAmount(a);
      }

      if (sortBy === "lowest") {
        return getInvestmentAmount(a) - getInvestmentAmount(b);
      }

      return (
        new Date(b.createdAt || 0).getTime() -
        new Date(a.createdAt || 0).getTime()
      );
    });

    return result;
  }, [investments, activeFilter, search, sortBy]);

  // STATUS CONFIGURATION
  const getStatusInfo = (status) => {
    const value = normalizeStatus(status);

    if (value === "verified") {
      return {
        label: "Verified",
        className: "av-status-verified",
        icon: <FiCheckCircle />,
      };
    }

    if (value === "credited") {
      return {
        label: "Credited",
        className: "av-status-credited",
        icon: <FiDollarSign />,
      };
    }

    return {
      label: "Pending",
      className: "av-status-pending",
      icon: <FiClock />,
    };
  };

  const clearFilters = () => {
    setSearch("");
    setActiveFilter("all");
    setSortBy("newest");
  };

  return (
    <div className="av-investment-page">
      <Navbar UserType="admin" />

      <main className="av-investment-main">
        {/* HEADER */}
        <section className="av-dashboard-header">
          <div>
            <div className="av-eyebrow">
              <FiShield />
              AGRIVAULT ADMINISTRATION
            </div>

            <h1>Investment Management</h1>

            <p>
              Review investor commitments, verify investments and
              manage agricultural fund disbursements.
            </p>
          </div>

          <button
            className="av-refresh-button"
            onClick={() => getPendingLoans(true)}
            disabled={refreshing}
          >
            <FiRefreshCw className={refreshing ? "av-spin" : ""} />
            {refreshing ? "Refreshing..." : "Refresh Data"}
          </button>
        </section>

        {/* OVERVIEW */}
        <section className="av-stats-grid">
          <div className="av-stat-card av-stat-total">
            <div className="av-stat-top">
              <span>Total Investments</span>
              <div className="av-stat-icon">
                <FiBriefcase />
              </div>
            </div>

            <h2>{stats.total}</h2>

            <div className="av-stat-bottom">
              <FiActivity />
              <span>All investment records</span>
            </div>
          </div>

          <div className="av-stat-card av-stat-pending">
            <div className="av-stat-top">
              <span>Pending Verification</span>
              <div className="av-stat-icon">
                <FiClock />
              </div>
            </div>

            <h2>{stats.pending}</h2>

            <div className="av-stat-bottom">
              <FiAlertCircle />
              <span>
                {formatCurrency(stats.pendingAmount)} awaiting review
              </span>
            </div>
          </div>

          <div className="av-stat-card av-stat-verified">
            <div className="av-stat-top">
              <span>Verified Investments</span>
              <div className="av-stat-icon">
                <FiCheckCircle />
              </div>
            </div>

            <h2>{stats.verified}</h2>

            <div className="av-stat-bottom">
              <FiCheck />
              <span>Approved for credit</span>
            </div>
          </div>

          <div className="av-stat-card av-stat-credited">
            <div className="av-stat-top">
              <span>Successfully Credited</span>
              <div className="av-stat-icon">
                <FiDollarSign />
              </div>
            </div>

            <h2>{stats.credited}</h2>

            <div className="av-stat-bottom">
              <FiTrendingUp />
              <span>
                {formatCurrency(stats.creditedAmount)} credited
              </span>
            </div>
          </div>
        </section>

        {/* FINANCIAL SUMMARY */}
        <section className="av-financial-strip">
          <div className="av-financial-info">
            <div className="av-financial-icon">
              <FiCreditCard />
            </div>

            <div>
              <span>Total Investment Value</span>
              <h2>{formatCurrency(stats.totalAmount)}</h2>
            </div>
          </div>

          <div className="av-financial-divider"></div>

          <div className="av-financial-info">
            <div className="av-financial-icon av-financial-green">
              <FiArrowDownRight />
            </div>

            <div>
              <span>Successfully Disbursed</span>
              <h2>{formatCurrency(stats.creditedAmount)}</h2>
            </div>
          </div>

          <div className="av-financial-divider"></div>

          <div className="av-financial-info">
            <div className="av-financial-icon av-financial-orange">
              <FiArrowUpRight />
            </div>

            <div>
              <span>Awaiting Verification</span>
              <h2>{formatCurrency(stats.pendingAmount)}</h2>
            </div>
          </div>
        </section>

        {/* INVESTMENT MANAGEMENT */}
        <section className="av-management-section">
          <div className="av-section-heading">
            <div>
              <span className="av-section-label">
                INVESTMENT WORKSPACE
              </span>
              <h2>Investment Requests</h2>
              <p>Review and manage each investor's commitment.</p>
            </div>

            <span className="av-record-count">
              {filteredInvestments.length} Records
            </span>
          </div>

          {/* SEARCH AND FILTERS */}
          <div className="av-toolbar">
            <div className="av-search-box">
              <FiSearch />

              <input
                type="search"
                placeholder="Search farm, investor, email or ID..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />

              {search && (
                <button
                  type="button"
                  onClick={() => setSearch("")}
                  aria-label="Clear search"
                >
                  <FiX />
                </button>
              )}
            </div>

            <div className="av-filter-controls">
              <div className="av-select-wrapper">
                <FiFilter />

                <select
                  value={activeFilter}
                  onChange={(e) => setActiveFilter(e.target.value)}
                >
                  <option value="all">All Status</option>
                  <option value="pending">Pending</option>
                  <option value="verified">Verified</option>
                  <option value="credited">Credited</option>
                </select>
              </div>

              <select
                className="av-sort-select"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
              >
                <option value="newest">Newest First</option>
                <option value="highest">Highest Amount</option>
                <option value="lowest">Lowest Amount</option>
              </select>

              <button
                className="av-clear-button"
                onClick={clearFilters}
                type="button"
              >
                Clear
              </button>
            </div>
          </div>

          {/* STATUS TABS */}
          <div className="av-status-tabs">
            {[
              { key: "all", label: "All", count: stats.total },
              { key: "pending", label: "Pending", count: stats.pending },
              { key: "verified", label: "Verified", count: stats.verified },
              { key: "credited", label: "Credited", count: stats.credited },
            ].map((tab) => (
              <button
                key={tab.key}
                type="button"
                className={activeFilter === tab.key ? "active" : ""}
                onClick={() => setActiveFilter(tab.key)}
              >
                {tab.label}
                <span>{tab.count}</span>
              </button>
            ))}
          </div>

          {/* INVESTMENT CARDS */}
          {loading ? (
            <div className="av-loading-state">
              <span className="av-large-spinner"></span>
              <h3>Loading investments</h3>
              <p>Fetching the latest investment records...</p>
            </div>
          ) : filteredInvestments.length > 0 ? (
            <div className="av-investment-grid">
              {filteredInvestments.map((loan) => {
                const status = getStatusInfo(loan.status);
                const currentStatus = normalizeStatus(loan.status);
                const investor = getInvestor(loan);
                const investmentAmount = getInvestmentAmount(loan);

                const verifying = !!actionLoading[`${loan._id}-verify`];
                const crediting = !!actionLoading[`${loan._id}-credit`];

                return (
                  <article className="av-investment-card" key={loan._id}>
                    {/* CARD TOP */}
                    <div className="av-card-top">
                      <div className="av-farm-icon">
                        <FiActivity />
                      </div>

                      <div
                        className={`av-status-badge ${status.className}`}
                      >
                        {status.icon}
                        {status.label}
                      </div>
                    </div>

                    {/* FARM */}
                    <div className="av-farm-details">
                      <span className="av-card-overline">
                        AGRICULTURAL PROJECT
                      </span>

                      <h3>{getFarmName(loan)}</h3>

                      <span className="av-farm-location">
                        <FiMapPin />
                        {loan.farm?.location ||
                          loan.farm?.address ||
                          "Location not provided"}
                      </span>
                    </div>

                    {/* INVESTOR */}
                    <div className="av-investor-box">
                      <div className="av-investor-avatar">
                        <FiUser />
                      </div>

                      <div>
                        <span>INVESTOR</span>
                        <h4>
                          {investor.name ||
                            investor.fullName ||
                            investor.firstName ||
                            "Investor"}
                        </h4>
                        <p>{investor.email || "Email not available"}</p>
                      </div>
                    </div>

                    {/* AMOUNT */}
                    <div className="av-amount-panel">
                      <span>INVESTMENT AMOUNT</span>
                      <h2>{formatCurrency(investmentAmount)}</h2>
                      <small>Investor contribution</small>
                    </div>

                    {/* DETAILS */}
                    <div className="av-loan-details">
                      <div>
                        <span>
                          <FiPercent /> Interest Rate
                        </span>
                        <strong>{loan.interestRate ?? "—"}%</strong>
                      </div>

                      <div>
                        <span>
                          <FiCalendar /> Duration
                        </span>
                        <strong>
                          {loan.duration
                            ? `${loan.duration} Months`
                            : "—"}
                        </strong>
                      </div>
                    </div>

                    {/* ID */}
                    <div className="av-card-reference">
                      <span>Investment ID</span>
                      <strong>
                        {String(loan._id || "N/A").slice(-10)}
                      </strong>
                    </div>

                    {/* ACTIONS */}
                    <div className="av-card-actions">
                      <button
                        type="button"
                        className="av-details-button"
                        onClick={() => setSelectedInvestment(loan)}
                      >
                        <FiEye />
                        Details
                      </button>

                      {currentStatus === "pending" && (
                        <button
                          type="button"
                          className="av-verify-button"
                          onClick={() => verifyInvestment(loan)}
                          disabled={verifying || crediting}
                        >
                          {verifying ? (
                            <>
                              <span className="av-button-spinner"></span>
                              Verifying...
                            </>
                          ) : (
                            <>
                              <FiCheckCircle />
                              Verify
                            </>
                          )}
                        </button>
                      )}

                      {currentStatus === "verified" && (
                        <button
                          type="button"
                          className="av-credit-button"
                          onClick={() => creditInvestment(loan)}
                          disabled={crediting || verifying}
                        >
                          {crediting ? (
                            <>
                              <span className="av-button-spinner"></span>
                              Crediting...
                            </>
                          ) : (
                            <>
                              <FiDollarSign />
                              Credit Investment
                            </>
                          )}
                        </button>
                      )}

                      {currentStatus === "credited" && (
                        <div className="av-completed-action">
                          <FiCheckCircle />

                          <div className="av-completed-content">
                            <strong>Successfully Credited</strong>

                            <span>
                              {formatCurrency(investmentAmount)} credited
                            </span>
                          </div>
                        </div>
                      )}
                    </div>
                  </article>
                );
              })}
            </div>
          ) : (
            <div className="av-empty-state">
              <div className="av-empty-icon">
                <FiBriefcase />
              </div>

              <h3>No investments found</h3>

              <p>
                {search || activeFilter !== "all"
                  ? "Try changing your search or filter settings."
                  : "There are currently no investment records available."}
              </p>

              <button type="button" onClick={clearFilters}>
                Clear Filters
              </button>
            </div>
          )}
        </section>

        {/* DETAILS MODAL */}
        {selectedInvestment && (
          <div
            className="av-modal-overlay"
            onClick={() => setSelectedInvestment(null)}
          >
            <div
              className="av-details-modal"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="av-modal-header">
                <div>
                  <span>INVESTMENT INFORMATION</span>
                  <h2>Investment Details</h2>
                </div>

                <button
                  type="button"
                  onClick={() => setSelectedInvestment(null)}
                  aria-label="Close details"
                >
                  <FiX />
                </button>
              </div>

              <div className="av-modal-content">
                <div className="av-modal-highlight">
                  <span>Investment Amount</span>

                  <h2>
                    {formatCurrency(
                      getInvestmentAmount(selectedInvestment)
                    )}
                  </h2>

                  <div
                    className={`av-status-badge ${
                      getStatusInfo(selectedInvestment.status).className
                    }`}
                  >
                    {getStatusInfo(selectedInvestment.status).icon}
                    {getStatusInfo(selectedInvestment.status).label}
                  </div>
                </div>

                <div className="av-modal-detail-grid">
                  <div>
                    <span>Farm / Project</span>
                    <strong>{getFarmName(selectedInvestment)}</strong>
                  </div>

                  <div>
                    <span>Investor</span>
                    <strong>
                      {getInvestorName(selectedInvestment)}
                    </strong>
                  </div>

                  <div>
                    <span>Investor Email</span>
                    <strong>
                      {getInvestorEmail(selectedInvestment)}
                    </strong>
                  </div>

                  <div>
                    <span>Interest Rate</span>
                    <strong>
                      {selectedInvestment.interestRate ?? "—"}%
                    </strong>
                  </div>

                  <div>
                    <span>Duration</span>
                    <strong>
                      {selectedInvestment.duration
                        ? `${selectedInvestment.duration} Months`
                        : "—"}
                    </strong>
                  </div>

                  <div>
                    <span>Investment ID</span>
                    <strong className="av-modal-id">
                      {selectedInvestment._id}
                    </strong>
                  </div>

                  <div>
                    <span>Farm Location</span>
                    <strong>
                      {selectedInvestment.farm?.location ||
                        selectedInvestment.farm?.address ||
                        "Not provided"}
                    </strong>
                  </div>

                  <div>
                    <span>Created Date</span>
                    <strong>
                      {selectedInvestment.createdAt
                        ? new Date(
                            selectedInvestment.createdAt
                          ).toLocaleDateString("en-IN")
                        : "Not available"}
                    </strong>
                  </div>
                </div>
              </div>

              <div className="av-modal-footer">
                <button
                  type="button"
                  onClick={() => setSelectedInvestment(null)}
                >
                  Close Details
                </button>
              </div>
            </div>
          </div>
        )}

        {/* FOOTER */}
        <footer className="av-dashboard-footer">
          <span>
            <FiShield />
            AgriVault Secure Administration
          </span>

          <span>
            Investment records are subject to server-side verification.
          </span>
        </footer>
      </main>
    </div>
  );
};

export default AdminVerifyInvestments;
