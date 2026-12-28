
import React, { useMemo, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import API from "../../../API";
import { toast, Toaster } from "sonner";
import Navbar from "../../Navbar/Navbar";
import "./LoanRequest.css";

import {
  FiDollarSign,
  FiPercent,
  FiCalendar,
  FiArrowLeft,
  FiArrowRight,
  FiShield,
  FiTrendingUp,
  FiInfo,
  FiClock,
  FiCreditCard,
  FiBriefcase,
  FiCheckCircle,
  FiBell
} from "react-icons/fi";

const LoanRequest = () => {
  const { farmId } = useParams();
  const navigate = useNavigate();

  const [loanData, setLoanData] = useState({
    amount: "",
    interestRate: "",
    duration: ""
  });

  const [loading, setLoading] = useState(false);

  // Currency formatter
  const formatCurrency = (value) =>
    new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 2
    }).format(value || 0);

  // Live EMI calculator
  const loanSummary = useMemo(() => {
    const principal = Number(loanData.amount);
    const annualRate = Number(loanData.interestRate);
    const months = Number(loanData.duration);

    if (
      !Number.isFinite(principal) ||
      !Number.isFinite(annualRate) ||
      !Number.isInteger(months) ||
      principal <= 0 ||
      annualRate < 0 ||
      months <= 0
    ) {
      return {
        emi: 0,
        totalInterest: 0,
        totalRepayment: 0
      };
    }

    const monthlyRate = annualRate / 1200;
    let emi;

    if (monthlyRate === 0) {
      emi = principal / months;
    } else {
      const factor = Math.pow(1 + monthlyRate, months);

      emi =
        (principal * monthlyRate * factor) /
        (factor - 1);
    }

    const totalRepayment = emi * months;

    return {
      emi,
      totalInterest: totalRepayment - principal,
      totalRepayment
    };
  }, [loanData]);

  // Handle input changes
  const handleChange = (e) => {
    const { name, value } = e.target;

    setLoanData((prev) => ({
      ...prev,
      [name]: value
    }));
  };

  // Test notification
  const testNotification = () => {
    toast.success("FarmIT notifications are working!", {
      description: "Your modern notification system is ready."
    });
  };

  // Submit loan request
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (loading) return;

    const amount = Number(loanData.amount);
    const interestRate = Number(loanData.interestRate);
    const duration = Number(loanData.duration);

    if (!farmId) {
      toast.error("Farm information is missing.");
      return;
    }

    if (!Number.isFinite(amount) || amount <= 0) {
      toast.warning("Please enter a valid loan amount.");
      return;
    }

    if (
      !Number.isFinite(interestRate) ||
      interestRate < 0 ||
      interestRate > 100
    ) {
      toast.warning(
        "Interest rate must be between 0 and 100%."
      );
      return;
    }

    if (
      !Number.isInteger(duration) ||
      duration < 1 ||
      duration > 360
    ) {
      toast.warning(
        "Duration must be between 1 and 360 months."
      );
      return;
    }

    try {
      setLoading(true);

      await API.post("/loans", {
        farmId,
        amount,
        interestRate,
        duration
      });

      toast.success(
        "Loan application submitted successfully!",
        {
          description: "Your loan request has been received.",
          duration: 3000
        }
      );

      // Allow notification to appear before navigation
      setTimeout(() => {
        navigate("/farmerDashboard");
      }, 1800);

    } catch (error) {
      toast.error(
        error.response?.data?.message ||
        "Error submitting loan application. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <Navbar UserType="farmer" />

      {/* SONNER NOTIFICATIONS */}
      <Toaster
        position="top-right"
        richColors
        closeButton
        duration={4000}
        expand
        visibleToasts={4}
        theme="light"
        offset={90}
        toastOptions={{
          className: "farmit-sonner-toast",
          style: {
            fontFamily: "DM Sans, sans-serif",
            fontSize: "15px",
            fontWeight: 600,
            borderRadius: "14px",
            padding: "15px 18px",
            zIndex: 99999
          }
        }}
      />

      <div className="loan-layout">
        <main className="loan-main-content">

          {/* PAGE HEADER */}
          <div className="loan-page-heading">
            <div>
              <div className="loan-breadcrumb">
                Farmer Dashboard <span>/</span> Loan Application
              </div>

              <h1>Apply for a Loan</h1>

              <p>
                Get financial support for your agricultural activities
                and grow your farming business with FarmIT.
              </p>
            </div>

            <div className="loan-heading-icon">
              <FiBriefcase />
            </div>
          </div>

          {/* INFORMATION BANNER */}
          <div className="loan-info-banner">
            <div className="loan-info-icon">
              <FiInfo />
            </div>

            <div>
              <h4>Flexible Agricultural Financing</h4>

              <p>
                Apply for financial support for seeds, fertilizers,
                irrigation, machinery, equipment and other farming needs.
              </p>
            </div>
          </div>

          <div className="loan-content-grid">

            {/* LOAN APPLICATION FORM */}
            <section className="loan-form-card">

              <div className="loan-card-heading">
                <div className="loan-card-icon">
                  <FiCreditCard />
                </div>

                <div>
                  <h2>Loan Details</h2>
                  <p>
                    Enter your preferred loan requirements below.
                  </p>
                </div>
              </div>

              <form onSubmit={handleSubmit}>

                {/* LOAN AMOUNT */}
                <div className="loan-field">
                  <label htmlFor="amount">
                    Loan Amount <span>*</span>
                  </label>

                  <div className="loan-input-wrapper">
                    <div className="loan-input-icon">
                      <FiDollarSign />
                    </div>

                    <input
                      id="amount"
                      type="number"
                      name="amount"
                      placeholder="Enter required loan amount"
                      value={loanData.amount}
                      onChange={handleChange}
                      min="0.01"
                      step="0.01"
                      required
                    />

                    <span className="loan-input-suffix">
                      INR
                    </span>
                  </div>

                  <small>
                    Enter the amount required for your agricultural needs.
                  </small>
                </div>

                {/* INTEREST RATE */}
                <div className="loan-field">
                  <label htmlFor="interestRate">
                    Annual Interest Rate <span>*</span>
                  </label>

                  <div className="loan-input-wrapper">
                    <div className="loan-input-icon">
                      <FiPercent />
                    </div>

                    <input
                      id="interestRate"
                      type="number"
                      name="interestRate"
                      placeholder="Enter annual interest rate"
                      value={loanData.interestRate}
                      onChange={handleChange}
                      min="0"
                      max="100"
                      step="0.01"
                      required
                    />

                    <span className="loan-input-suffix">
                      %
                    </span>
                  </div>

                  <small>
                    Enter the expected annual interest rate applicable
                    to your loan.
                  </small>
                </div>

                {/* LOAN DURATION */}
                <div className="loan-field">
                  <label htmlFor="duration">
                    Loan Duration <span>*</span>
                  </label>

                  <div className="loan-input-wrapper">
                    <div className="loan-input-icon">
                      <FiCalendar />
                    </div>

                    <input
                      id="duration"
                      type="number"
                      name="duration"
                      placeholder="Enter repayment duration"
                      value={loanData.duration}
                      onChange={handleChange}
                      min="1"
                      max="360"
                      step="1"
                      required
                    />

                    <span className="loan-input-suffix">
                      Months
                    </span>
                  </div>

                  <small>
                    Select your preferred repayment period.
                  </small>
                </div>

                {/* BUTTONS */}
                <div className="loan-form-footer">
                  <button
                    type="button"
                    className="loan-back-btn"
                    onClick={() => navigate("/farmerDashboard")}
                    disabled={loading}
                  >
                    <FiArrowLeft />
                    Back
                  </button>

                  <button
                    type="submit"
                    className="loan-submit-btn"
                    disabled={loading}
                  >
                    {loading ? (
                      <>
                        <span className="loan-spinner"></span>
                        Submitting...
                      </>
                    ) : (
                      <>
                        Submit Application
                        <FiArrowRight />
                      </>
                    )}
                  </button>
                </div>

              </form>

              <div className="loan-security-note">
                <FiShield />
                <span>
                  Your loan application is securely submitted.
                </span>
              </div>

              {/* TEMPORARY NOTIFICATION TEST */}
              <button
                type="button"
                onClick={testNotification}
                style={{
                  marginTop: "15px",
                  padding: "9px 15px",
                  border: "1px solid #d8e3ef",
                  borderRadius: "9px",
                  background: "#edf5ff",
                  color: "#176bc1",
                  fontWeight: 600,
                  cursor: "pointer"
                }}
              >
                <FiBell style={{ marginRight: "7px" }} />
                Test Notification
              </button>

            </section>

            {/* RIGHT SIDE SUMMARY */}
            <aside className="loan-summary-column">

              {/* EMI CALCULATOR */}
              <div className="loan-summary-card">

                <div className="loan-summary-header">
                  <div>
                    <span>REPAYMENT OVERVIEW</span>
                    <h3>Loan Calculator</h3>
                  </div>

                  <FiTrendingUp />
                </div>

                <div className="loan-summary-main">
                  <span>Estimated Monthly EMI</span>

                  <h2>
                    {formatCurrency(loanSummary.emi)}
                  </h2>

                  <p>
                    Based on your entered loan details
                  </p>
                </div>

                <div className="loan-summary-divider"></div>

                <div className="loan-summary-item">
                  <div className="loan-summary-label">
                    <FiDollarSign />
                    Loan Principal
                  </div>

                  <strong>
                    {formatCurrency(Number(loanData.amount) || 0)}
                  </strong>
                </div>

                <div className="loan-summary-item">
                  <div className="loan-summary-label">
                    <FiPercent />
                    Estimated Interest
                  </div>

                  <strong>
                    {formatCurrency(loanSummary.totalInterest)}
                  </strong>
                </div>

                <div className="loan-summary-item">
                  <div className="loan-summary-label">
                    <FiCreditCard />
                    Total Repayment
                  </div>

                  <strong>
                    {formatCurrency(loanSummary.totalRepayment)}
                  </strong>
                </div>

                <div className="loan-summary-item">
                  <div className="loan-summary-label">
                    <FiClock />
                    Repayment Period
                  </div>

                  <strong>
                    {loanData.duration
                      ? `${loanData.duration} Months`
                      : "--"}
                  </strong>
                </div>

                <div className="loan-estimate-note">
                  <FiInfo />

                  <p>
                    EMI is an estimate based on the reducing-balance
                    method. Actual repayment, interest, fees and loan
                    terms are subject to lender approval.
                  </p>
                </div>

              </div>

              {/* APPLICATION PROCESS */}
              <div className="loan-process-card">
                <h3>Application Process</h3>

                <div className="loan-process-step">
                  <div className="loan-step-icon active">
                    <FiCheckCircle />
                  </div>

                  <div>
                    <h4>Submit Application</h4>
                    <p>Provide your loan requirements.</p>
                  </div>
                </div>

                <div className="loan-process-line"></div>

                <div className="loan-process-step">
                  <div className="loan-step-icon">
                    <FiClock />
                  </div>

                  <div>
                    <h4>Application Review</h4>
                    <p>Your application will be reviewed.</p>
                  </div>
                </div>

                <div className="loan-process-line"></div>

                <div className="loan-process-step">
                  <div className="loan-step-icon">
                    <FiDollarSign />
                  </div>

                  <div>
                    <h4>Loan Decision</h4>
                    <p>Receive the lender's decision.</p>
                  </div>
                </div>
              </div>

            </aside>
          </div>

          {/* FOOTER */}
          <footer className="loan-page-footer">
            <FiShield />
            FarmIT Financial Services · Secure Agricultural Financing
          </footer>

        </main>
      </div>
    </>
  );
};

export default LoanRequest;
