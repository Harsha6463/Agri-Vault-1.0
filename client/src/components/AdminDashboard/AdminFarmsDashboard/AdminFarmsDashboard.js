import React, { useState, useEffect } from "react";
import Navbar from "../../Navbar/Navbar";
import API from "../../../API";
import "./AdminFarmsDashboard.css";

// BACKEND URL FOR LOCAL AND DEPLOYED ENVIRONMENTS
const SERVER_URL = (
  process.env.REACT_APP_API_URL ||
  "https://agri-vault-1-0.onrender.com/api"
).replace(/\/api\/?$/, "");

// COMMON IMAGE URL FUNCTION
const getImageUrl = (imagePath) => {
  if (!imagePath) return "";

  if (
    imagePath.startsWith("http://") ||
    imagePath.startsWith("https://")
  ) {
    return imagePath;
  }

  return `${SERVER_URL}/${imagePath.replace(/^\/+/, "")}`;
};

const AdminFarmsDashboard = () => {
  const [farms, setFarms] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchFarms();
  }, []);

  const fetchFarms = async () => {
    setLoading(true);

    try {
      const response = await API.get("/admin/farms");
      setFarms(Array.isArray(response.data) ? response.data : []);
    } catch (error) {
      console.error("Error fetching farms:", error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <Navbar UserType={"admin"} />

      <div className="admin-farm-dashboard">
        <div className="farm-dashboard-content">
          <h1 className="title" style={{ marginTop: "120px" }}>
            Admin Farms Dashboard
          </h1>

          {loading ? (
            <p className="loading-text">
              <b>Loading farms...</b>
            </p>
          ) : farms.length > 0 ? (
            <div className="farm-cards-list">
              {farms.map((farm) => (
                <div key={farm._id} className="farm-item-card">

                  {farm.images?.[0] && (
                    <img
                      src={getImageUrl(farm.images[0])}
                      alt={farm.name || "Farm"}
                      className="farm-card-image"
                      onError={(e) => {
                        console.error(
                          "Farm image failed to load:",
                          e.currentTarget.src
                        );
                        e.currentTarget.style.display = "none";
                      }}
                    />
                  )}

                  <h2>
                    <b>🌾</b> {farm.name}
                  </h2>

                  <p>
                    <b>Farmer:</b>{" "}
                    {farm.farmer
                      ? `${farm.farmer.firstName} ${farm.farmer.lastName}`
                      : "No farmer assigned"}
                  </p>

                  <p>
                    <b>Location:</b> {farm.location}
                  </p>

                  <p>
                    <b>Type:</b> {farm.farmType}
                  </p>

                  <p>
                    <b>Size:</b> {farm.size} acres
                  </p>

                  <p>
                    <b>Status:</b> {farm.status}
                  </p>
                </div>
              ))}
            </div>
          ) : (
            <p className="no-farm-data">No farms found.</p>
          )}
        </div>
      </div>
    </>
  );
};

export default AdminFarmsDashboard;
