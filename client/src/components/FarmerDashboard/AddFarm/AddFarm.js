
import React, { useState, useEffect } from "react";
import Navbar from "../../Navbar/Navbar";
import API from "../../../API";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { MdErrorOutline } from "react-icons/md";
import {
  FiArrowLeft,
  FiCheckCircle,
  FiMapPin,
  FiLayers,
  FiUploadCloud,
  FiShield,
  FiX,
  FiPlus,
  FiHome,
  FiTrendingUp,
  FiLock,
  FiActivity,
  FiGrid,
  FiFileText,
  FiCheck,
  FiInfo,
  FiCalendar,
  FiArrowUpRight,
  FiSun,
  FiArrowUp,
} from "react-icons/fi";
import "./AddFarm.css";

const AddFarm = () => {
  const navigate = useNavigate();

  const [farmData, setFarmData] = useState({
    name: "",
    description: "",
    location: "",
    farmType: "",
    size: "",
    productionCapacity: "",
    images: [],
  });

  const [errors, setErrors] = useState({});
  const [isVerified, setIsVerified] = useState(false);
  const [checkingVerification, setCheckingVerification] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [imagePreviews, setImagePreviews] = useState([]);
  const [showScrollTop, setShowScrollTop] = useState(false);

  const currentDate = new Date().toLocaleDateString("en-IN", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });

  // DOCUMENT VERIFICATION
  useEffect(() => {
    let active = true;

    const checkVerification = async () => {
      try {
        const response = await API.get("/documents/my-documents");

        const documents = Array.isArray(response.data)
          ? response.data
          : [];

        if (active) {
          setIsVerified(
            documents.some((doc) => doc.isVerified === true)
          );
        }
      } catch (error) {
        if (active) {
          toast.error("Unable to check document verification.");
        }
      } finally {
        if (active) {
          setCheckingVerification(false);
        }
      }
    };

    checkVerification();

    return () => {
      active = false;
    };
  }, []);

  // IMAGE PREVIEWS
  useEffect(() => {
    const previews = farmData.images.map((file) =>
      URL.createObjectURL(file)
    );

    setImagePreviews(previews);

    return () => {
      previews.forEach((url) => URL.revokeObjectURL(url));
    };
  }, [farmData.images]);

  // SCROLL BUTTON
  useEffect(() => {
    const handleScroll = () => {
      setShowScrollTop(window.scrollY > 300);
    };

    window.addEventListener("scroll", handleScroll);

    return () => {
      window.removeEventListener("scroll", handleScroll);
    };
  }, []);

  const scrollToTop = () => {
    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  };

  // INPUT HANDLING
  const handleChange = (e) => {
    const { name, value } = e.target;

    setFarmData((prev) => ({
      ...prev,
      [name]: value,
    }));

    if (errors[name]) {
      setErrors((prev) => ({
        ...prev,
        [name]: "",
      }));
    }
  };

  // IMAGE UPLOAD
  const handleImageUpload = (e) => {
    const selectedFiles = Array.from(e.target.files || []);

    const validFiles = selectedFiles.filter((file) =>
      file.type.startsWith("image/")
    );

    if (validFiles.length !== selectedFiles.length) {
      toast.error("Please select valid image files only.");
    }

    if (validFiles.length > 0) {
      setFarmData((prev) => ({
        ...prev,
        images: [...prev.images, ...validFiles],
      }));

      setErrors((prev) => ({
        ...prev,
        images: "",
      }));
    }

    e.target.value = "";
  };

  // REMOVE IMAGE
  const removeImage = (index) => {
    setFarmData((prev) => ({
      ...prev,
      images: prev.images.filter((_, i) => i !== index),
    }));
  };

  // COMPLETION
  const completedFields = [
    farmData.name,
    farmData.description,
    farmData.location,
    farmData.farmType,
    farmData.size,
    farmData.productionCapacity,
  ].filter((value) => String(value).trim()).length;

  const completion = Math.round(
    ((completedFields + (farmData.images.length > 0 ? 1 : 0)) / 7) * 100
  );

  // VALIDATION
  const validateForm = () => {
    const newErrors = {};

    if (!farmData.name.trim()) {
      newErrors.name = "Farm name is required.";
    }

    if (!farmData.location.trim()) {
      newErrors.location = "Farm location is required.";
    }

    if (!farmData.description.trim()) {
      newErrors.description = "Farm description is required.";
    }

    if (!farmData.farmType) {
      newErrors.farmType = "Please select a farm type.";
    }

    if (
      !farmData.size ||
      !Number.isFinite(Number(farmData.size)) ||
      Number(farmData.size) <= 0
    ) {
      newErrors.size = "Enter a valid farm size.";
    }

    if (!farmData.productionCapacity.trim()) {
      newErrors.productionCapacity =
        "Production capacity is required.";
    }

    if (farmData.images.length === 0) {
      newErrors.images = "Upload at least one farm photograph.";
    }

    setErrors(newErrors);

    if (Object.keys(newErrors).length > 0) {
      toast.error("Please complete all required fields.");
      return false;
    }

    return true;
  };

  // SUBMIT FARM
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (submitting) return;

    if (!isVerified) {
      toast.error(
        "Please complete your document verification before registering your farm."
      );
      return;
    }

    if (!validateForm()) return;

    setSubmitting(true);

    try {
      const formDataToSend = new FormData();

      formDataToSend.append("name", farmData.name);
      formDataToSend.append("description", farmData.description);
      formDataToSend.append("location", farmData.location);
      formDataToSend.append("farmType", farmData.farmType);
      formDataToSend.append("size", farmData.size);
      formDataToSend.append(
        "productionCapacity",
        farmData.productionCapacity
      );

      farmData.images.forEach((image) => {
        formDataToSend.append("images", image);
      });

      await API.post("/farms/", formDataToSend, {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      });

      toast.success("Farm registered successfully!");
      navigate("/farmerDashboard");
    } catch (error) {
      toast.error(
        error.response?.data?.message || "Failed to register farm."
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="modern-farm-page">

      <Navbar UserType="farmer" />

      <main className="modern-farm-container">

        {/* WELCOME BANNER */}
        <section className="modern-welcome-banner">

          <div className="modern-welcome-content">

            <span className="modern-welcome-tag">
              <FiGrid />
              FARMER WORKSPACE
            </span>

            <h1>
              Grow Something <span>Great!</span> 🌱
            </h1>

            <p>
              Every successful harvest begins with a strong foundation.
              Register your farm and manage your agricultural journey
              with confidence.
            </p>

            <div className="modern-welcome-date">
              <FiCalendar />
              {currentDate}
            </div>

            <div className="modern-welcome-bottom">

              <div className="modern-welcome-bottom-icon">
                <FiSun />
              </div>

              <div>
                <strong>Your Farm, Your Future</strong>
                <span>Let's build a better tomorrow.</span>
              </div>

            </div>

          </div>

          <div className="modern-welcome-art">

            <div className="welcome-art-circle welcome-art-circle-one"></div>
            <div className="welcome-art-circle welcome-art-circle-two"></div>

            <div className="welcome-art-icon">🌾</div>
            <div className="welcome-art-leaf leaf-one">🌿</div>
            <div className="welcome-art-leaf leaf-two">🍃</div>
            <div className="welcome-art-leaf leaf-three">🌱</div>

            <div className="welcome-art-caption">
              <FiTrendingUp />
              Grow with confidence
            </div>

          </div>

        </section>

        {/* PAGE HEADER */}
        <section className="modern-farm-page-header">

          <div>

            <div className="modern-farm-breadcrumb">
              <span>Dashboard</span>
              <span>/</span>
              <strong>Farm Registration</strong>
            </div>

            <h2>Register Your Farm</h2>

            <p>
              Add your farm information and become part of our
              agricultural community.
            </p>

          </div>

          <button
            type="button"
            className="modern-back-button"
            onClick={() => navigate("/farmerDashboard")}
          >
            <FiArrowLeft />
            Back to Dashboard
          </button>

        </section>

        {/* STATISTICS */}
        <section className="modern-farm-stats">

          <div className="modern-farm-stat-card">

            <div className="modern-stat-icon stat-icon-green">
              <FiHome />
            </div>

            <div className="modern-stat-info">
              <span>Registration</span>
              <h3>New Farm</h3>
              <small>Start your farm profile</small>
            </div>

            <div className="modern-stat-corner">
              <FiPlus />
            </div>

          </div>

          <div className="modern-farm-stat-card">

            <div className="modern-stat-icon stat-icon-blue">
              <FiTrendingUp />
            </div>

            <div className="modern-stat-info">
              <span>Form Completion</span>
              <h3>{completion}%</h3>
              <small>Your registration progress</small>
            </div>

            <div className="modern-stat-progress">
              <div style={{ width: `${completion}%` }} />
            </div>

          </div>

          <div className="modern-farm-stat-card">

            <div
              className={`modern-stat-icon ${
                isVerified ? "stat-icon-green" : "stat-icon-orange"
              }`}
            >
              <FiShield />
            </div>

            <div className="modern-stat-info">
              <span>Document Status</span>

              <h3>
                {checkingVerification
                  ? "Checking..."
                  : isVerified
                  ? "Verified"
                  : "Pending"}
              </h3>

              <small>
                {checkingVerification
                  ? "Checking your documents"
                  : isVerified
                  ? "Verification completed"
                  : "Verification required"}
              </small>
            </div>

          </div>

        </section>

        {/* MAIN LAYOUT */}
        <section className="modern-farm-layout">

          {/* LEFT FORM */}
          <div className="modern-farm-main">

            <div className="modern-farm-form-card">

              {/* FORM HEADER */}
              <div className="modern-form-heading">

                <div>

                  <span className="modern-section-label">
                    FARM INFORMATION
                  </span>

                  <h2>Build Your Farm Profile</h2>

                  <p>
                    Provide accurate information about your farm
                    to complete your registration.
                  </p>

                </div>

                <div className="modern-form-heading-icon">
                  <FiLayers />
                </div>

              </div>

              {/* PROGRESS */}
              <div className="modern-progress-container">

                <div className="modern-progress-heading">
                  <span>Registration Progress</span>
                  <strong>{completion}% completed</strong>
                </div>

                <div className="modern-progress-track">
                  <div
                    className="modern-progress-fill"
                    style={{ width: `${completion}%` }}
                  />
                </div>

              </div>

              {/* VERIFICATION */}
              <div
                className={`modern-verification-banner ${
                  checkingVerification
                    ? "verification-checking"
                    : isVerified
                    ? "verification-success"
                    : "verification-pending"
                }`}
              >

                <div className="modern-verification-icon">

                  {checkingVerification ? (
                    <FiActivity />
                  ) : isVerified ? (
                    <FiCheckCircle />
                  ) : (
                    <MdErrorOutline />
                  )}

                </div>

                <div>

                  <strong>
                    {checkingVerification
                      ? "Checking document verification"
                      : isVerified
                      ? "Your documents are verified"
                      : "Document verification required"}
                  </strong>

                  <p>
                    {checkingVerification
                      ? "Please wait while we check your verification status."
                      : isVerified
                      ? "You can now proceed with your farm registration."
                      : "Complete your document verification before submitting your farm details."}
                  </p>

                </div>

              </div>

              <form onSubmit={handleSubmit}>

                {/* SECTION 01 */}
                <div className="modern-form-section">

                  <div className="modern-section-heading">

                    <div className="modern-section-number">01</div>

                    <div>
                      <h3>Farm Identity</h3>
                      <p>Basic details about your agricultural land.</p>
                    </div>

                  </div>

                  <div className="modern-form-grid">

                    {/* FARM NAME */}
                    <div className="modern-form-group modern-full-width">

                      <label>
                        Farm Name <span>*</span>
                      </label>

                      <div
                        className={`modern-input-wrapper ${
                          errors.name ? "modern-input-error" : ""
                        }`}
                      >
                        <FiHome />

                        <input
                          type="text"
                          name="name"
                          placeholder="Enter your farm name"
                          value={farmData.name}
                          onChange={handleChange}
                        />

                      </div>

                      {errors.name && (
                        <small className="modern-error-text">
                          {errors.name}
                        </small>
                      )}

                    </div>

                    {/* LOCATION */}
                    <div className="modern-form-group modern-full-width">

                      <label>
                        Farm Location <span>*</span>
                      </label>

                      <div
                        className={`modern-input-wrapper ${
                          errors.location ? "modern-input-error" : ""
                        }`}
                      >
                        <FiMapPin />

                        <input
                          type="text"
                          name="location"
                          placeholder="Village, Mandal, District, State"
                          value={farmData.location}
                          onChange={handleChange}
                        />

                      </div>

                      {errors.location && (
                        <small className="modern-error-text">
                          {errors.location}
                        </small>
                      )}

                    </div>

                    {/* DESCRIPTION */}
                    <div className="modern-form-group modern-full-width">

                      <label>
                        Farm Description <span>*</span>
                      </label>

                      <textarea
                        name="description"
                        rows="4"
                        placeholder="Describe your farm, crops, facilities and agricultural activities..."
                        value={farmData.description}
                        onChange={handleChange}
                        className={
                          errors.description ? "modern-textarea-error" : ""
                        }
                      />

                      {errors.description && (
                        <small className="modern-error-text">
                          {errors.description}
                        </small>
                      )}

                    </div>

                  </div>

                </div>

                <div className="modern-form-divider" />

                {/* SECTION 02 */}
                <div className="modern-form-section">

                  <div className="modern-section-heading">

                    <div className="modern-section-number">02</div>

                    <div>
                      <h3>Farm Operations</h3>
                      <p>Information about farm size and production.</p>
                    </div>

                  </div>

                  <div className="modern-form-grid">

                    {/* FARM TYPE */}
                    <div className="modern-form-group">

                      <label>
                        Farm Type <span>*</span>
                      </label>

                      <div
                        className={`modern-input-wrapper ${
                          errors.farmType ? "modern-input-error" : ""
                        }`}
                      >
                        <FiLayers />

                        <select
                          name="farmType"
                          value={farmData.farmType}
                          onChange={handleChange}
                        >
                          <option value="">Select farm type</option>
                          <option value="Crop Farming">Crop Farming</option>
                          <option value="Dairy Farming">Dairy Farming</option>
                          <option value="Poultry Farming">Poultry Farming</option>
                          <option value="Organic Farming">Organic Farming</option>
                          <option value="Horticulture">Horticulture</option>
                          <option value="Mixed Farming">Mixed Farming</option>
                          <option value="Other">Other</option>
                        </select>

                      </div>

                      {errors.farmType && (
                        <small className="modern-error-text">
                          {errors.farmType}
                        </small>
                      )}

                    </div>

                    {/* FARM SIZE */}
                    <div className="modern-form-group">

                      <label>
                        Farm Size (Acres) <span>*</span>
                      </label>

                      <div
                        className={`modern-input-wrapper ${
                          errors.size ? "modern-input-error" : ""
                        }`}
                      >
                        <FiGrid />

                        <input
                          type="number"
                          name="size"
                          min="0.01"
                          step="any"
                          placeholder="e.g. 5"
                          value={farmData.size}
                          onChange={handleChange}
                        />

                      </div>

                      {errors.size && (
                        <small className="modern-error-text">
                          {errors.size}
                        </small>
                      )}

                    </div>

                    {/* PRODUCTION CAPACITY */}
                    <div className="modern-form-group modern-full-width">

                      <label>
                        Production Capacity <span>*</span>
                      </label>

                      <div
                        className={`modern-input-wrapper ${
                          errors.productionCapacity ? "modern-input-error" : ""
                        }`}
                      >
                        <FiTrendingUp />

                        <input
                          type="text"
                          name="productionCapacity"
                          placeholder="e.g. 10 tons per year"
                          value={farmData.productionCapacity}
                          onChange={handleChange}
                        />

                      </div>

                      {errors.productionCapacity && (
                        <small className="modern-error-text">
                          {errors.productionCapacity}
                        </small>
                      )}

                    </div>

                  </div>

                </div>

                <div className="modern-form-divider" />

                {/* SECTION 03 */}
                <div className="modern-form-section">

                  <div className="modern-section-heading">

                    <div className="modern-section-number">03</div>

                    <div>
                      <h3>Farm Photographs</h3>
                      <p>Upload photographs to showcase your farm.</p>
                    </div>

                  </div>

                  {/* IMAGE UPLOAD */}
                  <div
                    className={`modern-upload-area ${
                      errors.images ? "modern-upload-error" : ""
                    }`}
                  >

                    <input
                      type="file"
                      id="modern-farm-images"
                      accept="image/*"
                      multiple
                      onChange={handleImageUpload}
                    />

                    <label htmlFor="modern-farm-images">

                      <div className="modern-upload-icon">
                        <FiUploadCloud />
                      </div>

                      <h4>Upload Farm Photographs</h4>

                      <p>
                        Click to browse or select multiple images
                      </p>

                      <span>
                        PNG, JPG, JPEG and other image formats
                      </span>

                      <div className="modern-upload-button">
                        <FiPlus />
                        Choose Images
                      </div>

                    </label>

                  </div>

                  {errors.images && (
                    <small className="modern-error-text">
                      {errors.images}
                    </small>
                  )}

                  {/* IMAGE PREVIEWS */}
                  {imagePreviews.length > 0 && (

                    <div className="modern-image-preview-section">

                      <div className="modern-preview-heading">
                        <strong>Selected Photographs</strong>
                        <span>{imagePreviews.length} image(s)</span>
                      </div>

                      <div className="modern-image-grid">

                        {imagePreviews.map((preview, index) => (

                          <div
                            className="modern-image-item"
                            key={`${preview}-${index}`}
                          >

                            <img
                              src={preview}
                              alt={`Farm preview ${index + 1}`}
                            />

                            <button
                              type="button"
                              onClick={() => removeImage(index)}
                              aria-label={`Remove image ${index + 1}`}
                            >
                              <FiX />
                            </button>

                            <span>Image {index + 1}</span>

                          </div>

                        ))}

                      </div>

                    </div>

                  )}

                </div>

                {/* SUBMIT */}
                <div className="modern-form-submit-area">

                  <div className="modern-secure-note">
                    <FiLock />
                    <span>
                      Your farm information is securely submitted.
                    </span>
                  </div>

                  <button
                    type="submit"
                    className="modern-submit-button"
                    disabled={
                      !isVerified ||
                      checkingVerification ||
                      submitting
                    }
                  >

                    {submitting ? (
                      <>
                        <span className="modern-button-spinner" />
                        Registering Farm...
                      </>
                    ) : (
                      <>
                        <FiCheckCircle />
                        Register Farm
                        <FiArrowUpRight />
                      </>
                    )}

                  </button>

                </div>

              </form>

            </div>

          </div>

          {/* RIGHT SIDEBAR */}
          <aside className="modern-farm-sidebar">

            {/* REGISTRATION GUIDE */}
            <div className="modern-sidebar-card">

              <div className="modern-sidebar-title">

                <div className="modern-sidebar-icon">
                  <FiFileText />
                </div>

                <div>
                  <h3>Registration Guide</h3>
                  <p>Follow these simple steps</p>
                </div>

              </div>

              <div className="modern-guide-list">

                <div className="modern-guide-item">

                  <div
                    className={`modern-guide-step ${
                      isVerified ? "guide-completed" : ""
                    }`}
                  >
                    {isVerified ? <FiCheck /> : "01"}
                  </div>

                  <div>
                    <strong>Verify Documents</strong>
                    <p>Complete your identity verification.</p>
                  </div>

                </div>

                <div className="modern-guide-item">

                  <div className="modern-guide-step">02</div>

                  <div>
                    <strong>Enter Farm Details</strong>
                    <p>Provide your farm information.</p>
                  </div>

                </div>

                <div className="modern-guide-item">

                  <div className="modern-guide-step">03</div>

                  <div>
                    <strong>Upload Photographs</strong>
                    <p>Add clear farm photographs.</p>
                  </div>

                </div>

                <div className="modern-guide-item">

                  <div className="modern-guide-step">04</div>

                  <div>
                    <strong>Submit Registration</strong>
                    <p>Send your farm details for review.</p>
                  </div>

                </div>

              </div>

            </div>

            {/* VERIFICATION */}
            <div className="modern-sidebar-card">

              <div className="modern-sidebar-title">

                <div className="modern-sidebar-icon sidebar-icon-shield">
                  <FiShield />
                </div>

                <div>
                  <h3>Verification Status</h3>
                  <p>Document verification overview</p>
                </div>

              </div>

              <div className="modern-sidebar-status">

                <div
                  className={`modern-status-indicator ${
                    isVerified ? "status-verified" : "status-pending"
                  }`}
                >
                  {checkingVerification ? (
                    <FiActivity />
                  ) : isVerified ? (
                    <FiCheckCircle />
                  ) : (
                    <MdErrorOutline />
                  )}
                </div>

                <div>

                  <strong>
                    {checkingVerification
                      ? "Checking..."
                      : isVerified
                      ? "Verified Account"
                      : "Verification Pending"}
                  </strong>

                  <p>
                    {checkingVerification
                      ? "Checking your documents."
                      : isVerified
                      ? "Your account is ready for farm registration."
                      : "Verify your documents to continue."}
                  </p>

                </div>

              </div>

              {!isVerified && !checkingVerification && (

                <button
                  type="button"
                  className="modern-sidebar-link"
                  onClick={() => navigate("/documents")}
                >
                  Complete Verification
                  <FiArrowUpRight />
                </button>

              )}

            </div>

            {/* SECURITY */}
            <div className="modern-security-card">

              <div className="modern-security-icon">
                <FiLock />
              </div>

              <h3>Your Information is Safe</h3>

              <p>
                Your farm details and photographs are handled securely
                and used for registration and verification purposes.
              </p>

              <div className="modern-security-footer">
                <FiShield />
                Secure Farm Registration
              </div>

            </div>

            {/* HELP */}
            <div className="modern-sidebar-card modern-help-card">

              <div className="modern-sidebar-title">

                <div className="modern-sidebar-icon sidebar-icon-help">
                  <FiInfo />
                </div>

                <div>
                  <h3>Need Assistance?</h3>
                  <p>We are here to help you.</p>
                </div>

              </div>

              <p>
                Having trouble registering your farm? Contact our
                support team for assistance.
              </p>

              <button
                type="button"
                className="modern-help-button"
                onClick={() => navigate("/contact")}
              >
                Contact Support
                <FiArrowUpRight />
              </button>

            </div>

          </aside>

        </section>

        {/* FOOTER */}
        <footer className="modern-farm-footer">

          <span>
            © {new Date().getFullYear()} Farmer Dashboard
          </span>

          <span>
            <FiShield />
            Secure Agricultural Platform
          </span>

        </footer>

      </main>

      {/* SCROLL TO TOP */}
      {showScrollTop && (

        <button
          type="button"
          className="modern-scroll-top"
          onClick={scrollToTop}
          aria-label="Scroll to top"
        >
          <FiArrowUp />
        </button>

      )}

    </div>
  );
};

export default AddFarm;
