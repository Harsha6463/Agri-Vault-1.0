
import React, {
  useEffect,
  useState,
  useCallback,
  useRef,
} from "react";

import API from "../../../API";
import Navbar from "../../Navbar/Navbar";
import { Toaster, toast } from "sonner";
import "./GetDocuments.css";

const SERVER_URL = "https://agri-vault-1-0.onrender.com";

const GetDocuments = () => {
  const [documents, setDocuments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [verifyingId, setVerifyingId] = useState(null);
  const [openMenuId, setOpenMenuId] = useState(null);
  const [selectedDocument, setSelectedDocument] = useState(null);
  const [notificationOpen, setNotificationOpen] = useState(false);

  // STATUS FILTER
  const [statusFilter, setStatusFilter] = useState("all");

  const menuRef = useRef(null);
  const notificationRef = useRef(null);

  const getToken = () => localStorage.getItem("token");

  // =========================================
  // FILE URL
  // =========================================

  const getFileUrl = (filePath) => {
    if (!filePath) return "";

    if (filePath.startsWith("http")) {
      return filePath;
    }

    return `${SERVER_URL}/${filePath.replace(/^\/+/, "")}`;
  };

  // =========================================
  // FETCH DOCUMENTS
  // =========================================

  const fetchDocuments = useCallback(async () => {
    try {
      const response = await API.get("/admin/documents");

      const data = response.data;

      const documentList = Array.isArray(data)
        ? data
        : data.documents || data.data || [];

      setDocuments(documentList);
    } catch (error) {
      console.error("Fetch documents error:", error);

      toast.error(
        error.response?.data?.message ||
          "Unable to fetch documents"
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchDocuments();
  }, [fetchDocuments]);

  // Refresh documents automatically every 30 seconds.
  useEffect(() => {
    const interval = setInterval(() => {
      fetchDocuments();
    }, 30000);

    return () => clearInterval(interval);
  }, [fetchDocuments]);

  // =========================================
  // CLOSE MENUS WHEN CLICKING OUTSIDE
  // =========================================

  useEffect(() => {
    const handleOutsideClick = (event) => {
      if (
        menuRef.current &&
        !menuRef.current.contains(event.target)
      ) {
        setOpenMenuId(null);
      }

      if (
        notificationRef.current &&
        !notificationRef.current.contains(event.target)
      ) {
        setNotificationOpen(false);
      }
    };

    document.addEventListener("mousedown", handleOutsideClick);

    return () => {
      document.removeEventListener(
        "mousedown",
        handleOutsideClick
      );
    };
  }, []);

  // =========================================
  // DOCUMENT STATUS
  // =========================================

  const getStatus = (doc) => {
    if (
      doc.status?.toLowerCase() === "rejected" ||
      doc.isRejected
    ) {
      return "rejected";
    }

    return doc.isVerified ? "verified" : "pending";
  };

  // =========================================
  // STATISTICS
  // =========================================

  const totalDocuments = documents.length;

  const verifiedDocuments = documents.filter(
    (doc) => getStatus(doc) === "verified"
  ).length;

  const pendingDocuments = documents.filter(
    (doc) => getStatus(doc) === "pending"
  ).length;

  const rejectedDocuments = documents.filter(
    (doc) => getStatus(doc) === "rejected"
  ).length;

  const verificationRate = totalDocuments
    ? Math.round(
        (verifiedDocuments / totalDocuments) * 100
      )
    : 0;

  const todayUploads = documents.filter((doc) => {
    if (!doc.uploadedAt) return false;

    return (
      new Date(doc.uploadedAt).toDateString() ===
      new Date().toDateString()
    );
  }).length;

  // =========================================
  // FILTER DOCUMENTS BY STATUS
  // =========================================

  const filteredDocuments = documents.filter((doc) => {
    if (statusFilter === "all") return true;

    return getStatus(doc) === statusFilter;
  });

  // =========================================
  // NEW DOCUMENT NOTIFICATIONS
  // =========================================

  const newDocuments = documents
    .filter((doc) => {
      if (!doc.uploadedAt) return false;

      return (
        new Date(doc.uploadedAt).toDateString() ===
        new Date().toDateString()
      );
    })
    .sort(
      (a, b) =>
        new Date(b.uploadedAt) - new Date(a.uploadedAt)
    );

  const newDocumentCount = newDocuments.length;

  // =========================================
  // FILE TYPE DETECTION
  // =========================================

  const getFileType = (doc) => {
    const filePath = doc.filePath || "";

    const extension = filePath
      .split("?")[0]
      .split(".")
      .pop()
      .toLowerCase();

    if (
      ["jpg", "jpeg", "png", "webp", "gif", "bmp"].includes(
        extension
      )
    ) {
      return "image";
    }

    if (extension === "pdf") return "pdf";

    if (["doc", "docx"].includes(extension)) {
      return "word";
    }

    if (["xls", "xlsx", "csv"].includes(extension)) {
      return "excel";
    }

    if (doc.type === "farm_certificate") {
      return "certificate";
    }

    if (doc.type === "loan_agreement") {
      return "loan";
    }

    if (doc.type === "identity_proof") {
      return "identity";
    }

    return "file";
  };

  // =========================================
  // FARMER NAME
  // =========================================

  const getFarmerName = (doc) => {
    if (!doc.owner || typeof doc.owner !== "object") {
      return "Unknown Farmer";
    }

    return (
      `${doc.owner.firstName || ""} ${
        doc.owner.lastName || ""
      }`.trim() || "Unknown Farmer"
    );
  };

  // =========================================
  // DATE FORMAT
  // =========================================

  const formatDate = (date) => {
    if (!date) return "N/A";

    const value = new Date(date);

    if (Number.isNaN(value.getTime())) {
      return "N/A";
    }

    return value.toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  const formatTime = (date) => {
    if (!date) return "";

    const value = new Date(date);

    if (Number.isNaN(value.getTime())) {
      return "";
    }

    return value.toLocaleTimeString("en-IN", {
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  // =========================================
  // VERIFY DOCUMENT
  // =========================================

  const handleVerify = async (id) => {
    try {
      setVerifyingId(id);

      await API.put(`/admin/documents/${id}/verify`);

      setDocuments((previous) =>
        previous.map((doc) =>
          doc._id === id
            ? {
                ...doc,
                isVerified: true,
                isRejected: false,
                status: "verified",
              }
            : doc
        )
      );

      setOpenMenuId(null);

      toast.success("Document verified successfully!", {
        description: "The document status has been updated.",
        duration: 3000,
      });
    } catch (error) {
      console.error("Verification error:", error);

      toast.error(
        error.response?.data?.message ||
          "Verification failed"
      );
    } finally {
      setVerifyingId(null);
    }
  };

  // =========================================
  // OPEN DOCUMENT
  // =========================================

  const handleView = (doc) => {
    const url = getFileUrl(doc.filePath);

    if (!url) {
      toast.error("Document file is not available");
      return;
    }

    window.open(url, "_blank", "noopener,noreferrer");

    setOpenMenuId(null);
  };

  // =========================================
  // DOWNLOAD DOCUMENT
  // =========================================

  const handleDownload = async (doc) => {
    const url = getFileUrl(doc.filePath);

    if (!url) {
      toast.error("Document file is not available");
      setOpenMenuId(null);
      return;
    }

    const toastId = toast.loading(
      "Preparing your download..."
    );

    try {
      const response = await API.get(url, {
        responseType: "blob",
        headers: {
          Authorization: `Bearer ${getToken()}`,
        },
      });

      const blobUrl = window.URL.createObjectURL(
        new Blob([response.data])
      );

      const link = document.createElement("a");

      link.href = blobUrl;
      link.download = doc.title || "document";

      document.body.appendChild(link);
      link.click();
      link.remove();

      window.URL.revokeObjectURL(blobUrl);

      toast.success("Download started successfully!", {
        id: toastId,
        description:
          doc.title || "Your document is downloading.",
        duration: 3000,
      });

      setOpenMenuId(null);
    } catch (error) {
      console.error("Download error:", error);

      toast.error("Download failed", {
        id: toastId,
        description:
          error.response?.data?.message ||
          "Unable to download this document.",
      });
    }
  };

  // =========================================
  // COPY DOCUMENT LINK
  // =========================================

  const handleCopyLink = async (doc) => {
    const url = getFileUrl(doc.filePath);

    if (!url) {
      toast.error("Document link is not available");
      setOpenMenuId(null);
      return;
    }

    try {
      await navigator.clipboard.writeText(url);

      toast.success("Document link copied!", {
        description:
          doc.title || "Your document link is ready to paste.",
        duration: 3000,
      });
    } catch (error) {
      console.error("Copy link error:", error);

      toast.error("Unable to copy document link", {
        description:
          "Please check your browser clipboard permissions.",
      });
    }

    setOpenMenuId(null);
  };

  // =========================================
  // DOCUMENT DETAILS
  // =========================================

  const handleDetails = (doc) => {
    setSelectedDocument(doc);
    setOpenMenuId(null);
    setNotificationOpen(false);
  };

  const closeDetails = () => {
    setSelectedDocument(null);
  };

  // =========================================
  // FILE ICON COMPONENT
  // =========================================

  const FileIcon = ({ type }) => {
    if (type === "pdf") {
      return (
        <svg viewBox="0 0 48 56" className="av-file-svg">
          <path
            d="M9 2H29L42 15V52H9Z"
            fill="#F04444"
          />
          <path d="M29 2V15H42" fill="#FF9999" />
          <text
            x="25"
            y="37"
            textAnchor="middle"
            fill="white"
            fontSize="11"
            fontWeight="bold"
          >
            PDF
          </text>
        </svg>
      );
    }

    if (type === "image") {
      return (
        <svg viewBox="0 0 48 48" className="av-file-svg">
          <rect
            x="5"
            y="5"
            width="38"
            height="38"
            rx="7"
            fill="#287FE0"
          />
          <circle cx="17" cy="17" r="4" fill="white" />
          <path
            d="M8 37L20 25L27 31L33 23L41 32"
            stroke="white"
            strokeWidth="3"
            fill="none"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      );
    }

    if (type === "word") {
      return (
        <svg viewBox="0 0 48 56" className="av-file-svg">
          <path
            d="M8 2H29L42 15V52H8Z"
            fill="#2874C7"
          />
          <path d="M29 2V15H42" fill="#8BBDF2" />
          <text
            x="25"
            y="37"
            textAnchor="middle"
            fill="white"
            fontSize="13"
            fontWeight="bold"
          >
            W
          </text>
        </svg>
      );
    }

    if (type === "excel") {
      return (
        <svg viewBox="0 0 48 56" className="av-file-svg">
          <path
            d="M8 2H29L42 15V52H8Z"
            fill="#18864B"
          />
          <path d="M29 2V15H42" fill="#83C99E" />
          <text
            x="25"
            y="37"
            textAnchor="middle"
            fill="white"
            fontSize="13"
            fontWeight="bold"
          >
            X
          </text>
        </svg>
      );
    }

    const colors = {
      certificate: "#159B3D",
      loan: "#2585DF",
      identity: "#8B5CF6",
      file: "#64748B",
    };

    return (
      <svg viewBox="0 0 48 56" className="av-file-svg">
        <path
          d="M8 2H29L42 15V52H8Z"
          fill={colors[type] || colors.file}
        />
        <path
          d="M29 2V15H42"
          fill="white"
          opacity=".4"
        />
        <path
          d="M15 27H34M15 34H34M15 41H29"
          stroke="white"
          strokeWidth="2.5"
          strokeLinecap="round"
        />
      </svg>
    );
  };

  // =========================================
  // THREE DOT MENU ICONS
  // =========================================

  const MenuIcon = ({ type }) => {
    const commonProps = {
      viewBox: "0 0 24 24",
      fill: "none",
      stroke: "currentColor",
      strokeWidth: 1.8,
      strokeLinecap: "round",
      strokeLinejoin: "round",
      className: "av-menu-svg-icon",
      "aria-hidden": true,
    };

    switch (type) {
      case "details":
        return (
          <svg {...commonProps}>
            <circle cx="12" cy="12" r="9" />
            <path d="M12 11v5" />
            <path d="M12 7.5h.01" />
          </svg>
        );

      case "open":
        return (
          <svg {...commonProps}>
            <path d="M14 4h6v6" />
            <path d="M20 4l-9 9" />
            <path d="M18 13v6a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h6" />
          </svg>
        );

      case "download":
        return (
          <svg {...commonProps}>
            <path d="M12 3v12" />
            <path d="m7 10 5 5 5-5" />
            <path d="M5 17v3h14v-3" />
          </svg>
        );

      case "copy":
        return (
          <svg {...commonProps}>
            <rect x="8" y="8" width="12" height="12" rx="2" />
            <path d="M16 8V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h3" />
          </svg>
        );

      case "verify":
        return (
          <svg {...commonProps}>
            <path d="m5 12 4 4L19 6" />
            <circle cx="12" cy="12" r="9" />
          </svg>
        );

      default:
        return null;
    }
  };

  // =========================================
  // RENDER
  // =========================================

  return (
    <div className="av-reference-page">
      <Toaster
        position="top-right"
        richColors
        closeButton
        expand
        duration={3000}
        toastOptions={{
          style: {
            borderRadius: "12px",
            fontFamily: "Segoe UI, Arial, sans-serif",
            fontSize: "14px",
          },
        }}
      />

      <Navbar UserType="admin" />

      <main className="av-reference-container">

        {/* HERO BANNER */}

        <section className="av-reference-hero">
          <div className="av-reference-hero-content">
            <div className="av-folder-icon">
              <svg viewBox="0 0 64 64" fill="none">
                <path
                  d="M5 18C5 14 8 11 12 11H27L34 18H52C56 18 59 21 59 25V49C59 53 56 56 52 56H12C8 56 5 53 5 49V18Z"
                  fill="#159B3D"
                  stroke="#08772C"
                  strokeWidth="3"
                />
                <path
                  d="M5 26H59L53 49H11L5 26Z"
                  fill="#45C75D"
                />
                <path
                  d="M14 32H50"
                  stroke="#A5F3A8"
                  strokeWidth="3"
                  strokeLinecap="round"
                />
              </svg>
            </div>

            <div>
              <h1>Documents List</h1>
              <p>All your documents at one place</p>
            </div>
          </div>

          {/* NOTIFICATION BELL */}

          <div
            className="av-reference-notification-wrapper"
            ref={notificationRef}
          >
            <button
              type="button"
              className="av-reference-notification-button"
              aria-label={`${newDocumentCount} new documents`}
              aria-expanded={notificationOpen}
              onClick={() =>
                setNotificationOpen((previous) => !previous)
              }
            >
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9" />
                <path d="M10 21h4" />
              </svg>

              {newDocumentCount > 0 && (
                <span className="av-reference-notification-count">
                  {newDocumentCount > 99
                    ? "99+"
                    : newDocumentCount}
                </span>
              )}
            </button>

            {notificationOpen && (
              <div className="av-reference-notification-panel">
                <div className="av-reference-notification-header">
                  <div>
                    <h3>New Documents</h3>
                    <p>Recently uploaded documents</p>
                  </div>

                  <span className="av-reference-notification-total">
                    {newDocumentCount}
                  </span>
                </div>

                <div className="av-reference-notification-list">
                  {newDocuments.length === 0 ? (
                    <div className="av-reference-no-notifications">
                      <span>🔔</span>
                      <strong>You're all caught up!</strong>
                      <p>No new documents uploaded today.</p>
                    </div>
                  ) : (
                    newDocuments.slice(0, 10).map((doc) => (
                      <button
                        type="button"
                        className="av-reference-notification-item"
                        key={doc._id}
                        onClick={() => handleDetails(doc)}
                      >
                        <span className="av-reference-notification-file">
                          <FileIcon type={getFileType(doc)} />
                        </span>

                        <span className="av-reference-notification-text">
                          <strong>
                            {doc.title || "New Document"}
                          </strong>

                          <small>
                            {getFarmerName(doc)} ·{" "}
                            {formatDate(doc.uploadedAt)}{" "}
                            {formatTime(doc.uploadedAt)}
                          </small>
                        </span>

                        <span className="av-reference-notification-dot" />
                      </button>
                    ))
                  )}
                </div>

                <div className="av-reference-notification-footer">
                  Showing today's uploaded documents
                </div>
              </div>
            )}
          </div>

          {/* LANDSCAPE */}

          <svg
            className="av-landscape"
            viewBox="0 0 900 180"
            preserveAspectRatio="xMidYMax slice"
          >
            <circle
              cx="700"
              cy="35"
              r="34"
              fill="#FFF7B4"
              opacity=".55"
            />

            <path
              d="M0 115 Q150 45 300 105 Q460 20 620 95 Q760 35 900 85 V180 H0Z"
              fill="#A4D989"
            />

            <path
              d="M0 135 Q180 70 350 130 Q530 65 690 125 Q810 65 900 110 V180 H0Z"
              fill="#65B84B"
            />

            <path
              d="M0 157 Q180 110 350 150 Q540 100 700 145 Q820 100 900 135 V180 H0Z"
              fill="#319A3C"
            />

            <g transform="translate(690 45)">
              <rect
                x="15"
                y="42"
                width="100"
                height="65"
                rx="3"
                fill="#FFF0D4"
              />
              <path
                d="M0 48 L65 0 L130 48Z"
                fill="#B9472D"
              />
              <rect
                x="53"
                y="69"
                width="24"
                height="38"
                fill="#80512F"
              />
              <rect
                x="25"
                y="57"
                width="19"
                height="19"
                fill="#B7E7E9"
              />
              <rect
                x="88"
                y="57"
                width="19"
                height="19"
                fill="#B7E7E9"
              />
              <path
                d="M104 8V-8H117V21"
                fill="#8B573A"
              />
            </g>

            <g fill="#277D32">
              <circle cx="620" cy="110" r="17" />
              <circle cx="640" cy="100" r="22" />
              <circle cx="660" cy="112" r="16" />
            </g>
          </svg>
        </section>

        {/* STATISTICS */}

        <section className="av-reference-stats">
          <div className="av-reference-stat green-stat">
            <div className="av-reference-stat-icon">
              <svg viewBox="0 0 24 24" fill="none">
                <path d="M6 3H15L20 8V21H6V3Z" />
                <path d="M15 3V8H20M9 13H17M9 17H17" />
              </svg>
            </div>

            <div>
              <h2>{loading ? "--" : totalDocuments}</h2>
              <p>Total Docs</p>
            </div>
          </div>

          <div className="av-reference-stat blue-stat">
            <div className="av-reference-stat-icon">
              <svg viewBox="0 0 24 24" fill="none">
                <path d="M12 16V4M7 9L12 4L17 9" />
                <path d="M4 15V19H20V15" />
              </svg>
            </div>

            <div>
              <h2>{loading ? "--" : todayUploads}</h2>
              <p>Today's Uploads</p>
            </div>
          </div>

          <div className="av-reference-stat purple-stat">
            <div className="av-reference-stat-icon">
              <svg viewBox="0 0 24 24" fill="none">
                <circle cx="12" cy="12" r="10" />
                <path d="M7 12L10.5 15.5L17 8.5" />
              </svg>
            </div>

            <div>
              <h2>
                {loading ? "--" : `${verificationRate}%`}
              </h2>
              <p>Verified</p>
            </div>
          </div>

          <div className="av-reference-stat orange-stat">
            <div className="av-reference-stat-icon">
              <svg viewBox="0 0 24 24" fill="none">
                <circle cx="12" cy="12" r="10" />
                <path d="M12 6V12L16 15" />
              </svg>
            </div>

            <div>
              <h2>{loading ? "--" : pendingDocuments}</h2>
              <p>Pending</p>
            </div>
          </div>
        </section>

        {/* DOCUMENT SECTION HEADING */}

        <div className="av-reference-section-heading">
          <div>
            <h2>All Documents</h2>
            <p>Manage, review and verify farmer documents.</p>
          </div>

          <span className="av-reference-document-count">
            {filteredDocuments.length} Documents
          </span>
        </div>

        {/* STATUS FILTER */}

        <div className="av-reference-status-filter">
          <button
            type="button"
            className={statusFilter === "all" ? "active" : ""}
            onClick={() => setStatusFilter("all")}
          >
            All ({totalDocuments})
          </button>

          <button
            type="button"
            className={statusFilter === "pending" ? "active" : ""}
            onClick={() => setStatusFilter("pending")}
          >
            Pending ({pendingDocuments})
          </button>

          <button
            type="button"
            className={statusFilter === "verified" ? "active" : ""}
            onClick={() => setStatusFilter("verified")}
          >
            Verified ({verifiedDocuments})
          </button>

          <button
            type="button"
            className={statusFilter === "rejected" ? "active" : ""}
            onClick={() => setStatusFilter("rejected")}
          >
            Rejected ({rejectedDocuments})
          </button>
        </div>

        {/* DOCUMENT CARDS */}

        <section className="av-reference-document-grid">
          {loading ? (
            <div className="av-reference-message">
              Loading documents...
            </div>
          ) : filteredDocuments.length === 0 ? (
            <div className="av-reference-message">
              <span>📁</span>
              <h3>
                {statusFilter === "all"
                  ? "No documents available"
                  : `No ${statusFilter} documents`}
              </h3>
              <p>
                {statusFilter === "all"
                  ? "Uploaded farmer documents will appear here."
                  : `There are no ${statusFilter} documents available.`}
              </p>
            </div>
          ) : (
            filteredDocuments.map((doc) => {
              const fileName = doc.title || "Document";
              const fileType = getFileType(doc);
              const status = getStatus(doc);

              return (
                <article
                  className={`av-reference-document-card ${
                    openMenuId === doc._id ? "menu-open" : ""
                  }`}
                  key={doc._id}
                >
                  <div className="av-reference-card-top">
                    <div
                      className={`av-reference-file-icon ${fileType}`}
                    >
                      <FileIcon type={fileType} />
                    </div>

                    <div
                      className="av-reference-menu-wrapper"
                      ref={
                        openMenuId === doc._id
                          ? menuRef
                          : null
                      }
                    >
                      <button
                        type="button"
                        className="av-reference-menu-button"
                        aria-label="Document actions"
                        aria-expanded={openMenuId === doc._id}
                        onClick={() =>
                          setOpenMenuId(
                            openMenuId === doc._id
                              ? null
                              : doc._id
                          )
                        }
                      >
                        <span />
                        <span />
                        <span />
                      </button>

                      {openMenuId === doc._id && (
                        <div className="av-reference-dropdown">
                          <button
                            type="button"
                            onClick={() => handleDetails(doc)}
                          >
                            <span className="menu-icon">
                              <MenuIcon type="details" />
                            </span>
                            View Details
                          </button>

                          <button
                            type="button"
                            onClick={() => handleView(doc)}
                          >
                            <span className="menu-icon">
                              <MenuIcon type="open" />
                            </span>
                            Open Document
                          </button>

                          <button
                            type="button"
                            onClick={() => handleDownload(doc)}
                          >
                            <span className="menu-icon">
                              <MenuIcon type="download" />
                            </span>
                            Download
                          </button>

                          <button
                            type="button"
                            onClick={() => handleCopyLink(doc)}
                          >
                            <span className="menu-icon">
                              <MenuIcon type="copy" />
                            </span>
                            Copy Link
                          </button>

                          {status === "pending" && (
                            <button
                              type="button"
                              className="menu-verify"
                              disabled={verifyingId === doc._id}
                              onClick={() =>
                                handleVerify(doc._id)
                              }
                            >
                              <span className="menu-icon">
                                <MenuIcon type="verify" />
                              </span>
                              {verifyingId === doc._id
                                ? "Verifying..."
                                : "Verify Document"}
                            </button>
                          )}

                          {status === "verified" && (
                            <div className="av-reference-menu-note">
                              <span>✓</span> Already verified
                            </div>
                          )}

                          {status === "rejected" && (
                            <div className="av-reference-menu-note rejected-note">
                              Document rejected
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="av-reference-card-information">
                    <h3 title={fileName}>{fileName}</h3>

                    <p className="av-reference-farmer">
                      {getFarmerName(doc)}
                    </p>

                    <span
                      className={`av-reference-status ${status}`}
                    >
                      {status === "verified"
                        ? "Verified"
                        : status === "pending"
                        ? "Pending"
                        : "Rejected"}
                    </span>

                    <button
                      type="button"
                      className="av-reference-view-button"
                      onClick={() => handleDetails(doc)}
                    >
                      View Details <span>→</span>
                    </button>
                  </div>
                </article>
              );
            })
          )}
        </section>

        {/* REJECTED DOCUMENT INFORMATION */}

        {rejectedDocuments > 0 && (
          <p className="av-reference-rejected-note">
            {rejectedDocuments} document(s) rejected.
          </p>
        )}
      </main>

      {/* AGRIVAULT INFORMATION FOOTER */}

      <footer className="av-custom-footer">
        <div className="av-custom-footer-container">

          <div className="av-footer-section av-footer-about">
            <div className="av-footer-brand">
              <span className="av-footer-brand-icon">
                <svg viewBox="0 0 24 24" fill="none">
                  <path
                    d="M20 4C12 4 5 7 5 14c0 3 2 5 5 5 7 0 10-7 10-15Z"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                  <path
                    d="M3 21c3-6 7-9 13-12"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                  />
                </svg>
              </span>
              <h2>AgriVault</h2>
            </div>

            <p>
              AgriVault is a digital agricultural document
              management platform designed to help manage farmer
              records, organize important documents, and simplify
              the document verification process.
            </p>

            <span className="av-footer-tagline">
              <span>Growing Trust.</span> Securing Agriculture.
            </span>
          </div>

          <div className="av-footer-section">
            <h3>Platform Features</h3>

            <span>
              <i className="av-footer-bullet">✓</i>
              Farmer Document Management
            </span>

            <span>
              <i className="av-footer-bullet">✓</i>
              Document Upload Records
            </span>

            <span>
              <i className="av-footer-bullet">✓</i>
              Document Verification
            </span>

            <span>
              <i className="av-footer-bullet">✓</i>
              Document Downloads
            </span>

            <span>
              <i className="av-footer-bullet">✓</i>
              Upload Notifications
            </span>
          </div>

          <div className="av-footer-section">
            <h3>Document Management</h3>

            <span>Identity Proofs</span>
            <span>Farm Certificates</span>
            <span>Loan Agreements</span>
            <span>Agricultural Records</span>
            <span>Verification Status</span>
          </div>

          <div className="av-footer-section">
            <h3>Security & Administration</h3>

            <p>
              AgriVault helps administrators organize and review
              farmer documents through a centralized workspace.
              Access to documents is managed through the platform's
              authentication system.
            </p>

            <span className="av-footer-status">
              <i />
              Admin Workspace
            </span>
          </div>
        </div>

        <div className="av-footer-stat-strip">
          <div>
            <strong>{totalDocuments}</strong>
            <span>Total Documents</span>
          </div>

          <div>
            <strong>{verifiedDocuments}</strong>
            <span>Verified Records</span>
          </div>

          <div>
            <strong>{pendingDocuments}</strong>
            <span>Pending Reviews</span>
          </div>

          <div>
            <strong>{todayUploads}</strong>
            <span>Today's Uploads</span>
          </div>
        </div>

        <div className="av-footer-bottom">
          <p>
            © {new Date().getFullYear()} AgriVault. All Rights Reserved.
          </p>

          <span>
            Digital Document Management for Smarter Agriculture
          </span>

          <span className="av-footer-bottom-brand">
            Made for Agriculture <span>🌱</span>
          </span>
        </div>
      </footer>

      {/* DOCUMENT DETAILS MODAL */}

      {selectedDocument && (
        <div
          className="av-reference-modal-overlay"
          onClick={closeDetails}
        >
          <div
            className="av-reference-details-modal"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="av-reference-modal-header">
              <div>
                <h2>Document Details</h2>
                <p>
                  Document information and verification status
                </p>
              </div>

              <button
                type="button"
                className="av-reference-modal-close"
                onClick={closeDetails}
                aria-label="Close details"
              >
                ×
              </button>
            </div>

            <div className="av-reference-modal-body">
              <div className="av-reference-modal-file">
                <FileIcon
                  type={getFileType(selectedDocument)}
                />

                <div>
                  <h3>
                    {selectedDocument.title || "Document"}
                  </h3>

                  <p>{getFarmerName(selectedDocument)}</p>
                </div>
              </div>

              <div className="av-reference-detail-row">
                <span>Document Type</span>
                <strong>
                  {selectedDocument.type || "Other"}
                </strong>
              </div>

              <div className="av-reference-detail-row">
                <span>Farmer</span>
                <strong>
                  {getFarmerName(selectedDocument)}
                </strong>
              </div>

              <div className="av-reference-detail-row">
                <span>Uploaded Date</span>
                <strong>
                  {formatDate(selectedDocument.uploadedAt)}
                </strong>
              </div>

              <div className="av-reference-detail-row">
                <span>Uploaded Time</span>
                <strong>
                  {formatTime(selectedDocument.uploadedAt) || "N/A"}
                </strong>
              </div>

              <div className="av-reference-detail-row">
                <span>Status</span>
                <strong
                  className={`av-reference-status ${getStatus(
                    selectedDocument
                  )}`}
                >
                  {getStatus(selectedDocument)}
                </strong>
              </div>
            </div>

            <div className="av-reference-modal-actions">
              <button
                type="button"
                className="av-reference-modal-secondary"
                onClick={closeDetails}
              >
                Close
              </button>

              <button
                type="button"
                className="av-reference-modal-primary"
                onClick={() => handleView(selectedDocument)}
              >
                Open Document
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default GetDocuments;
