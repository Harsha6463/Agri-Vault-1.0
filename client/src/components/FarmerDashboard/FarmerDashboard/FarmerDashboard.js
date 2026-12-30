
import React, { useState, useEffect, useCallback } from "react";
import "./FarmerDashboard.css";
import { Link, NavLink, useNavigate, useLocation } from "react-router-dom";
import API from "../../../API";

import {
  HiHome,
  HiCash,
  HiDocumentText,
  HiDocumentDuplicate,
  HiExclamationCircle,
  HiUsers,
  HiCog,
  HiQuestionMarkCircle,
  HiLogout,
  HiChevronRight,
  HiRefresh,
  HiLocationMarker,
} from "react-icons/hi";

import { FaSeedling, FaLeaf } from "react-icons/fa";

// BACKEND URL FOR LOCAL AND DEPLOYED ENVIRONMENTS
const SERVER_URL = (
  process.env.REACT_APP_API_URL ||
  "https://agri-vault-1-0.onrender.com/api"
).replace(/\/api\/?$/, "");

// COMMON IMAGE URL FUNCTION
const getImageUrl = (imagePath) => {
  if (!imagePath) return "";

  if (imagePath.startsWith("http://") || imagePath.startsWith("https://")) {
    return imagePath;
  }

  return `${SERVER_URL}/${imagePath.replace(/^\/+/, "")}`;
};

const navigationItems = [
  { path: "/farmerDashboard", label: "Dashboard", icon: HiHome },
  { path: "/my-loans", label: "My Loans", icon: HiCash },
  { path: "/document-upload", label: "Upload Documents", icon: HiDocumentText },
  { path: "/my-documents", label: "My Documents", icon: HiDocumentDuplicate },
  { path: "/userissues", label: "Issues", icon: HiExclamationCircle },
];

const accountItems = [
  { path: "/profile", label: "Profile", icon: HiUsers },
  { path: "/settings", label: "Settings", icon: HiCog },
  { path: "/contactus", label: "Help & Support", icon: HiQuestionMarkCircle },
];

const getWeatherDetails = (code) => {
  const weather = {
    0: ["Clear sky", "☀️"],
    1: ["Mainly clear", "🌤️"],
    2: ["Partly cloudy", "⛅"],
    3: ["Overcast", "☁️"],
    45: ["Foggy", "🌫️"],
    48: ["Depositing rime fog", "🌫️"],
    51: ["Light drizzle", "🌦️"],
    53: ["Moderate drizzle", "🌦️"],
    55: ["Dense drizzle", "🌧️"],
    61: ["Slight rain", "🌦️"],
    63: ["Moderate rain", "🌧️"],
    65: ["Heavy rain", "🌧️"],
    71: ["Slight snowfall", "🌨️"],
    73: ["Moderate snowfall", "❄️"],
    75: ["Heavy snowfall", "❄️"],
    80: ["Rain showers", "🌦️"],
    81: ["Moderate showers", "🌧️"],
    82: ["Heavy showers", "⛈️"],
    95: ["Thunderstorm", "⛈️"],
    96: ["Thunderstorm with hail", "⛈️"],
    99: ["Heavy thunderstorm", "⛈️"],
  };

  return weather[code] || ["Weather unavailable", "🌤️"];
};

