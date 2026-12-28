
import React, { useState, useEffect } from "react";
import { useNavigate, Link } from "react-router-dom";
import { toast } from "sonner";

import {
  FiUser,
  FiMail,
  FiLock,
  FiShield,
  FiActivity,
  FiArrowRight,
  FiUploadCloud,
  FiEye,
  FiEyeOff,
  FiCheckCircle,
  FiUsers,
  FiBriefcase,
  FiImage,
  FiUserPlus,
} from "react-icons/fi";

import { MdErrorOutline } from "react-icons/md";

import API from "../../API";
import PhoneInput from "react-phone-input-2";

import "react-phone-input-2/lib/style.css";
import "./Register.css";

const INITIAL_FORM = {
  firstName: "",
  lastName: "",
  email: "",
  password: "",
  role: "",
  profilePic: null,
  mobileNumber: "",
};

const MAX_IMAGE_SIZE = 5 * 1024 * 1024;

const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

const passwordRegex =
  /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?#&])[A-Za-z\d@$!%*?#&]{8,}$/;

const Register = () => {
  const navigate = useNavigate();

  const [formData, setFormData] = useState(INITIAL_FORM);
  const [submitted, setSubmitted] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [profilePreview, setProfilePreview] = useState("");

  // PROFILE IMAGE PREVIEW
  useEffect(() => {
    if (!formData.profilePic) {
      setProfilePreview("");
      return;
    }

    const imageUrl = URL.createObjectURL(formData.profilePic);

    setProfilePreview(imageUrl);

    return () => URL.revokeObjectURL(imageUrl);
  }, [formData.profilePic]);

  // HANDLE INPUT CHANGES
  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  // HANDLE MOBILE NUMBER
  const handlePhoneChange = (phone) => {
    setFormData((prev) => ({
      ...prev,
      mobileNumber: phone,
    }));
  };

  // HANDLE PROFILE IMAGE
  const handleProfilePic = (e) => {
    const file = e.target.files?.[0];

    if (!file) return;

    if (!file.type.startsWith("image/")) {
      toast.error("Please select a valid image file.");
      e.target.value = "";
      return;
    }

    if (file.size > MAX_IMAGE_SIZE) {
      toast.error("Profile picture must be smaller than 5 MB.");
      e.target.value = "";
      return;
    }

    setFormData((prev) => ({
      ...prev,
      profilePic: file,
    }));
  };

  // REMOVE PROFILE IMAGE
  const removeProfilePic = () => {
    setFormData((prev) => ({
      ...prev,
      profilePic: null,
    }));

    const input = document.getElementById("profilePic");

    if (input) input.value = "";
  };

  // VALIDATION BORDER
  const getBorderClass = (fieldValue) => {
    if (!submitted) return "";

    return fieldValue?.toString().trim()
      ? "register-valid"
      : "register-invalid";
  };

  // VALIDATE FORM
  const validateForm = () => {
    const firstName = formData.firstName.trim();
    const lastName = formData.lastName.trim();
    const email = formData.email.trim();
    const mobile = formData.mobileNumber.replace(/\D/g, "");

    if (
      !firstName ||
      !lastName ||
      !email ||
      !formData.password ||
      !formData.role ||
      !formData.mobileNumber ||
      !formData.profilePic
    ) {
      toast.error("Please complete all required fields.");
      return false;
    }

    if (!emailRegex.test(email)) {
      toast.error("Please enter a valid email address.");
      return false;
    }

    if (!passwordRegex.test(formData.password)) {
      toast.error(
        "Password must contain at least 8 characters, uppercase, lowercase, number and special character."
      );
      return false;
    }

    // Includes country calling code from PhoneInput.
    if (mobile.length < 10 || mobile.length > 15) {
      toast.error("Please enter a valid mobile number.");
      return false;
    }

    if (!["farmer", "investor", "admin"].includes(formData.role)) {
      toast.error("Please select a valid account type.");
      return false;
    }

    return true;
  };

  // FORM SUBMISSION
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (loading) return;

    setSubmitted(true);

    if (!validateForm()) return;

    const formToSubmit = new FormData();

    formToSubmit.append("firstName", formData.firstName.trim());
    formToSubmit.append("lastName", formData.lastName.trim());
    formToSubmit.append("email", formData.email.trim().toLowerCase());
    formToSubmit.append("password", formData.password);
    formToSubmit.append("role", formData.role);
    formToSubmit.append("mobileNumber", formData.mobileNumber);
    formToSubmit.append("profilePic", formData.profilePic);

    try {
      setLoading(true);

      const response = await API.post(
        "/auth/register",
        formToSubmit
      );

      toast.success(
        response.data?.message || "Registration successful!"
      );

      setFormData({ ...INITIAL_FORM });
      setSubmitted(false);
      setShowPassword(false);

      navigate("/login");

    } catch (err) {
      console.error("Registration error:", err);

      const status = err.response?.status;
      const backendMessage =
        err.response?.data?.message ||
        err.response?.data?.error;

      if (status === 409) {
        toast.error(backendMessage || "This email is already registered.");
      } else if (status === 400) {
        toast.error(backendMessage || "Please check your registration details.");
      } else if (status === 413) {
        toast.error("Uploaded image is too large.");
      } else if (status === 500) {
        toast.error(backendMessage || "Server error. Please try again later.");
      } else if (!err.response) {
        toast.error("Unable to connect to the server. Check your connection.");
      } else {
        toast.error(backendMessage || "Registration failed. Please try again.");
      }

    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="agri-register-page">

      <div className="register-bg-circle register-bg-circle-one"></div>
      <div className="register-bg-circle register-bg-circle-two"></div>

      <div className="agri-register-wrapper">

        {/* LEFT INFORMATION PANEL */}
        <section className="register-info-panel">

          <div className="register-brand">
            <div className="register-brand-icon">
              <FiActivity />
            </div>

            <div>
              <h2>AgriVault</h2>
              <span>Smart Agriculture. Secure Growth.</span>
            </div>
          </div>

          <div className="register-hero-content">

            <span className="register-hero-label">
              <FiCheckCircle />
              JOIN THE AGRIVAULT COMMUNITY
            </span>

            <h1>
              Your Growth.
              <span> Your Future.</span>
              <br />
              Starts <span>Here.</span>
            </h1>

            <p className="register-hero-description">
              Become part of a smarter agricultural ecosystem.
              Connect with farming opportunities, access financial
              services and build a stronger agricultural future.
            </p>

            <div className="register-feature-list">

              <div className="register-feature-item">
                <div className="register-feature-icon green-icon">
                  <FiUsers />
                </div>

                <div>
                  <h4>One Connected Community</h4>
                  <p>
                    Connect farmers and investors through a
                    unified agricultural platform.
                  </p>
                </div>
              </div>

              <div className="register-feature-item">
                <div className="register-feature-icon blue-icon">
                  <FiBriefcase />
                </div>

                <div>
                  <h4>Financial Opportunities</h4>
                  <p>
                    Explore agricultural loans, investments
                    and financial management services.
                  </p>
                </div>
              </div>

              <div className="register-feature-item">
                <div className="register-feature-icon orange-icon">
                  <FiShield />
                </div>

                <div>
                  <h4>Secure Digital Platform</h4>
                  <p>
                    Manage your account and agricultural
                    information with secure access.
                  </p>
                </div>
              </div>

            </div>

            <div className="register-benefit-strip">
              <div>
                <FiShield />
                <span>Secure Registration</span>
              </div>

              <div>
                <FiCheckCircle />
                <span>Easy Access</span>
              </div>
            </div>

          </div>

          <div className="register-info-footer">
            <span>© {new Date().getFullYear()} AgriVault</span>
            <span>Building a smarter agricultural future.</span>
          </div>

        </section>

        {/* RIGHT REGISTRATION PANEL */}
        <section className="register-form-panel">

          <div className="register-form-card">

            <div className="register-mobile-brand">
              <div className="register-brand-icon">
                <FiActivity />
              </div>
              <span>AgriVault</span>
            </div>

            <div className="register-card-heading">

              <div className="register-heading-icon">
                <FiUserPlus />
              </div>

              <span className="register-welcome-label">
                CREATE YOUR ACCOUNT
              </span>

              <h2>
                Join <span>AgriVault</span>
              </h2>

              <p>
                Create your account and get started with
                smarter agricultural opportunities.
              </p>

            </div>

            <form onSubmit={handleSubmit} noValidate>

              {/* FIRST NAME AND LAST NAME */}
              <div className="register-name-row">

                <div className="register-field-group">
                  <label htmlFor="firstName">
                    First Name <span>*</span>
                  </label>

                  <div className={`register-input-wrapper ${getBorderClass(formData.firstName)}`}>
                    <FiUser className="register-input-icon" />

                    <input
                      id="firstName"
                      type="text"
                      name="firstName"
                      placeholder="First name"
                      value={formData.firstName}
                      onChange={handleChange}
                      autoComplete="given-name"
                      maxLength={50}
                    />

                    {submitted && !formData.firstName.trim() && (
                      <MdErrorOutline className="register-error-icon" />
                    )}
                  </div>
                </div>

                <div className="register-field-group">
                  <label htmlFor="lastName">
                    Last Name <span>*</span>
                  </label>

                  <div className={`register-input-wrapper ${getBorderClass(formData.lastName)}`}>
                    <FiUser className="register-input-icon" />

                    <input
                      id="lastName"
                      type="text"
                      name="lastName"
                      placeholder="Last name"
                      value={formData.lastName}
                      onChange={handleChange}
                      autoComplete="family-name"
                      maxLength={50}
                    />

                    {submitted && !formData.lastName.trim() && (
                      <MdErrorOutline className="register-error-icon" />
                    )}
                  </div>
                </div>

              </div>

              {/* EMAIL */}
              <div className="register-field-group">
                <label htmlFor="register-email">
                  Email Address <span>*</span>
                </label>

                <div className={`register-input-wrapper ${getBorderClass(formData.email)}`}>
                  <FiMail className="register-input-icon" />

                  <input
                    id="register-email"
                    type="email"
                    name="email"
                    placeholder="Enter your email address"
                    value={formData.email}
                    onChange={handleChange}
                    autoComplete="email"
                    maxLength={254}
                  />

                  {submitted && !formData.email.trim() && (
                    <MdErrorOutline className="register-error-icon" />
                  )}
                </div>
              </div>

              {/* PASSWORD */}
              <div className="register-field-group">
                <label htmlFor="register-password">
                  Password <span>*</span>
                </label>

                <div className={`register-input-wrapper ${getBorderClass(formData.password)}`}>
                  <FiLock className="register-input-icon" />

                  <input
                    id="register-password"
                    type={showPassword ? "text" : "password"}
                    name="password"
                    placeholder="Create a strong password"
                    value={formData.password}
                    onChange={handleChange}
                    autoComplete="new-password"
                    maxLength={128}
                  />

                  <button
                    type="button"
                    className="register-password-toggle"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? "Hide password" : "Show password"}
                  >
                    {showPassword ? <FiEyeOff /> : <FiEye />}
                  </button>
                </div>

                <span className="register-field-hint">
                  Minimum 8 characters with uppercase, lowercase,
                  number and special character.
                </span>
              </div>

              {/* MOBILE NUMBER */}
              <div className="register-field-group">
                <label htmlFor="register-mobile">
                  Mobile Number <span>*</span>
                </label>

                <div className={`register-phone-wrapper ${getBorderClass(formData.mobileNumber)}`}>
                  <PhoneInput
                    country="in"
                    value={formData.mobileNumber}
                    onChange={handlePhoneChange}
                    enableSearch
                    countryCodeEditable={false}
                    inputProps={{
                      id: "register-mobile",
                      name: "mobileNumber",
                      required: true,
                      autoComplete: "tel",
                    }}
                    containerClass="register-phone-container"
                    inputClass="register-phone-input"
                    buttonClass="register-phone-button"
                    dropdownClass="register-phone-dropdown"
                  />
                </div>
              </div>

              {/* ROLE */}
              <div className="register-field-group">
                <label htmlFor="register-role">
                  Account Type <span>*</span>
                </label>

                <div className={`register-input-wrapper register-select-wrapper ${getBorderClass(formData.role)}`}>
                  <FiUsers className="register-input-icon" />

                  <select
                    id="register-role"
                    name="role"
                    value={formData.role}
                    onChange={handleChange}
                  >
                    <option value="" disabled>
                      Select your account type
                    </option>
                    <option value="farmer">Farmer</option>
                    <option value="investor">Investor</option>
                    <option value="admin">Admin</option>
                  </select>
                </div>
              </div>

              {/* PROFILE PICTURE */}
              <div className="register-field-group">
                <label htmlFor="profilePic">
                  Profile Picture <span>*</span>
                </label>

                <label
                  htmlFor="profilePic"
                  className={`register-upload-box ${
                    formData.profilePic ? "register-file-selected" : ""
                  }`}
                >
                  <input
                    id="profilePic"
                    type="file"
                    name="profilePic"
                    accept="image/jpeg,image/png,image/webp"
                    onChange={handleProfilePic}
                    hidden
                  />

                  {formData.profilePic ? (
                    <>
                      <FiCheckCircle className="register-upload-icon" />

                      <div>
                        <strong>{formData.profilePic.name}</strong>
                        <span>Image selected successfully</span>
                      </div>
                    </>
                  ) : (
                    <>
                      <FiUploadCloud className="register-upload-icon" />

                      <div>
                        <strong>Upload your profile picture</strong>
                        <span>JPG, PNG or WEBP (Max 5 MB)</span>
                      </div>

                      <FiImage className="register-upload-action" />
                    </>
                  )}
                </label>
              </div>

              {/* PROFILE PREVIEW */}
              {profilePreview && (
                <div className="register-profile-preview">
                  <img
                    src={profilePreview}
                    alt="Profile preview"
                  />

                  <div>
                    <strong>Profile preview</strong>
                    <span>Your selected profile picture</span>
                  </div>

                  <button
                    type="button"
                    onClick={removeProfilePic}
                  >
                    Remove
                  </button>
                </div>
              )}

              {/* REGISTER BUTTON */}
              <button
                type="submit"
                className="register-submit-button"
                disabled={loading}
              >
                {loading ? (
                  <>
                    <span className="register-spinner"></span>
                    Creating Account...
                  </>
                ) : (
                  <>
                    Create Your Account
                    <FiArrowRight />
                  </>
                )}
              </button>

              {/* LOGIN LINK */}
              <div className="register-divider">
                <span>ALREADY A MEMBER?</span>
              </div>

              <Link to="/login" className="register-login-button">
                Sign In to AgriVault
                <FiArrowRight />
              </Link>

            </form>

            <div className="register-security-note">
              <FiShield />

              <p>
                Your personal information is handled securely.
                Keep your login credentials private.
              </p>
            </div>

          </div>

          <div className="register-bottom-note">
            <FiCheckCircle />
            <span>
              Start your agricultural growth journey with AgriVault
            </span>
          </div>

        </section>

      </div>
    </div>
  );
};

export default Register;
