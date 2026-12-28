
import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import {
  HiUsers, HiHome, HiDocumentText, HiCash, HiChartBar,
  HiOfficeBuilding, HiCreditCard, HiDocumentDuplicate,
  HiShieldCheck, HiExclamationCircle, HiCog, HiQuestionMarkCircle,
  HiLogout, HiMenu, HiX, HiChevronRight, HiChevronDown
} from 'react-icons/hi';
import { FaSeedling, FaLeaf } from 'react-icons/fa';
import API from '../../API';

const navigationConfig = {
  farmer: [
    { path: '/farmerDashboard', label: 'Dashboard', icon: HiHome },
    { path: '/my-loans', label: 'My Loans', icon: HiCash },
    {   path: "/document-upload", label: 'Upload Documents', icon: HiDocumentText },
    { path: '/my-documents', label: 'My Documents', icon: HiDocumentDuplicate },
    { path: '/userissues', label: 'Issues', icon: HiExclamationCircle },
  ],
  investor: [
    { path: '/investorFeed', label: 'Available Loans', icon: HiCash },
    { path: '/investorDashboard', label: 'Dashboard', icon: HiHome },
    { path: '/investorTracking', label: 'Tracking', icon: HiChartBar },
    { path: '/userissues', label: 'Issues', icon: HiExclamationCircle },
    { path: '/Analytics', label: 'Analytics', icon: HiChartBar },
  ],
  admin: [
    { path: '/adminUsersDashboard', label: 'Users', icon: HiUsers },
    { path: '/adminFarmsDashboard', label: 'Farms', icon: HiOfficeBuilding },
    { path: '/adminLoansDashboard', label: 'Loans', icon: HiCash },
    { path: '/adminIssuesDashboard', label: 'Issues', icon: HiExclamationCircle },
    { path: '/userTransactions', label: 'Transactions', icon: HiCreditCard },
    { path: '/userDocuments', label: 'User Documents', icon: HiDocumentText },
    { path: '/verifyInvestments', label: 'Verification', icon: HiShieldCheck },
  ],
};

const userMenuItems = [
  { label: 'Profile', icon: HiUsers, path: '/profile' },
  { label: 'Settings', icon: HiCog, path: '/settings' },
  { label: 'Help & Support', icon: HiQuestionMarkCircle, path: '/contactus' },
];

