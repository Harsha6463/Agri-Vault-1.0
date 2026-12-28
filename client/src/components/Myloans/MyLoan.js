
import React, { useState, useEffect } from "react";
import Navbar from "../Navbar/Navbar";
import API from "../../API";
import { NavLink } from "react-router-dom";
import { toast } from "react-toastify";
import "./Loans.css";

import {
  FiBriefcase,
  FiDollarSign,
  FiTrendingUp,
  FiCheckCircle,
  FiCalendar,
  FiCreditCard,
  FiFileText,
  FiLayers,
  FiClock,
  FiAlertCircle,
  FiShield,
  FiArrowRight,
  FiArrowUpRight,
  FiHeadphones,
  FiX,
  FiLock,
  FiXCircle,
} from "react-icons/fi";

const MyLoan = () => {
  const [loans, setLoans] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedLoan, setSelectedLoan] = useState(null);
  const [user, setUser] = useState(null);

  // FETCH LOANS
  const fetchLoans = async () => {
    setLoading(true);

    try {
      const response = await API.get("/loans/my-loans");
      setLoans(response.data);
    } catch (error) {
      toast.error("Failed to load loans");
    } finally {
      setLoading(false);
    }
  };

  // FETCH USER PROFILE
  const fetchUserProfile = async () => {
    try {
      const token = localStorage.getItem("token");

      if (!token) return;

      const config = {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      };

      const response = await API.get("/users/profile", config);
      setUser(response.data);
    } catch (error) {
      console.error("Failed to load user profile:", error);
    }
  };

  // INITIAL FETCH
  useEffect(() => {
    fetchLoans();
    fetchUserProfile();
  }, []);

  // BOOTSTRAP MODAL CLEANUP
  useEffect(() => {
    const modalElement = document.getElementById("loanModal");

    if (!modalElement) return;

    const handleModalHidden = () => {
      setSelectedLoan(null);
    };

    modalElement.addEventListener(
      "hidden.bs.modal",
      handleModalHidden
    );

    return () => {
      modalElement.removeEventListener(
        "hidden.bs.modal",
        handleModalHidden
      );
    };
  }, []);

  // OPEN LOAN MODAL
  const openModal = (loan) => {
    if (!window.bootstrap) {
      toast.error("Bootstrap modal is not available");
      return;
    }

    setSelectedLoan(loan);

    const modalElement = document.getElementById("loanModal");

    if (modalElement) {
      const modal =
        window.bootstrap.Modal.getOrCreateInstance(modalElement, {
          backdrop: true,
          keyboard: true,
          focus: true,
        });

      modal.show();
    }
  };

  // REPAYMENT FUNCTION
  const handleRepayment = async (loanId, amount, investorId) => {
    const farmerId = localStorage.getItem("farmerId");

    const exactAmount = Number(Number(amount).toFixed(2));

    if (!Number.isFinite(exactAmount) || exactAmount <= 0) {
      toast.error("Invalid repayment amount");
      return;
    }

    if (!investorId) {
      toast.error("Investor details not found");
      return;
    }

    const confirmed = window.confirm(
      `Do you want to repay ₹${exactAmount.toFixed(2)}?`
    );

    if (!confirmed) return;

    try {
      const response = await API.post(`/loans/${loanId}/repay`, {
        amount: exactAmount,
        fromUserId: farmerId,
        toUserId: investorId,
      });

      if (response.data?.message) {
        toast.success(response.data.message);

        await fetchLoans();

        const updatedResponse = await API.get("/loans/my-loans");

        const updatedLoan = updatedResponse.data.find(
          (loan) => loan._id === loanId
        );

        if (updatedLoan) {
          setSelectedLoan(updatedLoan);
        }
      } else {
        toast.error("Unexpected response.");
      }
    } catch (err) {
      if (err.response?.data?.expectedAmount !== undefined) {
        const expectedAmount = Number(
          err.response.data.expectedAmount
        ).toFixed(2);

        const overdueAmount = Number(
          err.response.data.overdueAmount || 0
        ).toFixed(2);

        toast.error(
          `Please repay exact amount: ₹${expectedAmount} (Overdue: ₹${overdueAmount})`
        );
      } else {
        toast.error(
          err.response?.data?.message ||
          "Error while repaying amount."
        );
      }
    }
  };

  // DASHBOARD CALCULATIONS
  const totalLoans = loans.length;

  const totalAmount = loans.reduce(
    (sum, loan) => sum + Number(loan.amount || 0),
    0
  );

  const activeLoans = loans.filter((loan) =>
    ["active", "approved", "disbursed", "credited"].includes(
      String(loan.status || "").toLowerCase()
    )
  ).length;

  const completedLoans = loans.filter(
    (loan) =>
      String(loan.status || "").toLowerCase() === "completed"
  ).length;

  // FORMAT CURRENCY
  const formatCurrency = (amount) =>
    Number(amount || 0).toLocaleString("en-IN", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });

  // FORMAT DATE
  const formatDate = (date) => {
    if (!date) return "N/A";

    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) {
      return "N/A";
    }

    return parsedDate.toLocaleString("en-IN", {
      dateStyle: "medium",
      timeStyle: "short",
    });
  };

  // PROFILE IMAGE
  const profileImage = user?.profilePic
    ? `http://localhost:3600/${user.profilePic}`
    : "https://i.imgur.com/8RKXAIV.jpg";

  return (
    <>
      <Navbar UserType={"farmer"} />

      <div className="my-loans-page">

        {/* DASHBOARD HEADER */}
        <div className="loans-dashboard-header">
          <div>
            <span className="loans-eyebrow">
              FINANCIAL OVERVIEW
            </span>

            <h1>My Loans</h1>

            <p>
              Manage your loans, track repayments and stay financially
              organized.
            </p>
          </div>

          <div className="loans-header-icon">
            <FiBriefcase />
          </div>
        </div>

        {/* SUMMARY CARDS */}
        <div className="loans-summary-grid">

          <div className="loans-summary-card loans-card-blue">
            <div className="loans-card-top">
              <span>Total Loans</span>
              <div className="loans-icon-box">
                <FiFileText />
              </div>
            </div>

            <h2>{loading ? "..." : totalLoans}</h2>
            <p>All your loan accounts</p>
          </div>

          <div className="loans-summary-card loans-card-purple">
            <div className="loans-card-top">
              <span>Total Loan Amount</span>
              <div className="loans-icon-box">
                <FiDollarSign />
              </div>
            </div>

            <h2>
              {loading
                ? "..."
                : `₹${totalAmount.toLocaleString("en-IN")}`}
            </h2>

            <p>Combined loan value</p>
          </div>

          <div className="loans-summary-card loans-card-green">
            <div className="loans-card-top">
              <span>Active Loans</span>
              <div className="loans-icon-box">
                <FiTrendingUp />
              </div>
            </div>

            <h2>{loading ? "..." : activeLoans}</h2>
            <p>Currently ongoing loans</p>
          </div>

          <div className="loans-summary-card loans-card-orange">
            <div className="loans-card-top">
              <span>Completed Loans</span>
              <div className="loans-icon-box">
                <FiCheckCircle />
              </div>
            </div>

            <h2>{loading ? "..." : completedLoans}</h2>
            <p>Successfully completed</p>
          </div>

        </div>

        {/* LOANS TABLE */}
        <div className="loans-main-card">

          <div className="loans-section-heading">
            <div>
              <h3>Loan Accounts</h3>
              <p>View and manage your loan information</p>
            </div>

            <div className="loans-live-indicator">
              <span></span>
              Loan Overview
            </div>
          </div>

          {loading ? (
            <div className="loans-loading">
              <div className="loans-spinner"></div>
              <p>Loading your loan accounts...</p>
            </div>
          ) : loans.length > 0 ? (

            <div className="loans-table-wrapper">
              <table className="loans-modern-table">

                <thead>
                  <tr>
                    <th>FARM DETAILS</th>
                    <th>LOAN AMOUNT</th>
                    <th>DISPATCHED DATE</th>
                    <th>STATUS</th>
                    <th>ACTION</th>
                  </tr>
                </thead>

                <tbody>
                  {loans.map((loan) => (
                    <tr key={loan._id}>

                      <td>
                        <div className="loans-farm-info">

                          <div className="loans-user-avatar">
                            <img
                              src={profileImage}
                              alt="User Profile"
                              onError={(e) => {
                                e.target.onerror = null;
                                e.target.src =
                                  "https://i.imgur.com/8RKXAIV.jpg";
                              }}
                            />
                          </div>

                          <div>
                            <strong>
                              {loan.farm?.name || "Unknown Farm"}
                            </strong>

                            <small>Loan Account</small>
                          </div>

                        </div>
                      </td>

                      <td>
                        <span className="loans-amount">
                          ₹{Number(loan.amount || 0).toLocaleString("en-IN")}
                        </span>
                      </td>

                      <td>
                        <span className="loans-date">
                          <FiCalendar />
                          {formatDate(
                            loan.disbursedAt || loan.createdAt
                          )}
                        </span>
                      </td>

                      <td>
                        <span
                          className={`loans-status-badge ${loan.status?.toLowerCase()}`}
                        >
                          <span className="status-dot"></span>

                          {loan.status === "pending"
                            ? "Pending"
                            : loan.status}
                        </span>
                      </td>

                      <td>
                        <button
                          className="loans-details-btn"
                          onClick={() => openModal(loan)}
                        >
                          View Details
                          <FiArrowUpRight />
                        </button>
                      </td>

                    </tr>
                  ))}
                </tbody>

              </table>
            </div>

          ) : (

            <div className="loans-empty-state">
              <div>
                <FiCreditCard />
              </div>

              <h3>No Loans Found</h3>
              <p>Your loan accounts will appear here.</p>
            </div>

          )}

        </div>

        {/* REPORT ISSUE */}
        <NavLink
          to="/issue/farmer"
          className="loans-report-link"
        >
          <FiHeadphones />
          Report an Issue
          <FiArrowRight />
        </NavLink>

      </div>

      {/* LOAN DETAILS MODAL */}
      <div
        className="modal fade loans-bootstrap-modal"
        id="loanModal"
        tabIndex="-1"
        aria-labelledby="loanModalLabel"
        aria-hidden="true"
      >

        <div className="modal-dialog modal-dialog-centered modal-dialog-scrollable loans-modal-dialog">

          <div className="modal-content loans-modal-content">

            {/* HEADER */}
            <div className="loans-modal-header">

              <div className="loans-modal-header-content">

                <div className="loans-modal-profile">
                  <img
                    src={profileImage}
                    alt="User Profile"
                    onError={(e) => {
                      e.target.onerror = null;
                      e.target.src =
                        "https://i.imgur.com/8RKXAIV.jpg";
                    }}
                  />
                </div>

                <div>
                  <span className="loans-modal-eyebrow">
                    LOAN MANAGEMENT
                  </span>

                  <h4 id="loanModalLabel">
                    {selectedLoan?.farm?.name || "Repayment Details"}
                  </h4>

                  <p>Manage your installment payments</p>
                </div>

              </div>

              <button
                type="button"
                className="loans-modal-close"
                data-bs-dismiss="modal"
                aria-label="Close"
              >
                <FiX />
              </button>

            </div>

            <div className="modal-body loans-modal-body">

              {/* LOAN INFORMATION */}
              <div className="loans-modal-overview">

                <div className="loans-overview-item">
                  <div className="loans-overview-icon">
                    <FiCalendar />
                  </div>

                  <div>
                    <span>Disbursed Date</span>

                    <strong>
                      {selectedLoan?.disbursedAt ||
                      selectedLoan?.createdAt
                        ? new Date(
                            selectedLoan.disbursedAt ||
                            selectedLoan.createdAt
                          ).toLocaleDateString("en-IN", {
                            day: "numeric",
                            month: "short",
                            year: "numeric",
                          })
                        : "N/A"}
                    </strong>
                  </div>
                </div>

                <div className="loans-overview-item">
                  <div className="loans-overview-icon purple">
                    <FiCreditCard />
                  </div>

                  <div>
                    <span>Original Loan</span>

                    <strong>
                      ₹{formatCurrency(selectedLoan?.amount)}
                    </strong>
                  </div>
                </div>

              </div>

              {/* REPAYMENT HEADING */}
              <div className="loans-repayment-heading">

                <div>
                  <span className="loans-section-label">
                    PAYMENT OVERVIEW
                  </span>

                  <h5>
                    <FiFileText />
                    Repayment Schedule
                  </h5>
                </div>

                <div className="loans-installment-count">
                  <FiLayers />
                  {selectedLoan?.repaymentSchedule?.length || 0} Payments
                </div>

              </div>

              {/* INSTALLMENTS */}
              {selectedLoan?.repaymentSchedule?.length > 0 ? (

                selectedLoan.repaymentSchedule.map((payment, index) => {

                  const dueDate = new Date(payment.dueDate);
                  const today = new Date();

                  const baseAmount = Number(payment.amount || 0);

                  const overdueDays = Number.isNaN(dueDate.getTime())
                    ? 0
                    : Math.max(
                        0,
                        Math.floor(
                          (today - dueDate) / (1000 * 60 * 60 * 24)
                        )
                      );

                  const perDayPenalty = baseAmount > 10000 ? 5 : 2;

                  const overdueAmount =
                    overdueDays > 0 && payment.status !== "paid"
                      ? perDayPenalty * overdueDays
                      : 0;

                  const totalPayable = Number(
                    (baseAmount + overdueAmount).toFixed(2)
                  );

                  const statusClass =
                    payment.status === "paid"
                      ? "paid"
                      : overdueDays > 0
                      ? "overdue"
                      : "pending";

                  const statusLabel =
                    payment.status === "paid"
                      ? "Paid"
                      : overdueDays > 0
                      ? "Overdue"
                      : "Pending";

                  return (

                    <div
                      key={payment._id || index}
                      className={`loans-premium-installment ${statusClass}`}
                    >

                      {/* INSTALLMENT HEADER */}
                      <div className="loans-premium-top">

                        <div className="loans-premium-number">

                          <div className="loans-premium-receipt">
                            <FiCreditCard />
                          </div>

                          <div>
                            <h6>Installment {index + 1}</h6>

                            <span>
                              <FiCalendar />
                              Due{" "}
                              {Number.isNaN(dueDate.getTime())
                                ? "N/A"
                                : dueDate.toLocaleDateString("en-IN", {
                                    day: "numeric",
                                    month: "short",
                                    year: "numeric",
                                  })}
                            </span>
                          </div>

                        </div>

                        <div className={`loans-premium-status ${statusClass}`}>
                          {statusClass === "paid" ? (
                            <FiCheckCircle />
                          ) : statusClass === "overdue" ? (
                            <FiAlertCircle />
                          ) : (
                            <FiClock />
                          )}

                          {statusLabel}
                        </div>

                      </div>

                      {/* AMOUNT */}
                      <div className="loans-premium-amount-section">

                        <div className="loans-amount-label">
                          <FiDollarSign />
                          <span>Installment Amount</span>
                        </div>

                        <h3>
                          ₹{formatCurrency(baseAmount)}
                        </h3>

                      </div>

                      {/* PAYMENT DETAILS */}
                      <div className="loans-premium-breakdown">

                        <div>
                          <span>
                            <FiCreditCard />
                            Base Amount
                          </span>

                          <strong>
                            ₹{formatCurrency(baseAmount)}
                          </strong>
                        </div>

                        {statusClass === "overdue" && (
                          <>
                            <div>
                              <span>
                                <FiCalendar />
                                Overdue Days
                              </span>

                              <strong className="loans-danger-text">
                                {overdueDays} Days
                              </strong>
                            </div>

                            <div>
                              <span>
                                <FiAlertCircle />
                                Penalty Amount
                              </span>

                              <strong className="loans-danger-text">
                                ₹{formatCurrency(overdueAmount)}
                              </strong>
                            </div>
                          </>
                        )}

                      </div>

                      {/* PAYMENT ACTION */}
                      {payment.status !== "paid" ? (

                        <div className="loans-premium-payment">

                          <div className="loans-total-payable">
                            <span>
                              <FiCreditCard />
                              Total Payable
                            </span>

                            <strong>
                              ₹{formatCurrency(totalPayable)}
                            </strong>
                          </div>

                          <button
                            className="loans-premium-repay-btn"
                            onClick={() =>
                              handleRepayment(
                                selectedLoan._id,
                                totalPayable,
                                selectedLoan.investors?.[0]?.investor?._id
                              )
                            }
                          >
                            <FiLock />
                            Repay Now
                            <FiArrowRight />
                          </button>

                        </div>

                      ) : (

                        <div className="loans-premium-paid">
                          <FiCheckCircle />
                          Payment completed successfully
                        </div>

                      )}

                    </div>

                  );
                })

              ) : (

                <div className="loans-empty-state">
                  <div>
                    <FiFileText />
                  </div>

                  <h3>No Repayment Schedule</h3>

                  <p>
                    No installment details are available for this loan.
                  </p>
                </div>

              )}

            </div>

            {/* FOOTER */}
            <div className="loans-premium-footer">

              <div className="loans-footer-security">
                <FiShield />
                Secure Loan Management
              </div>

              <button
                type="button"
                data-bs-dismiss="modal"
                className="loans-premium-close-btn"
              >
                <FiXCircle />
                Close
              </button>

            </div>

          </div>
        </div>

      </div>

    </>
  );
};

export default MyLoan;
