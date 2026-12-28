
import React, { useState, useEffect, useMemo, useCallback } from "react";
import Navbar from "../Navbar/Navbar";
import { NavLink } from "react-router-dom";
import API from "../../API";
import "./InvestorTracking.css";

import {
  FiTrendingUp,
  FiDollarSign,
  FiBriefcase,
  FiCheckCircle,
  FiClock,
  FiXCircle,
  FiSearch,
  FiRefreshCw,
  FiMapPin,
  FiCalendar,
  FiArrowUpRight,
  FiActivity,
  FiAlertCircle,
  FiSprout,
  FiFilter,
  FiCreditCard,
  FiFeather
} from "react-icons/fi";

const InvestorTracking = () => {
  const [investments, setInvestments] = useState([]);
  const [stats, setStats] = useState({
    totalInvested: 0,
    totalReturns: 0,
    activeInvestments: 0
  });

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [filterStatus, setFilterStatus] = useState("all");
  const [sortOrder, setSortOrder] = useState("newest");

  const fetchInvestments = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const response = await API.get("/investments/tracking");

      const allInvestments = Array.isArray(response.data?.investments)
        ? response.data.investments
        : [];

      const creditedInvestments = allInvestments.filter(
        (inv) => String(inv.status || "").toLowerCase() === "credited"
      );

      const calculatedTotal = allInvestments.reduce(
        (sum, inv) => sum + Number(inv.amount || 0),
        0
      );

      setInvestments(allInvestments);

      setStats({
        totalInvested: Number(
          response.data?.stats?.totalInvested ?? calculatedTotal
        ),
        totalReturns: Number(response.data?.stats?.totalReturns || 0),
        activeInvestments: Number(
          response.data?.stats?.activeInvestments ??
          creditedInvestments.length
        )
      });
    } catch (err) {
      console.error("Error fetching investment tracking data:", err);
      setError("Unable to load your investment tracking details. Please try again.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchInvestments();
  }, [fetchInvestments]);

  const formatAmount = (amount) =>
    Number(amount || 0).toLocaleString("en-IN", {
      maximumFractionDigits: 2
    });

  const formatDate = (date) => {
    if (!date) return "Not available";

    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) return "Not available";

    return parsedDate.toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric"
    });
  };

  const getStatus = (status) =>
    String(status || "pending").toLowerCase().trim();

  const getStatusLabel = (status) => {
    const value = getStatus(status);

    if (value === "credited") return "Credited";
    if (value === "pending") return "Pending";
    if (value === "rejected") return "Rejected";

    return value.charAt(0).toUpperCase() + value.slice(1);
  };

  const getStatusDescription = (status) => {
    const value = getStatus(status);

    if (value === "credited") {
      return "Your investment has been credited successfully.";
    }

    if (value === "pending") {
      return "Your investment is waiting for verification.";
    }

    if (value === "rejected") {
      return "This investment was not approved.";
    }

    return "Check the latest status of this investment.";
  };

  const statusCounts = useMemo(() => {
    return investments.reduce(
      (counts, investment) => {
        const status = getStatus(investment.status);

        if (status === "credited") counts.credited += 1;
        else if (status === "pending") counts.pending += 1;
        else if (status === "rejected") counts.rejected += 1;
        else counts.other += 1;

        return counts;
      },
      { credited: 0, pending: 0, rejected: 0, other: 0 }
    );
  }, [investments]);

  const filteredInvestments = useMemo(() => {
    const search = searchTerm.toLowerCase().trim();

    return investments
      .filter((investment) => {
        const farmName = investment.farm?.name || "Farm Investment";
        const description = investment.farm?.description || "";
        const location = investment.farm?.location || "";
        const status = getStatus(investment.status);

        const matchesSearch = [
          farmName,
          description,
          location,
          investment._id || ""
        ].some((value) => String(value).toLowerCase().includes(search));

        const matchesStatus =
          filterStatus === "all" || status === filterStatus;

        return matchesSearch && matchesStatus;
      })
      .sort((a, b) => {
        const dateA = new Date(a.startDate || 0).getTime() || 0;
        const dateB = new Date(b.startDate || 0).getTime() || 0;

        return sortOrder === "newest"
          ? dateB - dateA
          : dateA - dateB;
      });
  }, [investments, searchTerm, filterStatus, sortOrder]);

  const averageInvestment = investments.length
    ? stats.totalInvested / investments.length
    : 0;

  return (
    <>
      <Navbar UserType="investor" />

      <div className="tracking-dashboard">

        {/* HERO SECTION */}
        <section className="tracking-hero">
          <div className="tracking-hero-content">
            <div className="tracking-hero-tag">
              <FiActivity />
              INVESTMENT PERFORMANCE CENTER
            </div>

            <h1>
              Track Your Growth.
              <span> Follow Every Investment.</span>
            </h1>

            <p>
              Stay informed about your agricultural investments, monitor
              credited amounts and follow the latest investment status.
            </p>

            <div className="tracking-hero-bottom">
              <div>
                <FiCheckCircle />
                <span>Transparent investment tracking</span>
              </div>

              <div>
                <FiFeather />
                <span>Growing agricultural opportunities</span>
              </div>
            </div>
          </div>

          <div className="tracking-hero-visual">
            <div className="tracking-visual-circle circle-one" />
            <div className="tracking-visual-circle circle-two" />

            <div className="tracking-visual-card">
              <div className="tracking-visual-icon">
                <FiTrendingUp />
              </div>
              <span>YOUR INVESTMENT PORTFOLIO</span>
              <h3>Growth in Progress</h3>
              <p>Every investment has a journey.</p>

              <div className="tracking-visual-line">
                <span />
              </div>
            </div>
          </div>
        </section>

        <main className="tracking-main">

          {/* PAGE HEADING */}
          <section className="tracking-page-heading">
            <div>
              <span className="tracking-eyebrow">PORTFOLIO MANAGEMENT</span>
              <h2>Investment Tracking</h2>
              <p>Review your investment performance and current status.</p>
            </div>

            <button
              className="tracking-refresh-btn"
              onClick={fetchInvestments}
              disabled={loading}
              type="button"
            >
              <FiRefreshCw className={loading ? "tracking-spin" : ""} />
              Refresh
            </button>
          </section>

          {/* SUMMARY CARDS */}
          <section className="tracking-stats-grid">

            <article className="tracking-stat-card tracking-stat-green">
              <div className="tracking-stat-top">
                <div className="tracking-stat-icon">
                  <FiDollarSign />
                </div>
                <span>PORTFOLIO VALUE</span>
              </div>

              <h3>₹{formatAmount(stats.totalInvested)}</h3>
              <p>Total Invested</p>

              <div className="tracking-stat-footer">
                <FiBriefcase />
                Across all investments
              </div>
            </article>

            <article className="tracking-stat-card tracking-stat-blue">
              <div className="tracking-stat-top">
                <div className="tracking-stat-icon">
                  <FiTrendingUp />
                </div>
                <span>RETURNS</span>
              </div>

              <h3>₹{formatAmount(stats.totalReturns)}</h3>
              <p>Total Returns</p>

              <div className="tracking-stat-footer">
                <FiActivity />
                Returns reported by your account
              </div>
            </article>

            <article className="tracking-stat-card tracking-stat-purple">
              <div className="tracking-stat-top">
                <div className="tracking-stat-icon">
                  <FiCheckCircle />
                </div>
                <span>ACTIVE PORTFOLIO</span>
              </div>

              <h3>{stats.activeInvestments}</h3>
              <p>Credited Investments</p>

              <div className="tracking-stat-footer">
                <FiCheckCircle />
                Successfully credited
              </div>
            </article>

            <article className="tracking-stat-card tracking-stat-orange">
              <div className="tracking-stat-top">
                <div className="tracking-stat-icon">
                  <FiClock />
                </div>
                <span>AWAITING REVIEW</span>
              </div>

              <h3>{statusCounts.pending}</h3>
              <p>Pending Investments</p>

              <div className="tracking-stat-footer">
                <FiClock />
                Awaiting verification
              </div>
            </article>

          </section>

          {/* PORTFOLIO INSIGHTS */}
          <section className="tracking-insights-section">

            <div className="tracking-section-heading">
              <div>
                <span className="tracking-eyebrow">PORTFOLIO ACTIVITY</span>
                <h2>Your Investment Snapshot</h2>
                <p>A quick breakdown of your current investment records.</p>
              </div>
            </div>

            <div className="tracking-insights-grid">

              <div className="tracking-insight-card">
                <div className="tracking-insight-heading">
                  <div className="tracking-insight-icon">
                    <FiBriefcase />
                  </div>
                  <span>Total Records</span>
                </div>

                <strong>{investments.length}</strong>
                <p>Investments in your portfolio</p>
              </div>

              <div className="tracking-insight-card">
                <div className="tracking-insight-heading">
                  <div className="tracking-insight-icon credited">
                    <FiCheckCircle />
                  </div>
                  <span>Credited</span>
                </div>

                <strong>{statusCounts.credited}</strong>
                <p>Successfully credited investments</p>
              </div>

              <div className="tracking-insight-card">
                <div className="tracking-insight-heading">
                  <div className="tracking-insight-icon pending">
                    <FiClock />
                  </div>
                  <span>Pending</span>
                </div>

                <strong>{statusCounts.pending}</strong>
                <p>Investments awaiting review</p>
              </div>

              <div className="tracking-insight-card">
                <div className="tracking-insight-heading">
                  <div className="tracking-insight-icon rejected">
                    <FiXCircle />
                  </div>
                  <span>Rejected</span>
                </div>

                <strong>{statusCounts.rejected}</strong>
                <p>Investments not approved</p>
              </div>

            </div>

            <div className="tracking-overview-panel">
              <div className="tracking-overview-title">
                <div>
                  <span>INVESTMENT STATUS BREAKDOWN</span>
                  <h3>Portfolio Overview</h3>
                </div>
                <FiActivity />
              </div>

              <div className="tracking-status-bar">
                {investments.length > 0 ? (
                  <>
                    <span
                      className="bar-credited"
                      style={{
                        width: `${(statusCounts.credited / investments.length) * 100}%`
                      }}
                    />
                    <span
                      className="bar-pending"
                      style={{
                        width: `${(statusCounts.pending / investments.length) * 100}%`
                      }}
                    />
                    <span
                      className="bar-rejected"
                      style={{
                        width: `${(statusCounts.rejected / investments.length) * 100}%`
                      }}
                    />
                    <span
                      className="bar-other"
                      style={{
                        width: `${(statusCounts.other / investments.length) * 100}%`
                      }}
                    />
                  </>
                ) : (
                  <span className="bar-empty" />
                )}
              </div>

              <div className="tracking-status-legend">
                <span><i className="legend-credited" /> Credited ({statusCounts.credited})</span>
                <span><i className="legend-pending" /> Pending ({statusCounts.pending})</span>
                <span><i className="legend-rejected" /> Rejected ({statusCounts.rejected})</span>
                {statusCounts.other > 0 && (
                  <span><i className="legend-other" /> Other ({statusCounts.other})</span>
                )}
              </div>
            </div>

          </section>

          {/* INVESTMENT LIST */}
          <section className="tracking-investments-section">

            <div className="tracking-section-heading tracking-list-heading">
              <div>
                <span className="tracking-eyebrow">YOUR AGRICULTURAL ASSETS</span>
                <h2>My Investments</h2>
                <p>Explore each investment and check its latest tracking details.</p>
              </div>

              <div className="tracking-count-badge">
                <FiCreditCard />
                {investments.length} Records
              </div>
            </div>

            {/* SEARCH AND FILTER */}
            <div className="tracking-toolbar">

              <div className="tracking-search">
                <FiSearch />
                <input
                  type="text"
                  placeholder="Search farm, location or investment ID..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />

                {searchTerm && (
                  <button
                    type="button"
                    onClick={() => setSearchTerm("")}
                    aria-label="Clear search"
                  >
                    ×
                  </button>
                )}
              </div>

              <div className="tracking-filter-wrap">
                <FiFilter />
                <select
                  value={filterStatus}
                  onChange={(e) => setFilterStatus(e.target.value)}
                  aria-label="Filter investments by status"
                >
                  <option value="all">All Statuses</option>
                  <option value="credited">Credited</option>
                  <option value="pending">Pending</option>
                  <option value="rejected">Rejected</option>
                </select>
              </div>

              <select
                className="tracking-sort"
                value={sortOrder}
                onChange={(e) => setSortOrder(e.target.value)}
                aria-label="Sort investments"
              >
                <option value="newest">Newest First</option>
                <option value="oldest">Oldest First</option>
              </select>

            </div>

            {/* QUICK FILTERS */}
            <div className="tracking-quick-filters">
              <button
                className={filterStatus === "all" ? "selected" : ""}
                onClick={() => setFilterStatus("all")}
                type="button"
              >
                All <strong>{investments.length}</strong>
              </button>

              <button
                className={filterStatus === "credited" ? "selected" : ""}
                onClick={() => setFilterStatus("credited")}
                type="button"
              >
                <i className="quick-credited" />
                Credited <strong>{statusCounts.credited}</strong>
              </button>

              <button
                className={filterStatus === "pending" ? "selected" : ""}
                onClick={() => setFilterStatus("pending")}
                type="button"
              >
                <i className="quick-pending" />
                Pending <strong>{statusCounts.pending}</strong>
              </button>

              <button
                className={filterStatus === "rejected" ? "selected" : ""}
                onClick={() => setFilterStatus("rejected")}
                type="button"
              >
                <i className="quick-rejected" />
                Rejected <strong>{statusCounts.rejected}</strong>
              </button>
            </div>

            {/* LOADING */}
            {loading ? (
              <div className="tracking-loading">
                <div className="tracking-loader" />
                <h3>Loading your portfolio</h3>
                <p>Preparing your investment tracking details...</p>
              </div>
            ) : error ? (
              <div className="tracking-error">
                <FiAlertCircle />
                <h3>Something went wrong</h3>
                <p>{error}</p>
                <button type="button" onClick={fetchInvestments}>
                  <FiRefreshCw /> Try Again
                </button>
              </div>
            ) : filteredInvestments.length > 0 ? (

              <div className="tracking-investment-grid">
                {filteredInvestments.map((investment) => {
                  const status = getStatus(investment.status);

                  return (
                    <article
                      className="tracking-investment-card"
                      key={investment._id}
                    >
                      <div className="tracking-card-top">
                        <div className="tracking-farm-icon">
                          <FiFeather />
                        </div>

                        <span className={`tracking-status status-${status.replace(/[^a-z0-9_-]/g, "")}`}>
                          {status === "credited" && <FiCheckCircle />}
                          {status === "pending" && <FiClock />}
                          {status === "rejected" && <FiXCircle />}
                          {getStatusLabel(status)}
                        </span>
                      </div>

                      <div className="tracking-farm-info">
                        <span className="tracking-card-eyebrow">
                          AGRICULTURAL INVESTMENT
                        </span>

                        <h3>{investment.farm?.name || "Farm Investment"}</h3>

                        <p className="tracking-farm-location">
                          <FiMapPin />
                          {investment.farm?.location || "Location unavailable"}
                        </p>

                        <p className="tracking-farm-description">
                          {investment.farm?.description ||
                            "No farm description is available for this investment."}
                        </p>
                      </div>

                      <div className="tracking-card-divider" />

                      <div className="tracking-investment-amount">
                        <div>
                          <span>AMOUNT INVESTED</span>
                          <h4>₹{formatAmount(investment.amount)}</h4>
                        </div>

                        <div className="tracking-amount-symbol">
                          <FiTrendingUp />
                        </div>
                      </div>

                      <div className="tracking-card-details">
                        <div>
                          <span><FiActivity /> Interest Rate</span>
                          <strong>
                            {investment.interestRate != null
                              ? `${investment.interestRate}%`
                              : "Not available"}
                          </strong>
                        </div>

                        <div>
                          <span><FiCalendar /> Start Date</span>
                          <strong>{formatDate(investment.startDate)}</strong>
                        </div>
                      </div>

                      <div className="tracking-card-status-info">
                        <div className="tracking-status-info-icon">
                          <FiAlertCircle />
                        </div>
                        <p>{getStatusDescription(status)}</p>
                      </div>

                      <div className="tracking-card-footer">
                        <span>
                          ID: {investment._id
                            ? `${String(investment._id).slice(0, 12)}...`
                            : "Not available"}
                        </span>

                        <span className="tracking-card-footer-status">
                          {getStatusLabel(status)}
                        </span>
                      </div>
                    </article>
                  );
                })}
              </div>

            ) : (
              <div className="tracking-empty">
                <div className="tracking-empty-icon">
                  <FiSearch />
                </div>

                <h3>
                  {investments.length === 0
                    ? "No investments yet"
                    : "No matching investments"}
                </h3>

                <p>
                  {investments.length === 0
                    ? "Your investment records will appear here once you make an investment."
                    : "Try another search term or change your status filter."}
                </p>

                {investments.length > 0 && (
                  <button
                    type="button"
                    onClick={() => {
                      setSearchTerm("");
                      setFilterStatus("all");
                    }}
                  >
                    Clear Filters
                  </button>
                )}
              </div>
            )}

          </section>

          {/* PORTFOLIO INSIGHT */}
          {!loading && !error && investments.length > 0 && (
            <section className="tracking-bottom-insight">
              <div className="tracking-bottom-icon">
                <FiTrendingUp />
              </div>

              <div>
                <span>YOUR PORTFOLIO INSIGHT</span>
                <h3>Your average investment is ₹{formatAmount(averageInvestment)}</h3>
                <p>
                  Based on {investments.length} investment
                  {investments.length === 1 ? "" : " records"} currently available
                  in your tracking portfolio.
                </p>
              </div>
            </section>
          )}

          {/* SUPPORT BANNER */}
          <section className="tracking-support-banner">
            <div className="tracking-support-icon">
              <FiAlertCircle />
            </div>

            <div className="tracking-support-text">
              <span>NEED ASSISTANCE?</span>
              <h3>Have a question about your investment?</h3>
              <p>Contact our support team if you need help with your tracking details.</p>
            </div>

            <NavLink to="/issue/farmer" className="tracking-support-button">
              Report an Issue <FiArrowUpRight />
            </NavLink>
          </section>

        </main>
      </div>
    </>
  );
};

export default InvestorTracking;
