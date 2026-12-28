
import React, { useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import API from "../../API";
import { toast } from "react-toastify";
import Navbar from "../Navbar/Navbar";
import "./Issue.css";

import {
  FiAlertCircle,
  FiFileText,
  FiMessageSquare,
  FiSend,
  FiShield,
  FiArrowLeft,
  FiCheckCircle,
  FiHeadphones,
  FiClock,
  FiLock,
  FiArrowRight,
  FiInfo,
  FiLifeBuoy,
} from "react-icons/fi";

const Issue = () => {
  const { userType } = useParams();
  const navigate = useNavigate();

  const [issueData, setIssueData] = useState({
    issueTitle: "",
    issueDiscription: "",
  });

  const [loading, setLoading] = useState(false);

  const userId = localStorage.getItem("userId");

  const handleChange = (e) => {
    const { name, value } = e.target;

    setIssueData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (
      !issueData.issueTitle.trim() ||
      !issueData.issueDiscription.trim()
    ) {
      toast.error("Please fill in all required fields");
      return;
    }

    if (!userId) {
      toast.error("User session not found. Please login again.");
      return;
    }

    setLoading(true);

    try {
      const response = await API.post("/issue/add-issue", {
        ...issueData,
        userId,
      });

      console.log(response);

      toast.success("Issue submitted successfully!");

      if (userType === "investor") {
        navigate("/investorDashboard");
      } else if (userType === "farmer") {
        navigate("/farmerDashboard");
      } else {
        navigate(-1);
      }
    } catch (error) {
      toast.error(
        error.response?.data?.message ||
        "Error submitting the issue"
      );
    } finally {
      setLoading(false);
    }
  };

  const titleLength = issueData.issueTitle.length;
  const descriptionLength = issueData.issueDiscription.length;

  return (
    <>
      <Navbar UserType={userType || "farmer"} />

      <main className="issue-page">

        {/* PAGE HEADER */}

        <section className="issue-hero">

          <div className="issue-hero-content">

            <div className="issue-breadcrumb">
              <span>AGRI VAULT</span>
              <FiArrowRight />
              <span>HELP CENTER</span>
            </div>

            <div className="issue-hero-heading">
              <div>
                <div className="issue-hero-tag">
                  <FiHeadphones />
                  CUSTOMER SUPPORT
                </div>

                <h1>
                  Support & <span>Resolution Center</span>
                </h1>

                <p>
                  We're here to make your AgriVault experience
                  better. Tell us what happened and our team
                  will help you find a solution.
                </p>
              </div>

              <div className="issue-hero-illustration">
                <div className="issue-hero-circle">
                  <FiHeadphones />
                </div>

                <div className="issue-floating-icon issue-float-one">
                  <FiMessageSquare />
                </div>

                <div className="issue-floating-icon issue-float-two">
                  <FiShield />
                </div>
              </div>
            </div>

            <div className="issue-hero-bottom">

              <div className="issue-security-label">
                <FiLock />
                Secure & Confidential Submission
              </div>

              <div className="issue-hero-note">
                <span className="issue-online-dot"></span>
                We're ready to assist you
              </div>

            </div>

          </div>

        </section>

        {/* QUICK INFORMATION */}

        <section className="issue-stats">

          <div className="issue-stat-card">
            <div className="issue-stat-icon blue">
              <FiShield />
            </div>

            <div>
              <h4>Secure Reporting</h4>
              <p>Your information is protected</p>
            </div>
          </div>

          <div className="issue-stat-card">
            <div className="issue-stat-icon green">
              <FiMessageSquare />
            </div>

            <div>
              <h4>Direct Assistance</h4>
              <p>Share your concern with support</p>
            </div>
          </div>

          <div className="issue-stat-card">
            <div className="issue-stat-icon purple">
              <FiClock />
            </div>

            <div>
              <h4>Trackable Process</h4>
              <p>Follow the resolution process</p>
            </div>
          </div>

        </section>

        {/* MAIN CONTENT */}

        <section className="issue-content-grid">

          {/* LEFT FORM */}

          <div className="issue-main-column">

            <div className="issue-form-card">

              <div className="issue-section-heading">

                <div className="issue-section-icon">
                  <FiFileText />
                </div>

                <div>
                  <span className="issue-section-eyebrow">
                    SUPPORT REQUEST
                  </span>

                  <h2>Tell Us About Your Issue</h2>

                  <p>
                    Complete the details below to submit
                    your support request.
                  </p>
                </div>

              </div>

              <div className="issue-form-divider"></div>

              <form onSubmit={handleSubmit}>

                {/* TITLE */}

                <div className="issue-form-group">

                  <div className="issue-label-row">
                    <label htmlFor="issueTitle">
                      Issue Title <span>*</span>
                    </label>

                    <small>Required</small>
                  </div>

                  <div className="issue-input-wrapper">

                    <FiAlertCircle className="issue-input-icon" />

                    <input
                      id="issueTitle"
                      type="text"
                      name="issueTitle"
                      placeholder="e.g. Unable to complete loan application"
                      value={issueData.issueTitle}
                      onChange={handleChange}
                      maxLength={100}
                      required
                    />

                  </div>

                  <div className="issue-field-footer">
                    <small>
                      Give your concern a short and clear title.
                    </small>

                    <span>{titleLength}/100</span>
                  </div>

                </div>

                {/* DESCRIPTION */}

                <div className="issue-form-group">

                  <div className="issue-label-row">
                    <label htmlFor="issueDiscription">
                      Issue Description <span>*</span>
                    </label>

                    <small>Required</small>
                  </div>

                  <div className="issue-textarea-wrapper">

                    <FiMessageSquare className="issue-textarea-icon" />

                    <textarea
                      id="issueDiscription"
                      name="issueDiscription"
                      placeholder="Describe what happened, what you were trying to do, and any error message you received..."
                      value={issueData.issueDiscription}
                      onChange={handleChange}
                      rows={8}
                      maxLength={2000}
                      required
                    />

                  </div>

                  <div className="issue-field-footer">
                    <small>
                      Include relevant details to help us understand.
                    </small>

                    <span>{descriptionLength}/2000</span>
                  </div>

                </div>

                {/* INFORMATION NOTE */}

                <div className="issue-form-notice">
                  <FiInfo />

                  <p>
                    Please avoid including passwords, OTPs,
                    PINs or other confidential banking credentials
                    in your issue description.
                  </p>
                </div>

                {/* BUTTONS */}

                <div className="issue-form-actions">

                  <button
                    type="button"
                    className="issue-back-btn"
                    onClick={() => navigate(-1)}
                    disabled={loading}
                  >
                    <FiArrowLeft />
                    Go Back
                  </button>

                  <button
                    type="submit"
                    className="issue-submit-btn"
                    disabled={loading}
                  >
                    {loading ? (
                      <>
                        <span className="issue-spinner"></span>
                        Submitting...
                      </>
                    ) : (
                      <>
                        Submit Request
                        <FiSend />
                      </>
                    )}
                  </button>

                </div>

              </form>

            </div>

            {/* PROCESS TRACKER */}

            <div className="issue-process-card">

              <div className="issue-process-heading">
                <div>
                  <span className="issue-section-eyebrow">
                    WHAT HAPPENS NEXT?
                  </span>

                  <h3>Your Support Journey</h3>
                </div>

                <FiLifeBuoy />
              </div>

              <div className="issue-process-steps">

                <div className="issue-process-step">
                  <div className="issue-step-number active">
                    01
                  </div>

                  <div>
                    <h4>Submit Request</h4>
                    <p>Share your concern</p>
                  </div>
                </div>

                <div className="issue-process-connector"></div>

                <div className="issue-process-step">
                  <div className="issue-step-number">
                    02
                  </div>

                  <div>
                    <h4>Review</h4>
                    <p>Support team reviews it</p>
                  </div>
                </div>

                <div className="issue-process-connector"></div>

                <div className="issue-process-step">
                  <div className="issue-step-number">
                    03
                  </div>

                  <div>
                    <h4>Resolution</h4>
                    <p>Work towards a solution</p>
                  </div>
                </div>

              </div>

            </div>

          </div>

          {/* RIGHT SIDE */}

          <aside className="issue-side-column">

            {/* LIVE PREVIEW */}

            <div className="issue-preview-card">

              <div className="issue-preview-header">
                <div className="issue-preview-icon">
                  <FiFileText />
                </div>

                <div>
                  <h3>Request Preview</h3>
                  <p>Your submission summary</p>
                </div>

                <span className="issue-live-badge">
                  LIVE
                </span>
              </div>

              <div className="issue-preview-body">

                <span className="issue-preview-label">
                  ISSUE TITLE
                </span>

                <h4 className={!issueData.issueTitle.trim() ? "empty" : ""}>
                  {issueData.issueTitle || "Your issue title will appear here"}
                </h4>

                <div className="issue-preview-divider"></div>

                <span className="issue-preview-label">
                  DESCRIPTION
                </span>

                <p className={!issueData.issueDiscription.trim() ? "empty" : ""}>
                  {issueData.issueDiscription ||
                    "Your issue description will appear here once you start typing."}
                </p>

              </div>

              <div className="issue-preview-footer">
                <FiShield />
                Your information is submitted securely.
              </div>

            </div>

            {/* SUPPORT CARD */}

            <div className="issue-support-card">

              <div className="issue-support-card-top">
                <div className="issue-support-main-icon">
                  <FiHeadphones />
                </div>

                <span>WE'RE HERE FOR YOU</span>
              </div>

              <h3>Need a Helping Hand?</h3>

              <p>
                Our support process is designed to understand
                your concern and help you move forward.
              </p>

              <div className="issue-support-list">

                <div>
                  <FiCheckCircle />
                  <span>Secure issue submission</span>
                </div>

                <div>
                  <FiCheckCircle />
                  <span>Dedicated support assistance</span>
                </div>

                <div>
                  <FiCheckCircle />
                  <span>Clear resolution process</span>
                </div>

              </div>

            </div>

            {/* TIP CARD */}

            <div className="issue-tip-card">

              <div className="issue-tip-icon">
                <FiInfo />
              </div>

              <div>
                <h4>Quick Tip</h4>

                <p>
                  A clear issue title and detailed description
                  can help our team understand your problem
                  more effectively.
                </p>
              </div>

            </div>

          </aside>

        </section>

        {/* FOOTER */}

        <footer className="issue-footer">
          <div>
            <FiShield />
            <span>AgriVault Secure Support</span>
          </div>

          <span>Building trust through reliable assistance.</span>
        </footer>

      </main>
    </>
  );
};

export default Issue;