const Navbar = ({ UserType }) => {
  const [isPopupOpen, setIsPopupOpen] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [user, setUser] = useState(null);

  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    navigate('/login');
  };

  const isActivePath = (path) => location.pathname === path;

  const togglePopup = () => setIsPopupOpen((prev) => !prev);
  const toggleMobileMenu = () => setIsMobileMenuOpen((prev) => !prev);

  useEffect(() => {
    const fetchUser = async () => {
      const token = localStorage.getItem('token');

      if (token) {
        try {
          const response = await API.get(
            "http://localhost:3600/api/users/profile",
            {
              headers: { Authorization: `Bearer ${token}` },
            }
          );

          setUser(response.data);
        } catch (err) {
          console.error("Error fetching user profile:", err);
        }
      }
    };

    fetchUser();
  }, []);

  useEffect(() => {
    setIsPopupOpen(false);
    setIsMobileMenuOpen(false);
  }, [location.pathname]);

  return (
    <>
      <style>{`
        .navbar {
          position: fixed;
          top: 0;
          left: 0;
          width: 100%;
          z-index: 1000;
          padding: 0 35px;
          background: rgba(6, 15, 30, 0.88);
          backdrop-filter: blur(22px);
          -webkit-backdrop-filter: blur(22px);
          border-bottom: 1px solid rgba(57, 213, 255, 0.15);
          box-shadow: 0 8px 35px rgba(0, 0, 0, 0.25);
          font-family: Inter, "Segoe UI", Arial, sans-serif;
        }

        .navbar *,
        .navbar *::before,
        .navbar *::after {
          box-sizing: border-box;
        }

        .navbar-container {
          width: 100%;
          max-width: 1550px;
          height: 82px;
          margin: auto;
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 25px;
        }

        /* LOGO */

        .logo {
          display: flex;
          align-items: center;
          gap: 12px;
          text-decoration: none;
          flex-shrink: 0;
        }

        .logo-icon {
          position: relative;
          width: 44px;
          height: 44px;
          display: grid;
          place-items: center;
          border-radius: 14px;
          background: linear-gradient(135deg, #0874f9, #27d4ff);
          color: white;
          font-size: 25px;
          box-shadow: 0 0 22px rgba(22, 135, 255, 0.3);
        }

        .leaf-icon {
          position: absolute;
          right: -5px;
          top: -5px;
          color: #00e6a0;
          font-size: 15px;
          filter: drop-shadow(0 0 5px #00e6a0);
          animation: navLeafPulse 2s infinite;
        }

        @keyframes navLeafPulse {
          50% {
            transform: scale(1.2) rotate(10deg);
          }
        }

        .logo-text {
          color: #ffffff;
          font-size: 25px;
          font-weight: 900;
          letter-spacing: -0.8px;
        }

        .logo-highlight {
          color: #39d5ff;
        }

        /* NAVIGATION */

        .nav-links {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 5px;
          flex: 1;
        }

        .nav-item {
          position: relative;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
          padding: 12px 14px;
          border-radius: 10px;
          text-decoration: none;
          color: #91aaca;
          font-size: 13px;
          font-weight: 650;
          white-space: nowrap;
          transition: all 0.3s ease;
        }

        .nav-icon {
          font-size: 18px;
          color: #6e91b7;
          transition: all 0.3s ease;
        }

        .nav-item:hover {
          color: #ffffff;
          background: rgba(22, 135, 255, 0.12);
        }

        .nav-item:hover .nav-icon {
          color: #39d5ff;
          transform: translateY(-2px);
        }

        .nav-item.active {
          color: #ffffff;
          background: linear-gradient(
            135deg,
            rgba(22, 135, 255, 0.2),
            rgba(57, 213, 255, 0.08)
          );
          box-shadow: inset 0 0 0 1px rgba(57, 213, 255, 0.2);
        }

        .nav-item.active .nav-icon {
          color: #39d5ff;
        }

        .nav-item.active::after {
          content: "";
          position: absolute;
          bottom: 3px;
          left: 35%;
          width: 30%;
          height: 2px;
          border-radius: 10px;
          background: linear-gradient(90deg, #1687ff, #39d5ff);
          box-shadow: 0 0 9px #39d5ff;
        }

        /* PROFILE BUTTON */

        .profile-dropdown {
          position: relative;
          flex-shrink: 0;
        }

        .profile-btn {
          display: flex;
          align-items: center;
          gap: 11px;
          padding: 7px 13px 7px 7px;
          border: 1px solid rgba(57, 213, 255, 0.18);
          border-radius: 13px;
          background: rgba(16, 39, 68, 0.75);
          color: white;
          cursor: pointer;
          transition: all 0.3s ease;
        }

        .profile-btn:hover,
        .profile-btn.profile-open {
          background: rgba(22, 70, 110, 0.8);
          border-color: rgba(57, 213, 255, 0.55);
          box-shadow: 0 0 20px rgba(22, 135, 255, 0.13);
        }

        .nav-profile-pic {
          width: 39px;
          height: 39px;
          object-fit: cover;
          border-radius: 11px;
          padding: 2px;
          background: linear-gradient(135deg, #1687ff, #39d5ff, #00e6a0);
        }

        .profile-name {
          color: #edf6ff;
          font-size: 14px;
          font-weight: 750;
          max-width: 105px;
          overflow: hidden;
          text-overflow: ellipsis;
          white-space: nowrap;
        }

        .profile-chevron {
          color: #56cfff;
          font-size: 16px;
          transition: transform 0.25s ease;
        }

        .profile-open .profile-chevron {
          transform: rotate(180deg);
        }

        /* PREMIUM FLOATING POPUP */

        .popup-menu {
          position: absolute;
          top: calc(100% + 18px);
          right: 0;
          width: 315px;
          padding: 15px;
          border-radius: 22px;

          background: linear-gradient(
            145deg,
            rgba(14, 27, 53, 0.98),
            rgba(5, 14, 32, 0.99)
          );

          border: 1px solid rgba(72, 177, 255, 0.25);

          backdrop-filter: blur(25px);
          -webkit-backdrop-filter: blur(25px);

          box-shadow:
            0 25px 65px rgba(0, 0, 0, 0.5),
            0 0 30px rgba(0, 153, 255, 0.1),
            inset 0 1px 0 rgba(255, 255, 255, 0.08);

          transform-origin: top right;
          animation: premiumPopup 0.28s cubic-bezier(.2,.8,.2,1);
          z-index: 1001;
        }

        @keyframes premiumPopup {
          from {
            opacity: 0;
            transform: translateY(15px) scale(0.94);
          }
          to {
            opacity: 1;
            transform: translateY(0) scale(1);
          }
        }

        /* POPUP USER CARD */

        .popup-user-card {
          position: relative;
          display: flex;
          align-items: center;
          gap: 13px;
          padding: 14px;
          border-radius: 16px;

          background: linear-gradient(
            120deg,
            rgba(35, 111, 210, 0.2),
            rgba(0, 214, 220, 0.07)
          );

          border: 1px solid rgba(93, 185, 255, 0.16);
          overflow: hidden;
        }

        .popup-user-card::after {
          content: "";
          position: absolute;
          width: 90px;
          height: 90px;
          right: -35px;
          top: -45px;
          border-radius: 50%;
          background: rgba(0, 199, 255, 0.1);
          filter: blur(10px);
          pointer-events: none;
        }

        .popup-avatar {
          position: relative;
          width: 54px;
          height: 54px;
          min-width: 54px;
          border-radius: 16px;
          padding: 2px;
          display: flex;
          align-items: center;
          justify-content: center;
          background: linear-gradient(135deg, #168bff, #00d4d8, #00e6a0);
          box-shadow: 0 5px 20px rgba(0, 153, 255, 0.25);
        }

        .popup-avatar img {
          width: 100%;
          height: 100%;
          object-fit: cover;
          border-radius: 14px;
          background: #10213b;
        }

        .popup-avatar-fallback {
          width: 100%;
          height: 100%;
          display: grid;
          place-items: center;
          border-radius: 14px;
          background: #10213b;
          color: #55d8ff;
          font-size: 28px;
        }

        .online-indicator {
          position: absolute;
          width: 12px;
          height: 12px;
          right: -2px;
          bottom: -2px;
          border-radius: 50%;
          background: #25e69a;
          border: 2px solid #10213b;
          box-shadow: 0 0 8px rgba(37, 230, 154, 0.5);
        }

        .popup-user-details {
          min-width: 0;
          position: relative;
          z-index: 1;
        }

        .popup-name {
          margin: 0 0 5px;
          color: #ffffff;
          font-size: 15px;
          font-weight: 800;
          overflow-wrap: anywhere;
        }

        .popup-email {
          color: #91a8c8;
          font-size: 11px;
          overflow-wrap: anywhere;
        }

        .popup-role {
          display: inline-block;
          margin-top: 8px;
          padding: 4px 9px;
          border-radius: 20px;
          background: rgba(0, 198, 255, 0.12);
          border: 1px solid rgba(0, 198, 255, 0.15);
          color: #49d9ff;
          font-size: 9px;
          font-weight: 800;
          text-transform: uppercase;
          letter-spacing: 1px;
        }

        /* DIVIDER */

        .popup-divider {
          height: 1px;
          margin: 14px 3px;
          background: linear-gradient(
            90deg,
            transparent,
            rgba(92, 168, 255, 0.28),
            transparent
          );
        }

        .popup-section-label {
          padding: 0 10px 8px;
          color: #647f9f;
          font-size: 9px;
          font-weight: 800;
          letter-spacing: 1.8px;
          text-transform: uppercase;
        }

        /* POPUP MENU ITEMS */

        .popup-menu-items {
          display: flex;
          flex-direction: column;
          gap: 5px;
        }

        .popup-item {
          width: 100%;
          display: flex;
          align-items: center;
          gap: 12px;
          padding: 10px;
          border: 1px solid transparent;
          border-radius: 13px;
          background: transparent;
          color: #c4d2e8;
          text-decoration: none;
          font-family: inherit;
          font-size: 13px;
          font-weight: 600;
          cursor: pointer;
          transition: all 0.22s ease;
        }

        .popup-icon-box {
          width: 36px;
          height: 36px;
          min-width: 36px;
          display: flex;
          align-items: center;
          justify-content: center;
          border-radius: 11px;
          background: rgba(48, 133, 255, 0.12);
          color: #52c5ff;
          font-size: 18px;
          transition: all 0.22s ease;
        }

        .popup-item:hover {
          color: #ffffff;
          background: linear-gradient(
            90deg,
            rgba(30, 124, 255, 0.2),
            rgba(0, 210, 220, 0.08)
          );
          border-color: rgba(77, 174, 255, 0.12);
          transform: translateX(3px);
        }

        .popup-item:hover .popup-icon-box {
          background: linear-gradient(135deg, #168bff, #00c9d5);
          color: white;
          box-shadow: 0 4px 14px rgba(0, 153, 255, 0.25);
        }

        .popup-arrow {
          margin-left: auto;
          color: #617c9d;
          font-size: 15px;
          transition: all 0.2s ease;
        }

        .popup-item:hover .popup-arrow {
          color: #45d4ff;
          transform: translateX(3px);
        }

        /* LOGOUT */

        .popup-item.logout {
          margin-top: 2px;
          background: rgba(255, 65, 90, 0.06);
          border: 1px solid rgba(255, 91, 110, 0.12);
          color: #ff8797;
        }

        .popup-item.logout .popup-icon-box {
          background: rgba(255, 65, 90, 0.1);
          color: #ff8190;
        }

        .popup-item.logout:hover {
          background: rgba(255, 65, 90, 0.15);
          border-color: rgba(255, 91, 110, 0.3);
          color: #ff9eaa;
        }

        .popup-item.logout:hover .popup-icon-box {
          background: linear-gradient(135deg, #ff526c, #ff8190);
          color: white;
        }

        /* POPUP FOOTER */

        .popup-footer {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-top: 13px;
          padding: 3px 5px 0;
        }

        .popup-footer-brand {
          color: #4bbdff;
          font-size: 10px;
          font-weight: 900;
          letter-spacing: 2px;
        }

        .popup-footer-text {
          color: #657b99;
          font-size: 9px;
        }

        /* MOBILE TOGGLE */

        .mobile-toggle {
          display: none;
          width: 42px;
          height: 42px;
          align-items: center;
          justify-content: center;
          border: 1px solid rgba(57, 213, 255, 0.2);
          border-radius: 11px;
          background: rgba(22, 135, 255, 0.1);
          color: #39d5ff;
          font-size: 25px;
          cursor: pointer;
        }

        /* RESPONSIVE */

        @media (max-width: 1150px) {
          .navbar {
            padding: 0 18px;
          }

          .navbar-container {
            gap: 12px;
          }

          .nav-links {
            gap: 2px;
          }

          .nav-item {
            padding: 11px 9px;
            font-size: 12px;
          }

          .nav-icon {
            font-size: 16px;
          }
        }

        @media (max-width: 900px) {
          .navbar-container {
            height: 72px;
          }

          .mobile-toggle {
            display: flex;
            order: 3;
          }

          .logo {
            flex: 1;
          }

          .nav-links {
            display: none;
            position: absolute;
            top: 72px;
            left: 0;
            width: 100%;
            padding: 15px;
            flex-direction: column;
            align-items: stretch;
            gap: 6px;
            background: rgba(6, 17, 34, 0.98);
            border-top: 1px solid rgba(57, 213, 255, 0.15);
            border-bottom: 1px solid rgba(57, 213, 255, 0.2);
            box-shadow: 0 20px 30px rgba(0, 0, 0, 0.35);
            backdrop-filter: blur(20px);
          }

          .nav-links.open {
            display: flex;
            animation: premiumPopup 0.25s ease;
          }

          .nav-item {
            width: 100%;
            justify-content: flex-start;
            padding: 14px 16px;
            font-size: 14px;
          }

          .nav-item.active::after {
            left: 5px;
            top: 25%;
            bottom: auto;
            width: 3px;
            height: 50%;
          }

          .profile-dropdown {
            order: 2;
          }
        }

        @media (max-width: 520px) {
          .navbar {
            padding: 0 12px;
          }

          .navbar-container {
            height: 66px;
            gap: 8px;
          }

          .logo-icon {
            width: 38px;
            height: 38px;
            font-size: 21px;
          }

          .logo-text {
            font-size: 21px;
          }

          .nav-links {
            top: 66px;
          }

          .profile-btn {
            padding: 5px;
            border-radius: 11px;
          }

          .nav-profile-pic {
            width: 35px;
            height: 35px;
          }

          .profile-name {
            display: none;
          }

          .profile-chevron {
            display: none;
          }

          .mobile-toggle {
            width: 39px;
            height: 39px;
            font-size: 23px;
          }

          .popup-menu {
            top: calc(100% + 13px);
            right: -5px;
            width: min(315px, calc(100vw - 24px));
          }
        }

        @media (prefers-reduced-motion: reduce) {
          .navbar *,
          .navbar *::before,
          .navbar *::after {
            animation-duration: 0.01ms !important;
            animation-iteration-count: 1 !important;
            transition-duration: 0.01ms !important;
          }
        }
      `}</style>

      <nav className="navbar">
        <div className="navbar-container">

          {/* LOGO */}

          <Link
            to="/"
            className="logo"
            onClick={() => setIsMobileMenuOpen(false)}
          >
            <div className="logo-icon">
              <FaSeedling />
              <FaLeaf className="leaf-icon" />
            </div>

            <span className="logo-text">
              Farm<span className="logo-highlight">IT</span>
            </span>
          </Link>

          {/* NAVIGATION */}

          <div className={`nav-links ${isMobileMenuOpen ? 'open' : ''}`}>
            {navigationConfig[UserType]?.map((item) => (
              <Link
                key={item.path}
                to={item.path}
                className={`nav-item ${isActivePath(item.path) ? 'active' : ''}`}
                onClick={() => setIsMobileMenuOpen(false)}
              >
                <item.icon className="nav-icon" />
                {item.label}
              </Link>
            ))}
          </div>

          {/* PROFILE */}

          {user && (
            <div className="profile-dropdown">

              <button
                className={`profile-btn ${isPopupOpen ? 'profile-open' : ''}`}
                onClick={togglePopup}
                aria-expanded={isPopupOpen}
                aria-label="Open profile menu"
              >
                <img
                  src={
                    user?.profilePic
                      ? `http://localhost:3600/${user.profilePic}`
                      : 'https://i.imgur.com/8RKXAIV.jpg'
                  }
                  alt="User"
                  className="nav-profile-pic"
                />

                <span className="profile-name">
                  {user?.firstName}
                </span>

                <HiChevronDown className="profile-chevron" />
              </button>

              {/* PREMIUM PROFILE POPUP */}

              {isPopupOpen && (
                <div className="popup-menu">

                  {/* USER INFORMATION */}

                  <div className="popup-user-card">

                    <div className="popup-avatar">
                      <img
                        src={
                          user?.profilePic
                            ? `http://localhost:3600/${user.profilePic}`
                            : 'https://i.imgur.com/8RKXAIV.jpg'
                        }
                        alt="Profile"
                      />

                      <span className="online-indicator"></span>
                    </div>

                    <div className="popup-user-details">
                      <div className="popup-name">
                        {user?.firstName} {user?.lastName}
                      </div>

                      <div className="popup-email">
                        {user?.email}
                      </div>

                      <span className="popup-role">
                        {UserType}
                      </span>
                    </div>

                  </div>

                  <div className="popup-divider"></div>

                  {/* ACCOUNT MENU */}

                  <div className="popup-section-label">
                    Account Management
                  </div>

                  <div className="popup-menu-items">

                    {userMenuItems.map((item) => (
                      <Link
                        key={item.path}
                        to={item.path}
                        className="popup-item"
                        onClick={() => setIsPopupOpen(false)}
                      >
                        <span className="popup-icon-box">
                          <item.icon />
                        </span>

                        <span>{item.label}</span>

                        <HiChevronRight className="popup-arrow" />
                      </Link>
                    ))}

                  </div>

                  <div className="popup-divider"></div>

                  {/* LOGOUT */}

                  <button
                    className="popup-item logout"
                    onClick={handleLogout}
                  >
                    <span className="popup-icon-box">
                      <HiLogout />
                    </span>

                    <span>Sign Out</span>

                    <HiChevronRight className="popup-arrow" />
                  </button>

                  {/* FOOTER */}

                  <div className="popup-footer">
                    <span className="popup-footer-brand">
                      FARMIT
                    </span>

                    <span className="popup-footer-text">
                      Secure Digital Farming
                    </span>
                  </div>

                </div>
              )}

            </div>
          )}

          {/* MOBILE MENU */}

          <button
            className="mobile-toggle"
            onClick={toggleMobileMenu}
            aria-label="Toggle navigation menu"
            aria-expanded={isMobileMenuOpen}
          >
            {isMobileMenuOpen ? <HiX /> : <HiMenu />}
          </button>

        </div>
      </nav>
    </>
  );
};

export default Navbar;
