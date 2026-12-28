
import React, { useState, useEffect, useMemo, useCallback } from "react";
import "./InvestorFeed.css";
import { NavLink, useNavigate } from "react-router-dom";
import Navbar from "../Navbar/Navbar";
import API from "../../API";
import { toast, Toaster } from "sonner";

const formatMoney = (value) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(Number(value) || 0);

const getImage = (farm) => {
  const images = farm?.images;
  const image = Array.isArray(images) ? images[0] : images;

  if (typeof image !== "string" || !image.trim()) return null;

  return image.startsWith("http")
    ? image
    : `http://localhost:3600/${image.replace(/^\/+/, "")}`;
};

const InvestorFeed = () => {
  const navigate = useNavigate();

  const [loans, setLoans] = useState([]);
  const [investorId, setInvestorId] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(false);

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [sortBy, setSortBy] = useState("newest");

  const [popupOpen, setPopupOpen] = useState(false);
  const [selectedLoan, setSelectedLoan] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  // Close popup
  const closePopup = useCallback(() => {
    setPopupOpen(false);
    setSelectedLoan(null);
  }, []);

  // Fetch loan requests
  const getLoans = useCallback(async () => {
    setLoading(true);
    setError(false);

    try {
      const response = await API.get("/loans/available");

      setLoans(response.data?.loans || []);
      setInvestorId(response.data?.investorId || "");
    } catch (err) {
      console.error("Error fetching loans:", err);
      setError(true);
      toast.error("Unable to load loan requests.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    getLoans();
  }, [getLoans]);

  // Lock background scrolling and close popup with Escape
  useEffect(() => {
    if (!popupOpen) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const handleEscape = (event) => {
      if (event.key === "Escape") closePopup();
    };

    window.addEventListener("keydown", handleEscape);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleEscape);
    };
  }, [popupOpen, closePopup]);

  // Dashboard statistics
  const stats = useMemo(() => {
    const totalAmount = loans.reduce(
      (sum, loan) => sum + (Number(loan.amount) || 0),
      0
    );

    const rates = loans
      .map((loan) => Number(loan.interestRate))
      .filter((rate) => Number.isFinite(rate));

    const averageRate = rates.length
      ? rates.reduce((sum, rate) => sum + rate, 0) / rates.length
      : 0;

    const farms = new Set(
      loans.map((loan) => loan.farm?._id).filter(Boolean)
    );

    return {
      total: loans.length,
      totalAmount,
      averageRate,
      farms: farms.size,
    };
  }, [loans]);

  // Search, filter and sort
  const filteredLoans = useMemo(() => {
    let result = [...loans];

    const keyword = search.trim().toLowerCase();

    if (keyword) {
      result = result.filter((loan) => {
        const searchable = [
          loan.farm?.name,
          loan.farm?.location,
          loan.farm?.address,
          loan.status,
          loan.amount,
          loan.interestRate,
          loan.duration,
        ]
          .filter(Boolean)
          .join(" ")
          .toLowerCase();

        return searchable.includes(keyword);
      });
    }

    if (statusFilter !== "All") {
      result = result.filter(
        (loan) =>
          String(loan.status || "").toLowerCase() ===
          statusFilter.toLowerCase()
      );
    }

    result.sort((a, b) => {
      switch (sortBy) {
        case "amountHigh":
          return Number(b.amount || 0) - Number(a.amount || 0);

        case "amountLow":
          return Number(a.amount || 0) - Number(b.amount || 0);

        case "interestHigh":
          return Number(b.interestRate || 0) - Number(a.interestRate || 0);

        case "duration":
          return Number(a.duration || 0) - Number(b.duration || 0);

        case "newest":
        default:
          return (
            new Date(b.createdAt || 0).getTime() -
            new Date(a.createdAt || 0).getTime()
          );
      }
    });

    return result;
  }, [loans, search, statusFilter, sortBy]);

  // Accept loan request - existing backend workflow preserved
  const acceptLoanRequest = async (loan) => {
    if (submitting) return;

    setSubmitting(true);

    try {
      await API.post(`/loans/${loan._id}/invest`, {
        amount: loan.amount,
        toUserId: loan.farm.farmer,
        fromUserId: investorId,
        status: "Pending Approval",
      });

      toast.success("Loan sent for admin approval!");

      closePopup();
      navigate("/investorDashboard");
    } catch (error) {
      toast.error(
        error.response?.data?.message ||
          "Error submitting loan request"
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleViewDetails = (loan) => {
    setSelectedLoan(loan);
    setPopupOpen(true);
  };

  const clearFilters = () => {
    setSearch("");
    setStatusFilter("All");
    setSortBy("newest");
  };

  const getStatusClass = (status) => {
    const value = String(status || "").toLowerCase();

    if (value.includes("approved") || value.includes("available")) {
      return "feed-status-approved";
    }

    if (value.includes("pending")) {
      return "feed-status-pending";
    }

    if (value.includes("reject")) {
      return "feed-status-rejected";
    }

    return "feed-status-default";
  };

  return (
    <>
     <Toaster
  position="top-right"
  richColors
  duration={3500}
  toastOptions={{
    style: {
      fontFamily: "DM Sans, sans-serif",
      fontSize: "15px",
      padding: "15px 18px",
    },
  }}
/>

      <Navbar UserType="investor" />

      <main className="investor-feed-page">

        {/* HEADER */}
        <section className="feed-welcome">
          <div className="feed-welcome-content">
            <div className="feed-breadcrumb">
              <NavLink to="/investorDashboard">
                Investor Dashboard
              </NavLink>
              <span>/</span>
              <span>Loan Marketplace</span>
            </div>

            <span className="feed-eyebrow">
              <span className="feed-live-dot"></span>
              FARMIT INVESTMENT MARKETPLACE
            </span>

            <h1>
              Discover Farms.
              <br />
              <span>Grow Your Investments.</span>
            </h1>

            <p>
              Explore farmer loan requests, compare investment
              opportunities and support agricultural growth.
            </p>

            <div className="feed-header-actions">
              <a href="#available-loans" className="feed-primary-btn">
                Explore Opportunities <span>↗</span>
              </a>

              <button
                className="feed-refresh-btn"
                onClick={getLoans}
                disabled={loading}
              >
                <span className={loading ? "refresh-spinning" : ""}>
                  ↻
                </span>
                {loading ? "Refreshing..." : "Refresh"}
              </button>
            </div>
          </div>

          <div className="feed-hero-visual">
            <div className="feed-hero-circle">
              <div className="feed-hero-inner">
                <span>🌾</span>
                <strong>Invest in</strong>
                <strong>Growing Futures</strong>
                <small>Empowering Agriculture</small>
              </div>
            </div>

            <div className="feed-floating-card feed-float-top">
              <span>🌱</span>
              <div>
                <strong>Real Impact</strong>
                <small>Support farmers</small>
              </div>
            </div>

            <div className="feed-floating-card feed-float-bottom">
              <span>📈</span>
              <div>
                <strong>Smart Investing</strong>
                <small>Explore opportunities</small>
              </div>
            </div>
          </div>
        </section>

        {/* DASHBOARD STATISTICS */}
        <section className="feed-stats-grid">
          <div className="feed-stat-card">
            <div className="feed-stat-top">
              <span className="feed-stat-icon green-icon">📋</span>
              <span className="feed-stat-tag">Marketplace</span>
            </div>
            <p>Total Loan Requests</p>
            <h2>{stats.total}</h2>
            <small>Available opportunities</small>
          </div>

          <div className="feed-stat-card">
            <div className="feed-stat-top">
              <span className="feed-stat-icon blue-icon">₹</span>
              <span className="feed-stat-tag">Funding</span>
            </div>
            <p>Total Funding Requested</p>
            <h2 className="feed-stat-money">
              {formatMoney(stats.totalAmount)}
            </h2>
            <small>Combined requested amount</small>
          </div>

          <div className="feed-stat-card">
            <div className="feed-stat-top">
              <span className="feed-stat-icon orange-icon">%</span>
              <span className="feed-stat-tag">Returns</span>
            </div>
            <p>Average Interest Rate</p>
            <h2>{stats.averageRate.toFixed(2)}%</h2>
            <small>Across available requests</small>
          </div>

          <div className="feed-stat-card">
            <div className="feed-stat-top">
              <span className="feed-stat-icon purple-icon">🌾</span>
              <span className="feed-stat-tag">Agriculture</span>
            </div>
            <p>Farms Available</p>
            <h2>{stats.farms}</h2>
            <small>Unique farms listed</small>
          </div>
        </section>

        {/* MARKETPLACE */}
        <section className="feed-marketplace" id="available-loans">
          <div className="feed-section-heading">
            <div>
              <span className="feed-eyebrow">INVESTMENT OPPORTUNITIES</span>
              <h2>Explore Loan Requests</h2>
              <p>
                Find an opportunity that matches your investment goals.
              </p>
            </div>

            <div className="feed-result-count">
              <span></span>
              {filteredLoans.length} Opportunities Found
            </div>
          </div>

          {/* FILTERS */}
          <div className="feed-filter-panel">
            <div className="feed-search-box">
              <span>⌕</span>
              <input
                type="text"
                placeholder="Search farm, location, amount..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />

              {search && (
                <button onClick={() => setSearch("")}>×</button>
              )}
            </div>

            <div className="feed-filter-control">
              <label>Loan Status</label>
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
              >
                <option value="All">All Statuses</option>
                {[...new Set(
                  loans.map((loan) => loan.status).filter(Boolean)
                )].map((status) => (
                  <option key={status} value={status}>
                    {status}
                  </option>
                ))}
              </select>
            </div>

            <div className="feed-filter-control">
              <label>Sort By</label>
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
              >
                <option value="newest">Newest First</option>
                <option value="amountHigh">Highest Amount</option>
                <option value="amountLow">Lowest Amount</option>
                <option value="interestHigh">Highest Interest</option>
                <option value="duration">Shortest Duration</option>
              </select>
            </div>

            <button
              className="feed-clear-btn"
              onClick={clearFilters}
            >
              ↺ Reset
            </button>
          </div>

          {/* LOAN LIST */}
          {loading ? (
            <div className="feed-loading">
              <div className="feed-loader"></div>
              <h3>Finding investment opportunities...</h3>
              <p>Loading available farmer loan requests.</p>
            </div>
          ) : error ? (
            <div className="feed-empty">
              <span>⚠️</span>
              <h3>Unable to load opportunities</h3>
              <p>Please check your connection and try again.</p>
              <button onClick={getLoans}>Try Again</button>
            </div>
          ) : filteredLoans.length > 0 ? (
            <div className="feed-loan-grid">
              {filteredLoans.map((loan) => {
                const image = getImage(loan.farm);

                return (
                  <article className="feed-loan-card" key={loan._id}>
                    <div className="feed-card-image">
                      {image && (
                        <img
                          src={image}
                          alt={loan.farm?.name || "Farm"}
                          onError={(e) => {
                            e.currentTarget.style.display = "none";
                            const fallback =
                              e.currentTarget.parentElement.querySelector(
                                ".feed-image-fallback"
                              );
                            if (fallback) fallback.style.display = "flex";
                          }}
                        />
                      )}

                      <div
                        className="feed-image-fallback"
                        style={{ display: image ? "none" : "flex" }}
                      >
                        🌾
                      </div>

                      <span className={`feed-status ${getStatusClass(loan.status)}`}>
                        {loan.status || "Available"}
                      </span>

                      <div className="feed-image-caption">
                        <span>🌱</span> FARMIT VERIFIED LISTING
                      </div>
                    </div>

                    <div className="feed-card-content">
                      <div className="feed-card-title">
                        <div>
                          <span className="feed-card-category">
                            AGRICULTURAL LOAN
                          </span>
                          <h3>{loan.farm?.name || "Farm Investment"}</h3>
                        </div>
                        <span className="feed-card-leaf">🌿</span>
                      </div>

                      <p className="feed-card-location">
                        📍 {loan.farm?.location ||
                          loan.farm?.address ||
                          "Location not specified"}
                      </p>

                      <div className="feed-card-financials">
                        <div>
                          <span>Requested Amount</span>
                          <strong>{formatMoney(loan.amount)}</strong>
                        </div>

                        <div>
                          <span>Interest Rate</span>
                          <strong className="feed-interest">
                            {loan.interestRate ?? "N/A"}%
                          </strong>
                        </div>
                      </div>

                      <div className="feed-card-footer">
                        <div className="feed-duration">
                          <span>◷</span>
                          <div>
                            <small>Duration</small>
                            <strong>{loan.duration || "N/A"}</strong>
                          </div>
                        </div>

                        <button
                          className="feed-details-btn"
                          onClick={() => handleViewDetails(loan)}
                        >
                          View Details <span>↗</span>
                        </button>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          ) : (
            <div className="feed-empty">
              <span>🌱</span>
              <h3>No loan requests found</h3>
              <p>
                Try changing your search or filters to discover
                more opportunities.
              </p>
              <button onClick={clearFilters}>Clear Filters</button>
            </div>
          )}
        </section>

        {/* BOTTOM BANNER */}
        <section className="feed-impact-banner">
          <div className="feed-impact-icon">🌍</div>
          <div>
            <span>INVESTMENT WITH PURPOSE</span>
            <h2>Grow More Than Just Your Portfolio.</h2>
            <p>
              Your investment can help farmers access capital,
              improve agricultural productivity and build a
              stronger farming community.
            </p>
          </div>
          <NavLink to="/issue/farmer" className="feed-impact-btn">
            ⚠ Report an Issue
          </NavLink>
        </section>
      </main>

      {/* REDESIGNED LOAN DETAILS POPUP */}
      {popupOpen && selectedLoan && (
        <div
          className="feed-popup-overlay"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) closePopup();
          }}
        >
          <div
            className="feed-popup"
            role="dialog"
            aria-modal="true"
            aria-labelledby="feed-popup-title"
          >
            {/* POPUP HEADER */}
            <div className="feed-popup-header">
              <div className="feed-popup-heading">
                <span className="feed-popup-eyebrow">
                  <span>🌱</span> INVESTMENT OPPORTUNITY
                </span>

                <h2 id="feed-popup-title">
                  {selectedLoan.farm?.name || "Farm Details"}
                </h2>

                <p>
                  Review farm details and investment information
                  before proceeding.
                </p>
              </div>

              <button
                type="button"
                className="feed-popup-close"
                onClick={closePopup}
                aria-label="Close popup"
              >
                <span>×</span>
              </button>
            </div>

            {/* FARM IMAGE */}
            <div className="feed-popup-image">
              {getImage(selectedLoan.farm) ? (
                <img
                  src={getImage(selectedLoan.farm)}
                  alt={selectedLoan.farm?.name || "Farm"}
                  onError={(e) => {
                    e.currentTarget.style.display = "none";
                    const fallback =
                      e.currentTarget.parentElement.querySelector(
                        ".feed-popup-image-fallback"
                      );
                    if (fallback) fallback.style.display = "flex";
                  }}
                />
              ) : null}

              <div
                className="feed-popup-image-fallback"
                style={{
                  display: getImage(selectedLoan.farm) ? "none" : "flex",
                }}
              >
                🌾
              </div>

              <span className={`feed-status ${getStatusClass(selectedLoan.status)}`}>
                {selectedLoan.status || "Available"}
              </span>
            </div>

            <div className="feed-popup-body">
              {/* FINANCIAL SUMMARY */}
              <div className="feed-popup-section-title">
                <span>01</span>
                <div>
                  <h3>Investment Overview</h3>
                  <p>Key financial details of this loan request.</p>
                </div>
              </div>

              <div className="feed-popup-financials">
                <div className="popup-financial-amount">
                  <small>Requested Amount</small>
                  <strong>{formatMoney(selectedLoan.amount)}</strong>
                </div>

                <div>
                  <small>Interest Rate</small>
                  <strong>{selectedLoan.interestRate ?? "N/A"}%</strong>
                </div>

                <div>
                  <small>Loan Duration</small>
                  <strong>{selectedLoan.duration || "N/A"}</strong>
                </div>
              </div>

              {/* FARM INFORMATION */}
              <div className="feed-popup-section-title">
                <span>02</span>
                <div>
                  <h3>Farm Information</h3>
                  <p>Details about the agricultural opportunity.</p>
                </div>
              </div>

              <div className="feed-farm-information">
                <div>
                  <span>📍</span>
                  <div>
                    <small>Farm Location</small>
                    <strong>
                      {selectedLoan.farm?.location ||
                        selectedLoan.farm?.address ||
                        "Not specified"}
                    </strong>
                  </div>
                </div>

                <div>
                  <span>🌾</span>
                  <div>
                    <small>Farm Name</small>
                    <strong>
                      {selectedLoan.farm?.name || "Not specified"}
                    </strong>
                  </div>
                </div>

                <div>
                  <span>📅</span>
                  <div>
                    <small>Request Date</small>
                    <strong>
                      {selectedLoan.createdAt
                        ? new Date(selectedLoan.createdAt).toLocaleDateString(
                            "en-IN",
                            {
                              day: "2-digit",
                              month: "short",
                              year: "numeric",
                            }
                          )
                        : "Not available"}
                    </strong>
                  </div>
                </div>
              </div>

              {/* APPROVAL NOTICE */}
              <div className="feed-popup-notice">
                <span>🛡️</span>
                <p>
                  Your investment request will be submitted for
                  administrator approval. Your investment is not
                  confirmed until approval is completed.
                </p>
              </div>

              {/* ACTION BUTTONS */}
              <div className="feed-popup-actions">
                <button
                  className="feed-popup-cancel"
                  onClick={closePopup}
                  disabled={submitting}
                >
                  Close
                </button>

                <button
                  className="feed-popup-accept"
                  onClick={() => acceptLoanRequest(selectedLoan)}
                  disabled={
                    submitting ||
                    !investorId ||
                    !selectedLoan.farm?.farmer
                  }
                >
                  {submitting ? (
                    "Submitting..."
                  ) : (
                    <>Accept Loan Request <span>→</span></>
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default InvestorFeed;
