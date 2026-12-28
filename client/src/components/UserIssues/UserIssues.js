
import React, { useState, useEffect } from "react";
import Navbar from "../Navbar/Navbar";
import API from "../../API";
import { NavLink } from "react-router-dom";
import "./UserIssues.css";

import {
  FiFileText,
  FiAlertCircle,
  FiCalendar,
  FiUser,
  FiArrowRight,
  FiPlus,
  FiShield,
  FiClock,
  FiCheckCircle,
  FiMessageSquare,
  FiInbox,
  FiRefreshCw,
  FiHeadphones,
} from "react-icons/fi";

const UserIssues = () => {
  const [issues, setIssues] = useState([]);
  const [loading, setLoading] = useState(false);
  const [userType, setUserType] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    fetchUserIssues();
  }, []);

  const fetchUserIssues = async () => {
    setLoading(true);
    setError("");

    try {
      const { data } = await API.get("/issue/user-issues");

      setIssues(data.issues || []);
      setUserType(data.role || "");
    } catch (error) {
      console.error("Error fetching user issues:", error);
      setError(
        error.response?.data?.message ||
        "Unable to load your reported issues."
      );
    } finally {
      setLoading(false);
    }
  };

  const getIssueStatus = (status) => {
    const normalizedStatus = String(status || "")
      .toLowerCase()
      .replace(/[\s_-]+/g, "");

    if (["resolved", "completed", "closed"].includes(normalizedStatus)) {
      return {
        label: "Resolved",
        className: "resolved",
        icon: <FiCheckCircle />,
      };
    }

    if (
      ["inprogress", "processing", "underreview", "reviewing"].includes(
        normalizedStatus
      )
    ) {
      return {
        label: "In Progress",
        className: "progress",
        icon: <FiRefreshCw />,
      };
    }

    if (["rejected", "failed"].includes(normalizedStatus)) {
      return {
        label: "Rejected",
        className: "rejected",
        icon: <FiAlertCircle />,
      };
    }

    if (["pending", "submitted", "open"].includes(normalizedStatus)) {
      return {
        label: "Pending",
        className: "pending",
        icon: <FiClock />,
      };
    }

    return {
      label: "Submitted",
      className: "submitted",
      icon: <FiFileText />,
    };
  };

  const formatDate = (date) => {
    if (!date) return "Date unavailable";

    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) {
      return "Date unavailable";
    }

    return parsedDate.toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  const resolvedCount = issues.filter((issue) =>
    ["resolved", "completed", "closed"].includes(
      String(issue.status || "")
        .toLowerCase()
        .replace(/[\s_-]+/g, "")
    )
  ).length;

  const activeCount = issues.length - resolvedCount;

  const reportPath = `/issue/${userType || "farmer"}`;

  return (
    <>
      <Navbar UserType={userType || "farmer"} />

      <main className="user-issues-container">

        {/* HEADER */}

        <section className="user-issues-hero">

          <div className="user-issues-hero-content">

            <div className="user-issues-breadcrumb">
              <span>AGRIVAULT</span>
              <FiArrowRight />
              <span>SUPPORT CENTER</span>
            </div>

            <div className="user-issues-hero-main">

              <div>
                <div className="user-issues-hero-tag">
                  <FiHeadphones />
                  CUSTOMER SUPPORT
                </div>

                <h1>
                  My Reported <span>Issues</span>
                </h1>

                <p>
                  Keep track of your support requests, review
                  submitted concerns and stay informed about
                  their resolution progress.
                </p>

                <NavLink
                  to={reportPath}
                  className="user-issues-hero-btn"
                >
                  <FiPlus />
                  Report New Issue
                  <FiArrowRight />
                </NavLink>
              </div>

              <div className="user-issues-hero-art">
                <div className="user-issues-art-circle">
                  <FiFileText />
                </div>

                <div className="user-issues-art-icon first">
                  <FiMessageSquare />
                </div>

                <div className="user-issues-art-icon second">
                  <FiShield />
                </div>
              </div>

            </div>

            <div className="user-issues-hero-footer">
              <div>
                <FiShield />
                Secure Support Management
              </div>

              <div>
                <span className="user-issues-online-dot"></span>
                Your requests at one place
              </div>
            </div>

          </div>

        </section>

        {/* SUMMARY CARDS */}

        <section className="user-issues-stats">

          <div className="user-issues-stat-card">
            <div className="user-issues-stat-icon blue">
              <FiFileText />
            </div>

            <div>
              <span>Total Requests</span>
              <h3>{loading ? "--" : issues.length}</h3>
              <p>All submitted issues</p>
            </div>
          </div>

          <div className="user-issues-stat-card">
            <div className="user-issues-stat-icon orange">
              <FiClock />
            </div>

            <div>
              <span>Active Requests</span>
              <h3>{loading ? "--" : activeCount}</h3>
              <p>Not marked as resolved</p>
            </div>
          </div>

          <div className="user-issues-stat-card">
            <div className="user-issues-stat-icon green">
              <FiCheckCircle />
            </div>

            <div>
              <span>Resolved Requests</span>
              <h3>{loading ? "--" : resolvedCount}</h3>
              <p>Successfully closed</p>
            </div>
          </div>

        </section>

        {/* ISSUE SECTION */}

        <section className="user-issues-main">

          <div className="user-issues-section-heading">

            <div>
              <span className="user-issues-eyebrow">
                SUPPORT ACTIVITY
              </span>

              <h2>Your Support Requests</h2>

              <p>
                View the details of all issues you have reported.
              </p>
            </div>

            <button
              className="user-issues-refresh-btn"
              onClick={fetchUserIssues}
              disabled={loading}
              type="button"
            >
              <FiRefreshCw className={loading ? "refreshing" : ""} />
              Refresh
            </button>

          </div>

          {/* LOADING */}

          {loading ? (

            <div className="user-issues-loading">

              <div className="user-issues-loader"></div>

              <h3>Loading Your Requests</h3>

              <p>
                Please wait while we retrieve your support history.
              </p>

            </div>

          ) : error ? (

            /* ERROR */

            <div className="user-issues-empty">

              <div className="user-issues-empty-icon error">
                <FiAlertCircle />
              </div>

              <h3>Unable to Load Issues</h3>

              <p>{error}</p>

              <button
                className="user-issues-empty-btn"
                onClick={fetchUserIssues}
                type="button"
              >
                <FiRefreshCw />
                Try Again
              </button>

            </div>

          ) : issues.length > 0 ? (

            /* ISSUE CARDS */

            <div className="user-issues-list">

              {issues.map((issue, index) => {

                const status = getIssueStatus(issue.status);

                return (
                  <article
                    key={issue._id}
                    className="user-issue-card"
                  >

                    <div className="user-issue-card-top">

                      <div className="user-issue-card-heading">

                        <div className="user-issue-file-icon">
                          <FiFileText />
                        </div>

                        <div className="user-issue-title-group">

                          <span className="user-issue-number">
                            REQUEST #{String(index + 1).padStart(3, "0")}
                          </span>

                          <h3>{issue.issueTitle}</h3>

                          <span className="user-issue-ticket-id">
                            Ticket ID: {issue._id || "Unavailable"}
                          </span>

                        </div>

                      </div>

                      <div className={`user-issue-status ${status.className}`}>
                        {status.icon}
                        {status.label}
                      </div>

                    </div>

                    <div className="user-issue-description">

                      <span>ISSUE DESCRIPTION</span>

                      <p>
                        {issue.issueDiscription ||
                          "No description provided."}
                      </p>

                    </div>

                    <div className="user-issue-card-footer">

                      <div className="user-issue-meta">

                        <div>
                          <FiCalendar />
                          <span>
                            Reported on <strong>{formatDate(issue.createdAt)}</strong>
                          </span>
                        </div>

                        <div>
                          <FiUser />
                          <span>
                            Reported by{" "}
                            <strong>
                              {issue.user?.firstName || "User"}{" "}
                              {issue.user?.lastName || ""}
                            </strong>
                          </span>
                        </div>

                      </div>

                      <div className="user-issue-secure-label">
                        <FiShield />
                        Secure Request
                      </div>

                    </div>

                  </article>
                );
              })}

            </div>

          ) : (

            /* EMPTY STATE */

            <div className="user-issues-empty">

              <div className="user-issues-empty-icon">
                <FiInbox />
              </div>

              <h3>No Support Requests Yet</h3>

              <p>
                You haven't reported any issues yet. If you're
                facing a problem with AgriVault, our support
                center is ready to help.
              </p>

              <NavLink
                to={reportPath}
                className="user-issues-empty-btn"
              >
                <FiPlus />
                Report Your First Issue
              </NavLink>

            </div>

          )}

        </section>

        {/* BOTTOM SUPPORT BANNER */}

        <section className="user-issues-help-banner">

          <div className="user-issues-help-icon">
            <FiHeadphones />
          </div>

          <div>
            <h3>Need Additional Assistance?</h3>
            <p>
              Have another concern? Submit a new request
              and let our support team know.
            </p>
          </div>

          <NavLink to={reportPath}>
            Contact Support
            <FiArrowRight />
          </NavLink>

        </section>

        {/* FOOTER */}

        <footer className="user-issues-footer">
          <div>
            <FiShield />
            AgriVault Secure Support
          </div>

          <span>Reliable assistance. Better experiences.</span>
        </footer>

      </main>
    </>
  );
};

export default UserIssues;
