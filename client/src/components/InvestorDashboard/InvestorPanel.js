
import React, { useState, useEffect, useMemo } from "react";
import "./InvestorDashboard.css";
import { NavLink } from "react-router-dom";
import Navbar from "../Navbar/Navbar";
import API from "../../API";

import {
  FiTrendingUp,
  FiDollarSign,
  FiCheckCircle,
  FiClock,
  FiSearch,
  FiMapPin,
  FiArrowUpRight,
  FiX,
  FiCalendar,
  FiBriefcase,
  FiAlertCircle,
  FiFeather,
  FiActivity,
  FiRefreshCw,
  FiImage
} from "react-icons/fi";

/* ================= FARM IMAGE ================= */

const FarmImage = ({ farm }) => {
  const [imageError, setImageError] = useState(false);

  const imagePath = farm?.images?.[0];

  const imageUrl = imagePath
    ? imagePath.startsWith("http")
      ? imagePath
      : `http://localhost:3600/${imagePath.replace(/^\/+/, "")}`
    : null;

  return (
    <div className="investment-image-wrapper">
      {imageUrl && !imageError ? (
        <img
          src={imageUrl}
          alt={farm?.name || "Farm"}
          className="investment-farm-image"
          onError={() => setImageError(true)}
        />
      ) : (
        <div className="farm-image-placeholder">
          <div className="placeholder-icon">
            <FiImage />
          </div>
          <span>Farm Image Not Available</span>
        </div>
      )}

      <div className="investment-image-overlay" />
{/* 
      <div className="farm-image-tag">
        <FiFeather /> AGRI PROJECT
      </div> */}
    </div>
  );
};

/* ================= INVESTOR DASHBOARD ================= */

