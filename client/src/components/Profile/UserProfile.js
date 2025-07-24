import React, { useState, useEffect } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import API from "../../API";
import Navbar from "../Navbar/Navbar";
import confetti from "canvas-confetti";

const UserProfile = () => {
  const [user, setUser] = useState(null);
  const [documents, setDocuments] = useState([]);
  const [farms, setFarms] = useState([]);
  const navigate = useNavigate();

  const handleLogout = () => {
    localStorage.removeItem("token");
    toast.success("🚪 Logged out successfully!");
    navigate("/login");
  };

  const Confettibutton = () => {
    confetti({
      particleCount: 100,
      spread: 80,
    });
  };

  const getUserInfoFields = (user) => {
    const baseFields = [
      ["📛 Full Name", `${user.firstName} ${user.lastName}`],
      ["📧 Email", user.email],
      ["📱 Mobile", user.mobileNumber],
      ["🧑‍💼 Role", user.role],
      [
        "✅ Status",
        <span style={{ color: user.isVerified ? "#90ee90" : "red" }}>
          {user.isVerified ? "✅ Verified" : "Not Verified"}
        </span>,
      ],
      ["📅 Joined", new Date(user.createdAt).toLocaleDateString()],
    ];

    if (user.role === "farmer") {
      const totalFarmSize = farms.reduce((sum, farm) => sum + Number(farm.size || 0), 0);
      return [...baseFields, ["🌾 Total Farm Size", `${totalFarmSize} acres`]];
    } else if (user.role === "investor") {
      return [...baseFields, ["💰 Total Investment", `Rs ${user.totalInvestment || 0}`]];
    } else if (user.role === "admin") {
      return [...baseFields, ["🛠️ Permissions", user.permissions?.join(", ") || "N/A"]];
    } else {
      return baseFields;
    }
  };

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const token = localStorage.getItem("token");
        if (!token) {
          navigate("/login");
          return;
        }

        const config = { headers: { Authorization: `Bearer ${token}` } };

        const [profileRes, documentsRes] = await Promise.all([
          API.get("/users/profile", config),
          API.get("/documents/my-documents", config),
        ]);

        const profile = profileRes.data;
        setUser(profile);
        setDocuments(documentsRes.data);

        if (profile.role === "investor") {
          const investmentRes = await API.get("/investments/tracking", config);
          const totalInvestment = investmentRes.data.stats?.totalInvested || 0;
          setUser((prev) => ({ ...prev, totalInvestment }));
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

  if (!user) return <div className="text-center mt-5">Loading...</div>;

  return (
    <div style={{marginTop:"100px"}} className="profile-page">
      <Navbar UserType={user.role} />
      <div className=" min-vh-100 d-flex justify-content-center align-items-center">
        <div
          className="card shadow-lg w-100"
          style={{ maxWidth: "960px", backgroundColor: "#000", color: "#fff" }}
        >
          <img
            src="https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTmmNou5MA5eWo7rOGkIOA5QT7KZetYvFRApYUzi04LafxJEY4tpc-jrqfls4fv7Bu4q0w&usqp=CAU"
            alt="Banner"
            className="card-img-top"
            style={{ height: "200px", objectFit: "cover" }}
          />
          <div className="card-body text-center">
            <div className="position-relative" style={{ marginTop: "-80px" }}>
              <img
                src={
                  user.profilePic
                    ? `http://localhost:3600/${user.profilePic}`
                    : "https://i.imgur.com/8RKXAIV.jpg"
                }
                alt="user"
                onClick={Confettibutton}
                className="rounded-circle border border-white"
                style={{
                  width: "150px",
                  height: "150px",
                  objectFit: "cover",
                  cursor: "pointer",
                }}
              />
            </div>
            <h3 className="mt-3 mb-4" style={{ color: "#00bfff" }}>
              👤 {user.firstName} {user.lastName}
            </h3>

            <div className="row justify-content-center text-start mb-4">
              <div className="col-md-10">
                {getUserInfoFields(user).map(([label, value], idx) => (
                  <div className="mb-3 row" key={idx}>
                    <div className="col-sm-4 fw-bold text-primary">{label}</div>
                    <div className="col-sm-1 text-center">:</div>
                    <div className="col-sm-7">{value}</div>
                  </div>
                ))}

                {user.role === "farmer" && (
                  <div className="mb-4 row">
                    <div className="col-sm-4 fw-bold text-primary">🗂️ Documents</div>
                    <div className="col-sm-1 text-center">:</div>
                    <div className="col-sm-7">
                      {documents.length === 0 ? (
                        <div>No documents uploaded yet.</div>
                      ) : (
                        <ul className="list-group list-group-flush">
                          {documents.map((doc) => (
                            <li
                              key={doc._id}
                              className="list-group-item bg-dark text-white d-flex justify-content-between align-items-center"
                            >
                              📄 <span className="fw-bold">{doc.title}</span>
                              <span
                                style={{
                                  color: doc.isVerified ? "#90ee90" : "#ffc107",
                                  fontWeight: "bold",
                                }}
                              >
                                {doc.isVerified ? "✅ Verified" : "⏳ Pending"}
                              </span>
                            </li>
                          ))}
                        </ul>
                      )}
                    </div>
                  </div>
                )}
              </div>
            </div>

            <div className="d-flex justify-content-between px-4 mb-2">
              {user.role === "farmer" && (
                <NavLink
                  to="/documents"
                  className="btn btn-primary"
                  style={{ height: "48px", minWidth: "180px" }}
                >
                  📤 Upload Documents
                </NavLink>
              )}

              {user.role === "investor" && (
                <NavLink
                  to="/investorTracking"
                  className="btn btn-success"
                  style={{ height: "48px", minWidth: "180px" }}
                >
                  📈 View Investments
                </NavLink>
              )}

              {user.role === "admin" && (
                <NavLink
                  to="/adminUsersDashboard"
                  className="btn btn-warning"
                  style={{ height: "48px", minWidth: "180px" }}
                >
                  🛡️ Admin Panel
                </NavLink>
              )}

              <button
                onClick={handleLogout}
                className="btn btn-danger"
                style={{ height: "48px", minWidth: "180px" }}
              >
                🚪 Logout
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default UserProfile;
