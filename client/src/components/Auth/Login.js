
import React, { useState, useRef, useEffect } from "react";
import { useNavigate, Link } from "react-router-dom";
import {
  FiEye,
  FiEyeOff,
  FiMail,
  FiLock,
  FiArrowRight,
  FiShield,
  FiActivity,
  FiTrendingUp,
  FiDroplet,
  FiCheckCircle,
  FiFileText,
  FiRefreshCw,
  FiHeadphones,
  FiClock,
} from "react-icons/fi";
import { MdErrorOutline } from "react-icons/md";
import API from "../../API";
import { toast } from "sonner";
import "./Login.css";

const Login = () => {
  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });

  const [otp, setOtp] = useState(Array(6).fill(""));
  const [isOtpLogin, setIsOtpLogin] = useState(false);
  const [otpSent, setOtpSent] = useState(false);
  const [timer, setTimer] = useState(0);

  const [errors, setErrors] = useState({
    email: "",
    password: "",
    otp: "",
  });

  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();
  const otpRefs = useRef([]);

  // OTP countdown
  useEffect(() => {
    if (!otpSent || timer <= 0) return;

    const interval = setInterval(() => {
      setTimer((prev) => Math.max(prev - 1, 0));
    }, 1000);

    return () => clearInterval(interval);
  }, [otpSent, timer]);

  // Email validation
  const validateEmail = (email) => {
    const trimmedEmail = email.trim();

    if (!trimmedEmail) {
      return "Please enter your email address";
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      return "Please enter a valid email address";
    }

    return "";
  };

  // Password validation
  const validatePassword = (password) => {
    if (!password.trim()) {
      return "Please enter your password";
    }

    return "";
  };

  // Form validation with Sonner
  const validateForm = () => {
    const emailError = validateEmail(formData.email);

    const passwordError = isOtpLogin
      ? ""
      : validatePassword(formData.password);

    const otpError =
      isOtpLogin &&
      otpSent &&
      otp.some((digit) => digit === "")
        ? "Please enter all 6 OTP digits"
        : "";

    const newErrors = {
      email: emailError,
      password: passwordError,
      otp: otpError,
    };

    setErrors(newErrors);

    if (emailError) {
      toast.error(emailError);
    }

    if (passwordError) {
      toast.error(passwordError);
    }

    if (otpError) {
      toast.error(otpError);
    }

    return !Object.values(newErrors).some(Boolean);
  };

  // Handle OTP input
  const handleOtpChange = (index, value) => {
    if (!/^\d*$/.test(value)) return;

    const newOtp = [...otp];
    newOtp[index] = value.slice(-1);

    setOtp(newOtp);

    setErrors((prev) => ({
      ...prev,
      otp: "",
    }));

    if (value && index < 5) {
      otpRefs.current[index + 1]?.focus();
    }
  };

  // Handle OTP keyboard navigation and Enter
  const handleOtpKeyDown = (index, e) => {
    if (e.key === "Enter") {
      e.preventDefault();
      handleSubmit(e);
      return;
    }

    if (
      e.key === "Backspace" &&
      !otp[index] &&
      index > 0
    ) {
      otpRefs.current[index - 1]?.focus();
    }

    if (e.key === "ArrowLeft" && index > 0) {
      otpRefs.current[index - 1]?.focus();
    }

    if (e.key === "ArrowRight" && index < 5) {
      otpRefs.current[index + 1]?.focus();
    }
  };

  // Send OTP
  
