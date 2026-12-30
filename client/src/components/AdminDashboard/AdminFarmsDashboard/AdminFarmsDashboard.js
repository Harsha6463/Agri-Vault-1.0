
import React, { useEffect, useMemo, useState } from "react";
import Navbar from "../../Navbar/Navbar";
import API from "../../../API";
import "./AdminFarmsDashboard.css";
import { FiX } from "react-icons/fi";

const SERVER_URL = (
  process.env.REACT_APP_API_URL ||
  "https://agri-vault-1-0.onrender.com/api"
).replace(/\/api\/?$/, "");

const getImageUrl = (imagePath) => {
  if (!imagePath) return "";

  if (/^https?:\/\//i.test(imagePath)) return imagePath;

  const cleanPath = imagePath
    .replace(/\\/g, "/")
    .replace(/^\.?\//, "")
    .replace(/^\/+/, "");

  return `${SERVER_URL}/${cleanPath}`;
};

const getFarmerName = (farmer) => {
  if (!farmer) return "Unknown Farmer";

  if (typeof farmer === "string") return "Farmer";

  const name = [farmer.firstName, farmer.lastName]
    .filter(Boolean)
    .join(" ");

  return name || farmer.name || farmer.email || "Unknown Farmer";
};

const getStatus = (farm) => {
  const status = String(
    farm.status || farm.verificationStatus || "Pending"
  ).toLowerCase();

  if (
    status.includes("approv") ||
    status.includes("verif") ||
    status === "approved"
  ) {
    return "Approved";
  }

  if (status.includes("reject")) {
    return "Rejected";
  }

  return "Pending";
};

const AdminFarmsDashboard = () => {
  const [farms, setFarms] = useState([]);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [sortBy, setSortBy] = useState("newest");
  const [error, setError] = useState("");
  const [selectedFarm, setSelectedFarm] = useState(null);

  // Fetch farms
  useEffect(() => {
    fetchFarms();
  }, []);

  // Prevent background scrolling while popup is open
  useEffect(() => {
    if (!selectedFarm) return;

    const previousBodyOverflow = document.body.style.overflow;
    const previousHtmlOverflow = document.documentElement.style.overflow;

    document.body.style.overflow = "hidden";
    document.documentElement.style.overflow = "hidden";

    const handleEscape = (event) => {
      if (event.key === "Escape") {
        setSelectedFarm(null);
      }
    };

    window.addEventListener("keydown", handleEscape);

    return () => {
      document.body.style.overflow = previousBodyOverflow;
      document.documentElement.style.overflow = previousHtmlOverflow;
      window.removeEventListener("keydown", handleEscape);
    };
  }, [selectedFarm]);

  const fetchFarms = async () => {
    setLoading(true);
    setError("");

    try {
      const response = await API.get("/admin/farms");

      const data = response.data;

      const farmList = Array.isArray(data)
        ? data
        : data?.farms || data?.data || [];

      setFarms(Array.isArray(farmList) ? farmList : []);
    } catch (err) {
      console.error("Error fetching farms:", err);

      setError(
        err.response?.data?.message ||
        "Unable to load farm information."
      );
    } finally {
      setLoading(false);
    }
  };

  // Dashboard statistics
  const stats = useMemo(() => {
    const totalAcres = farms.reduce(
      (total, farm) => total + (Number(farm.size) || 0),
      0
    );

    const approved = farms.filter(
      (farm) => getStatus(farm) === "Approved"
    ).length;

    const pending = farms.filter(
      (farm) => getStatus(farm) === "Pending"
    ).length;

    const rejected = farms.filter(
      (farm) => getStatus(farm) === "Rejected"
    ).length;

    const farmerIds = new Set(
      farms
        .map((farm) => {
          const farmer = farm.farmer;

          if (!farmer) return null;

          return typeof farmer === "object"
            ? farmer._id || farmer.email
            : farmer;
        })
        .filter(Boolean)
    );

    return {
      total: farms.length,
      acres: totalAcres,
      farmers: farmerIds.size,
      approved,
      pending,
      rejected,
    };
  }, [farms]);

  // Farm type analytics
  const farmTypes = useMemo(() => {
    const counts = {};

    farms.forEach((farm) => {
      const type = farm.farmType || "Other";
      counts[type] = (counts[type] || 0) + 1;
    });

    return Object.entries(counts)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5);
  }, [farms]);

  // Search, filter and sorting
  const filteredFarms = useMemo(() => {
    let result = farms.filter((farm) => {
      const farmer = getFarmerName(farm.farmer);
      const query = search.toLowerCase().trim();

      const matchesSearch = [
        farm.name,
        farm.location,
        farm.farmType,
        farmer,
        farm.farmer?.email,
      ].some((value) =>
        String(value || "").toLowerCase().includes(query)
      );

      const matchesStatus =
        statusFilter === "All" ||
        getStatus(farm) === statusFilter;

      return matchesSearch && matchesStatus;
    });

    result = [...result].sort((a, b) => {
      if (sortBy === "name") {
        return String(a.name || "").localeCompare(
          String(b.name || "")
        );
      }

      if (sortBy === "largest") {
        return (
          (Number(b.size) || 0) -
          (Number(a.size) || 0)
        );
      }

      if (sortBy === "smallest") {
        return (
          (Number(a.size) || 0) -
          (Number(b.size) || 0)
        );
      }

      const dateA = new Date(a.createdAt || 0).getTime();
      const dateB = new Date(b.createdAt || 0).getTime();

      return sortBy === "oldest"
        ? dateA - dateB
        : dateB - dateA;
    });

    return result;
  }, [farms, search, statusFilter, sortBy]);

  const clearFilters = () => {
    setSearch("");
    setStatusFilter("All");
    setSortBy("newest");
  };

  const closePopup = () => {
    setSelectedFarm(null);
  };

  return (
    <>
      <Navbar UserType="admin" />

      <main className="av-dashboard">

        {/* HERO SECTION */}

        <section className="av-hero">
          <div className="av-hero-content">

            <div className="av-breadcrumb">
              AGRIVAULT <span>/</span> ADMINISTRATION
            </div>

            <h1>Farm Intelligence</h1>

            <p>
              Monitor agricultural assets, explore farm registrations
              and manage your farming ecosystem.
            </p>

            <div className="av-hero-bottom">

              <span>
                <span className="av-live-dot"></span>
                Farm database overview
              </span>

              <button
                className="av-refresh-btn"
                onClick={fetchFarms}
                disabled={loading}
              >
                ↻ {loading ? "Refreshing..." : "Refresh Data"}
              </button>

            </div>
          </div>

          <div className="av-hero-decoration">
            <span>🌱</span>
            <div className="av-decoration-circle"></div>
          </div>
        </section>

        {/* STATISTICS */}

        <section className="av-stats-grid">

          <div className="av-stat-item">
            <div className="av-stat-top">
              <span>Total Registered Farms</span>
              <span className="av-stat-icon">🌾</span>
            </div>

            <h2>{stats.total}</h2>
            <p>Farms in the platform</p>
          </div>

          <div className="av-stat-item">
            <div className="av-stat-top">
              <span>Total Agricultural Land</span>
              <span className="av-stat-icon">🌍</span>
            </div>

            <h2>{stats.acres.toLocaleString("en-IN")}</h2>
            <p>Combined land size in acres</p>
          </div>

          <div className="av-stat-item">
            <div className="av-stat-top">
              <span>Registered Farmers</span>
              <span className="av-stat-icon">👨‍🌾</span>
            </div>

            <h2>{stats.farmers}</h2>
            <p>Unique farmer records identified</p>
          </div>

          <div className="av-stat-item">
            <div className="av-stat-top">
              <span>Approved Farms</span>
              <span className="av-stat-icon">✓</span>
            </div>

            <h2>{stats.approved}</h2>
            <p>{stats.pending} farms awaiting approval</p>
          </div>

        </section>

        {/* ANALYTICS */}

        <section className="av-analytics-grid">

          <div className="av-analytics-panel">

            <div className="av-section-heading">
              <div>
                <span className="av-eyebrow">
                  VERIFICATION INSIGHTS
                </span>
                <h3>Farm Approval Overview</h3>
              </div>

              <span className="av-small-label">
                Current records
              </span>
            </div>

            <div className="av-status-overview">

              <div className="av-status-row">
                <span>
                  <i className="av-dot approved"></i>
                  Approved
                </span>
                <strong>{stats.approved}</strong>
              </div>

              <div className="av-progress-track">
                <div
                  className="av-progress-fill approved-fill"
                  style={{
                    width: `${
                      stats.total
                        ? (stats.approved / stats.total) * 100
                        : 0
                    }%`,
                  }}
                />
              </div>

              <div className="av-status-row">
                <span>
                  <i className="av-dot pending"></i>
                  Pending
                </span>
                <strong>{stats.pending}</strong>
              </div>

              <div className="av-progress-track">
                <div
                  className="av-progress-fill pending-fill"
                  style={{
                    width: `${
                      stats.total
                        ? (stats.pending / stats.total) * 100
                        : 0
                    }%`,
                  }}
                />
              </div>

              <div className="av-status-row">
                <span>
                  <i className="av-dot rejected"></i>
                  Rejected
                </span>
                <strong>{stats.rejected}</strong>
              </div>

              <div className="av-progress-track">
                <div
                  className="av-progress-fill rejected-fill"
                  style={{
                    width: `${
                      stats.total
                        ? (stats.rejected / stats.total) * 100
                        : 0
                    }%`,
                  }}
                />
              </div>

            </div>
          </div>

          <div className="av-analytics-panel">

            <div className="av-section-heading">
              <div>
                <span className="av-eyebrow">
                  AGRICULTURAL LANDSCAPE
                </span>
                <h3>Popular Farm Types</h3>
              </div>

              <span className="av-small-label">
                Top 5
              </span>
            </div>

            {farmTypes.length > 0 ? (
              <div className="av-type-list">

                {farmTypes.map(([type, count]) => (
                  <div className="av-type-row" key={type}>

                    <div>
                      <span className="av-type-name">
                        {type}
                      </span>

                      <div className="av-type-track">
                        <div
                          className="av-type-fill"
                          style={{
                            width: `${
                              (count / Math.max(stats.total, 1)) * 100
                            }%`,
                          }}
                        />
                      </div>
                    </div>

                    <strong>{count}</strong>

                  </div>
                ))}

              </div>
            ) : (
              <p className="av-empty-analytics">
                No farm type data available.
              </p>
            )}

          </div>

        </section>

        {/* FARM DIRECTORY */}

        <section className="av-directory">

          <div className="av-directory-header">

            <div>
              <span className="av-eyebrow">
                FARM MANAGEMENT
              </span>

              <h2>Registered Farm Directory</h2>

              <p>
                Click any farm record to view its complete details.
              </p>
            </div>

            <div className="av-record-count">
              <strong>{filteredFarms.length}</strong>
              <span>Records found</span>
            </div>

          </div>

          {/* FILTERS */}

          <div className="av-toolbar">

            <div className="av-search-box">
              <span>⌕</span>

              <input
                type="text"
                placeholder="Search farm, farmer, location or type..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>

            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
            >
              <option value="All">All Status</option>
              <option value="Approved">Approved</option>
              <option value="Pending">Pending</option>
              <option value="Rejected">Rejected</option>
            </select>

            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
            >
              <option value="newest">Newest First</option>
              <option value="oldest">Oldest First</option>
              <option value="name">Farm Name</option>
              <option value="largest">Largest Land</option>
              <option value="smallest">Smallest Land</option>
            </select>

            <button
              className="av-clear-btn"
              onClick={clearFilters}
            >
              Clear Filters
            </button>

          </div>

          {error && (
            <div className="av-error">{error}</div>
          )}

          {/* TABLE */}

          <div className="av-table-wrapper">

            <table className="av-farm-table">

              <thead>
                <tr>
                  <th>FARM DETAILS</th>
                  <th>FARMER</th>
                  <th>LOCATION</th>
                  <th>FARM TYPE</th>
                  <th>LAND SIZE</th>
                  <th>STATUS</th>
                  <th>REGISTERED</th>
                </tr>
              </thead>

              <tbody>

                {loading ? (
                  <tr>
                    <td colSpan="7" className="av-table-message">
                      <span className="av-loader"></span>
                      Loading farm information...
                    </td>
                  </tr>
                ) : filteredFarms.length > 0 ? (

                  filteredFarms.map((farm) => {
                    const image = farm.images?.[0];

                    return (
                      <tr
                        key={farm._id}
                        className="av-clickable-row"
                        onClick={() => setSelectedFarm(farm)}
                        title="Click to view farm details"
                      >

                        <td>
                          <div className="av-farm-identity">

                            <div className="av-farm-thumb">

                              {image ? (
                                <img
                                  src={getImageUrl(image)}
                                  alt={farm.name || "Farm"}
                                  onError={(e) => {
                                    e.currentTarget.style.display = "none";
                                  }}
                                />
                              ) : (
                                <span>🌱</span>
                              )}

                            </div>

                            <div>
                              <strong>
                                {farm.name || "Unnamed Farm"}
                              </strong>

                              <small>
                                ID: {farm._id?.slice(-7) || "N/A"}
                              </small>
                            </div>

                          </div>
                        </td>

                        <td>
                          <strong className="av-farmer-name">
                            {getFarmerName(farm.farmer)}
                          </strong>

                          <small className="av-table-subtext">
                            {typeof farm.farmer === "object"
                              ? farm.farmer?.email || "Farmer account"
                              : "Farmer account"}
                          </small>
                        </td>

                        <td>
                          {farm.location || "Not specified"}
                        </td>

                        <td>
                          <span className="av-type-tag">
                            {farm.farmType || "Other"}
                          </span>
                        </td>

                        <td>
                          <strong>
                            {Number(farm.size) || 0}
                          </strong>{" "}
                          acres
                        </td>

                        <td>
                          <span
                            className={`av-status-badge ${getStatus(farm).toLowerCase()}`}
                          >
                            <i></i>
                            {getStatus(farm)}
                          </span>
                        </td>

                        <td>
                          {farm.createdAt
                            ? new Date(farm.createdAt).toLocaleDateString("en-IN")
                            : "N/A"}
                        </td>

                      </tr>
                    );
                  })

                ) : (

                  <tr>
                    <td colSpan="7" className="av-table-message">
                      No farms found. Try changing your search or filters.
                    </td>
                  </tr>

                )}

              </tbody>
            </table>

          </div>

          <div className="av-table-footer">
            <span>
              Showing {filteredFarms.length} of {farms.length} registered farms
            </span>

            <span>
              AGRIVAULT • FARM INTELLIGENCE
            </span>
          </div>

        </section>

        {/* IPHONE GLASS FARM POPUP */}

        {selectedFarm && (

          <div
            className="av-modal-overlay"
            onClick={closePopup}
          >

            <div
              className="av-glass-modal"
              onClick={(e) => e.stopPropagation()}
              role="dialog"
              aria-modal="true"
              aria-label="Farm details"
            >

              <button
  className="av-modal-close"
  onClick={closePopup}
  aria-label="Close farm details"
  title="Close"
>
  <FiX />
</button>

              {/* FARM IMAGE */}

              <div className="av-modal-image">

                {selectedFarm.images?.[0] ? (

                  <img
                    src={getImageUrl(selectedFarm.images[0])}
                    alt={selectedFarm.name || "Farm"}
                    onError={(e) => {
                      e.currentTarget.style.display = "none";
                    }}
                  />

                ) : (

                  <div className="av-modal-no-image">
                    🌱
                  </div>

                )}

                <div className="av-modal-image-overlay">

                  <span>AGRIVAULT FARM PROFILE</span>

                  <h2>
                    {selectedFarm.name || "Unnamed Farm"}
                  </h2>

                </div>

              </div>

              {/* POPUP CONTENT */}

              <div className="av-modal-content">

                <div className="av-modal-heading">

                  <div>
                    <span className="av-eyebrow">
                      FARM INFORMATION
                    </span>

                    <h3>Farm Overview</h3>
                  </div>

                  <span
                    className={`av-status-badge ${getStatus(selectedFarm).toLowerCase()}`}
                  >
                    <i></i>
                    {getStatus(selectedFarm)}
                  </span>

                </div>

                {/* DETAILS */}

                <div className="av-modal-details">

                  <div className="av-detail-item">
                    <span>👨‍🌾 Farmer</span>
                    <strong>
                      {getFarmerName(selectedFarm.farmer)}
                    </strong>
                  </div>

                  <div className="av-detail-item">
                    <span>✉️ Email</span>
                    <strong>
                      {typeof selectedFarm.farmer === "object"
                        ? selectedFarm.farmer?.email || "Not available"
                        : "Not available"}
                    </strong>
                  </div>

                  <div className="av-detail-item">
                    <span>📍 Location</span>
                    <strong>
                      {selectedFarm.location || "Not specified"}
                    </strong>
                  </div>

                  <div className="av-detail-item">
                    <span>🌾 Farm Type</span>
                    <strong>
                      {selectedFarm.farmType || "Not specified"}
                    </strong>
                  </div>

                  <div className="av-detail-item">
                    <span>🌍 Land Size</span>
                    <strong>
                      {Number(selectedFarm.size) || 0} Acres
                    </strong>
                  </div>

                  <div className="av-detail-item">
                    <span>📦 Production Capacity</span>
                    <strong>
                      {selectedFarm.productionCapacity || "Not specified"}
                    </strong>
                  </div>

                  <div className="av-detail-item">
                    <span>📅 Registered Date</span>
                    <strong>
                      {selectedFarm.createdAt
                        ? new Date(selectedFarm.createdAt).toLocaleDateString("en-IN")
                        : "Not available"}
                    </strong>
                  </div>

                  <div className="av-detail-item">
                    <span>🆔 Farm ID</span>
                    <strong>
                      {selectedFarm._id || "Not available"}
                    </strong>
                  </div>

                </div>

                {/* DESCRIPTION */}

                <div className="av-description-box">

                  <span>ABOUT THIS FARM</span>

                  <p>
                    {selectedFarm.description ||
                      "No farm description has been provided."}
                  </p>

                </div>

                <button
                  className="av-modal-done"
                  onClick={closePopup}
                >
                  Close Farm Details
                </button>

              </div>

            </div>

          </div>

        )}

        {/* FOOTER */}

        <footer className="av-dashboard-footer">
          <span>© AgriVault Admin Dashboard</span>
          <span>Growing smarter agriculture 🌱</span>
        </footer>

      </main>
    </>
  );
};

export default AdminFarmsDashboard;