const InvestorPanel = () => {
  const [investments, setInvestments] = useState([]);
  const [loading, setLoading] = useState(false);
  const [showPopup, setShowPopup] = useState(false);
  const [selectedInvestment, setSelectedInvestment] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [filterStatus, setFilterStatus] = useState("all");

  /* FETCH INVESTMENTS */

  const fetchInvestments = async () => {
    setLoading(true);

    try {
      const response = await API.get("/loans/my-investments");

      setInvestments(
        Array.isArray(response.data) ? response.data : []
      );
    } catch (error) {
      console.error("Error fetching investments:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchInvestments();
  }, []);

  /* PREVENT BACKGROUND SCROLL WHEN POPUP IS OPEN */

  useEffect(() => {
    if (!showPopup) return;

    const previousOverflow = document.body.style.overflow;

    document.body.style.overflow = "hidden";

    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [showPopup]);

  /* COMMON FUNCTIONS */

  const getStatus = (status) =>
    String(status || "pending").toLowerCase();

  const formatAmount = (amount) =>
    Number(amount || 0).toLocaleString("en-IN", {
      maximumFractionDigits: 2
    });

  /* TOTAL INVESTMENT AMOUNT */

  const totalInvested = useMemo(
    () =>
      investments.reduce(
        (total, item) => total + Number(item.amount || 0),
        0
      ),
    [investments]
  );

  /* INVESTMENT COUNTS */

  const verifiedCount = investments.filter(
    (item) => getStatus(item.status) === "verified"
  ).length;

  const pendingCount = investments.filter(
    (item) => getStatus(item.status) === "pending"
  ).length;

  const rejectedCount = investments.filter(
    (item) => getStatus(item.status) === "rejected"
  ).length;

  /* SEARCH AND FILTER */

  const filteredInvestments = investments.filter((investment) => {
    const farmName = investment.farm?.name || "";
    const location = investment.farm?.location || "";

    const search = searchTerm.toLowerCase();

    const matchesSearch =
      farmName.toLowerCase().includes(search) ||
      location.toLowerCase().includes(search);

    const matchesStatus =
      filterStatus === "all" ||
      getStatus(investment.status) === filterStatus;

    return matchesSearch && matchesStatus;
  });

  /* POPUP FUNCTIONS */

  const openPopup = (investment) => {
    setSelectedInvestment(investment);
    setShowPopup(true);
  };

  const closePopup = () => {
    setShowPopup(false);
    setSelectedInvestment(null);
  };

  return (
    <>
      <Navbar UserType="investor" />

      <div className="agri-investor-dashboard">

        {/* ================= HERO ================= */}

        <section className="investor-hero">
          <div className="investor-hero-pattern" />

          <div className="investor-hero-content">
            <div className="investor-welcome-tag">
              <FiFeather />
              AGRICULTURE INVESTMENT PORTFOLIO
            </div>

            <h1>
              Invest in Growth.
              <span> Believe in Agriculture.</span>
            </h1>

            <p>
              Your investments help build stronger farms and brighter
              agricultural futures. Track your portfolio and stay updated
              on every investment.
            </p>

            <div className="investor-hero-actions">
              <NavLink
                to="/issue/farmer"
                className="investor-hero-button"
              >
                Get Support <FiArrowUpRight />
              </NavLink>

              <div className="hero-trust-item">
                <FiCheckCircle />
                <span>Portfolio at a glance</span>
              </div>
            </div>
          </div>

          <div className="investor-hero-visual">
            <div className="hero-visual-ring ring-one" />
            <div className="hero-visual-ring ring-two" />

            <div className="hero-visual-card">
              <div className="hero-visual-icon">
                <FiTrendingUp />
              </div>

              <span>YOUR PORTFOLIO</span>
              <strong>Growing Together</strong>
              <small>Invest in a better tomorrow</small>

              <div className="hero-visual-line">
                <span />
              </div>
            </div>

            <div className="hero-floating-leaf">
              <FiFeather />
            </div>
          </div>
        </section>

        {/* ================= MAIN CONTENT ================= */}

        <main className="investor-main-content">

          {/* PAGE HEADING */}

          <section className="investor-page-heading">
            <div>
              <span className="investor-eyebrow">
                YOUR FINANCIAL OVERVIEW
              </span>

              <h2>Investor Dashboard</h2>

              <p>
                Monitor your agricultural investments and portfolio activity.
              </p>
            </div>

            <button
              className="investor-refresh-btn"
              onClick={fetchInvestments}
              disabled={loading}
            >
              <FiRefreshCw
                className={loading ? "refresh-spinning" : ""}
              />
              Refresh Data
            </button>
          </section>

          {/* ================= STATISTICS ================= */}

          <section className="investor-stats-grid">

            <div className="investor-stat-card stat-green">
              <div className="stat-card-top">
                <div className="stat-icon">
                  <FiBriefcase />
                </div>

                <span className="stat-label">PORTFOLIO</span>
              </div>

              <h3>{investments.length}</h3>
              <p>Total Investments</p>

              <div className="stat-card-footer">
                <FiTrendingUp />
                Your farm portfolio
              </div>
            </div>

            <div className="investor-stat-card stat-gold">
              <div className="stat-card-top">
                <div className="stat-icon">
                  <FiDollarSign />
                </div>

                <span className="stat-label">INVESTED CAPITAL</span>
              </div>

              <h3>₹{formatAmount(totalInvested)}</h3>
              <p>Total Invested Amount</p>

              <div className="stat-card-footer">
                <FiActivity />
                Across all farms
              </div>
            </div>

            <div className="investor-stat-card stat-blue">
              <div className="stat-card-top">
                <div className="stat-icon">
                  <FiCheckCircle />
                </div>

                <span className="stat-label">VERIFIED</span>
              </div>

              <h3>{verifiedCount}</h3>
              <p>Verified Investments</p>

              <div className="stat-card-footer">
                <FiCheckCircle />
                Successfully verified
              </div>
            </div>

            <div className="investor-stat-card stat-orange">
              <div className="stat-card-top">
                <div className="stat-icon">
                  <FiClock />
                </div>

                <span className="stat-label">IN REVIEW</span>
              </div>

              <h3>{pendingCount}</h3>
              <p>Pending Investments</p>

              <div className="stat-card-footer">
                <FiClock />
                Awaiting verification
              </div>
            </div>

          </section>

          {/* ================= INVESTMENT PORTFOLIO ================= */}

          <section className="investments-section">

            <div className="investments-section-heading">
              <div>
                <span className="investor-eyebrow">
                  YOUR AGRI ASSETS
                </span>

                <h2>My Farm Investments</h2>

                <p>
                  All your invested agricultural projects in one place.
                </p>
              </div>

              <div className="investment-total-badge">
                <FiFeather />
                {investments.length} Investments
              </div>
            </div>

            {/* SEARCH AND FILTER */}

            <div className="investment-toolbar">

              <div className="investment-search">
                <FiSearch />

                <input
                  type="text"
                  placeholder="Search by farm name or location..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />

                {searchTerm && (
                  <button
                    type="button"
                    className="clear-search"
                    onClick={() => setSearchTerm("")}
                    aria-label="Clear search"
                  >
                    <FiX />
                  </button>
                )}
              </div>

              <select
                className="investment-filter"
                value={filterStatus}
                onChange={(e) => setFilterStatus(e.target.value)}
              >
                <option value="all">All Investments</option>
                <option value="verified">Verified</option>
                <option value="pending">Pending</option>
                <option value="rejected">Rejected</option>
              </select>

            </div>

            {/* QUICK FILTER COUNTS */}

            <div className="investment-quick-stats">

              <button
                className={filterStatus === "all" ? "active" : ""}
                onClick={() => setFilterStatus("all")}
              >
                All <strong>{investments.length}</strong>
              </button>

              <button
                className={filterStatus === "verified" ? "active" : ""}
                onClick={() => setFilterStatus("verified")}
              >
                <span className="quick-dot verified-dot" />
                Verified <strong>{verifiedCount}</strong>
              </button>

              <button
                className={filterStatus === "pending" ? "active" : ""}
                onClick={() => setFilterStatus("pending")}
              >
                <span className="quick-dot pending-dot" />
                Pending <strong>{pendingCount}</strong>
              </button>

              <button
                className={filterStatus === "rejected" ? "active" : ""}
                onClick={() => setFilterStatus("rejected")}
              >
                <span className="quick-dot rejected-dot" />
                Rejected <strong>{rejectedCount}</strong>
              </button>

            </div>

            {/* LOADING AND INVESTMENT CARDS */}

            {loading ? (
              <div className="investor-loading">
                <div className="investor-spinner" />
                <h3>Growing your dashboard...</h3>
                <p>Fetching your investment portfolio.</p>
              </div>
            ) : filteredInvestments.length > 0 ? (

              <div className="investment-cards-grid">

                {filteredInvestments.map((investment) => (
                  <article
                    key={investment._id}
                    className="modern-investment-card"
                  >

                    {/* IMAGE - NO STATUS BADGE */}

                    <div className="investment-card-image">
                      <FarmImage farm={investment.farm || {}} />
                    </div>

                    <div className="investment-card-content">

                      <div className="investment-card-title">
                        <span className="investment-card-category">
                          AGRICULTURAL PROJECT
                        </span>

                        <h3>
                          {investment.farm?.name || "Farm Investment"}
                        </h3>
                      </div>

                      <p className="investment-location">
                        <FiMapPin />
                        {investment.farm?.location || "Location unavailable"}
                      </p>

                      <div className="investment-card-divider" />

                      <div className="investment-amount-row">
                        <div>
                          <span>YOUR INVESTMENT</span>
                          <h4>
                            ₹{formatAmount(investment.amount)}
                          </h4>
                        </div>

                        <div className="investment-amount-icon">
                          <FiTrendingUp />
                        </div>
                      </div>

                      <button
                        className="investment-details-button"
                        onClick={() => openPopup(investment)}
                      >
                        View Investment Details
                        <FiArrowUpRight />
                      </button>

                    </div>
                  </article>
                ))}

              </div>

            ) : (

              <div className="investor-empty-state">
                <div className="empty-state-icon">
                  <FiFeather />
                </div>

                <h3>
                  {investments.length === 0
                    ? "Your investment journey starts here!"
                    : "No matching investments found"}
                </h3>

                <p>
                  {investments.length === 0
                    ? "Your agricultural investments will appear here once you invest in a farm."
                    : "Try changing your search or investment status filter."}
                </p>

                {investments.length > 0 && (
                  <button
                    onClick={() => {
                      setSearchTerm("");
                      setFilterStatus("all");
                    }}
                  >
                    Clear Filters
                  </button>
                )}

                {investments.length === 0 && (
                  <NavLink to="/issue/farmer">
                    Get Support <FiArrowUpRight />
                  </NavLink>
                )}
              </div>

            )}

          </section>

          {/* ================= SUPPORT BANNER ================= */}

          <section className="investor-support-banner">

            <div className="support-banner-icon">
              <FiAlertCircle />
            </div>

            <div className="support-banner-text">
              <span>WE ARE HERE TO HELP</span>

              <h3>Need assistance with your investment?</h3>

              <p>
                Facing an issue? Our support team is here to help you.
              </p>
            </div>

            <NavLink
              to="/issue/farmer"
              className="investor-support-link"
            >
              Report an Issue <FiArrowUpRight />
            </NavLink>

          </section>

        </main>

        {/* ================= INVESTMENT DETAILS POPUP ================= */}

        {showPopup && selectedInvestment && (

          <div
            className="investor-modal-overlay"
            onClick={closePopup}
          >

            <div
              className="investor-modal premium-investor-modal"
              onClick={(e) => e.stopPropagation()}
            >

              {/* MODAL HEADER */}

              <div className="premium-modal-header">

                <div className="premium-modal-heading">
                  <div className="premium-header-icon">
                    <FiFeather />
                  </div>

                  <div>
                    <span>YOUR AGRICULTURE PORTFOLIO</span>
                    <h2>Investment Overview</h2>
                  </div>
                </div>

                <button
                  className="premium-modal-close"
                  onClick={closePopup}
                  aria-label="Close investment details"
                  type="button"
                >
                  <FiX />
                </button>

              </div>

              {/* FARM IMAGE - NO STATUS BADGE */}

              <div className="premium-modal-image">

                <FarmImage farm={selectedInvestment.farm || {}} />

                <div className="premium-image-overlay">
                  <div>
                    <span>AGRICULTURAL PROJECT</span>

                    <h3>
                      {selectedInvestment.farm?.name || "Farm Investment"}
                    </h3>

                    <p>
                      <FiMapPin />
                      {selectedInvestment.farm?.location ||
                        "Location unavailable"}
                    </p>
                  </div>
                </div>

              </div>

              {/* MODAL CONTENT */}

              <div className="premium-modal-content">

                {/* INVESTMENT AMOUNT */}

                <div className="premium-investment-amount">

                  <div className="premium-amount-top">
                    <div>
                      <span>YOUR INVESTED CAPITAL</span>

                      <h2>
                        ₹{formatAmount(selectedInvestment.amount)}
                      </h2>

                      <p>Recorded investment amount</p>
                    </div>

                    <div className="premium-amount-icon">
                      <FiTrendingUp />
                    </div>
                  </div>

                  <div className="premium-amount-bottom">
                    <FiCheckCircle />
                    Your investment details are available below.
                  </div>

                </div>

                {/* FARM DETAILS */}

                <div className="premium-details-heading">
                  <span>PROJECT INFORMATION</span>
                  <h3>Farm Details</h3>
                </div>

                <div className="premium-details-grid">

                  <div className="premium-detail-card">
                    <div className="premium-detail-icon location">
                      <FiMapPin />
                    </div>

                    <div>
                      <span>FARM LOCATION</span>
                      <h4>
                        {selectedInvestment.farm?.location ||
                          "Not available"}
                      </h4>
                    </div>
                  </div>

                  <div className="premium-detail-card">
                    <div className="premium-detail-icon farmer">
                      <FiBriefcase />
                    </div>

                    <div>
                      <span>FARMER</span>
                      <h4>
                        {selectedInvestment.farm?.farmer ||
                          "Not available"}
                      </h4>
                    </div>
                  </div>

                  <div className="premium-detail-card">
                    <div className="premium-detail-icon calendar">
                      <FiCalendar />
                    </div>

                    <div>
                      <span>INVESTMENT ID</span>
                      <h4 className="premium-investment-id">
                        {selectedInvestment._id || "Not available"}
                      </h4>
                    </div>
                  </div>

                  <div className="premium-detail-card">
                    <div className="premium-detail-icon status">
                      <FiCheckCircle />
                    </div>

                    <div>
                      <span>VERIFICATION STATUS</span>
                      <h4 className="premium-status-text">
                        {selectedInvestment.status || "Pending"}
                      </h4>
                    </div>
                  </div>

                </div>

                {/* FARM DESCRIPTION */}

                <div className="premium-description-card">

                  <div className="premium-description-heading">
                    <div className="premium-description-icon">
                      <FiFeather />
                    </div>

                    <h3>About This Farm</h3>
                  </div>

                  <p>
                    {selectedInvestment.farm?.description ||
                      "No farm description is currently available."}
                  </p>

                </div>

                {/* MODAL FOOTER */}

                <div className="premium-modal-footer">

                  <div className="premium-footer-note">
                    <FiActivity />
                    Investment Portfolio Details
                  </div>

                  <button
                    className="premium-done-button"
                    onClick={closePopup}
                    type="button"
                  >
                    Done <FiCheckCircle />
                  </button>

                </div>

              </div>

            </div>

          </div>

        )}

      </div>
    </>
  );
};

export default InvestorPanel;
