
import React, { useEffect, useMemo, useState } from "react";

import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  LineElement,
  PointElement,
  Tooltip,
  Legend,
  Filler
} from "chart.js";

import { Bar, Line } from "react-chartjs-2";

import {
  FiTrendingUp,
  FiDollarSign,
  FiCreditCard,
  FiActivity,
  FiPieChart,
  FiArrowUpRight,
  FiArrowDownRight,
  FiCalendar,
  FiRefreshCw,
  FiCheckCircle,
  FiTarget,
  FiBarChart2,
  FiLayers,
  FiSearch,
  FiDownload,
  FiFilter,
  FiEdit2,
  FiAward,
  FiPercent
} from "react-icons/fi";

import API from "../../API";
import Navbar from "../Navbar/Navbar";
import "./Analytics.css";

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  LineElement,
  PointElement,
  Tooltip,
  Legend,
  Filler
);

const MONTHS = [
  "January", "February", "March", "April",
  "May", "June", "July", "August",
  "September", "October", "November", "December"
];

const formatCurrency = (amount) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2
  }).format(Number(amount) || 0);

// ----------------------------------
// NORMALIZE INVESTMENT STATUS
// ----------------------------------

const normalizeStatus = (status) => {
  const value = String(status || "unknown")
    .trim()
    .toLowerCase();

  // Credited investments are treated as Active
  if (value === "credited") {
    return "active";
  }

  return value;
};

