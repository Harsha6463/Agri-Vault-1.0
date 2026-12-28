
import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import {
  FiUploadCloud,
  FiFileText,
  FiShield,
  FiCreditCard,
  FiUser,
  FiFolder,
  FiArrowLeft,
  FiCheckCircle,
  FiLock,
  FiFile,
} from "react-icons/fi";

import API from "../../API";
import "bootstrap/dist/css/bootstrap.min.css";
import "./Document.css";
import Navbar from "../Navbar/Navbar";

const DocumentUpload = () => {
  const [formData, setFormData] = useState({
    title: "",
    type: "farm_certificate",
    file: null,
  });

  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleChange = (e) => {
    if (e.target.name === "file") {
      setFormData({
        ...formData,
        file: e.target.files[0],
      });
    } else {
      setFormData({
        ...formData,
        [e.target.name]: e.target.value,
      });
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const token = localStorage.getItem("token");

    if (!token) {
      toast.error("Please log in first.");
      return;
    }

    if (!formData.file) {
      toast.error("Please select a document.");
      return;
    }

    const formDataToSubmit = new FormData();

    formDataToSubmit.append("title", formData.title);
    formDataToSubmit.append("type", formData.type);
    formDataToSubmit.append("file", formData.file);
    formDataToSubmit.append("token", token);

    try {
      setLoading(true);

      await API.post("/documents/upload", formDataToSubmit, {
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "multipart/form-data",
        },
      });

      toast.success("Document uploaded successfully!");
      navigate("/my-documents");
    } catch (error) {
      toast.error(
        error.response?.data?.message || "Failed to upload document."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bank-dashboard">
      <Navbar UserType="farmer" />

      <div className="bank-layout">

        {/* Sidebar */}
        <aside className="bank-sidebar">
          <div className="sidebar-brand">
            <div className="brand-icon">
              <FiShield />
            </div>
            <div>
              <h4>Agri<span>Vault</span></h4>
              <small>Digital Banking</small>
            </div>
          </div>

          <div className="sidebar-section">
            <p className="sidebar-heading">MAIN MENU</p>

            <Link to="/my-documents" className="sidebar-link">
              <FiFolder />
              <span>My Documents</span>
            </Link>

            <Link to="/document-upload" className="sidebar-link active">
              <FiUploadCloud />
              <span>Upload Document</span>
            </Link>
          </div>

          <div className="sidebar-security">
            <div className="security-icon">
              <FiLock />
            </div>
            <h6>Secure Storage</h6>
            <p>Your documents are protected through secure digital storage.</p>
          </div>
        </aside>

        {/* Main Content */}
        <main className="bank-main">

          <div className="dashboard-topbar">
            <div>
              <span className="breadcrumb-text">
                Dashboard / Documents / Upload
              </span>
              <h2>Document Management</h2>
              <p>Upload and securely manage your important documents.</p>
            </div>

            <Link to="/my-documents" className="back-dashboard">
              <FiArrowLeft />
              My Documents
            </Link>
          </div>

          {/* Welcome Banner */}
          <div className="upload-banner">
            <div>
              <span className="banner-label">DIGITAL DOCUMENT CENTER</span>
              <h2>Your documents, one secure place.</h2>
              <p>
                Keep your agricultural, financial and identity documents
                organized with AgriVault.
              </p>
            </div>

            <div className="banner-illustration">
              <FiFolder />
              <FiShield className="banner-shield" />
            </div>
          </div>

          <div className="upload-content">

            {/* Upload Form */}
            <section className="upload-card">

              <div className="card-heading">
                <div className="heading-icon">
                  <FiUploadCloud />
                </div>

                <div>
                  <h4>Upload New Document</h4>
                  <p>Complete the information below to continue.</p>
                </div>
              </div>

              <form onSubmit={handleSubmit}>

                <div className="form-group-modern">
                  <label>
                    Document Title <span>*</span>
                  </label>

                  <div className="modern-input">
                    <FiFileText />
                    <input
                      type="text"
                      name="title"
                      placeholder="Enter your document title"
                      value={formData.title}
                      onChange={handleChange}
                      required
                    />
                  </div>
                </div>

                <div className="form-group-modern">
                  <label>
                    Document Category <span>*</span>
                  </label>

                  <div className="modern-input">
                    <FiFolder />

                    <select
                      name="type"
                      value={formData.type}
                      onChange={handleChange}
                      required
                    >
                      <option value="farm_certificate">
                        Farm Passbook
                      </option>

                      <option value="loan_agreement">
                        Bank Details
                      </option>

                      <option value="identity_proof">
                        Identity Proof
                      </option>

                      <option value="other">
                        Other Documents
                      </option>
                    </select>
                  </div>
                </div>

                <div className="form-group-modern">
                  <label>
                    Attach Document <span>*</span>
                  </label>

                  <label className="file-upload-area">
                    <input
                      type="file"
                      name="file"
                      accept=".pdf,.jpg,.jpeg,.png,.doc,.docx"
                      onChange={handleChange}
                      required
                    />

                    <div className="file-upload-icon">
                      <FiUploadCloud />
                    </div>

                    <h5>
                      Click to browse your files
                    </h5>

                    <p>
                      PDF, PNG, JPG or DOC files
                    </p>

                    <span className="browse-btn">
                      Browse Files
                    </span>
                  </label>

                  {formData.file && (
                    <div className="selected-file">
                      <div className="selected-file-icon">
                        <FiFile />
                      </div>

                      <div className="selected-file-details">
                        <strong>{formData.file.name}</strong>
                        <small>
                          {(formData.file.size / 1024 / 1024).toFixed(2)}
                          {" "}MB
                        </small>
                      </div>

                      <FiCheckCircle className="file-success" />
                    </div>
                  )}
                </div>

                <div className="upload-security-note">
                  <FiLock />
                  <span>
                    Your information is transmitted securely.
                  </span>
                </div>

                <button
                  type="submit"
                  className="submit-upload-btn"
                  disabled={loading}
                >
                  {loading ? (
                    "Uploading..."
                  ) : (
                    <>
                      <FiUploadCloud />
                      Upload Document
                    </>
                  )}
                </button>

              </form>
            </section>

            {/* Information Panel */}
            <aside className="upload-info">

              <div className="info-card">
                <div className="info-icon blue">
                  <FiShield />
                </div>

                <h5>Bank-Level Security</h5>
                <p>
                  Keep your important documents organized with
                  secure document management.
                </p>
              </div>

              <div className="info-card">
                <div className="info-icon green">
                  <FiFolder />
                </div>

                <h5>Easy Document Access</h5>
                <p>
                  Access your uploaded documents whenever
                  you need them.
                </p>
              </div>

              <div className="document-types-card">
                <h5>Supported Documents</h5>

                <div className="document-type-item">
                  <FiFileText />
                  <span>Farm Passbook</span>
                </div>

                <div className="document-type-item">
                  <FiCreditCard />
                  <span>Bank Details</span>
                </div>

                <div className="document-type-item">
                  <FiUser />
                  <span>Identity Proof</span>
                </div>

                <div className="document-type-item">
                  <FiFile />
                  <span>Other Documents</span>
                </div>
              </div>

            </aside>
          </div>

          <footer className="bank-footer">
            <span>© 2026 AgriVault. All rights reserved.</span>
            <span>
              <FiLock /> Secure Digital Document Management
            </span>
          </footer>

        </main>
      </div>
    </div>
  );
};

export default DocumentUpload;
