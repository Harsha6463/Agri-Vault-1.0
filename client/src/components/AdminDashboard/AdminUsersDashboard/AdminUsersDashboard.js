
import React, {
  useEffect,
  useMemo,
  useState,
  useCallback
} from "react";

import Navbar from "../../Navbar/Navbar";
import API from "../../../API";
import { Toaster, toast } from "sonner";
import "./AdminUsersDashboard.css";

import {
  FiUsers,
  FiUserCheck,
  FiUserX,
  FiClock,
  FiSearch,
  FiRefreshCw,
  FiCheckCircle,
  FiTrash2,
  FiMail,
  FiCalendar,
  FiShield,
  FiFilter,
  FiSliders,
  FiUser,
  FiXCircle,
  FiAlertTriangle
} from "react-icons/fi";

const AdminUsersDashboard = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [sortOrder, setSortOrder] = useState("newest");
  const [processingId, setProcessingId] = useState(null);
  const [refreshing, setRefreshing] = useState(false);

  // Custom delete confirmation modal states
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [selectedUser, setSelectedUser] = useState(null);

  // Fetch users
  const fetchUsers = useCallback(async (showLoader = true) => {
    if (showLoader) {
      setLoading(true);
    } else {
      setRefreshing(true);
    }

    try {
      const response = await API.get("/admin/users");

      setUsers(
        Array.isArray(response.data) ? response.data : []
      );

    } catch (error) {
      console.error("Error fetching users:", error);
      toast.error("Failed to fetch users");

    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    fetchUsers();
  }, [fetchUsers]);

  // Verify user
  const verifyUser = async (userId) => {
    setProcessingId(userId);

    try {
      await API.put(`/admin/users/${userId}/verify`);

      setUsers((prev) =>
        prev.map((user) =>
          user._id === userId
            ? { ...user, isVerified: true }
            : user
        )
      );

      toast.success("User verified successfully!");

    } catch (error) {
      console.error("Error verifying user:", error);
      toast.error("Failed to verify user");

    } finally {
      setProcessingId(null);
    }
  };

  // Open custom delete confirmation modal
  const deleteUser = (user) => {
    setSelectedUser(user);
    setShowDeleteModal(true);
  };

  // Close custom delete confirmation modal
  const closeDeleteModal = () => {
    if (processingId) return;

    setShowDeleteModal(false);
    setSelectedUser(null);
  };

  // Confirm and delete user
  const confirmDeleteUser = async () => {
    if (!selectedUser || processingId) return;

    const userId = selectedUser._id;

    setProcessingId(userId);

    try {
      await API.delete(`/admin/deleteUser/${userId}`);

      setUsers((prev) =>
        prev.filter((user) => user._id !== userId)
      );

      toast.success("User deleted successfully!");

      setShowDeleteModal(false);
      setSelectedUser(null);

    } catch (error) {
      console.error("Error deleting user:", error);
      toast.error("Failed to delete user");

    } finally {
      setProcessingId(null);
    }
  };

  // Close modal using Escape key
  useEffect(() => {
    if (!showDeleteModal) return;

    const handleEscape = (event) => {
      if (event.key === "Escape" && !processingId) {
        setShowDeleteModal(false);
        setSelectedUser(null);
      }
    };

    window.addEventListener("keydown", handleEscape);

    return () => {
      window.removeEventListener("keydown", handleEscape);
    };
  }, [showDeleteModal, processingId]);

  // Dashboard statistics
  const stats = useMemo(() => {
    const total = users.length;

    const verified = users.filter(
      (user) => user.isVerified
    ).length;

    const pending = total - verified;

    const recent = users.filter((user) => {
      const created = new Date(user.createdAt);

      const days =
        (Date.now() - created.getTime()) /
        (1000 * 60 * 60 * 24);

      return (
        !Number.isNaN(days) &&
        days >= 0 &&
        days <= 7
      );
    }).length;

    return {
      total,
      verified,
      pending,
      recent
    };
  }, [users]);

  // Search, filter and sort users
  const filteredUsers = useMemo(() => {
    let result = [...users];

    if (search.trim()) {
      const term = search.toLowerCase();

      result = result.filter((user) => {
        const name =
          user.username ||
          `${user.firstName || ""} ${user.lastName || ""}`;

        return (
          name.toLowerCase().includes(term) ||
          (user.email || "").toLowerCase().includes(term)
        );
      });
    }

    if (statusFilter === "verified") {
      result = result.filter(
        (user) => user.isVerified
      );

    } else if (statusFilter === "pending") {
      result = result.filter(
        (user) => !user.isVerified
      );
    }

    result.sort((a, b) => {
      const dateA =
        new Date(a.createdAt).getTime() || 0;

      const dateB =
        new Date(b.createdAt).getTime() || 0;

      return sortOrder === "newest"
        ? dateB - dateA
        : dateA - dateB;
    });

    return result;

  }, [users, search, statusFilter, sortOrder]);

  // User name
  const getUserName = (user) =>
    user.username ||
    `${user.firstName || ""} ${user.lastName || ""}`.trim() ||
    "Unnamed User";

  // User initials
  const getInitials = (user) => {
    return getUserName(user).charAt(0).toUpperCase();
  };

  // Profile image
  const getProfileImage = (user) => {
    if (!user.profilePic) return null;

    if (user.profilePic.startsWith("http")) {
      return user.profilePic;
    }

    return `https://agri-vault-1-0.onrender.com/${user.profilePic.replace(
      /^\/+/,
      ""
    )}`;
  };

  // Format registration date
  const formatDate = (date) => {
    if (
      !date ||
      Number.isNaN(new Date(date).getTime())
    ) {
      return "Date unavailable";
    }

    return new Date(date).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric"
    });
  };

  // Clear filters
  const clearFilters = () => {
    setSearch("");
    setStatusFilter("all");
    setSortOrder("newest");
  };

  return (
    <>
      {/* SONNER NOTIFICATIONS */}
      <Toaster
        position="top-right"
        richColors
        duration={2500}
        expand={false}
      />

      {/* NAVBAR */}
      <Navbar UserType="admin" />

      <main className="av-users-page">

        {/* HEADER */}
        <section className="av-users-header">
          <div>
            <div className="av-users-eyebrow">
              <FiShield />
              AGRIVAULT ADMINISTRATION
            </div>

            <h1>User Management</h1>

            <p>
              Manage registrations, monitor user verification
              and maintain your AgriVault community.
            </p>
          </div>

          <button
            className="av-refresh-btn"
            onClick={() => fetchUsers(false)}
            disabled={refreshing || loading}
          >
            <FiRefreshCw
              className={refreshing ? "av-spin" : ""}
            />

            {refreshing
              ? "Refreshing..."
              : "Refresh Users"}
          </button>
        </section>

        {/* STATISTICS */}
        <section className="av-users-stats">

          <div className="av-stat-card av-stat-total">
            <div className="av-stat-icon">
              <FiUsers />
            </div>

            <div>
              <span>Total Users</span>
              <h2>{stats.total}</h2>
              <small>Registered accounts</small>
            </div>
          </div>

          <div className="av-stat-card av-stat-verified">
            <div className="av-stat-icon">
              <FiUserCheck />
            </div>

            <div>
              <span>Verified Users</span>
              <h2>{stats.verified}</h2>
              <small>Approved accounts</small>
            </div>
          </div>

          <div className="av-stat-card av-stat-pending">
            <div className="av-stat-icon">
              <FiClock />
            </div>

            <div>
              <span>Pending Verification</span>
              <h2>{stats.pending}</h2>
              <small>Awaiting approval</small>
            </div>
          </div>

          <div className="av-stat-card av-stat-recent">
            <div className="av-stat-icon">
              <FiUserX />
            </div>

            <div>
              <span>New Registrations</span>
              <h2>{stats.recent}</h2>
              <small>Registered in last 7 days</small>
            </div>
          </div>

        </section>

        {/* VERIFICATION OVERVIEW */}
        <section className="av-verification-panel">

          <div className="av-verification-top">
            <div>
              <h3>Verification Overview</h3>
              <p>Current account approval progress</p>
            </div>

            <strong>
              {stats.total
                ? Math.round(
                    (stats.verified / stats.total) * 100
                  )
                : 0}
              %
            </strong>
          </div>

          <div className="av-progress-track">
            <div
              className="av-progress-fill"
              style={{
                width: `${
                  stats.total
                    ? (stats.verified / stats.total) * 100
                    : 0
                }%`
              }}
            />
          </div>

          <div className="av-progress-labels">
            <span>
              <FiCheckCircle />
              {stats.verified} Verified
            </span>

            <span>
              <FiClock />
              {stats.pending} Pending
            </span>
          </div>

        </section>

        {/* REGISTERED USERS AND FILTERS */}
        <section className="av-users-toolbar">

          <div className="av-toolbar-heading">
            <div>
              <h2>Registered Users</h2>
              <p>View and manage all platform accounts</p>
            </div>

            <span className="av-result-count">
              {filteredUsers.length} Users
            </span>
          </div>

          <div className="av-filter-controls">

            {/* SEARCH */}
            <div className="av-search-box">
              <FiSearch />

              <input
                type="text"
                placeholder="Search name or email..."
                value={search}
                onChange={(e) =>
                  setSearch(e.target.value)
                }
              />

              {search && (
                <button
                  type="button"
                  onClick={() => setSearch("")}
                  aria-label="Clear search"
                >
                  <FiXCircle />
                </button>
              )}
            </div>

            {/* STATUS FILTER */}
            <div className="av-select-box">
              <FiFilter />

              <select
                value={statusFilter}
                onChange={(e) =>
                  setStatusFilter(e.target.value)
                }
              >
                <option value="all">All Users</option>
                <option value="verified">Verified</option>
                <option value="pending">Pending</option>
              </select>
            </div>

            {/* SORT */}
            <div className="av-select-box">
              <FiSliders />

              <select
                value={sortOrder}
                onChange={(e) =>
                  setSortOrder(e.target.value)
                }
              >
                <option value="newest">Newest First</option>
                <option value="oldest">Oldest First</option>
              </select>
            </div>

            {/* CLEAR FILTERS */}
            <button
              className="av-clear-btn"
              onClick={clearFilters}
            >
              Clear Filters
            </button>

          </div>
        </section>

        {/* USER CARDS */}
        {loading ? (

          <div className="av-users-loading">
            <div className="av-loader"></div>

            <h3>Loading users...</h3>

            <p>
              Fetching AgriVault account information
            </p>
          </div>

        ) : filteredUsers.length > 0 ? (

          <section className="av-users-grid">

            {filteredUsers.map((user) => {
              const profileImage = getProfileImage(user);

              return (
                <article
                  className="av-user-card"
                  key={user._id}
                >

                  {/* CARD TOP */}
                  <div className="av-user-card-top">

                    <div className="av-user-avatar">

                      {profileImage && (
                        <img
                          src={profileImage}
                          alt={getUserName(user)}
                          onError={(e) => {
                            e.currentTarget.style.display =
                              "none";

                            const fallback =
                              e.currentTarget.nextSibling;

                            if (fallback) {
                              fallback.style.display = "flex";
                            }
                          }}
                        />
                      )}

                      <span
                        className="av-avatar-fallback"
                        style={{
                          display: profileImage
                            ? "none"
                            : "flex"
                        }}
                      >
                        {getInitials(user)}
                      </span>

                    </div>

                    <span
                      className={`av-status ${
                        user.isVerified
                          ? "verified"
                          : "pending"
                      }`}
                    >
                      {user.isVerified ? (
                        <>
                          <FiCheckCircle />
                          Verified
                        </>
                      ) : (
                        <>
                          <FiClock />
                          Pending
                        </>
                      )}
                    </span>

                  </div>

                  {/* USER INFORMATION */}
                  <div className="av-user-information">

                    <h3>{getUserName(user)}</h3>

                    <div className="av-user-email">
                      <FiMail />

                      <span>
                        {user.email || "Email unavailable"}
                      </span>
                    </div>

                    <div className="av-user-date">
                      <FiCalendar />

                      <span>
                        Joined {formatDate(user.createdAt)}
                      </span>
                    </div>

                  </div>

                  <div className="av-user-card-divider"></div>

                  {/* CARD FOOTER */}
                  <div className="av-user-card-footer">

                    <div className="av-user-account-type">
                      <FiUser />
                      <span>Platform User</span>
                    </div>

                    <div className="av-user-actions">

                      {/* VERIFY BUTTON */}
                      {!user.isVerified && (
                        <button
                          className="av-verify-btn"
                          onClick={() =>
                            verifyUser(user._id)
                          }
                          disabled={
                            processingId === user._id
                          }
                          title="Verify user"
                        >
                          <FiCheckCircle />

                          {processingId === user._id
                            ? "Processing"
                            : "Verify"}
                        </button>
                      )}

                      {/* DELETE BUTTON */}
                      <button
                        className="av-delete-btn"
                        onClick={() => deleteUser(user)}
                        disabled={
                          processingId === user._id
                        }
                        title="Delete user"
                        aria-label="Delete user"
                      >
                        <FiTrash2 />
                        <span>Delete</span>
                      </button>

                    </div>

                  </div>

                </article>
              );
            })}

          </section>

        ) : (

          /* EMPTY STATE */
          <div className="av-users-empty">

            <div className="av-empty-icon">
              <FiUsers />
            </div>

            <h3>No Users Found</h3>

            <p>
              {search || statusFilter !== "all"
                ? "Try changing your search or filters."
                : "No registered users are available yet."}
            </p>

            <button onClick={clearFilters}>
              Clear Filters
            </button>

          </div>
        )}

        {/* FOOTER */}
        {!loading && users.length > 0 && (
          <div className="av-users-footer">
            Showing <strong>{filteredUsers.length}</strong>{" "}
            of <strong>{users.length}</strong> registered users
          </div>
        )}

      </main>

      {/* ==================================
          CUSTOM DELETE CONFIRMATION MODAL
      ================================== */}

      {showDeleteModal && selectedUser && (

        <div
          className="av-delete-overlay"
          onClick={(e) => {
            if (
              e.target === e.currentTarget &&
              !processingId
            ) {
              closeDeleteModal();
            }
          }}
        >

          <div
            className="av-delete-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="av-delete-title"
          >

            {/* DELETE ICON */}
            <div className="av-delete-icon">
              <FiAlertTriangle />
            </div>

            {/* HEADING */}
            <h2 id="av-delete-title">
              Delete User?
            </h2>

            {/* DESCRIPTION */}
            <p>
              Are you sure you want to delete
              <strong>
                {" "}{getUserName(selectedUser)}{" "}
              </strong>
              from your platform?
            </p>

            {/* WARNING */}
            <div className="av-delete-warning">
              <FiAlertTriangle />

              <span>
                This action cannot be undone.
              </span>
            </div>

            {/* MODAL BUTTONS */}
            <div className="av-delete-modal-actions">

              {/* CANCEL */}
              <button
                type="button"
                className="av-delete-cancel"
                disabled={processingId === selectedUser._id}
                onClick={closeDeleteModal}
              >
                Cancel
              </button>

              {/* CONFIRM DELETE */}
              <button
                type="button"
                className="av-delete-confirm"
                disabled={processingId === selectedUser._id}
                onClick={confirmDeleteUser}
              >

                {processingId === selectedUser._id ? (
                  <>
                    <span className="av-delete-spinner"></span>
                    Deleting...
                  </>
                ) : (
                  <>
                    <FiTrash2 />
                    Yes, Delete
                  </>
                )}

              </button>

            </div>

          </div>

        </div>
      )}

    </>
  );
};

export default AdminUsersDashboard;