const Analytics = () => {

  // ----------------------------------
  // STATES
  // ----------------------------------

  const [analytics, setAnalytics] = useState({
    investments: [],
    repayments: []
  });

  const [portfolio, setPortfolio] = useState([]);

  const [loading, setLoading] = useState(true);
  const [portfolioLoading, setPortfolioLoading] = useState(true);

  const [error, setError] = useState("");
  const [portfolioError, setPortfolioError] = useState("");

  const [selectedYear, setSelectedYear] = useState("All");
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");

  const [investmentGoal, setInvestmentGoal] = useState(() => {
    return Number(localStorage.getItem("investmentGoal")) || 500000;
  });

  const [editingGoal, setEditingGoal] = useState(false);

  const [goalInput, setGoalInput] = useState(
    String(Number(localStorage.getItem("investmentGoal")) || 500000)
  );

  // ----------------------------------
  // FETCH ANALYTICS
  // ----------------------------------

  const fetchAnalytics = async () => {
    try {
      setLoading(true);
      setError("");

      const token = localStorage.getItem("token");

      if (!token) {
        throw new Error("Please log in to view your analytics.");
      }

      const response = await API.get("transactions/analytics", {
        headers: {
          Authorization: `Bearer ${token}`
        }
      });

      setAnalytics({
        investments: Array.isArray(response.data.investments)
          ? response.data.investments
          : [],

        repayments: Array.isArray(response.data.repayments)
          ? response.data.repayments
          : []
      });

    } catch (err) {
      console.error("Analytics error:", err);

      setError(
        err.response?.data?.message ||
        err.message ||
        "Unable to load analytics."
      );

    } finally {
      setLoading(false);
    }
  };

  // ----------------------------------
  // FETCH INVESTMENT PORTFOLIO
  // ----------------------------------

  const fetchPortfolio = async () => {
    try {
      setPortfolioLoading(true);
      setPortfolioError("");

      const token = localStorage.getItem("token");

      if (!token) {
        throw new Error("Please log in to view your portfolio.");
      }

      const response = await API.get("investments/tracking", {
        headers: {
          Authorization: `Bearer ${token}`
        }
      });

      setPortfolio(
        Array.isArray(response.data.investments)
          ? response.data.investments
          : []
      );

    } catch (err) {
      console.error("Portfolio error:", err);

      setPortfolioError(
        err.response?.data?.message ||
        err.message ||
        "Unable to load investment portfolio."
      );

    } finally {
      setPortfolioLoading(false);
    }
  };

  // ----------------------------------
  // INITIAL LOAD
  // ----------------------------------

  useEffect(() => {
    fetchAnalytics();
    fetchPortfolio();
  }, []);

  // ----------------------------------
  // COMBINED REFRESH
  // ----------------------------------

  const refreshDashboard = () => {
    fetchAnalytics();
    fetchPortfolio();
  };

  // ----------------------------------
  // MONTHLY TRANSACTION DATA
  // ----------------------------------

  const monthlyData = useMemo(() => {

    const result = MONTHS.map((month, index) => ({
      month,
      monthNumber: index + 1,
      investments: 0,
      repayments: 0
    }));

    analytics.investments.forEach((item) => {

      const month = Number(item._id);

      if (month >= 1 && month <= 12) {
        result[month - 1].investments +=
          Number(item.totalAmount) || 0;
      }

    });

    analytics.repayments.forEach((item) => {

      const month = Number(item._id);

      if (month >= 1 && month <= 12) {
        result[month - 1].repayments +=
          Number(item.totalAmount) || 0;
      }

    });

    return result;

  }, [analytics]);

  // ----------------------------------
  // FINANCIAL SUMMARY
  // ----------------------------------

  const summary = useMemo(() => {

    const totalInvestments = monthlyData.reduce(
      (sum, item) => sum + item.investments,
      0
    );

    const totalRepayments = monthlyData.reduce(
      (sum, item) => sum + item.repayments,
      0
    );

    const netBalance = totalInvestments - totalRepayments;

    const repaymentPercentage = totalInvestments > 0
      ? (totalRepayments / totalInvestments) * 100
      : 0;

    const activeMonths = monthlyData.filter(
      item => item.investments > 0 || item.repayments > 0
    ).length;

    const averageInvestment = activeMonths
      ? totalInvestments / activeMonths
      : 0;

    const averageRepayment = activeMonths
      ? totalRepayments / activeMonths
      : 0;

    const highestInvestmentMonth = [...monthlyData].sort(
      (a, b) => b.investments - a.investments
    )[0];

    const highestRepaymentMonth = [...monthlyData].sort(
      (a, b) => b.repayments - a.repayments
    )[0];

    return {
      totalInvestments,
      totalRepayments,
      netBalance,
      repaymentPercentage,
      activeMonths,
      averageInvestment,
      averageRepayment,
      highestInvestmentMonth,
      highestRepaymentMonth
    };

  }, [monthlyData]);

  // ----------------------------------
  // CHART DATA
  // ----------------------------------

  const investmentChartData = {

    labels: MONTHS.map(month => month.substring(0, 3)),

    datasets: [
      {
        label: "Investments",
        data: monthlyData.map(item => item.investments),
        backgroundColor: "#16804a",
        borderRadius: 7,
        barThickness: 17,
        maxBarThickness: 24
      },
      {
        label: "Repayments",
        data: monthlyData.map(item => item.repayments),
        backgroundColor: "#e6a23c",
        borderRadius: 7,
        barThickness: 17,
        maxBarThickness: 24
      }
    ]

  };

  const trendChartData = {

    labels: MONTHS.map(month => month.substring(0, 3)),

    datasets: [
      {
        label: "Investment Trend",
        data: monthlyData.map(item => item.investments),
        borderColor: "#16804a",
        backgroundColor: "rgba(22,128,74,0.12)",
        fill: true,
        tension: 0.4,
        pointRadius: 3,
        pointHoverRadius: 6,
        pointBackgroundColor: "#16804a"
      },
      {
        label: "Repayment Trend",
        data: monthlyData.map(item => item.repayments),
        borderColor: "#e6a23c",
        backgroundColor: "rgba(230,162,60,0.08)",
        fill: true,
        tension: 0.4,
        pointRadius: 3,
        pointHoverRadius: 6,
        pointBackgroundColor: "#e6a23c"
      }
    ]

  };

  // ----------------------------------
  // CHART OPTIONS
  // ----------------------------------

  const commonOptions = {

    responsive: true,
    maintainAspectRatio: false,

    interaction: {
      intersect: false,
      mode: "index"
    },

    plugins: {

      legend: {
        position: "top",
        align: "end",

        labels: {
          usePointStyle: true,
          pointStyle: "circle",
          padding: 20,

          font: {
            size: 12,
            weight: "600"
          }
        }
      },

      tooltip: {

        backgroundColor: "#102f25",

        titleFont: {
          size: 13,
          weight: "bold"
        },

        bodyFont: {
          size: 12
        },

        padding: 12,
        cornerRadius: 8,

        callbacks: {
          label: (context) =>
            `${context.dataset.label}: ${formatCurrency(context.raw)}`
        }

      }

    },

    scales: {

      x: {

        grid: {
          display: false
        },

        ticks: {
          color: "#748279",

          font: {
            size: 11,
            weight: "600"
          }
        },

        border: {
          display: false
        }

      },

      y: {

        beginAtZero: true,

        grid: {
          color: "#edf1ed",
          drawBorder: false
        },

        ticks: {

          color: "#748279",

          font: {
            size: 11
          },

          callback: (value) => {

            if (value >= 10000000) {
              return `₹${(value / 10000000).toFixed(1)}Cr`;
            }

            if (value >= 100000) {
              return `₹${(value / 100000).toFixed(1)}L`;
            }

            if (value >= 1000) {
              return `₹${(value / 1000).toFixed(0)}K`;
            }

            return `₹${value}`;

          }

        },

        border: {
          display: false
        }

      }

    }

  };

  // ----------------------------------
  // ACTIVE MONTHS
  // ----------------------------------

  const activeMonthData = monthlyData.filter(
    item => item.investments > 0 || item.repayments > 0
  );

  // ----------------------------------
  // AVAILABLE PORTFOLIO YEARS
  // ----------------------------------

  const availableYears = useMemo(() => {

    return [
      ...new Set(
        portfolio
          .filter(item => item.startDate)
          .map(item => new Date(item.startDate).getFullYear())
          .filter(year => Number.isFinite(year))
      )
    ].sort((a, b) => b - a);

  }, [portfolio]);

  // ----------------------------------
  // FILTERED PORTFOLIO
  // ----------------------------------

  const filteredPortfolio = useMemo(() => {

    return portfolio.filter(item => {

      const year = item.startDate
        ? new Date(item.startDate).getFullYear()
        : null;

      const farmName =
        item.farm?.farmName ||
        item.farm?.name ||
        item.farm?.title ||
        "Farm Investment";

      const matchesYear =
        selectedYear === "All" ||
        year === Number(selectedYear);

      const matchesSearch = farmName
        .toLowerCase()
        .includes(searchTerm.trim().toLowerCase());

      // Credited is normalized to active
      const normalizedStatus = normalizeStatus(item.status);

      const matchesStatus =
        statusFilter === "All" ||
        normalizedStatus === statusFilter.toLowerCase();

      return matchesYear && matchesSearch && matchesStatus;

    });

  }, [portfolio, selectedYear, searchTerm, statusFilter]);

  // ----------------------------------
  // PORTFOLIO SUMMARY
  // ----------------------------------

  const selectedYearInvestments = useMemo(() => {

    return portfolio
      .filter(item => {

        if (selectedYear === "All") return true;

        if (!item.startDate) return false;

        return (
          new Date(item.startDate).getFullYear() ===
          Number(selectedYear)
        );

      })
      .reduce(
        (sum, item) => sum + Number(item.amount || 0),
        0
      );

  }, [portfolio, selectedYear]);

  // Both active and credited count as Active Investments
  const activeInvestmentCount = filteredPortfolio.filter(item => {

    const status = String(item.status || "")
      .trim()
      .toLowerCase();

    return status === "active" || status === "credited";

  }).length;

  const completedInvestmentCount = filteredPortfolio.filter(item => {

    return String(item.status || "")
      .trim()
      .toLowerCase() === "completed";

  }).length;

  const averageInterestRate = filteredPortfolio.length
    ? filteredPortfolio.reduce(
        (sum, item) => sum + Number(item.interestRate || 0),
        0
      ) / filteredPortfolio.length
    : 0;

  const goalPercentage = investmentGoal > 0
    ? Math.min(
        (selectedYearInvestments / investmentGoal) * 100,
        100
      )
    : 0;

  // ----------------------------------
  // MONTHLY PORTFOLIO GROWTH
  // ----------------------------------

  const monthlyPortfolio = useMemo(() => {

    return MONTHS.map((month, index) => {

      const monthInvestments = portfolio
        .filter(item => {

          if (!item.startDate) return false;

          const date = new Date(item.startDate);

          const matchesYear =
            selectedYear === "All" ||
            date.getFullYear() === Number(selectedYear);

          return matchesYear && date.getMonth() === index;

        })
        .reduce(
          (sum, item) => sum + Number(item.amount || 0),
          0
        );

      return {
        month,
        amount: monthInvestments
      };

    });

  }, [portfolio, selectedYear]);

  const maximumMonthlyInvestment = Math.max(
    ...monthlyPortfolio.map(item => item.amount),
    1
  );

  const investmentGrowth = monthlyPortfolio.map((item, index) => {

    const previous = monthlyPortfolio[index - 1]?.amount || 0;

    return {
      ...item,

      growth: previous > 0
        ? ((item.amount - previous) / previous) * 100
        : null
    };

  });

  // ----------------------------------
  // SAVE INVESTMENT GOAL
  // ----------------------------------

  const saveInvestmentGoal = () => {

    const value = Number(goalInput);

    if (!Number.isFinite(value) || value <= 0) {
      alert("Please enter a valid investment target.");
      return;
    }

    setInvestmentGoal(value);

    localStorage.setItem("investmentGoal", String(value));

    setEditingGoal(false);

  };

  // ----------------------------------
  // EXPORT PORTFOLIO CSV
  // ----------------------------------

  const exportPortfolioCSV = () => {

    const headers = [
      "Farm",
      "Investment Amount",
      "Interest Rate",
      "Investment Date",
      "Status"
    ];

    const rows = filteredPortfolio.map(item => {

      const normalizedStatus = normalizeStatus(item.status);

      return [

        item.farm?.farmName ||
        item.farm?.name ||
        item.farm?.title ||
        "Farm Investment",

        item.amount || 0,

        item.interestRate || 0,

        item.startDate
          ? new Date(item.startDate).toLocaleDateString("en-IN")
          : "",

        normalizedStatus.charAt(0).toUpperCase() +
        normalizedStatus.slice(1)

      ];

    });

    const csv = [headers, ...rows]
      .map(row =>
        row.map(value =>
          `"${String(value).replace(/"/g, '""')}"`
        ).join(",")
      )
      .join("\n");

    const blob = new Blob(
      ["\uFEFF" + csv],
      { type: "text/csv;charset=utf-8;" }
    );

    const url = URL.createObjectURL(blob);

    const link = document.createElement("a");

    link.href = url;
    link.download = "Investor-Portfolio.csv";

    link.click();

    URL.revokeObjectURL(url);

  };

  // ----------------------------------
  // LOADING
  // ----------------------------------

  if (loading) {

    return (
      <>
        <Navbar UserType="investor" />

        <div className="analytics-loading">

          <div className="analytics-spinner"></div>

          <h3>Preparing your financial dashboard</h3>

          <p>Collecting your investment insights...</p>

        </div>
      </>
    );

  }

  // ----------------------------------
  // ERROR
  // ----------------------------------

  if (error) {

    return (
      <>
        <Navbar UserType="investor" />

        <div className="analytics-error">

          <FiActivity size={35} />

          <h3>Unable to load analytics</h3>

          <p>{error}</p>

          <button onClick={fetchAnalytics}>
            <FiRefreshCw />
            Try Again
          </button>

        </div>
      </>
    );

  }

  // ----------------------------------
  // MAIN DASHBOARD
  // ----------------------------------

  return (
    <>
      <Navbar UserType="investor" />

      <div className="bank-analytics">

        {/* DASHBOARD HEADER */}

        <div className="analytics-header">

          <div>

            <div className="analytics-breadcrumb">
              Investor Portal <span>/</span> Financial Overview
            </div>

            <h1>Financial Analytics</h1>

            <p>
              Monitor your investment portfolio, repayments and
              financial activity in one place.
            </p>

            <div className="analytics-filter-row">

              <div className="analytics-filter">

                <FiCalendar />

                <select
                  value={selectedYear}
                  onChange={e => setSelectedYear(e.target.value)}
                >
                  <option value="All">All Years</option>

                  {availableYears.map(year => (
                    <option key={year} value={year}>
                      {year}
                    </option>
                  ))}

                </select>

              </div>

              <div className="analytics-year-total">

                Selected Period Investment:

                <strong>
                  {formatCurrency(selectedYearInvestments)}
                </strong>

              </div>

            </div>

          </div>

          <button
            className="analytics-refresh"
            onClick={refreshDashboard}
            disabled={loading || portfolioLoading}
          >
            <FiRefreshCw />
            Refresh Data
          </button>

        </div>

        {/* FINANCIAL SUMMARY BANNER */}

        <div className="financial-banner">

          <div className="banner-content">

            <div className="banner-label">
              <FiLayers />
              YOUR FINANCIAL OVERVIEW
            </div>

            <h2>{formatCurrency(summary.netBalance)}</h2>

            <p>Net Investment Balance</p>

            <div className="banner-status">
              <FiCheckCircle />
              Based on available transaction records
            </div>

          </div>

          <div className="banner-decoration">

            <div className="banner-circle circle-one"></div>
            <div className="banner-circle circle-two"></div>

            <div className="banner-icon">
              <FiTrendingUp />
            </div>

          </div>

        </div>

        {/* KPI CARDS */}

        <div className="analytics-stats">

          <div className="analytics-stat-card investment-card">

            <div className="stat-top">

              <div className="stat-icon green-icon">
                <FiDollarSign />
              </div>

              <span className="stat-tag">INVESTMENTS</span>

            </div>

            <h3>{formatCurrency(summary.totalInvestments)}</h3>

            <p>Total Investments</p>

            <div className="stat-footer">
              <FiArrowUpRight />

              <span>
                Average: {formatCurrency(summary.averageInvestment)}
              </span>
            </div>

          </div>

          <div className="analytics-stat-card repayment-card">

            <div className="stat-top">

              <div className="stat-icon orange-icon">
                <FiCreditCard />
              </div>

              <span className="stat-tag">REPAYMENTS</span>

            </div>

            <h3>{formatCurrency(summary.totalRepayments)}</h3>

            <p>Total Repayments</p>

            <div className="stat-footer orange-text">
              <FiArrowDownRight />

              <span>
                Average: {formatCurrency(summary.averageRepayment)}
              </span>
            </div>

          </div>

          <div className="analytics-stat-card balance-card">

            <div className="stat-top">

              <div className="stat-icon blue-icon">
                <FiActivity />
              </div>

              <span className="stat-tag">BALANCE</span>

            </div>

            <h3>{formatCurrency(summary.netBalance)}</h3>

            <p>Investment Minus Repayments</p>

            <div className="stat-footer blue-text">
              <FiTrendingUp />
              <span>Calculated net amount</span>
            </div>

          </div>

          <div className="analytics-stat-card activity-card">

            <div className="stat-top">

              <div className="stat-icon purple-icon">
                <FiCalendar />
              </div>

              <span className="stat-tag">ACTIVITY</span>

            </div>

            <h3>{summary.activeMonths}</h3>

            <p>Active Months</p>

            <div className="stat-footer purple-text">
              <FiCheckCircle />
              <span>Months with transactions</span>
            </div>

          </div>

        </div>

        {/* CHART SECTION */}

        <div className="analytics-chart-grid">

          <div className="analytics-panel main-chart-panel">

            <div className="panel-heading">

              <div>

                <span className="panel-eyebrow">
                  FINANCIAL PERFORMANCE
                </span>

                <h3>Investment vs Repayment</h3>

                <p>
                  Monthly comparison of your financial transactions
                </p>

              </div>

              <div className="panel-heading-icon">
                <FiBarChart2 />
              </div>

            </div>

            <div className="analytics-chart">

              <Bar
                data={investmentChartData}
                options={commonOptions}
              />

            </div>

          </div>

          <div className="analytics-panel trend-panel">

            <div className="panel-heading">

              <div>

                <span className="panel-eyebrow">
                  PORTFOLIO ACTIVITY
                </span>

                <h3>Performance Trend</h3>

                <p>Investment and repayment movement</p>

              </div>

              <div className="panel-heading-icon">
                <FiTrendingUp />
              </div>

            </div>

            <div className="analytics-chart">

              <Line
                data={trendChartData}
                options={commonOptions}
              />

            </div>

          </div>

        </div>

        {/* INSIGHTS AND DISTRIBUTION */}

        <div className="analytics-bottom-grid">

          <div className="analytics-panel insights-panel">

            <div className="panel-heading">

              <div>

                <span className="panel-eyebrow">
                  SMART OVERVIEW
                </span>

                <h3>Financial Insights</h3>

                <p>Highlights from your available data</p>

              </div>

              <div className="panel-heading-icon">
                <FiTarget />
              </div>

            </div>

            <div className="insight-list">

              <div className="insight-item">

                <div className="insight-icon green-icon">
                  <FiTrendingUp />
                </div>

                <div>

                  <h4>Highest Investment Month</h4>

                  <p>
                    {summary.totalInvestments > 0
                      ? summary.highestInvestmentMonth.month
                      : "No investment records"}
                  </p>

                </div>

                <strong>
                  {formatCurrency(
                    summary.highestInvestmentMonth.investments
                  )}
                </strong>

              </div>

              <div className="insight-item">

                <div className="insight-icon orange-icon">
                  <FiCreditCard />
                </div>

                <div>

                  <h4>Highest Repayment Month</h4>

                  <p>
                    {summary.totalRepayments > 0
                      ? summary.highestRepaymentMonth.month
                      : "No repayment records"}
                  </p>

                </div>

                <strong>
                  {formatCurrency(
                    summary.highestRepaymentMonth.repayments
                  )}
                </strong>

              </div>

              <div className="insight-item">

                <div className="insight-icon blue-icon">
                  <FiPieChart />
                </div>

                <div>

                  <h4>Repayment to Investment Ratio</h4>

                  <p>Repayments compared to investments</p>

                </div>

                <strong>
                  {summary.repaymentPercentage.toFixed(1)}%
                </strong>

              </div>

            </div>

          </div>

          <div className="analytics-panel distribution-panel">

            <div className="panel-heading">

              <div>

                <span className="panel-eyebrow">
                  PORTFOLIO SUMMARY
                </span>

                <h3>Financial Distribution</h3>

                <p>Investment and repayment contribution</p>

              </div>

              <div className="panel-heading-icon">
                <FiPieChart />
              </div>

            </div>

            <div className="distribution-content">

              <div className="distribution-total">

                <span>Total Transaction Volume</span>

                <h2>
                  {formatCurrency(
                    summary.totalInvestments + summary.totalRepayments
                  )}
                </h2>

              </div>

              <div className="distribution-bar">

                <div
                  className="distribution-investment"
                  style={{
                    width: `${
                      summary.totalInvestments +
                      summary.totalRepayments > 0
                        ? (
                            summary.totalInvestments /
                            (
                              summary.totalInvestments +
                              summary.totalRepayments
                            )
                          ) * 100
                        : 0
                    }%`
                  }}
                ></div>

              </div>

              <div className="distribution-legend">

                <div>

                  <span className="legend-dot investment-dot"></span>

                  <div>
                    <p>Investments</p>

                    <strong>
                      {formatCurrency(summary.totalInvestments)}
                    </strong>
                  </div>

                </div>

                <div>

                  <span className="legend-dot repayment-dot"></span>

                  <div>
                    <p>Repayments</p>

                    <strong>
                      {formatCurrency(summary.totalRepayments)}
                    </strong>
                  </div>

                </div>

              </div>

              <div className="distribution-note">

                <FiActivity />

                <span>
                  {summary.totalInvestments + summary.totalRepayments > 0
                    ? "Distribution is calculated from total recorded transaction amounts."
                    : "No transaction data is currently available."}
                </span>

              </div>

            </div>

          </div>

        </div>

        {/* INVESTMENT GOAL TRACKER */}

        <div className="analytics-panel goal-panel">

          <div className="panel-heading">

            <div>

              <span className="panel-eyebrow">
                PERSONAL FINANCIAL TARGET
              </span>

              <h3>Investment Goal Tracker</h3>

              <p>
                Track your progress towards your investment target.
              </p>

            </div>

            <div className="panel-heading-icon">
              <FiAward />
            </div>

          </div>

          <div className="goal-content">

            <div className="goal-values">

              <div>

                <span>Invested Amount</span>

                <h2>
                  {formatCurrency(selectedYearInvestments)}
                </h2>

              </div>

              <div className="goal-target">

                <span>Target Amount</span>

                {editingGoal ? (

                  <div className="goal-edit">

                    <input
                      type="number"
                      min="1"
                      value={goalInput}
                      onChange={e => setGoalInput(e.target.value)}
                    />

                    <button onClick={saveInvestmentGoal}>
                      Save
                    </button>

                    <button
                      onClick={() => {
                        setEditingGoal(false);
                        setGoalInput(String(investmentGoal));
                      }}
                    >
                      Cancel
                    </button>

                  </div>

                ) : (

                  <div className="goal-target-value">

                    <h2>
                      {formatCurrency(investmentGoal)}
                    </h2>

                    <button
                      onClick={() => {
                        setGoalInput(String(investmentGoal));
                        setEditingGoal(true);
                      }}
                      title="Edit investment target"
                    >
                      <FiEdit2 />
                    </button>

                  </div>

                )}

              </div>

            </div>

            <div className="goal-progress-track">

              <div
                className="goal-progress-fill"
                style={{
                  width: `${goalPercentage}%`
                }}
              ></div>

            </div>

            <div className="goal-progress-info">

              <strong>
                {goalPercentage.toFixed(1)}% completed
              </strong>

              <span>
                {formatCurrency(
                  Math.max(
                    investmentGoal - selectedYearInvestments,
                    0
                  )
                )} remaining
              </span>

            </div>

            <div className="goal-message">

              <FiTarget />

              {goalPercentage >= 100
                ? "Congratulations! You have achieved your investment target."
                : `Keep investing to reach your ${formatCurrency(investmentGoal)} target.`}

            </div>

          </div>

        </div>

        {/* INVESTMENT PORTFOLIO */}

        <div className="portfolio-overview">

          <div className="portfolio-heading">

            <div>

              <span className="panel-eyebrow">
                INVESTMENT MANAGEMENT
              </span>

              <h3>My Investment Portfolio</h3>

              <p>
                Monitor your individual farm investments.
              </p>

            </div>

            <button
              className="portfolio-export"
              onClick={exportPortfolioCSV}
              disabled={
                portfolioLoading ||
                filteredPortfolio.length === 0
              }
            >
              <FiDownload />
              Export CSV
            </button>

          </div>

          {portfolioError && (

            <div className="portfolio-error">

              {portfolioError}

              <button onClick={fetchPortfolio}>
                Retry
              </button>

            </div>

          )}

          {/* PORTFOLIO STATISTICS */}

          <div className="portfolio-mini-stats">

            <div>

              <FiLayers />

              <span>Total Investments</span>

              <strong>{filteredPortfolio.length}</strong>

            </div>

            <div>

              <FiCheckCircle />

              <span>Active Investments</span>

              <strong>{activeInvestmentCount}</strong>

            </div>

            <div>

              <FiAward />

              <span>Completed Investments</span>

              <strong>{completedInvestmentCount}</strong>

            </div>

            <div>

              <FiPercent />

              <span>Average Interest Rate</span>

              <strong>
                {averageInterestRate.toFixed(2)}%
              </strong>

            </div>

          </div>

          {/* SEARCH AND FILTER */}

          <div className="portfolio-toolbar">

            <div className="portfolio-search">

              <FiSearch />

              <input
                type="text"
                placeholder="Search farm name..."
                value={searchTerm}
                onChange={e => setSearchTerm(e.target.value)}
              />

            </div>

            <div className="portfolio-status-filter">

              <FiFilter />

              <select
                value={statusFilter}
                onChange={e => setStatusFilter(e.target.value)}
              >

                <option value="All">All Status</option>
                <option value="active">Active</option>
                <option value="completed">Completed</option>
                <option value="pending">Pending</option>

              </select>

            </div>

          </div>

          {/* PORTFOLIO TABLE */}

          <div className="monthly-table-wrapper">

            <table className="monthly-table portfolio-table">

              <thead>

                <tr>
                  <th>Farm / Project</th>
                  <th>Investment</th>
                  <th>Interest Rate</th>
                  <th>Investment Date</th>
                  <th>Status</th>
                </tr>

              </thead>

              <tbody>

                {portfolioLoading ? (

                  <tr>
                    <td colSpan="5" className="empty-table">
                      Loading investment portfolio...
                    </td>
                  </tr>

                ) : filteredPortfolio.length > 0 ? (

                  filteredPortfolio.map(item => {

                    const farmName =
                      item.farm?.farmName ||
                      item.farm?.name ||
                      item.farm?.title ||
                      "Farm Investment";

                    // Credited is displayed as Active
                    const status = normalizeStatus(item.status);

                    return (

                      <tr key={item._id}>

                        <td>

                          <div className="portfolio-farm">

                            <div className="portfolio-farm-icon">
                              <FiLayers />
                            </div>

                            <strong>{farmName}</strong>

                          </div>

                        </td>

                        <td className="investment-amount">
                          {formatCurrency(item.amount)}
                        </td>

                        <td>
                          {Number(item.interestRate || 0).toFixed(2)}%
                        </td>

                        <td>

                          {item.startDate
                            ? new Date(item.startDate).toLocaleDateString(
                                "en-IN",
                                {
                                  day: "2-digit",
                                  month: "short",
                                  year: "numeric"
                                }
                              )
                            : "N/A"}

                        </td>

                        <td>

                          <span
                            className={`portfolio-status status-${status}`}
                          >
                            {status.charAt(0).toUpperCase() +
                              status.slice(1)}
                          </span>

                        </td>

                      </tr>

                    );

                  })

                ) : (

                  <tr>
                    <td colSpan="5" className="empty-table">
                      No investments found for the selected filters.
                    </td>
                  </tr>

                )}

              </tbody>

            </table>

          </div>

        </div>

        {/* MONTHLY INVESTMENT GROWTH */}

        <div className="analytics-panel growth-panel">

          <div className="panel-heading">

            <div>

              <span className="panel-eyebrow">
                MONTHLY PERFORMANCE
              </span>

              <h3>Investment Growth Analysis</h3>

              <p>
                Investment amounts based on individual investment dates.
              </p>

            </div>

            <div className="panel-heading-icon">
              <FiTrendingUp />
            </div>

          </div>

          <div className="growth-list">

            {investmentGrowth.map((item, index) => (

              <div className="growth-item" key={index}>

                <div className="growth-month">
                  {item.month.substring(0, 3)}
                </div>

                <div className="growth-bar-container">

                  <div
                    className="growth-bar"
                    style={{
                      width: `${
                        (item.amount / maximumMonthlyInvestment) * 100
                      }%`
                    }}
                  ></div>

                </div>

                <strong>
                  {formatCurrency(item.amount)}
                </strong>

                <span
                  className={
                    item.growth === null
                      ? "growth-neutral"
                      : item.growth >= 0
                        ? "growth-positive"
                        : "growth-negative"
                  }
                >

                  {item.growth === null
                    ? "—"
                    : `${item.growth >= 0 ? "+" : ""}${item.growth.toFixed(1)}%`}

                </span>

              </div>

            ))}

          </div>

        </div>

        {/* MONTHLY TRANSACTION TABLE */}

        <div className="analytics-panel monthly-panel">

          <div className="panel-heading">

            <div>

              <span className="panel-eyebrow">
                TRANSACTION HISTORY
              </span>

              <h3>Monthly Financial Breakdown</h3>

              <p>
                Detailed investment and repayment summary
              </p>

            </div>

            <div className="panel-heading-icon">
              <FiCalendar />
            </div>

          </div>

          <div className="monthly-table-wrapper">

            <table className="monthly-table">

              <thead>

                <tr>
                  <th>Month</th>
                  <th>Investments</th>
                  <th>Repayments</th>
                  <th>Net Difference</th>
                  <th>Status</th>
                </tr>

              </thead>

              <tbody>

                {activeMonthData.length > 0 ? (

                  activeMonthData.map(item => {

                    const difference =
                      item.investments - item.repayments;

                    return (

                      <tr key={item.monthNumber}>

                        <td className="month-name">
                          {item.month}
                        </td>

                        <td className="investment-amount">
                          {formatCurrency(item.investments)}
                        </td>

                        <td className="repayment-amount">
                          {formatCurrency(item.repayments)}
                        </td>

                        <td
                          className={
                            difference >= 0
                              ? "positive-amount"
                              : "negative-amount"
                          }
                        >
                          {formatCurrency(difference)}
                        </td>

                        <td>

                          <span
                            className={
                              difference >= 0
                                ? "monthly-status positive-status"
                                : "monthly-status negative-status"
                            }
                          >
                            {difference >= 0
                              ? "Positive"
                              : "Negative"}
                          </span>

                        </td>

                      </tr>

                    );

                  })

                ) : (

                  <tr>
                    <td colSpan="5" className="empty-table">
                      No financial records available yet.
                    </td>
                  </tr>

                )}

              </tbody>

              {activeMonthData.length > 0 && (

                <tfoot>

                  <tr>

                    <td>Total</td>

                    <td>
                      {formatCurrency(summary.totalInvestments)}
                    </td>

                    <td>
                      {formatCurrency(summary.totalRepayments)}
                    </td>

                    <td>
                      {formatCurrency(summary.netBalance)}
                    </td>

                    <td>Overall</td>

                  </tr>

                </tfoot>

              )}

            </table>

          </div>

        </div>

        {/* FOOTER */}

        <div className="analytics-footer">

          <div>
            <FiCheckCircle />
            Your financial analytics are updated from transaction records.
          </div>

          <span>Investor Financial Dashboard</span>

        </div>

      </div>

    </>
  );

};

export default Analytics;
