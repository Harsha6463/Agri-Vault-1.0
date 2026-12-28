
import React, { useState, useEffect } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import API from "../../API";
import Navbar from "../Navbar/Navbar";
import confetti from "canvas-confetti";
import { parsePhoneNumberFromString } from "libphonenumber-js";

const UserProfile = () => {
  const [user, setUser] = useState(null);
  const [documents, setDocuments] = useState([]);
  const [farms, setFarms] = useState([]);
  const navigate = useNavigate();

  const handleLogout = () => {
    localStorage.removeItem("token");
    toast.success("Logged out successfully!");
    navigate("/login");
  };

  const Confettibutton = () => {
    confetti({
      particleCount: 100,
      spread: 80,
    });
  };

  // Format country code and mobile number separately
  const formatMobileNumber = (mobile) => {
    if (!mobile) return "Not provided";

    const digits = String(mobile).replace(/\D/g, "");

    if (!digits) return "Not provided";

    // Parse the complete international number stored during registration
    const phone = parsePhoneNumberFromString(`+${digits}`);

    if (phone) {
      return `+${phone.countryCallingCode} ${phone.nationalNumber}`;
    }

    return String(mobile);
  };

  const getUserInfoFields = (user) => {
    const baseFields = [
      ["Full Name", `${user.firstName} ${user.lastName}`, "identity"],
      ["Email Address", user.email, "mail"],
      [
        "Mobile Number",
        formatMobileNumber(user.mobileNumber),
        "phone",
      ],
      ["Account Role", user.role, "role"],
      [
        "Verification",
        user.isVerified ? "Verified" : "Not Verified",
        "shield",
      ],
      [
        "Member Since",
        new Date(user.createdAt).toLocaleDateString(),
        "calendar",
      ],
    ];

    if (user.role === "farmer") {
      const totalFarmSize = farms.reduce(
        (sum, farm) => sum + Number(farm.size || 0),
        0
      );

      return [
        ...baseFields,
        ["Total Farm Size", `${totalFarmSize} acres`, "farm"],
      ];
    }

    if (user.role === "investor") {
      return [
        ...baseFields,
        [
          "Total Investment",
          `₹${Number(user.totalInvestment || 0).toLocaleString("en-IN")}`,
          "investment",
        ],
      ];
    }

    if (user.role === "admin") {
      return [
        ...baseFields,
        [
          "Permissions",
          user.permissions?.join(", ") || "N/A",
          "settings",
        ],
      ];
    }

    return baseFields;
  };

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const token = localStorage.getItem("token");

        if (!token) {
          navigate("/login");
          return;
        }

        const config = {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        };

        const [profileRes, documentsRes] = await Promise.all([
          API.get("/users/profile", config),
          API.get("/documents/my-documents", config),
        ]);

        const profile = profileRes.data;

        setUser(profile);
        setDocuments(documentsRes.data);

        if (profile.role === "investor") {
          const investmentRes = await API.get(
            "/investments/tracking",
            config
          );

          const totalInvestment =
            investmentRes.data.stats?.totalInvested || 0;

          setUser((prev) => ({
            ...prev,
            totalInvestment,
          }));
        }

        if (profile.role === "farmer") {
          const farmsRes = await API.get("/farms/my-farms", config);
          setFarms(farmsRes.data);
        }
      } catch {
        toast.error("Error fetching profile data");
      }
    };

    fetchProfile();
  }, [navigate]);

  if (!user) {
    return (
      <div className="premium-loading">
        <div className="premium-spinner"></div>
        <p>Loading your digital identity</p>
      </div>
    );
  }

  const roleName =
    user.role?.charAt(0).toUpperCase() + user.role?.slice(1);

  const totalFarmSize = farms.reduce(
    (sum, farm) => sum + Number(farm.size || 0),
    0
  );

  return (
    <div className="premium-profile-page">
      <Navbar UserType={user.role} />

      <div className="premium-bg-orb orb-one"></div>
      <div className="premium-bg-orb orb-two"></div>
      <div className="premium-bg-grid"></div>

      <main className="premium-profile-container">

        <header className="premium-page-header">
          <div>
            <div className="premium-eyebrow">
              <span className="premium-live-indicator"></span>
              FARM IT / ACCOUNT CENTER
            </div>

            <h1>
              Digital <span>Identity</span>
            </h1>

            <p>
              Manage your personal information and account credentials.
            </p>
          </div>

          <div className="premium-header-status">
            <span className="premium-status-dot"></span>
            SYSTEM ACTIVE
          </div>
        </header>

        <section className="premium-identity-card">

          <div className="premium-card-top">
            <div className="premium-brand">
              <div className="premium-brand-mark">F</div>

              <div>
                <strong>FARM IT</strong>
                <span>DIGITAL PLATFORM</span>
              </div>
            </div>

            <div className="premium-card-label">
              <span>IDENTITY CARD</span>
              <strong>{roleName.toUpperCase()} ACCOUNT</strong>
            </div>
          </div>

          <div className="premium-banner">
            <div className="premium-banner-lines"></div>

            <div className="premium-banner-content">
              <span className="premium-banner-kicker">
                YOUR DIGITAL PRESENCE
              </span>

              <h2>
                One identity.
                <br />
                <span>Infinite possibilities.</span>
              </h2>

              <p>
                Your profile, your information, your Farm IT ecosystem.
              </p>
            </div>

            <div className="premium-banner-art">
              <div className="premium-art-circle circle-one"></div>
              <div className="premium-art-circle circle-two"></div>
              <div className="premium-art-circle circle-three"></div>
              <div className="premium-art-center">F</div>
            </div>

            <div className="premium-banner-bottom">
              FARM IT DIGITAL IDENTITY
            </div>
          </div>

          <div className="premium-profile-identity">

            <div className="premium-avatar-section">
              <div className="premium-avatar-frame">
                <img
                  src={
                    user.profilePic
                      ? `http://localhost:3600/${user.profilePic}`
                      : "https://i.imgur.com/8RKXAIV.jpg"
                  }
                  alt="Profile"
                  onClick={Confettibutton}
                  className="premium-avatar"
                />

                <div
                  className={`premium-avatar-indicator ${
                    user.isVerified ? "active" : "inactive"
                  }`}
                >
                  {user.isVerified ? "✓" : "!"}
                </div>
              </div>

              <span className="premium-avatar-caption">
                PROFILE IMAGE
              </span>
            </div>

            <div className="premium-identity-details">
              <div className="premium-identity-tags">
                <span className="premium-role-badge">
                  {roleName.toUpperCase()}
                </span>

                <span
                  className={`premium-verification-badge ${
                    user.isVerified ? "verified" : "unverified"
                  }`}
                >
                  <span className="premium-badge-dot"></span>
                  {user.isVerified
                    ? "VERIFIED ACCOUNT"
                    : "VERIFICATION PENDING"}
                </span>
              </div>

              <h2>
                {user.firstName} {user.lastName}
              </h2>

              <p>{user.email}</p>

              <div className="premium-identity-meta">
                <span>FARM IT MEMBER</span>
                <span className="premium-meta-divider"></span>
                <span>
                  JOINED {new Date(user.createdAt).toLocaleDateString()}
                </span>
              </div>
            </div>

            <div className="premium-verification-meter">
              <div className="premium-meter">
                <svg viewBox="0 0 120 120">
                  <circle cx="60" cy="60" r="50" className="meter-track" />

                  <circle
                    cx="60"
                    cy="60"
                    r="50"
                    className={`meter-value ${
                      user.isVerified ? "complete" : "incomplete"
                    }`}
                  />
                </svg>

                <div className="premium-meter-center">
                  <strong>{user.isVerified ? "100" : "0"}%</strong>
                  <span>STATUS</span>
                </div>
              </div>

              <span className="premium-meter-label">
                {user.isVerified
                  ? "IDENTITY VERIFIED"
                  : "ACTION REQUIRED"}
              </span>
            </div>

          </div>

          <div className="premium-section-divider"></div>

          <section className="premium-content-section">
            <div className="premium-section-header">
              <div className="premium-section-title">
                <span className="premium-section-number">01</span>
                <div>
                  <h3>Personal Information</h3>
                  <p>Your registered account details</p>
                </div>
              </div>

              <span className="premium-section-label">
                ACCOUNT DETAILS
              </span>
            </div>

            <div className="premium-information-grid">
              {getUserInfoFields(user).map(([label, value, type], index) => (
                <div className="premium-information-card" key={index}>
                  <div className="premium-info-symbol">
                    <span className={`premium-symbol-${type}`}>
                      {type === "identity" && "ID"}
                      {type === "mail" && "@"}
                      {type === "phone" && "PH"}
                      {type === "role" && "RL"}
                      {type === "shield" && "SH"}
                      {type === "calendar" && "DT"}
                      {type === "farm" && "FM"}
                      {type === "investment" && "IN"}
                      {type === "settings" && "AD"}
                    </span>
                  </div>

                  <div className="premium-info-text">
                    <span>{label}</span>

                    <strong
                      className={
                        type === "shield"
                          ? user.isVerified
                            ? "premium-text-success"
                            : "premium-text-warning"
                          : ""
                      }
                    >
                      {value}
                    </strong>
                  </div>

                  <div className="premium-info-indicator"></div>
                </div>
              ))}
            </div>
          </section>

          <div className="premium-section-divider"></div>

          <section className="premium-content-section">
            <div className="premium-section-header">
              <div className="premium-section-title">
                <span className="premium-section-number">02</span>
                <div>
                  <h3>Account Overview</h3>
                  <p>Your account activity and statistics</p>
                </div>
              </div>

              <span className="premium-section-label">
                ACCOUNT METRICS
              </span>
            </div>

            <div className="premium-statistics-grid">

              <div className="premium-stat-card">
                <div className="premium-stat-top">
                  <span>ACCOUNT TYPE</span>
                  <div className="premium-stat-line blue"></div>
                </div>

                <h3>{roleName}</h3>
                <p>Registered platform role</p>
                <div className="premium-stat-decoration">01</div>
              </div>

              <div className="premium-stat-card">
                <div className="premium-stat-top">
                  <span>VERIFICATION</span>
                  <div className="premium-stat-line green"></div>
                </div>

                <h3>{user.isVerified ? "Verified" : "Pending"}</h3>
                <p>Account verification status</p>
                <div className="premium-stat-decoration">02</div>
              </div>

              {user.role === "farmer" && (
                <div className="premium-stat-card">
                  <div className="premium-stat-top">
                    <span>REGISTERED LAND</span>
                    <div className="premium-stat-line cyan"></div>
                  </div>

                  <h3>{totalFarmSize} Acres</h3>
                  <p>Total registered farm size</p>
                  <div className="premium-stat-decoration">03</div>
                </div>
              )}

              {user.role === "investor" && (
                <div className="premium-stat-card">
                  <div className="premium-stat-top">
                    <span>TOTAL INVESTMENT</span>
                    <div className="premium-stat-line purple"></div>
                  </div>

                  <h3>
                    ₹{Number(user.totalInvestment || 0).toLocaleString("en-IN")}
                  </h3>

                  <p>Investment portfolio value</p>
                  <div className="premium-stat-decoration">03</div>
                </div>
              )}

              {user.role === "admin" && (
                <div className="premium-stat-card">
                  <div className="premium-stat-top">
                    <span>ADMIN PERMISSIONS</span>
                    <div className="premium-stat-line orange"></div>
                  </div>

                  <h3>{user.permissions?.length || 0}</h3>
                  <p>Assigned permissions</p>
                  <div className="premium-stat-decoration">03</div>
                </div>
              )}

            </div>
          </section>

          {user.role === "farmer" && (
            <>
              <div className="premium-section-divider"></div>

              <section className="premium-content-section">
                <div className="premium-section-header">
                  <div className="premium-section-title">
                    <span className="premium-section-number">03</span>
                    <div>
                      <h3>Document Verification</h3>
                      <p>Manage your submitted documents</p>
                    </div>
                  </div>

                  <span className="premium-section-label">
                    DOCUMENT CENTER
                  </span>
                </div>

                <div className="premium-documents-panel">
                  <div className="premium-documents-heading">
                    <div>
                      <h4>Uploaded Documents</h4>
                      <p>Verification records associated with your account</p>
                    </div>

                    <span className="premium-documents-count">
                      {documents.length} DOCUMENTS
                    </span>
                  </div>

                  {documents.length === 0 ? (
                    <div className="premium-empty-documents">
                      <div className="premium-empty-icon">+</div>
                      <h4>No documents available</h4>
                      <p>
                        Your uploaded documents will appear here.
                      </p>
                    </div>
                  ) : (
                    <div className="premium-document-list">
                      {documents.map((doc) => (
                        <div
                          className="premium-document-row"
                          key={doc._id}
                        >
                          <div className="premium-document-details">
                            <div className="premium-document-file-icon">
                              PDF
                            </div>

                            <div>
                              <strong>{doc.title}</strong>
                              <span>FARM IT DOCUMENT RECORD</span>
                            </div>
                          </div>

                          <span
                            className={`premium-document-status ${
                              doc.isVerified ? "approved" : "waiting"
                            }`}
                          >
                            <span></span>
                            {doc.isVerified ? "Verified" : "Pending"}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </section>
            </>
          )}

          <div className="premium-section-divider"></div>

          <section className="premium-content-section">
            <div className="premium-section-header">
              <div className="premium-section-title">
                <span className="premium-section-number">04</span>
                <div>
                  <h3>Account Controls</h3>
                  <p>Access your platform features</p>
                </div>
              </div>

              <span className="premium-section-label">
                QUICK ACCESS
              </span>
            </div>

            <div className="premium-action-grid">

              {user.role === "farmer" && (
                <NavLink
                  to="/documents"
                  className="premium-action-button"
                >
                  <span className="premium-action-icon">+</span>

                  <div>
                    <strong>Upload Documents</strong>
                    <small>Manage your farm documents</small>
                  </div>

                  <span className="premium-action-arrow">↗</span>
                </NavLink>
              )}

              {user.role === "investor" && (
                <NavLink
                  to="/investorTracking"
                  className="premium-action-button"
                >
                  <span className="premium-action-icon">↗</span>

                  <div>
                    <strong>View Investments</strong>
                    <small>Track your investment portfolio</small>
                  </div>

                  <span className="premium-action-arrow">↗</span>
                </NavLink>
              )}

              {user.role === "admin" && (
                <NavLink
                  to="/adminUsersDashboard"
                  className="premium-action-button"
                >
                  <span className="premium-action-icon">A</span>

                  <div>
                    <strong>Admin Panel</strong>
                    <small>Manage users and permissions</small>
                  </div>

                  <span className="premium-action-arrow">↗</span>
                </NavLink>
              )}

              <button
                onClick={handleLogout}
                className="premium-action-button premium-logout-button"
              >
                <span className="premium-action-icon">↗</span>

                <div>
                  <strong>Logout Account</strong>
                  <small>Securely sign out of Farm IT</small>
                </div>

                <span className="premium-action-arrow">↗</span>
              </button>

            </div>
          </section>

          <footer className="premium-card-footer">
            <div className="premium-footer-brand">
              <div className="premium-footer-mark">F</div>
              <div>
                <strong>FARM IT</strong>
                <span>SMART FARMING. BETTER FUTURE.</span>
              </div>
            </div>

            <div className="premium-footer-security">
              <span className="premium-live-indicator"></span>
              SECURE DIGITAL IDENTITY
              <small>© 2026 FARM IT</small>
            </div>
          </footer>

        </section>

        <div className="premium-page-bottom">
          FARM IT DIGITAL PLATFORM <span> / </span> IDENTITY MANAGEMENT
        </div>

      </main>

      <style>{`
  .premium-profile-page {
    min-height: 100vh;
    position: relative;
    isolation: isolate;
    overflow: hidden;
    padding: 115px 20px 45px;
    background: #060d1a;
    color: #f3f7ff;
    font-family: Inter, "Segoe UI", Arial, sans-serif;
  }

  .premium-profile-page * {
    box-sizing: border-box;
  }

  .premium-bg-orb {
    position: absolute;
    width: 430px;
    height: 430px;
    border-radius: 50%;
    filter: blur(150px);
    opacity: .16;
    pointer-events: none;
    z-index: -1;
    animation: premiumFloat 9s ease-in-out infinite alternate;
  }

  .orb-one {
    top: 100px;
    left: -220px;
    background: #0879ff;
  }

  .orb-two {
    right: -230px;
    top: 550px;
    background: #00c9ff;
    animation-delay: 2s;
  }

  @keyframes premiumFloat {
    from { transform: translateY(-20px) scale(.9); }
    to { transform: translateY(35px) scale(1.15); }
  }

  .premium-bg-grid {
    position: absolute;
    inset: 0;
    z-index: -1;
    opacity: .025;
    pointer-events: none;
    background-image:
      linear-gradient(#fff 1px, transparent 1px),
      linear-gradient(90deg, #fff 1px, transparent 1px);
    background-size: 45px 45px;
    mask-image: linear-gradient(to bottom, black, transparent 85%);
  }

  .premium-profile-container {
    max-width: 1050px;
    margin: auto;
    position: relative;
  }

  .premium-page-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 20px;
    margin-bottom: 30px;
  }

  .premium-eyebrow {
    color: #55caff;
    font-size: 13px;
    font-weight: 800;
    letter-spacing: 2px;
    margin-bottom: 12px;
  }

  .premium-live-indicator,
  .premium-status-dot {
    display: inline-block;
    width: 7px;
    height: 7px;
    border-radius: 50%;
    background: #00e6a0;
    box-shadow: 0 0 10px #00e6a0;
    margin-right: 7px;
    animation: premiumPulse 1.6s infinite;
  }

  @keyframes premiumPulse {
    50% { opacity: .35; }
  }

  .premium-page-header h1 {
    color: #fff;
    font-size: 43px;
    font-weight: 850;
    letter-spacing: -1.5px;
    margin: 0;
  }

  .premium-page-header h1 span {
    background: linear-gradient(90deg, #1687ff, #43ddff);
    background-clip: text;
    -webkit-background-clip: text;
    color: transparent;
  }

  .premium-page-header p {
    margin: 10px 0 0;
    color: #849bb9;
    font-size: 15px;
  }

  .premium-header-status {
    padding: 11px 15px;
    border: 1px solid rgba(0, 230, 160, .2);
    background: rgba(0, 230, 160, .06);
    color: #00e6a0;
    border-radius: 8px;
    font-size: 11px;
    font-weight: 800;
    letter-spacing: 1px;
    white-space: nowrap;
  }

  .premium-identity-card {
    border: 1px solid rgba(65, 150, 255, .22);
    border-radius: 22px;
    overflow: hidden;
    background: linear-gradient(145deg, #0c1a30, #081426 70%, #0c1b33);
    box-shadow: 0 25px 80px rgba(0,0,0,.45);
  }

  .premium-card-top {
    padding: 22px 30px;
    display: flex;
    justify-content: space-between;
    align-items: center;
    background: #0d203b;
    border-bottom: 1px solid rgba(75, 170, 255, .15);
  }

  .premium-brand,
  .premium-footer-brand {
    display: flex;
    align-items: center;
    gap: 12px;
  }

  .premium-brand-mark,
  .premium-footer-mark {
    width: 40px;
    height: 40px;
    display: grid;
    place-items: center;
    border-radius: 11px;
    background: linear-gradient(135deg, #0874f9, #27d4ff);
    color: #fff;
    font-size: 25px;
    font-weight: 900;
    box-shadow: 0 0 20px rgba(22, 135, 255, .3);
  }

  .premium-brand strong,
  .premium-footer-brand strong {
    display: block;
    font-size: 19px;
    letter-spacing: 2px;
    color: #fff;
  }

  .premium-brand span,
  .premium-footer-brand span {
    display: block;
    color: #6e91b7;
    font-size: 10px;
    letter-spacing: 1.6px;
    margin-top: 5px;
  }

  .premium-card-label {
    text-align: right;
  }

  .premium-card-label span {
    display: block;
    font-size: 11px;
    letter-spacing: 1.5px;
    color: #7191b5;
    margin-bottom: 6px;
  }

  .premium-card-label strong {
    font-size: 13px;
    color: #42d5ff;
    letter-spacing: 1px;
  }

  .premium-banner {
    min-height: 235px;
    position: relative;
    display: flex;
    align-items: center;
    overflow: hidden;
    padding: 35px 40px;
    background: linear-gradient(110deg, #0754df, #0878e9 55%, #00bfe8);
  }

  .premium-banner-lines {
    position: absolute;
    inset: 0;
    opacity: .11;
    background-image:
      linear-gradient(rgba(255,255,255,.6) 1px, transparent 1px),
      linear-gradient(90deg, rgba(255,255,255,.6) 1px, transparent 1px);
    background-size: 30px 30px;
  }

  .premium-banner::after {
    content: "";
    position: absolute;
    width: 370px;
    height: 370px;
    right: -100px;
    top: -190px;
    border: 1px solid rgba(255,255,255,.18);
    border-radius: 50%;
    box-shadow: 0 0 0 35px rgba(255,255,255,.035),
                0 0 0 75px rgba(255,255,255,.025);
  }

  .premium-banner-content {
    position: relative;
    z-index: 2;
  }

  .premium-banner-kicker {
    color: #d7f5ff;
    font-size: 12px;
    font-weight: 800;
    letter-spacing: 2px;
  }

  .premium-banner-content h2 {
    color: #fff;
    font-size: 39px;
    line-height: 1.2;
    font-weight: 900;
    letter-spacing: -1px;
    margin: 17px 0 10px;
  }

  .premium-banner-content h2 span {
    color: #a9f4ff;
  }

  .premium-banner-content p {
    color: #e0f5ff;
    font-size: 15px;
    margin: 0;
  }

  .premium-banner-art {
    position: absolute;
    right: 95px;
    top: 50%;
    transform: translateY(-50%);
    width: 150px;
    height: 150px;
    display: grid;
    place-items: center;
  }

  .premium-art-circle {
    position: absolute;
    border: 1px solid rgba(255,255,255,.55);
    border-radius: 50%;
    animation: premiumRotate 13s linear infinite;
  }

  .circle-one { inset: 0; }

  .circle-two {
    inset: 17px;
    border-style: dashed;
    animation-direction: reverse;
    animation-duration: 17s;
  }

  .circle-three {
    inset: 34px;
    border-color: rgba(255,255,255,.8);
  }

  .premium-art-center {
    width: 57px;
    height: 57px;
    display: grid;
    place-items: center;
    border-radius: 17px;
    background: rgba(255,255,255,.19);
    border: 1px solid rgba(255,255,255,.5);
    color: #fff;
    font-size: 30px;
    font-weight: 900;
    box-shadow: 0 0 25px rgba(255,255,255,.2);
  }

  @keyframes premiumRotate {
    to { transform: rotate(360deg); }
  }

  .premium-banner-bottom {
    position: absolute;
    bottom: 14px;
    right: 25px;
    color: rgba(255,255,255,.55);
    font-size: 10px;
    letter-spacing: 2px;
  }

  .premium-profile-identity {
    display: grid;
    grid-template-columns: 145px 1fr 140px;
    align-items: center;
    gap: 25px;
    padding: 35px;
    background: linear-gradient(120deg, #0c1d35, #102541);
  }

  .premium-avatar-section {
    text-align: center;
  }

  .premium-avatar-frame {
    width: 120px;
    height: 120px;
    padding: 4px;
    position: relative;
    border-radius: 50%;
    background: conic-gradient(#1687ff, #39d5ff, #00e6a0, #1687ff);
    box-shadow: 0 0 22px rgba(22,135,255,.25);
    animation: premiumRotate 10s linear infinite;
  }

  .premium-avatar {
    width: 100%;
    height: 100%;
    border: 4px solid #102541;
    border-radius: 50%;
    object-fit: cover;
    cursor: pointer;
    animation: premiumRotate 10s linear infinite reverse;
    transition: transform .3s ease;
  }

  .premium-avatar:hover {
    transform: scale(1.07);
  }

  .premium-avatar-indicator {
    position: absolute;
    right: 0;
    bottom: 4px;
    width: 27px;
    height: 27px;
    display: grid;
    place-items: center;
    border: 3px solid #102541;
    border-radius: 50%;
    font-size: 14px;
    font-weight: 900;
    animation: none;
  }

  .premium-avatar-indicator.active {
    background: #00e6a0;
    color: #06372c;
  }

  .premium-avatar-indicator.inactive {
    background: #ffc857;
    color: #392700;
  }

  .premium-avatar-caption {
    display: block;
    color: #6d8bab;
    font-size: 11px;
    letter-spacing: 1.5px;
    margin-top: 12px;
    font-weight: 800;
  }

  .premium-identity-tags {
    display: flex;
    gap: 9px;
    flex-wrap: wrap;
    align-items: center;
  }

  .premium-role-badge,
  .premium-verification-badge {
    padding: 7px 10px;
    border-radius: 5px;
    font-size: 10px;
    font-weight: 800;
    letter-spacing: 1px;
  }

  .premium-role-badge {
    color: #4acbff;
    background: rgba(22,135,255,.13);
    border: 1px solid rgba(22,135,255,.3);
  }

  .premium-verification-badge.verified {
    color: #00e6a0;
    background: rgba(0,230,160,.08);
    border: 1px solid rgba(0,230,160,.2);
  }

  .premium-verification-badge.unverified {
    color: #ffc857;
    background: rgba(255,200,87,.08);
    border: 1px solid rgba(255,200,87,.2);
  }

  .premium-badge-dot {
    display: inline-block;
    width: 6px;
    height: 6px;
    border-radius: 50%;
    background: currentColor;
    margin-right: 6px;
  }

  .premium-identity-details h2 {
    color: #fff;
    font-size: 31px;
    font-weight: 850;
    margin: 14px 0 5px;
    overflow-wrap: anywhere;
  }

  .premium-identity-details > p {
    color: #91aaca;
    font-size: 15px;
    margin: 0;
    overflow-wrap: anywhere;
  }

  .premium-identity-meta {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 13px;
    color: #6e90b5;
    font-size: 11px;
    letter-spacing: .6px;
    margin-top: 17px;
  }

  .premium-meta-divider {
    width: 4px;
    height: 4px;
    border-radius: 50%;
    background: #39d5ff;
  }

  .premium-verification-meter {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 8px;
  }

  .premium-meter {
    position: relative;
    width: 105px;
    height: 105px;
  }

  .premium-meter svg {
    width: 100%;
    height: 100%;
    transform: rotate(-90deg);
  }

  .meter-track,
  .meter-value {
    fill: none;
    stroke-width: 7;
  }

  .meter-track { stroke: #243b58; }

  .meter-value {
    stroke-linecap: round;
    stroke-dasharray: 314;
    transition: stroke-dashoffset .8s ease;
  }

  .meter-value.complete {
    stroke: #00e6a0;
    stroke-dashoffset: 0;
    filter: drop-shadow(0 0 5px #00e6a0);
  }

  .meter-value.incomplete {
    stroke: #ffc857;
    stroke-dashoffset: 314;
  }

  .premium-meter-center {
    position: absolute;
    inset: 0;
    display: flex;
    flex-direction: column;
    justify-content: center;
    align-items: center;
  }

  .premium-meter-center strong {
    color: #fff;
    font-size: 25px;
  }

  .premium-meter-center span {
    color: #6e91b7;
    font-size: 10px;
    letter-spacing: 1px;
  }

  .premium-meter-label {
    color: #7c9cbb;
    font-size: 10px;
    font-weight: 800;
    letter-spacing: 1px;
    text-align: center;
  }

  .premium-section-divider {
    height: 1px;
    margin: 0 30px;
    background: linear-gradient(
      90deg,
      transparent,
      rgba(57,213,255,.25),
      rgba(22,135,255,.2),
      transparent
    );
  }

  .premium-content-section {
    padding: 0 0 30px;
  }

  .premium-section-header {
    padding: 27px 32px 19px;
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 15px;
  }

  .premium-section-title {
    display: flex;
    align-items: center;
    gap: 13px;
  }

  .premium-section-number {
    color: #39d5ff;
    font-size: 14px;
    font-weight: 900;
    letter-spacing: 1px;
  }

  .premium-section-title h3 {
    margin: 0;
    color: #f1f7ff;
    font-size: 19px;
    font-weight: 800;
  }

  .premium-section-title p {
    margin: 5px 0 0;
    color: #7892b0;
    font-size: 13px;
  }

  .premium-section-label {
    color: #58799d;
    font-size: 10px;
    font-weight: 800;
    letter-spacing: 1.5px;
  }

  .premium-information-grid {
    padding: 0 32px;
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 12px;
  }

  .premium-information-card {
    min-width: 0;
    display: flex;
    align-items: center;
    gap: 13px;
    padding: 15px;
    border-radius: 11px;
    background: linear-gradient(120deg, #102744, #0d2039);
    border: 1px solid rgba(91,157,225,.13);
    transition: all .3s ease;
  }

  .premium-information-card:hover {
    transform: translateY(-3px);
    background: #153657;
    border-color: rgba(57,213,255,.5);
    box-shadow: 0 8px 25px rgba(0,0,0,.2);
  }

  .premium-info-symbol {
    width: 39px;
    height: 39px;
    flex-shrink: 0;
    display: grid;
    place-items: center;
    border-radius: 9px;
    background: rgba(22,135,255,.13);
    border: 1px solid rgba(22,135,255,.17);
    color: #48caff;
    font-size: 12px;
    font-weight: 900;
    letter-spacing: .5px;
  }

  .premium-info-text {
    flex: 1;
    min-width: 0;
  }

  .premium-info-text > span {
    display: block;
    color: #7794b4;
    font-size: 12px;
    letter-spacing: .6px;
    text-transform: uppercase;
    margin-bottom: 6px;
  }

  .premium-info-text > strong {
    display: block;
    color: #edf6ff;
    font-size: 15px;
    overflow-wrap: anywhere;
  }

  .premium-info-text .premium-text-success {
    color: #00e6a0;
  }

  .premium-info-text .premium-text-warning {
    color: #ffc857;
  }

  .premium-info-indicator {
    width: 5px;
    height: 5px;
    border-radius: 50%;
    background: #1687ff;
    box-shadow: 0 0 8px #1687ff;
  }

  .premium-statistics-grid {
    padding: 0 32px;
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 14px;
  }

  .premium-stat-card {
    position: relative;
    overflow: hidden;
    padding: 20px;
    background: linear-gradient(135deg, #102b4d, #0d1e37);
    border: 1px solid rgba(57,213,255,.13);
    border-radius: 12px;
    transition: all .3s ease;
  }

  .premium-stat-card:hover {
    transform: translateY(-4px);
    border-color: rgba(57,213,255,.5);
    box-shadow: 0 10px 25px rgba(22,135,255,.1);
  }

  .premium-stat-top {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 20px;
  }

  .premium-stat-top > span {
    color: #819cb9;
    font-size: 12px;
    letter-spacing: 1.2px;
    font-weight: 800;
  }

  .premium-stat-line {
    width: 28px;
    height: 3px;
    border-radius: 5px;
  }

  .premium-stat-line.blue {
    background: #1687ff;
    box-shadow: 0 0 10px #1687ff;
  }

  .premium-stat-line.green {
    background: #00e6a0;
    box-shadow: 0 0 10px #00e6a0;
  }

  .premium-stat-line.cyan {
    background: #39d5ff;
    box-shadow: 0 0 10px #39d5ff;
  }

  .premium-stat-line.purple {
    background: #ac8aff;
    box-shadow: 0 0 10px #ac8aff;
  }

  .premium-stat-line.orange {
    background: #ffbd69;
    box-shadow: 0 0 10px #ffbd69;
  }

  .premium-stat-card h3 {
    position: relative;
    z-index: 1;
    color: #fff;
    font-size: 25px;
    font-weight: 850;
    margin: 0 0 6px;
    overflow-wrap: anywhere;
  }

  .premium-stat-card p {
    color: #7894b3;
    font-size: 13px;
    margin: 0;
  }

  .premium-stat-decoration {
    position: absolute;
    right: 15px;
    bottom: -14px;
    font-size: 62px;
    font-weight: 900;
    color: rgba(57,213,255,.035);
  }

  .premium-documents-panel {
    margin: 0 32px;
    padding: 20px;
    border: 1px solid rgba(57,213,255,.15);
    border-radius: 12px;
    background: #0d2039;
  }

  .premium-documents-heading {
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 10px;
    padding-bottom: 17px;
    border-bottom: 1px solid rgba(110,160,210,.13);
  }

  .premium-documents-heading h4 {
    margin: 0;
    color: #f1f7ff;
    font-size: 17px;
    font-weight: 800;
  }

  .premium-documents-heading p {
    margin: 5px 0 0;
    color: #7894b4;
    font-size: 13px;
  }

  .premium-documents-count {
    color: #39d5ff;
    background: rgba(22,135,255,.13);
    padding: 8px 10px;
    border-radius: 5px;
    font-size: 10px;
    font-weight: 800;
    white-space: nowrap;
  }

  .premium-document-row {
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 12px;
    padding: 14px 5px;
    border-bottom: 1px solid rgba(110,160,210,.1);
    transition: .25s ease;
  }

  .premium-document-row:last-child {
    border-bottom: none;
  }

  .premium-document-row:hover {
    padding-left: 12px;
    background: rgba(22,135,255,.05);
  }

  .premium-document-details {
    display: flex;
    align-items: center;
    gap: 12px;
    min-width: 0;
  }

  .premium-document-file-icon {
    width: 38px;
    height: 38px;
    flex-shrink: 0;
    display: grid;
    place-items: center;
    border-radius: 8px;
    background: rgba(22,135,255,.13);
    color: #39d5ff;
    font-size: 12px;
    font-weight: 900;
  }

  .premium-document-details strong {
    display: block;
    color: #edf6ff;
    font-size: 14px;
    overflow-wrap: anywhere;
  }

  .premium-document-details span {
    display: block;
    color: #6785a8;
    font-size: 10px;
    letter-spacing: .7px;
    margin-top: 5px;
  }

  .premium-document-status {
    display: flex;
    align-items: center;
    gap: 7px;
    font-size: 12px;
    font-weight: 800;
    white-space: nowrap;
    padding: 7px 10px;
    border-radius: 5px;
  }

  .premium-document-status > span {
    width: 6px;
    height: 6px;
    border-radius: 50%;
    background: currentColor;
  }

  .premium-document-status.approved {
    color: #00e6a0;
    background: rgba(0,230,160,.09);
  }

  .premium-document-status.waiting {
    color: #ffc857;
    background: rgba(255,200,87,.09);
  }

  .premium-empty-documents {
    padding: 35px 10px 20px;
    text-align: center;
  }

  .premium-empty-icon {
    margin: auto;
    width: 48px;
    height: 48px;
    display: grid;
    place-items: center;
    border-radius: 12px;
    color: #39d5ff;
    background: rgba(22,135,255,.13);
    border: 1px solid rgba(57,213,255,.2);
    font-size: 28px;
  }

  .premium-empty-documents h4 {
    color: #fff;
    font-size: 17px;
    margin: 13px 0 6px;
  }

  .premium-empty-documents p {
    color: #7894b4;
    font-size: 13px;
  }

  .premium-action-grid {
    padding: 0 32px;
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 13px;
  }

  .premium-action-button {
    min-width: 0;
    display: flex;
    align-items: center;
    gap: 13px;
    padding: 16px;
    text-align: left;
    text-decoration: none;
    color: #fff;
    font-family: inherit;
    border-radius: 11px;
    border: 1px solid rgba(57,213,255,.17);
    background: #102744;
    cursor: pointer;
    transition: all .3s ease;
  }

  .premium-action-icon {
    width: 38px;
    height: 38px;
    flex-shrink: 0;
    display: grid;
    place-items: center;
    border-radius: 9px;
    background: rgba(22,135,255,.15);
    color: #39d5ff;
    font-size: 22px;
    font-weight: 800;
  }

  .premium-action-button > div {
    flex: 1;
    min-width: 0;
  }

  .premium-action-button strong {
    display: block;
    color: #fff;
    font-size: 14px;
    margin-bottom: 5px;
  }

  .premium-action-button small {
    display: block;
    color: #7894b4;
    font-size: 12px;
  }

  .premium-action-arrow {
    color: #39d5ff;
    transition: transform .3s ease;
    font-size: 16px;
  }

  .premium-action-button:hover {
    transform: translateY(-4px);
    border-color: #1687ff;
    background: #153657;
    box-shadow: 0 10px 25px rgba(22,135,255,.12);
    color: #fff;
  }

  .premium-action-button:hover .premium-action-arrow {
    transform: translate(3px, -3px);
  }

  .premium-logout-button {
    background: rgba(255,75,95,.055);
    border-color: rgba(255,90,110,.2);
  }

  .premium-logout-button .premium-action-icon {
    color: #ff7888;
    background: rgba(255,75,95,.12);
  }

  .premium-logout-button .premium-action-arrow {
    color: #ff7888;
  }

  .premium-logout-button:hover {
    background: rgba(255,75,95,.12);
    border-color: #ff7888;
    box-shadow: 0 10px 25px rgba(255,75,95,.1);
  }

  .premium-card-footer {
    padding: 23px 30px;
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 15px;
    background: #081426;
    border-top: 1px solid rgba(57,213,255,.14);
  }

  .premium-footer-mark {
    width: 35px;
    height: 35px;
    font-size: 21px;
  }

  .premium-footer-brand strong {
    font-size: 16px;
  }

  .premium-footer-brand span {
    font-size: 9px;
  }

  .premium-footer-security {
    text-align: right;
    color: #39d5ff;
    font-size: 10px;
    font-weight: 800;
    letter-spacing: 1px;
  }

  .premium-footer-security small {
    display: block;
    color: #6c88a7;
    margin-top: 7px;
    font-size: 10px;
  }

  .premium-page-bottom {
    text-align: center;
    margin-top: 20px;
    color: #5c7899;
    font-size: 10px;
    font-weight: 800;
    letter-spacing: 1.5px;
  }

  .premium-page-bottom span {
    color: #39d5ff;
    padding: 0 7px;
  }

  .premium-loading {
    min-height: 100vh;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 17px;
    background: #060d1a;
    color: #39d5ff;
  }

  .premium-spinner {
    width: 43px;
    height: 43px;
    border: 3px solid rgba(57,213,255,.15);
    border-top-color: #39d5ff;
    border-radius: 50%;
    animation: premiumRotate .8s linear infinite;
  }

  .premium-loading p {
    font-size: 14px;
    letter-spacing: 1px;
  }

  @media (max-width: 768px) {
    .premium-profile-page {
      padding: 105px 12px 35px;
    }

    .premium-page-header h1 {
      font-size: 34px;
    }

    .premium-page-header p {
      font-size: 14px;
    }

    .premium-header-status {
      font-size: 9px;
      padding: 9px;
    }

    .premium-banner {
      min-height: 210px;
      padding: 25px;
    }

    .premium-banner-content h2 {
      font-size: 30px;
    }

    .premium-banner-content p {
      font-size: 13px;
    }

    .premium-banner-art {
      right: 15px;
      opacity: .45;
      transform: translateY(-50%) scale(.8);
    }

    .premium-profile-identity {
      grid-template-columns: 105px 1fr;
      gap: 18px;
      padding: 25px 20px;
    }

    .premium-avatar-frame {
      width: 95px;
      height: 95px;
    }

    .premium-identity-details h2 {
      font-size: 25px;
    }

    .premium-identity-details > p {
      font-size: 13px;
    }

    .premium-verification-meter {
      grid-column: 1 / -1;
      flex-direction: row;
      justify-content: center;
    }

    .premium-meter {
      width: 65px;
      height: 65px;
    }

    .premium-meter-center strong {
      font-size: 17px;
    }

    .premium-section-header {
      padding: 24px 20px 17px;
    }

    .premium-information-grid,
    .premium-statistics-grid,
    .premium-action-grid {
      padding-left: 20px;
      padding-right: 20px;
    }

    .premium-documents-panel {
      margin-left: 20px;
      margin-right: 20px;
    }
  }

  @media (max-width: 520px) {
    .premium-page-header {
      align-items: flex-start;
    }

    .premium-header-status {
      display: none;
    }

    .premium-page-header h1 {
      font-size: 31px;
    }

    .premium-page-header p {
      font-size: 13px;
    }

    .premium-card-top {
      padding: 18px;
    }

    .premium-brand strong {
      font-size: 15px;
    }

    .premium-card-label strong {
      font-size: 10px;
    }

    .premium-banner {
      min-height: 195px;
      padding: 22px 18px;
    }

    .premium-banner-content h2 {
      font-size: 26px;
    }

    .premium-banner-content p {
      font-size: 12px;
    }

    .premium-banner-art {
      right: -35px;
      opacity: .23;
    }

    .premium-profile-identity {
      grid-template-columns: 1fr;
      text-align: center;
    }

    .premium-identity-tags {
      justify-content: center;
    }

    .premium-identity-details h2 {
      font-size: 26px;
    }

    .premium-identity-meta {
      justify-content: center;
      font-size: 10px;
    }

    .premium-verification-meter {
      justify-content: center;
    }

    .premium-information-grid,
    .premium-statistics-grid,
    .premium-action-grid {
      grid-template-columns: 1fr;
    }

    .premium-section-label {
      font-size: 8px;
    }

    .premium-section-title h3 {
      font-size: 16px;
    }

    .premium-section-title p {
      font-size: 11px;
    }

    .premium-documents-panel {
      padding: 14px;
    }

    .premium-documents-heading {
      align-items: flex-start;
      flex-direction: column;
    }

    .premium-document-row {
      align-items: flex-start;
      flex-direction: column;
    }

    .premium-card-footer {
      padding: 18px;
    }

    .premium-footer-security {
      font-size: 8px;
    }

    .premium-footer-brand span {
      font-size: 7px;
    }
  }

  @media (prefers-reduced-motion: reduce) {
    .premium-profile-page *,
    .premium-profile-page *::before,
    .premium-profile-page *::after {
      animation-duration: .01ms !important;
      animation-iteration-count: 1 !important;
      scroll-behavior: auto !important;
      transition-duration: .01ms !important;
    }
  }
      `}</style>
    </div>
  );
};

export default UserProfile;
