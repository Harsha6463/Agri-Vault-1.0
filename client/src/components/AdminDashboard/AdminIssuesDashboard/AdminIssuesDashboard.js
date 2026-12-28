
import React, { useState, useEffect, useMemo } from "react";
import Navbar from "../../Navbar/Navbar";
import API from "../../../API";
import "./AdminIssuesDashboard.css";

import {
  HiOutlineExclamationCircle,
  HiOutlineClipboardList,
  HiOutlineClock,
  HiOutlineCheckCircle,
  HiOutlineSearch,
  HiOutlineRefresh,
  HiOutlineEye,
  HiOutlineCalendar,
  HiOutlineUser,
  HiOutlineFilter,
  HiOutlineX,
  HiOutlinePhone,
  HiOutlineTag,
  HiOutlineChartBar,
} from "react-icons/hi";

const AdminIssuesDashboard = () => {
  const [issues, setIssues] = useState([]);
  const [loading, setLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [categoryFilter, setCategoryFilter] = useState("All");
  const [sortOrder, setSortOrder] = useState("newest");
  const [selectedIssue, setSelectedIssue] = useState(null);

  useEffect(() => {
    fetchIssues();
  }, []);

  const fetchIssues = async () => {
    setLoading(true);

    try {
      const response = await API.get("/issue/all-issues");

      const data = Array.isArray(response.data)
        ? response.data
        : response.data?.issues || [];

      setIssues(data);
    } catch (error) {
      console.error("Error fetching issues:", error);
    } finally {
      setLoading(false);
    }
  };

  // Safe field handling
  const getStatus = (issue) =>
    issue.status || issue.issueStatus || "Pending";

  const getCategory = (issue) =>
    issue.category || issue.issueCategory || "General";

  const getPriority = (issue) =>
    issue.priority || "Normal";

  const getFarmerName = (issue) => {
    const user = issue.user || {};

    return (
      `${user.firstName || ""} ${user.lastName || ""}`.trim() ||
      user.name ||
      "Unknown Farmer"
    );
  };

  const getDescription = (issue) =>
    issue.issueDiscription ||
    issue.issueDescription ||
    "No description provided.";

  const normalizedStatus = (status) =>
    String(status).toLowerCase().replace(/[_-]/g, " ");

  const isResolved = (issue) => {
    const status = normalizedStatus(getStatus(issue));

    return ["resolved", "closed", "completed"].includes(status);
  };

  const isInProgress = (issue) => {
    const status = normalizedStatus(getStatus(issue));

    return ["in progress", "processing", "under review"].includes(status);
  };

  const pendingIssues = issues.filter(
    (issue) => !isResolved(issue) && !isInProgress(issue)
  ).length;

  const inProgressIssues = issues.filter(isInProgress).length;

  const resolvedIssues = issues.filter(isResolved).length;

  const filteredIssues = useMemo(() => {
    let result = [...issues];

    if (searchTerm.trim()) {
      const search = searchTerm.toLowerCase();

      result = result.filter((issue) => {
        return (
          (issue.issueTitle || "").toLowerCase().includes(search) ||
          getDescription(issue).toLowerCase().includes(search) ||
          getFarmerName(issue).toLowerCase().includes(search)
        );
      });
    }

    if (statusFilter !== "All") {
      result = result.filter(
        (issue) =>
          normalizedStatus(getStatus(issue)) ===
          normalizedStatus(statusFilter)
      );
    }

    if (categoryFilter !== "All") {
      result = result.filter(
        (issue) =>
          getCategory(issue).toLowerCase() ===
          categoryFilter.toLowerCase()
      );
    }

    result.sort((a, b) => {
      const dateA = new Date(a.createdAt || 0).getTime();
      const dateB = new Date(b.createdAt || 0).getTime();

      return sortOrder === "newest"
        ? dateB - dateA
        : dateA - dateB;
    });

    return result;
  }, [issues, searchTerm, statusFilter, categoryFilter, sortOrder]);

  const categories = [
    ...new Set(issues.map(getCategory))
  ];

  const formatDate = (date) => {
    if (!date) return "Date unavailable";

    const parsed = new Date(date);

    if (Number.isNaN(parsed.getTime())) return "Date unavailable";

    return parsed.toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  const getStatusClass = (status) => {
    const value = normalizedStatus(status);

    if (["resolved", "closed", "completed"].includes(value))
      return "resolved";

    if (["in progress", "processing", "under review"].includes(value))
      return "in-progress";

    return "pending";
  };

  const getPriorityClass = (priority) => {
    const value = String(priority).toLowerCase();

    if (value === "high" || value === "urgent" || value === "critical")
      return "high";

    if (value === "low") return "low";

    return "normal";
  };

  const resolutionRate = issues.length
    ? Math.round((resolvedIssues / issues.length) * 100)
    : 0;

  return (
    <>
      <Navbar UserType={"admin"} />

      <div className="admin-issues-dashboard">
        <div className="issues-dashboard-content">

          {/* HEADER */}

          <div className="issues-header">
            <div>
              <div className="issues-breadcrumb">
                AgriVault / Admin / Issue Management
              </div>

              <h1>Issue Management Center</h1>

              <p>
                Monitor farmer complaints, track agricultural issues
                and manage support requests.
              </p>
            </div>

            <button
              className="issues-refresh-btn"
              onClick={fetchIssues}
              disabled={loading}
            >
              <HiOutlineRefresh className={loading ? "refresh-spin" : ""} />
              Refresh Data
            </button>
          </div>

          {/* STATISTICS */}

          <div className="issues-stats-grid">

            <div className="issue-stat-card total">
              <div className="issue-stat-icon">
                <HiOutlineClipboardList />
              </div>

              <div>
                <span>Total Issues</span>
                <h2>{issues.length}</h2>
                <small>All reported issues</small>
              </div>
            </div>

            <div className="issue-stat-card pending">
              <div className="issue-stat-icon">
                <HiOutlineClock />
              </div>

              <div>
                <span>Pending Issues</span>
                <h2>{pendingIssues}</h2>
                <small>Awaiting attention</small>
              </div>
            </div>

            <div className="issue-stat-card progress">
              <div className="issue-stat-icon">
                <HiOutlineExclamationCircle />
              </div>

              <div>
                <span>In Progress</span>
                <h2>{inProgressIssues}</h2>
                <small>Currently being handled</small>
              </div>
            </div>

            <div className="issue-stat-card resolved">
              <div className="issue-stat-icon">
                <HiOutlineCheckCircle />
              </div>

              <div>
                <span>Resolved Issues</span>
                <h2>{resolvedIssues}</h2>
                <small>Successfully completed</small>
              </div>
            </div>

          </div>

          {/* ANALYTICS */}

          <div className="issues-analytics-card">

            <div className="analytics-heading">
              <div className="analytics-heading-icon">
                <HiOutlineChartBar />
              </div>

              <div>
                <h3>Issue Resolution Overview</h3>
                <p>Overall issue resolution performance</p>
              </div>
            </div>

            <div className="resolution-content">

              <div className="resolution-info">
                <span>Resolution Rate</span>

                <h2>{resolutionRate}%</h2>

                <p>
                  {resolvedIssues} out of {issues.length} issues resolved
                </p>
              </div>

              <div className="resolution-progress">
                <div className="resolution-progress-track">
                  <div
                    className="resolution-progress-fill"
                    style={{ width: `${resolutionRate}%` }}
                  />
                </div>

                <div className="resolution-legend">
                  <span>
                    <i className="legend-dot resolved-dot" />
                    Resolved ({resolvedIssues})
                  </span>

                  <span>
                    <i className="legend-dot pending-dot" />
                    Pending ({pendingIssues})
                  </span>

                  <span>
                    <i className="legend-dot progress-dot" />
                    In Progress ({inProgressIssues})
                  </span>
                </div>
              </div>

            </div>
          </div>

          {/* TABLE SECTION */}

          <div className="issues-main-card">

            <div className="issues-table-heading">

              <div>
                <h2>Reported Farmer Issues</h2>
                <p>
                  Review and monitor all farmer support requests.
                </p>
              </div>

              <div className="issue-count">
                {filteredIssues.length} Issues Found
              </div>

            </div>

            {/* FILTERS */}

            <div className="issues-filters">

              <div className="issues-search">
                <HiOutlineSearch />

                <input
                  type="text"
                  placeholder="Search issue, farmer or description..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />

                {searchTerm && (
                  <button onClick={() => setSearchTerm("")}>
                    <HiOutlineX />
                  </button>
                )}
              </div>

              <div className="filter-control">
                <HiOutlineFilter />

                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                >
                  <option value="All">All Status</option>
                  <option value="Pending">Pending</option>
                  <option value="In Progress">In Progress</option>
                  <option value="Resolved">Resolved</option>
                </select>
              </div>

              <div className="filter-control">
                <HiOutlineTag />

                <select
                  value={categoryFilter}
                  onChange={(e) => setCategoryFilter(e.target.value)}
                >
                  <option value="All">All Categories</option>

                  {categories.map((category) => (
                    <option key={category} value={category}>
                      {category}
                    </option>
                  ))}
                </select>
              </div>

              <div className="filter-control">
                <HiOutlineCalendar />

                <select
                  value={sortOrder}
                  onChange={(e) => setSortOrder(e.target.value)}
                >
                  <option value="newest">Newest First</option>
                  <option value="oldest">Oldest First</option>
                </select>
              </div>

            </div>

            {/* TABLE */}

            {loading ? (
              <div className="issues-empty-state">
                <div className="issues-loader" />
                <h3>Loading Farmer Issues</h3>
                <p>Please wait while we fetch the latest reports.</p>
              </div>
            ) : filteredIssues.length > 0 ? (

              <div className="issues-table-container">

                <table className="issues-table">

                  <thead>
                    <tr>
                      <th>Issue Details</th>
                      <th>Reported By</th>
                      <th>Category</th>
                      <th>Priority</th>
                      <th>Reported On</th>
                      <th>Status</th>
                      <th>Action</th>
                    </tr>
                  </thead>

                  <tbody>

                    {filteredIssues.map((issue) => (

                      <tr key={issue._id}>

                        <td>
                          <div className="issue-title-cell">
                            <div className="issue-mini-icon">
                              <HiOutlineExclamationCircle />
                            </div>

                            <div>
                              <strong>
                                {issue.issueTitle || "Untitled Issue"}
                              </strong>

                              <p>
                                {getDescription(issue).length > 65
                                  ? getDescription(issue).slice(0, 65) + "..."
                                  : getDescription(issue)}
                              </p>
                            </div>
                          </div>
                        </td>

                        <td>
                          <div className="farmer-cell">
                            <div className="farmer-avatar">
                              {getFarmerName(issue).charAt(0).toUpperCase()}
                            </div>

                            <div>
                              <strong>{getFarmerName(issue)}</strong>
                              <small>Farmer</small>
                            </div>
                          </div>
                        </td>

                        <td>
                          <span className="category-badge">
                            {getCategory(issue)}
                          </span>
                        </td>

                        <td>
                          <span
                            className={`priority-badge ${getPriorityClass(
                              getPriority(issue)
                            )}`}
                          >
                            {getPriority(issue)}
                          </span>
                        </td>

                        <td className="issue-date">
                          {formatDate(issue.createdAt)}
                        </td>

                        <td>
                          <span
                            className={`issue-status ${getStatusClass(
                              getStatus(issue)
                            )}`}
                          >
                            <i />
                            {getStatus(issue)}
                          </span>
                        </td>

                        <td>
                          <button
                            className="issue-view-btn"
                            onClick={() => setSelectedIssue(issue)}
                            title="View issue details"
                          >
                            <HiOutlineEye />
                            View
                          </button>
                        </td>

                      </tr>

                    ))}

                  </tbody>

                </table>

              </div>

            ) : (

              <div className="issues-empty-state">
                <div className="empty-issue-icon">
                  <HiOutlineClipboardList />
                </div>

                <h3>No Issues Found</h3>

                <p>
                  {issues.length === 0
                    ? "No farmer issues have been reported yet."
                    : "Try changing your search or filter settings."}
                </p>

                <button
                  onClick={() => {
                    setSearchTerm("");
                    setStatusFilter("All");
                    setCategoryFilter("All");
                  }}
                >
                  Clear Filters
                </button>
              </div>

            )}

            {/* FOOTER */}

            <div className="issues-table-footer">
              <span>
                Showing {filteredIssues.length} of {issues.length} reported issues
              </span>

              <span>
                <HiOutlineRefresh />
                Data from AgriVault
              </span>
            </div>

          </div>

        </div>
      </div>

      {/* ISSUE DETAILS MODAL */}

      {selectedIssue && (

        <div
          className="issue-modal-overlay"
          onClick={() => setSelectedIssue(null)}
        >

          <div
            className="issue-details-modal"
            onClick={(e) => e.stopPropagation()}
          >

            <div className="issue-modal-header">

              <div>
                <span>AGRIVAULT SUPPORT CENTER</span>
                <h2>Issue Details</h2>
              </div>

              <button onClick={() => setSelectedIssue(null)}>
                <HiOutlineX />
              </button>

            </div>

            <div className="issue-modal-body">

              <div className="modal-issue-title">
                <div className="modal-issue-icon">
                  <HiOutlineExclamationCircle />
                </div>

                <div>
                  <small>ISSUE TITLE</small>
                  <h3>
                    {selectedIssue.issueTitle || "Untitled Issue"}
                  </h3>
                </div>
              </div>

              <div className="modal-detail-grid">

                <div className="modal-detail-item">
                  <span>Reported By</span>
                  <strong>{getFarmerName(selectedIssue)}</strong>
                </div>

                <div className="modal-detail-item">
                  <span>Reported Date</span>
                  <strong>{formatDate(selectedIssue.createdAt)}</strong>
                </div>

                <div className="modal-detail-item">
                  <span>Category</span>
                  <strong>{getCategory(selectedIssue)}</strong>
                </div>

                <div className="modal-detail-item">
                  <span>Priority</span>
                  <strong>{getPriority(selectedIssue)}</strong>
                </div>

                <div className="modal-detail-item">
                  <span>Current Status</span>
                  <strong>{getStatus(selectedIssue)}</strong>
                </div>

                <div className="modal-detail-item">
                  <span>Issue ID</span>
                  <strong>{selectedIssue._id || "N/A"}</strong>
                </div>

              </div>

              <div className="modal-description">
                <h4>Issue Description</h4>

                <p>{getDescription(selectedIssue)}</p>
              </div>

              {selectedIssue.user?.email && (
                <div className="modal-contact">
                  <HiOutlineUser />
                  <span>{selectedIssue.user.email}</span>
                </div>
              )}

              {selectedIssue.user?.phone && (
                <div className="modal-contact">
                  <HiOutlinePhone />
                  <span>{selectedIssue.user.phone}</span>
                </div>
              )}

            </div>

            <div className="issue-modal-footer">
              <button onClick={() => setSelectedIssue(null)}>
                Close Details
              </button>
            </div>

          </div>

        </div>

      )}

    </>
  );
};

export default AdminIssuesDashboard;