const FarmerDashboard = () => {
  const [farms, setFarms] = useState([]);
  const [loading, setLoading] = useState(true);

  const [user, setUser] = useState(null);
  const [profileLoading, setProfileLoading] = useState(true);
  const [profileOpen, setProfileOpen] = useState(false);

  const [locationData, setLocationData] = useState(null);
  const [locationLoading, setLocationLoading] = useState(true);
  const [locationError, setLocationError] = useState("");

  const [weather, setWeather] = useState(null);
  const [weatherLoading, setWeatherLoading] = useState(false);
  const [weatherError, setWeatherError] = useState("");
  const [weatherRefreshing, setWeatherRefreshing] = useState(false);

  const navigate = useNavigate();
  const currentLocation = useLocation();

  // FETCH FARM DETAILS
  useEffect(() => {
    const getFarms = async () => {
      try {
        setLoading(true);
        const response = await API.get("/farms/my-farms");
        setFarms(Array.isArray(response.data) ? response.data : []);
      } catch (error) {
        console.error("Error fetching farms:", error);
      } finally {
        setLoading(false);
      }
    };

    getFarms();
  }, []);

  // FETCH USER PROFILE
  useEffect(() => {
    const fetchUser = async () => {
      const token = localStorage.getItem("token");

      if (token) {
        try {
          const response = await API.get("/users/profile", {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          });

          setUser(response.data);
        } catch (error) {
          console.error("Error fetching user profile:", error);
        }
      }

      setProfileLoading(false);
    };

    fetchUser();
  }, []);

  // CLOSE PROFILE MENU WHEN ROUTE CHANGES
  useEffect(() => {
    setProfileOpen(false);
  }, [currentLocation.pathname]);

  // FETCH WEATHER USING GPS COORDINATES
  const fetchWeather = useCallback(async (latitude, longitude) => {
    try {
      setWeatherLoading(true);
      setWeatherError("");

      const response = await fetch(
        `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current=temperature_2m,relative_humidity_2m,apparent_temperature,precipitation,weather_code,wind_speed_10m&timezone=auto`
      );

      if (!response.ok) {
        throw new Error("Unable to fetch weather information.");
      }

      const data = await response.json();
      setWeather(data.current);
    } catch (error) {
      console.error("Weather error:", error);
      setWeatherError("Weather information is currently unavailable.");
    } finally {
      setWeatherLoading(false);
    }
  }, []);

  // REFRESH WEATHER WITH A 3-SECOND LOADING ANIMATION
  const handleWeatherRefresh = async () => {
    if (weatherRefreshing) return;

    setWeatherRefreshing(true);

    try {
      if (locationData) {
        await Promise.all([
          fetchWeather(
            locationData.latitude,
            locationData.longitude
          ),
          new Promise((resolve) => setTimeout(resolve, 3000)),
        ]);
      } else {
        getCurrentLocation();
        await new Promise((resolve) => setTimeout(resolve, 3000));
      }
    } finally {
      setWeatherRefreshing(false);
    }
  };

  // GET CURRENT LOCATION
  const getCurrentLocation = useCallback(() => {
    setLocationLoading(true);
    setLocationError("");

    if (!navigator.geolocation) {
      setLocationError("Geolocation is not supported by this browser.");
      setLocationLoading(false);
      return;
    }

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const latitude = position.coords.latitude;
        const longitude = position.coords.longitude;

        setLocationData({
          latitude,
          longitude,
          address: `${latitude.toFixed(5)}, ${longitude.toFixed(5)}`,
        });

        setLocationLoading(false);

        fetchWeather(latitude, longitude);

        // Reverse geocode coordinates to get readable location
        try {
          const response = await fetch(
            `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${latitude}&lon=${longitude}`
          );

          if (!response.ok) {
            throw new Error("Unable to find location name.");
          }

          const data = await response.json();

          setLocationData({
            latitude,
            longitude,
            address:
              data.display_name ||
              `${latitude.toFixed(5)}, ${longitude.toFixed(5)}`,
          });
        } catch (error) {
          console.error("Location name error:", error);
        }
      },
      (error) => {
        let message = "Unable to access your current location.";

        if (error.code === 1) {
          message = "Location permission denied. Please allow location access.";
        } else if (error.code === 2) {
          message = "Your current location is unavailable.";
        } else if (error.code === 3) {
          message = "Location request timed out. Please try again.";
        }

        setLocationError(message);
        setLocationLoading(false);
      },
      {
        enableHighAccuracy: true,
        timeout: 20000,
        maximumAge: 0,
      }
    );
  }, [fetchWeather]);

  useEffect(() => {
    getCurrentLocation();
  }, [getCurrentLocation]);

  // AUTOMATIC WEATHER REFRESH EVERY 15 MINUTES
  useEffect(() => {
    if (!locationData) return;

    const weatherInterval = setInterval(() => {
      fetchWeather(
        locationData.latitude,
        locationData.longitude
      );
    }, 15 * 60 * 1000);

    return () => clearInterval(weatherInterval);
  }, [locationData, fetchWeather]);

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/login");
  };

  const totalAcres = farms.reduce(
    (total, farm) => total + (Number(farm.size) || 0),
    0
  );

  const totalProduction = farms.reduce(
    (total, farm) =>
      total + (Number(farm.productionCapacity) || 0),
    0
  );

  const approvedFarms = farms.filter((farm) =>
    String(farm.status || "").toLowerCase().includes("approv")
  ).length;

  const pendingFarms = farms.filter((farm) =>
    String(farm.status || "Pending").toLowerCase().includes("pending")
  ).length;

  const getStatusClass = (status) => {
    const value = String(status || "Pending").toLowerCase();

    if (value.includes("approv")) return "status-approved";
    if (value.includes("reject")) return "status-rejected";
    if (value.includes("active")) return "status-active";

    return "status-pending";
  };

  const formatNumber = (value) =>
    Number(value || 0).toLocaleString("en-IN");

  const weatherDetails = weather
    ? getWeatherDetails(weather.weather_code)
    : ["Weather unavailable", "🌤️"];

  return (
    <div className="modern-agri-dashboard">

      {/* SIDEBAR */}
      <aside className="agri-sidebar">

        <Link to="/" className="agri-sidebar-brand">
          <div className="agri-brand-icon">
            <FaSeedling />
            <FaLeaf className="agri-brand-leaf" />
          </div>

          <div>
            <h2>
              Farm<span>IT</span>
            </h2>
            <small>SMART FARM MANAGEMENT</small>
          </div>
        </Link>

        <div className="agri-sidebar-label">MAIN MENU</div>

        <nav className="agri-sidebar-menu">

          {navigationItems.map((item) => {
            const Icon = item.icon;

            return (
              <NavLink
                key={item.path}
                to={item.path}
                end={item.path === "/farmerDashboard"}
                className={({ isActive }) =>
                  `agri-menu-item ${isActive ? "active" : ""}`
                }
              >
                <Icon className="agri-menu-icon" />
                <span>{item.label}</span>
                <HiChevronRight className="agri-menu-arrow" />
              </NavLink>
            );
          })}

        </nav>

        <div className="agri-sidebar-label agri-menu-spacer">
          ACCOUNT MANAGEMENT
        </div>

        <nav className="agri-sidebar-menu">

          {accountItems.map((item) => {
            const Icon = item.icon;

            return (
              <NavLink
                key={item.path}
                to={item.path}
                className={({ isActive }) =>
                  `agri-menu-item ${isActive ? "active" : ""}`
                }
              >
                <Icon className="agri-menu-icon" />
                <span>{item.label}</span>
                <HiChevronRight className="agri-menu-arrow" />
              </NavLink>
            );
          })}

          <button
            type="button"
            className="agri-menu-item agri-logout-button"
            onClick={handleLogout}
          >
            <HiLogout className="agri-menu-icon" />
            <span>Sign Out</span>
          </button>

        </nav>

        <div className="agri-sidebar-bottom">
          <div className="agri-help-icon">🌱</div>
          <h4>Grow Better Every Day!</h4>
          <p>
            Manage your farm and build a better agricultural future.
          </p>
          <Link to="/addFarm">Explore Now →</Link>
        </div>

      </aside>

      {/* MAIN CONTENT */}
      <main className="agri-main-content" id="overview">

        {/* DASHBOARD HEADER */}
        <header className="agri-top-header">

          <div className="agri-breadcrumb">
            <span>Home</span>
            <span>/</span>
            <strong>Dashboard</strong>
          </div>

          <div className="agri-header-right">

            <div className="agri-live-status">
              <span></span>
              Farm Portal Active
            </div>

            {user && (
              <div className="agri-profile-wrapper">

                <button
                  type="button"
                  className={`agri-header-profile ${
                    profileOpen ? "profile-open" : ""
                  }`}
                  onClick={() => setProfileOpen((prev) => !prev)}
                  aria-expanded={profileOpen}
                >
                  <img
                    src={
                      user.profilePic
                        ? getImageUrl(user.profilePic)
                        : "https://i.imgur.com/8RKXAIV.jpg"
                    }
                    alt="User profile"
                    className="agri-profile-image"
                  />

                  <div>
                    <strong>{user.firstName || "Farmer"}</strong>
                    <small>Farmer Account</small>
                  </div>

                  <span className="agri-profile-chevron">⌄</span>
                </button>

                {profileOpen && (
                  <div className="agri-profile-popup">

                    <div className="agri-popup-user">
                      <img
                        src={
                          user.profilePic
                            ? getImageUrl(user.profilePic)
                            : "https://i.imgur.com/8RKXAIV.jpg"
                        }
                        alt="Profile"
                      />

                      <div>
                        <strong>
                          {user.firstName} {user.lastName}
                        </strong>
                        <small>{user.email}</small>
                        <span>FARMER</span>
                      </div>
                    </div>

                    <div className="agri-popup-divider"></div>

                    <p>ACCOUNT MANAGEMENT</p>

                    {accountItems.map((item) => {
                      const Icon = item.icon;

                      return (
                        <Link
                          key={item.path}
                          to={item.path}
                          className="agri-popup-link"
                          onClick={() => setProfileOpen(false)}
                        >
                          <Icon />
                          {item.label}
                          <HiChevronRight />
                        </Link>
                      );
                    })}

                    <button
                      type="button"
                      className="agri-popup-link agri-popup-logout"
                      onClick={handleLogout}
                    >
                      <HiLogout />
                      Sign Out
                      <HiChevronRight />
                    </button>

                    <div className="agri-popup-footer">
                      FARMIT · Secure Digital Farming
                    </div>

                  </div>
                )}

              </div>
            )}

            {!user && !profileLoading && (
              <div className="agri-header-profile">
                <div className="agri-profile-avatar">👨‍🌾</div>
                <div>
                  <strong>Farmer</strong>
                  <small>Farmer Account</small>
                </div>
              </div>
            )}

          </div>

        </header>

        {/* HERO */}
        <section className="agri-welcome-section">

          <div className="agri-welcome-content">

            <span className="agri-welcome-label">
              <span></span>
              SMART AGRICULTURE MANAGEMENT
            </span>

            <h1>
              Welcome to Your
              <br />
              <span>Farm Dashboard!</span>
            </h1>

            <p>
              Manage your agricultural properties, monitor farm
              performance, and access financial support from one place.
            </p>

            <div className="agri-hero-actions">
              <Link to="/addFarm" className="agri-primary-button">
                ＋ Add New Farm
              </Link>

              <a href="#farms" className="agri-secondary-button">
                View My Farms →
              </a>
            </div>

          </div>

          <div className="agri-welcome-image">
            <div className="agri-image-overlay">
              <div className="agri-image-info">
                <span>🌾</span>
                <div>
                  <strong>Growing Together</strong>
                  <small>Building a sustainable future</small>
                </div>
              </div>
            </div>
          </div>

        </section>

        {/* WEATHER AND LOCATION */}
        <section className="agri-environment-grid">

          {/* LOCATION CARD */}
          <div className="agri-environment-card agri-location-card">

            <div className="agri-environment-heading">
              <div>
                <span>GPS INFORMATION</span>
                <h3>Current Location</h3>
              </div>

              <div className="agri-environment-icon">
                <HiLocationMarker />
              </div>
            </div>

            <div className="agri-location-main">
              <div className="agri-location-pin">
                <HiLocationMarker />
              </div>

              <div>
                <strong>Your Current Position</strong>

                {locationLoading ? (
                  <p>Detecting your location...</p>
                ) : locationData ? (
                  <p>{locationData.address}</p>
                ) : (
                  <p>
                    {locationError || "Location not available."}
                  </p>
                )}
              </div>
            </div>

            {locationData && (
              <div className="agri-coordinates">
                <div>
                  <small>Latitude</small>
                  <strong>
                    {locationData.latitude.toFixed(6)}
                  </strong>
                </div>

                <div>
                  <small>Longitude</small>
                  <strong>
                    {locationData.longitude.toFixed(6)}
                  </strong>
                </div>
              </div>
            )}

            <button
              type="button"
              className="agri-refresh-button"
              onClick={getCurrentLocation}
              disabled={locationLoading}
            >
              <HiRefresh />
              {locationLoading ? "Detecting..." : "Refresh Location"}
            </button>

          </div>

          {/* WEATHER CARD */}
          <div className="agri-environment-card agri-weather-card">

            <div className="agri-environment-heading">
              <div>
                <span>LIVE WEATHER</span>
                <h3>Today's Weather</h3>
              </div>

              <div className="agri-environment-icon">🌤️</div>
            </div>

            {weatherLoading ? (
              <div className="agri-environment-message">
                Loading live weather...
              </div>
            ) : weather ? (
              <>
                <div className="agri-weather-main">
                  <div className="agri-weather-emoji">
                    {weatherDetails[1]}
                  </div>

                  <div>
                    <h2>
                      {Math.round(weather.temperature_2m)}°C
                    </h2>
                    <p>{weatherDetails[0]}</p>
                  </div>
                </div>

                <div className="agri-weather-details">

                  <div>
                    <span>🌡️</span>
                    <small>Feels Like</small>
                    <strong>
                      {Math.round(weather.apparent_temperature)}°C
                    </strong>
                  </div>

                  <div>
                    <span>💧</span>
                    <small>Humidity</small>
                    <strong>
                      {weather.relative_humidity_2m}%
                    </strong>
                  </div>

                  <div>
                    <span>💨</span>
                    <small>Wind Speed</small>
                    <strong>
                      {weather.wind_speed_10m} km/h
                    </strong>
                  </div>

                  <div>
                    <span>🌧️</span>
                    <small>Precipitation</small>
                    <strong>
                      {weather.precipitation} mm
                    </strong>
                  </div>

                </div>
              </>
            ) : (
              <div className="agri-environment-message">
                {weatherError || "Weather data is unavailable."}
              </div>
            )}

            <button
              type="button"
              className="agri-refresh-button"
              onClick={handleWeatherRefresh}
              disabled={weatherRefreshing}
            >
              <HiRefresh
                className={weatherRefreshing ? "weather-refresh-spin" : ""}
              />
              {weatherRefreshing ? "Refreshing..." : "Refresh Weather"}
            </button>

          </div>

        </section>

        {/* STATISTICS */}
        <section className="agri-statistics-grid">

          <div className="agri-stat-card">
            <div className="agri-stat-top">
              <div className="agri-stat-icon agri-icon-green">🏡</div>
              <span className="agri-stat-tag">PROPERTY</span>
            </div>
            <div className="agri-stat-title">Total Farms</div>
            <h2>{loading ? "—" : farms.length}</h2>
            <div className="agri-stat-footer">
              <span>●</span> Registered properties
            </div>
          </div>

          <div className="agri-stat-card">
            <div className="agri-stat-top">
              <div className="agri-stat-icon agri-icon-blue">🌿</div>
              <span className="agri-stat-tag">LAND</span>
            </div>
            <div className="agri-stat-title">Total Land Area</div>
            <h2>
              {loading ? "—" : formatNumber(totalAcres)}
              <small> Acres</small>
            </h2>
            <div className="agri-stat-footer">
              <span>●</span> Total registered area
            </div>
          </div>

          <div className="agri-stat-card">
            <div className="agri-stat-top">
              <div className="agri-stat-icon agri-icon-purple">📈</div>
              <span className="agri-stat-tag">PRODUCTION</span>
            </div>
            <div className="agri-stat-title">Production Capacity</div>
            <h2>
              {loading ? "—" : formatNumber(totalProduction)}
              <small> Tons</small>
            </h2>
            <div className="agri-stat-footer">
              <span>●</span> Total farm capacity
            </div>
          </div>

          <div className="agri-stat-card">
            <div className="agri-stat-top">
              <div className="agri-stat-icon agri-icon-orange">💰</div>
              <span className="agri-stat-tag">FINANCE</span>
            </div>
            <div className="agri-stat-title">Loan Access</div>
            <h2 className="agri-available-text">Available</h2>
            <div className="agri-stat-footer">
              <span>●</span> Farm financing support
            </div>
          </div>

        </section>

        {/* ANALYTICS */}
        <section className="agri-analytics-grid" id="analytics">

          <div className="agri-panel agri-farm-overview">

            <div className="agri-panel-header">
              <div>
                <span className="agri-panel-eyebrow">FARM STATISTICS</span>
                <h3>Farm Overview</h3>
              </div>
              <span className="agri-panel-icon">📊</span>
            </div>

            {loading ? (
              <div className="agri-analytics-loading">
                Loading statistics...
              </div>
            ) : (
              <>
                <div className="agri-overview-numbers">
                  <div>
                    <strong>{farms.length}</strong>
                    <span>Total Farms</span>
                  </div>
                  <div>
                    <strong>{approvedFarms}</strong>
                    <span>Approved Farms</span>
                  </div>
                  <div>
                    <strong>{pendingFarms}</strong>
                    <span>Pending Farms</span>
                  </div>
                </div>

                <div className="agri-status-chart">

                  <div className="agri-status-chart-header">
                    <strong>Farm Registration Status</strong>
                    <span>{farms.length} Total</span>
                  </div>

                  <div className="agri-status-track">
                    <div
                      className="agri-status-approved-bar"
                      style={{
                        width: farms.length
                          ? `${(approvedFarms / farms.length) * 100}%`
                          : "0%",
                      }}
                    ></div>

                    <div
                      className="agri-status-pending-bar"
                      style={{
                        width: farms.length
                          ? `${(pendingFarms / farms.length) * 100}%`
                          : "0%",
                      }}
                    ></div>
                  </div>

                  <div className="agri-chart-legend">
                    <span><i className="legend-approved"></i> Approved</span>
                    <span><i className="legend-pending"></i> Pending</span>
                    <span><i className="legend-other"></i> Other</span>
                  </div>

                </div>
              </>
            )}

          </div>

          <div className="agri-panel agri-land-overview">

            <div className="agri-panel-header">
              <div>
                <span className="agri-panel-eyebrow">LAND MANAGEMENT</span>
                <h3>Land Area Summary</h3>
              </div>
              <span className="agri-panel-icon">🌱</span>
            </div>

            <div className="agri-land-total">
              <div>
                <span>Total Registered Land</span>
                <h2>
                  {loading ? "—" : formatNumber(totalAcres)}
                  <small> Acres</small>
                </h2>
              </div>
              <div className="agri-land-circle">🌿</div>
            </div>

            <div className="agri-land-progress">
              <div className="agri-progress-header">
                <span>Registered Farms</span>
                <strong>{loading ? "—" : farms.length}</strong>
              </div>
              <div className="agri-progress-track">
                <div
                  className="agri-progress-fill"
                  style={{ width: farms.length ? "100%" : "0%" }}
                ></div>
              </div>
            </div>

            <Link to="/addFarm" className="agri-land-link">
              Manage Land Properties →
            </Link>

          </div>

        </section>

        {/* FARM SECTION */}
        <section className="agri-farms-section" id="farms">

          <div className="agri-section-heading">
            <div>
              <span className="agri-panel-eyebrow">PROPERTY MANAGEMENT</span>
              <h2>My Farm Lands</h2>
              <p>
                View and manage your registered agricultural properties.
              </p>
            </div>

            <Link to="/addFarm" className="agri-add-farm-button">
              ＋ Add Farm
            </Link>
          </div>

          {loading ? (
            <div className="agri-loading-state">
              <div className="agri-spinner"></div>
              <h3>Loading your farms...</h3>
              <p>Please wait while we fetch your farm details.</p>
            </div>
          ) : farms.length > 0 ? (
            <div className="agri-farm-list">

              {farms.map((farm) => (
                <article key={farm._id} className="agri-farm-card">

                  <div className="agri-farm-image">

                    {farm.images && farm.images.length > 0 ? (
                      <img
                        src={getImageUrl(farm.images[0])}
                        alt={farm.name || "Farm land"}
                        onError={(e) => {
                          e.currentTarget.style.display = "none";
                        }}
                      />
                    ) : (
                      <div className="agri-farm-placeholder">
                        <span>🌾</span>
                        <p>Farm Image</p>
                      </div>
                    )}

                    <span
                      className={`agri-farm-status ${getStatusClass(
                        farm.status
                      )}`}
                    >
                      <i></i>
                      {farm.status || "Pending"}
                    </span>

                  </div>

                  <div className="agri-farm-information">

                    <div className="agri-farm-title-row">
                      <div>
                        <span className="agri-farm-category">
                          AGRICULTURAL PROPERTY
                        </span>
                        <h3>{farm.name || "Unnamed Farm"}</h3>
                      </div>
                      <div className="agri-farm-leaf">🌱</div>
                    </div>

                    <p className="agri-farm-description">
                      {farm.description || "No farm description available."}
                    </p>

                    <div className="agri-farm-details">

                      <div>
                        <span>🚜</span>
                        <small>Farm Type</small>
                        <strong>{farm.farmType || "Not specified"}</strong>
                      </div>

                      <div>
                        <span>📐</span>
                        <small>Land Size</small>
                        <strong>{farm.size || 0} Acres</strong>
                      </div>

                      <div>
                        <span>🌾</span>
                        <small>Production</small>
                        <strong>
                          {farm.productionCapacity || 0} Tons
                        </strong>
                      </div>

                      <div>
                        <span>📋</span>
                        <small>Farm Status</small>
                        <strong>{farm.status || "Pending"}</strong>
                      </div>

                    </div>

                    <div className="agri-farm-footer">

                      <span className="agri-farm-id">
                        ID:{" "}
                        {farm._id
                          ? farm._id.slice(-8).toUpperCase()
                          : "N/A"}
                      </span>

                      <Link
                        to={`/loanRequest/${farm._id}`}
                        className="agri-loan-button"
                      >
                        Request Loan <span>→</span>
                      </Link>

                    </div>

                  </div>

                </article>
              ))}

            </div>
          ) : (
            <div className="agri-empty-state">
              <div>🏡</div>
              <h3>No Farms Registered Yet</h3>
              <p>
                Add your first farm to manage your agricultural property
                and explore available loan opportunities.
              </p>
              <Link to="/addFarm" className="agri-add-farm-button">
                ＋ Register Your First Farm
              </Link>
            </div>
          )}

        </section>

        {/* FINANCIAL SUPPORT */}
        <section className="agri-finance-banner" id="finance">

          <div className="agri-finance-icon">💳</div>

          <div className="agri-finance-content">
            <span>FINANCIAL GROWTH</span>
            <h3>Need Financial Support for Your Farm?</h3>
            <p>
              Explore loan opportunities designed to support your
              agricultural growth and development.
            </p>
          </div>

          <NavLink to="/my-loans" className="agri-finance-button">
            Explore Loans →
          </NavLink>

          <div className="agri-finance-decoration">✦</div>

        </section>

        {/* FOOTER */}
        <footer className="agri-dashboard-footer">
          <span>© 2026 FarmIT. Farmer Dashboard.</span>
          <span>Growing Together 🌱</span>
        </footer>

      </main>
    </div>
  );
};

export default FarmerDashboard;
