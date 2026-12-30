
import React, { useEffect, useState } from "react";
import API from "../../API";
import "./Mydocuments.css";
import Navbar from "../Navbar/Navbar";
import { toast } from "react-toastify";
import { Link } from "react-router-dom";

import {
  FiShield,
  FiFolder,
  FiUploadCloud,
  FiFileText,
  FiCheckCircle,
  FiClock,
  FiEye,
  FiTrash2,
  FiLock,
  FiRefreshCw,
  FiArrowUpRight,
  FiSearch,
} from "react-icons/fi";

const MyDocuments = () => {
  const [documents, setDocuments] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDocuments();
  }, []);

  const fetchDocuments = async () => {
    try {
      setLoading(true);

      const token = localStorage.getItem("token");

      if (!token) {
        toast.error("Please log in first.");
        return;
      }

      const config = {
        headers: { Authorization: `Bearer ${token}` },
      };

      const response = await API.get(
        "/documents/my-documents",
        config
      );

      setDocuments(response.data);
    } catch (error) {
      console.error(error);
      toast.error("Failed to fetch documents");
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (
      !window.confirm(
        "Are you sure you want to delete this document?"
      )
    ) {
      return;
    }

    try {
      const token = localStorage.getItem("token");

      if (!token) {
        toast.error("Please log in first.");
        return;
      }

      const config = {
        headers: { Authorization: `Bearer ${token}` },
      };

      await API.delete(`/documents/${id}`, config);

      toast.success("Document deleted successfully!");

      setDocuments((prev) =>
        prev.filter((doc) => doc._id !== id)
      );
    } catch (error) {
      console.error("Error deleting document:", error);
      toast.error(
        error.response?.data?.message ||
          "Failed to delete document"
      );
    }
  };

  const getDocumentType = (type) => {
    const types = {
      farm_certificate: "Farm Passbook",
      loan_agreement: "Bank Details",
      identity_proof: "Identity Proof",
      other: "Other Documents",
    };

    return types[type] || type;
  };

  const getDocumentIcon = (type) => {
    const icons = {
      farm_certificate: "🌾",
      loan_agreement: "💳",
      identity_proof: "🪪",
      other: "📄",
    };

    return icons[type] || "📄";
  };

  const filteredDocuments = documents.filter((doc) =>
    `${doc.title} ${doc.type}`
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  const verifiedCount = documents.filter(
    (doc) => doc.isVerified
  ).length;

  const pendingCount = documents.length - verifiedCount;

  return (
    <div className="mydocs-dashboard">
      <Navbar UserType="farmer" />

      <div className="mydocs-layout">

        {/* SIDEBAR */}
        <aside className="mydocs-sidebar">
          <div className="mydocs-brand">
            <div className="mydocs-brand-icon">
              <FiShield />
            </div>

            <div>
              <h4>
                Agri<span>Vault</span>
              </h4>
              <small>Digital Banking</small>
            </div>
          </div>

          <div className="mydocs-menu">
            <p className="mydocs-menu-title">MAIN MENU</p>

            <Link
              to="/my-documents"
              className="mydocs-nav-link active"
            >
              <FiFolder />
              <span>My Documents</span>
            </Link>

            <Link
              to="/document-upload"
              className="mydocs-nav-link"
            >
              <FiUploadCloud />
              <span>Upload Document</span>
            </Link>
          </div>

          <div className="mydocs-security">
            <FiLock />
            <h6>Secure Storage</h6>
            <p>
              Your important documents are organized and
              protected in one place.
            </p>
          </div>
        </aside>

        {/* MAIN CONTENT */}
        <main className="mydocs-main">

          {/* HEADER */}
          <div className="mydocs-header">
            <div>
              <span className="mydocs-breadcrumb">
                Dashboard / Documents / My Documents
              </span>

              <h2>My Documents</h2>

              <p>
                Manage, view and track your uploaded documents.
              </p>
            </div>

            <Link
              to="/document-upload"
              className="mydocs-add-btn"
            >
              <FiUploadCloud />
              Upload New Document
            </Link>
          </div>

          {/* BANNER */}
          <div className="mydocs-banner">
            <div>
              <span>YOUR DIGITAL DOCUMENT CENTER</span>

              <h2>
                Everything important, securely stored.
              </h2>

              <p>
                Access your documents, monitor verification
                status and keep your records organized.
              </p>
            </div>

            <div className="mydocs-banner-icon">
              <FiFolder />
            </div>
          </div>

          {/* STATISTICS */}
          <div className="mydocs-stats">

            <div className="mydocs-stat-card">
              <div className="mydocs-stat-icon total">
                <FiFileText />
              </div>

              <div>
                <p>Total Documents</p>
                <h3>{documents.length}</h3>
                <small>All uploaded documents</small>
              </div>
            </div>

            <div className="mydocs-stat-card">
              <div className="mydocs-stat-icon verified">
                <FiCheckCircle />
              </div>

              <div>
                <p>Verified Documents</p>
                <h3>{verifiedCount}</h3>
                <small>Successfully verified</small>
              </div>
            </div>

            <div className="mydocs-stat-card">
              <div className="mydocs-stat-icon pending">
                <FiClock />
              </div>

              <div>
                <p>Pending Verification</p>
                <h3>{pendingCount}</h3>
                <small>Awaiting verification</small>
              </div>
            </div>

          </div>

          {/* DOCUMENT TABLE */}
          <section className="mydocs-table-card">

            <div className="mydocs-table-header">
              <div>
                <h4>Document Overview</h4>
                <p>
                  View and manage all your uploaded records.
                </p>
              </div>

              <button
                className="mydocs-refresh-btn"
                onClick={fetchDocuments}
                disabled={loading}
              >
                <FiRefreshCw />
                Refresh
              </button>
            </div>

            {/* SEARCH */}
            <div className="mydocs-search-row">
              <div className="mydocs-search">
                <FiSearch />

                <input
                  type="text"
                  placeholder="Search documents..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
              </div>

              <span>
                {filteredDocuments.length} Documents
              </span>
            </div>

            {loading ? (
              <div className="mydocs-empty">
                <FiRefreshCw className="mydocs-empty-icon" />
                <h5>Loading documents...</h5>
                <p>Please wait while we retrieve your records.</p>
              </div>
            ) : filteredDocuments.length === 0 ? (
              <div className="mydocs-empty">
                <FiFolder className="mydocs-empty-icon" />

                <h5>
                  {search
                    ? "No matching documents found"
                    : "No Documents Uploaded Yet"}
                </h5>

                <p>
                  {search
                    ? "Try another document title or category."
                    : "Upload your first document to get started."}
                </p>

                {!search && (
                  <Link
                    to="/document-upload"
                    className="mydocs-empty-btn"
                  >
                    <FiUploadCloud />
                    Upload Document
                  </Link>
                )}
              </div>
            ) : (
              <div className="table-responsive">
                <table className="mydocs-table">
                  <thead>
                    <tr>
                      <th>DOCUMENT</th>
                      <th>CATEGORY</th>
                      <th>UPLOADED DATE</th>
                      <th>VERIFICATION</th>
                      <th>ACTIONS</th>
                    </tr>
                  </thead>

                  <tbody>
                    {filteredDocuments.map((doc) => (
                      <tr key={doc._id}>
                        <td>
                          <div className="mydocs-file-info">
                            <div className="mydocs-file-icon">
                              {getDocumentIcon(doc.type)}
                            </div>

                            <div>
                              <strong>{doc.title}</strong>
                              <small>Digital Document</small>
                            </div>
                          </div>
                        </td>

                        <td>
                          <span className="mydocs-category">
                            {getDocumentType(doc.type)}
                          </span>
                        </td>

                        <td>
                          <span className="mydocs-date">
                            {new Date(
                              doc.uploadedAt
                            ).toLocaleDateString("en-IN", {
                              day: "2-digit",
                              month: "short",
                              year: "numeric",
                            })}
                          </span>
                        </td>

                        <td>
                          <span
                            className={`mydocs-status ${
                              doc.isVerified
                                ? "verified"
                                : "pending"
                            }`}
                          >
                            {doc.isVerified ? (
                              <FiCheckCircle />
                            ) : (
                              <FiClock />
                            )}

                            {doc.isVerified
                              ? "Verified"
                              : "Pending"}
                          </span>
                        </td>

                        <td>
                          <div className="mydocs-actions">
                            <a
                              href={`https://agri-vault-1-0.onrender.com/${doc.filePath}`}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="mydocs-view-btn"
                            >
                              <FiEye />
                              View
                              <FiArrowUpRight />
                            </a>

                            <button
                              className="mydocs-delete-btn"
                              onClick={() =>
                                handleDelete(doc._id)
                              }
                              title="Delete Document"
                            >
                              <FiTrash2 />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>

          {/* FOOTER */}
          <footer className="mydocs-footer">
            <span>
              © 2026 AgriVault. All rights reserved.
            </span>

            <span>
              <FiLock />
              Secure Digital Document Management
            </span>
          </footer>

        </main>
      </div>
    </div>
  );
};

export default MyDocuments;