// Send OTP
const requestOtp = async () => {
  const emailError = validateEmail(formData.email);

  if (emailError) {
    setErrors((prev) => ({
      ...prev,
      email: emailError,
    }));

    toast.error(emailError);
    return;
  }

  try {
    setLoading(true);

    console.log("Sending OTP request...");

    const response = await API.post("/auth/send-otp", {
      email: formData.email.trim(),
    });

    console.log("OTP API SUCCESS:", response.data);

    setOtpSent(true);
    setTimer(60);
    setOtp(Array(6).fill(""));

    setErrors((prev) => ({
      ...prev,
      otp: "",
    }));

    toast.success(
      response.data.message || "OTP sent successfully!"
    );

    setTimeout(() => {
      otpRefs.current[0]?.focus();
    }, 100);

  } catch (err) {
    console.error("OTP API ERROR:", err.response?.data || err.message);

    toast.error(
      err.response?.data?.message ||
      "Unable to send OTP. Please try again."
    );
  } finally {
    setLoading(false);
  }
};


  // Login submit - supports button click and Enter key
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (loading) return;

    if (!validateForm()) return;

    try {
      setLoading(true);

      let data;

      if (isOtpLogin) {
        const response = await API.post("/auth/login", {
  email: formData.email.trim(),
  otp: otp.join(""),
});
        data = response.data;

      } else {
        const response = await API.post("/auth/login", {
          email: formData.email.trim(),
          password: formData.password,
        });

        data = response.data;
      }

      localStorage.setItem("token", data.token);

      toast.success(
        "Welcome to AgriVault! Login successful."
      );

      navigateToDashboard(data.role);

    } catch (err) {
      const errorMsg =
        err.response?.data?.message ||
        "Login failed. Please try again.";

      toast.error(errorMsg);

      if (
        isOtpLogin &&
        errorMsg.toLowerCase().includes("otp")
      ) {
        setErrors((prev) => ({
          ...prev,
          otp: errorMsg,
        }));
      }

    } finally {
      setLoading(false);
    }
  };

  // Dashboard navigation
  const navigateToDashboard = (role) => {
    if (role === "admin") {
      navigate("/adminUsersDashboard");
    } else if (role === "farmer") {
      navigate("/farmerDashboard");
    } else {
      navigate("/investorDashboard");
    }
  };

  // Toggle login mode
  const toggleLoginMode = () => {
    setIsOtpLogin((prev) => !prev);
    setOtpSent(false);
    setOtp(Array(6).fill(""));
    setTimer(0);
    setShowPassword(false);

    setErrors({
      email: "",
      password: "",
      otp: "",
    });
  };

  const isLoginEnabled = isOtpLogin
    ? otpSent && otp.every((digit) => digit !== "")
    : formData.email.trim() &&
      formData.password.trim();

  return (
    <div className="agri-login-page">

      {/* Background decoration */}
      <div className="login-bg-circle login-bg-circle-one"></div>
      <div className="login-bg-circle login-bg-circle-two"></div>

      {/* Main layout */}
      <div className="agri-login-wrapper">

        {/* LEFT AGRICULTURE INFORMATION PANEL */}
        <section className="login-info-panel">

          <div className="login-brand">
            <div className="brand-icon">
              <FiActivity />
            </div>

            <div>
              <h2>AgriVault</h2>
              <span>Smart Agriculture. Secure Growth.</span>
            </div>
          </div>

          <div className="login-hero-content">

            <span className="hero-label">
              <FiCheckCircle />
              GROW SMARTER WITH AGRIVAULT
            </span>

            <h1>
              Empowering
              <span> Agriculture.</span>
              <br />
              Growing
              <span> Futures.</span>
            </h1>

            <p className="hero-description">
              A smarter platform connecting farmers, investors and
              agricultural opportunities. Manage your farming journey,
              track financial progress and grow with confidence.
            </p>

            {/* Agriculture feature cards */}
            <div className="agri-feature-list">

              <div className="agri-feature-item">
                <div className="feature-icon green-icon">
                  <FiActivity />
                </div>

                <div>
                  <h4>Smart Farm Management</h4>
                  <p>
                    Organize crop records, farming activities and
                    important agricultural information.
                  </p>
                </div>
              </div>

              <div className="agri-feature-item">
                <div className="feature-icon blue-icon">
                  <FiTrendingUp />
                </div>

                <div>
                  <h4>Loans & Investments</h4>
                  <p>
                    Access agricultural financial services and
                    monitor your loan and repayment progress.
                  </p>
                </div>
              </div>

              <div className="agri-feature-item">
                <div className="feature-icon orange-icon">
                  <FiDroplet />
                </div>

                <div>
                  <h4>Better Farming Practices</h4>
                  <p>
                    Keep soil health, irrigation and crop planning
                    information organized for better decisions.
                  </p>
                </div>
              </div>

            </div>

            {/* Platform benefits */}
            <div className="login-benefit-strip">

              <div>
                <FiShield />
                <span>Secure Access</span>
              </div>

              <div>
                <FiFileText />
                <span>Digital Records</span>
              </div>

              <div>
                <FiHeadphones />
                <span>Support Center</span>
              </div>

            </div>

          </div>

          <div className="login-info-footer">
            <span>© {new Date().getFullYear()} AgriVault</span>
            <span>Building a smarter agricultural future.</span>
          </div>

        </section>

        {/* RIGHT LOGIN PANEL */}
        <section className="login-form-panel">

          <div className="login-form-card">

            <div className="login-mobile-brand">
              <div className="brand-icon">
                <FiActivity />
              </div>
              <span>AgriVault</span>
            </div>

            <div className="login-card-heading">

              <div className="login-heading-icon">
                <FiShield />
              </div>

              <span className="login-welcome-label">
                WELCOME BACK
              </span>

              <h2>
                Sign in to your
                <span> account</span>
              </h2>

              <p>
                Access your agricultural dashboard and manage
                everything in one place.
              </p>

            </div>

            <form
              onSubmit={handleSubmit}
              noValidate
              autoComplete="on"
            >

              {/* Email */}
              <div className="login-field-group">

                <label htmlFor="login-email">
                  Email Address <span>*</span>
                </label>

                <div
                  className={`login-input-wrapper ${
                    errors.email ? "input-error" : ""
                  }`}
                >

                  <FiMail className="login-input-icon" />

                  <input
                    id="login-email"
                    type="email"
                    name="email"
                    placeholder="Enter your email address"
                    autoComplete="email"
                    value={formData.email}
                    onChange={(e) => {
                      setFormData({
                        ...formData,
                        email: e.target.value,
                      });

                      setErrors((prev) => ({
                        ...prev,
                        email: "",
                      }));
                    }}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        e.preventDefault();

                        if (isOtpLogin) {
                          handleSubmit(e);
                        } else {
                          document
                            .getElementById("login-password")
                            ?.focus();
                        }
                      }
                    }}
                  />

                  {errors.email && (
                    <MdErrorOutline className="login-error-icon" />
                  )}

                </div>

                {errors.email && (
                  <span className="login-error-text">
                    {errors.email}
                  </span>
                )}

              </div>

              {/* Password */}
              {!isOtpLogin && (
                <div className="login-field-group">

                  <div className="login-label-row">
                    <label htmlFor="login-password">
                      Password <span>*</span>
                    </label>
                  </div>

                  <div
                    className={`login-input-wrapper ${
                      errors.password ? "input-error" : ""
                    }`}
                  >

                    <FiLock className="login-input-icon" />

                    <input
                      id="login-password"
                      type={showPassword ? "text" : "password"}
                      name="password"
                      placeholder="Enter your password"
                      autoComplete="current-password"
                      value={formData.password}
                      onChange={(e) => {
                        setFormData({
                          ...formData,
                          password: e.target.value,
                        });

                        setErrors((prev) => ({
                          ...prev,
                          password: "",
                        }));
                      }}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") {
                          e.preventDefault();
                          handleSubmit(e);
                        }
                      }}
                    />

                    <button
                      type="button"
                      className="password-toggle"
                      onClick={() =>
                        setShowPassword((prev) => !prev)
                      }
                      aria-label={
                        showPassword
                          ? "Hide password"
                          : "Show password"
                      }
                    >
                      {showPassword ? <FiEyeOff /> : <FiEye />}
                    </button>

                    {errors.password && (
                      <MdErrorOutline className="login-error-icon" />
                    )}

                  </div>

                  {errors.password && (
                    <span className="login-error-text">
                      {errors.password}
                    </span>
                  )}

                </div>
              )}

              {/* OTP section */}
              {isOtpLogin && (
                <div className="login-otp-section">

                  <div className="login-field-group">

                    <label>
                      Verification Code <span>*</span>
                    </label>

                    <p className="otp-description">
                      Enter the 6-digit code sent to your registered email.
                    </p>

                    <div className="otp-input-list">

                      {otp.map((digit, index) => (
                        <input
                          key={index}
                          ref={(el) =>
                            (otpRefs.current[index] = el)
                          }
                          type="text"
                          inputMode="numeric"
                          autoComplete="one-time-code"
                          maxLength={1}
                          value={digit}
                          className={`
                            otp-input
                            ${digit ? "otp-filled" : ""}
                            ${errors.otp ? "otp-error" : ""}
                          `}
                          onChange={(e) =>
                            handleOtpChange(index, e.target.value)
                          }
                          onKeyDown={(e) =>
                            handleOtpKeyDown(index, e)
                          }
                        />
                      ))}

                    </div>

                    {errors.otp && (
                      <span className="login-error-text">
                        {errors.otp}
                      </span>
                    )}

                    {otpSent && (
                      <div className="otp-timer">

                        <FiClock />

                        {timer > 0 ? (
                          <span>
                            Code expires in <strong>{timer}s</strong>
                          </span>
                        ) : (
                          <span>
                            OTP timer expired. Request a new code.
                          </span>
                        )}

                      </div>
                    )}

                  </div>

                  <button
                    type="button"
                    className="send-otp-button"
                    onClick={requestOtp}
                    disabled={
                      loading ||
                      !formData.email.trim() ||
                      (otpSent && timer > 0)
                    }
                  >

                    <FiRefreshCw />

                    {loading
                      ? "Sending..."
                      : otpSent && timer > 0
                      ? `Resend OTP in ${timer}s`
                      : otpSent
                      ? "Resend OTP"
                      : "Send Verification Code"}

                  </button>

                </div>
              )}

              {/* Login button */}
              <button
                type="submit"
                className="login-submit-button"
                disabled={!isLoginEnabled || loading}
              >

                {loading ? (
                  <>
                    <span className="login-spinner"></span>
                    Please wait...
                  </>
                ) : (
                  <>
                    {isOtpLogin
                      ? "Verify & Sign In"
                      : "Sign In to AgriVault"}

                    <FiArrowRight />
                  </>
                )}

              </button>

              {/* Login mode toggle */}
              <button
                type="button"
                className="login-mode-toggle"
                onClick={toggleLoginMode}
              > 
                {isOtpLogin
                  ? "Prefer using a password? Sign in with password"
                  : "Prefer a password-free login? Sign in with OTP"}
              </button>

              <div className="login-divider">
                <span>NEW TO AGRIVAULT?</span>
              </div>

              <Link
                to="/register"
                className="register-account-button"
              >
                Create Your Account
                <FiArrowRight />
              </Link>

            </form>

            {/* Security information */}
            <div className="login-security-note">
              <FiShield />

              <p>
                Your account information is protected.
                Always keep your password and OTP private.
              </p>
            </div>

          </div>

          <div className="login-bottom-note">
            <FiCheckCircle />

            <span>
              Secure agricultural platform for your growth journey
            </span>
          </div>

        </section>

      </div>
    </div>
  );
};

export default Login;
