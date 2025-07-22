import React, { useState, useEffect } from "react";
import Navbar from "../Navbar/Navbar";
import API from "../../API";
import { NavLink } from "react-router-dom";
import { toast } from "react-toastify";
import "./Loans.css";

const MyLoan = () => {
  const [loans, setLoans] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedLoan, setSelectedLoan] = useState(null);

  const fetchLoans = async () => {
    setLoading(true);
    try {
      const response = await API.get("/loans/my-loans");
      setLoans(response.data);
    } catch (error) {
      toast.error("Failed to load loans");
    } finally {
      setLoading(false);
    }
  };

  const handleRepayment = async (loanId, amount, investorId) => {
    const farmerId = localStorage.getItem("farmerId");
    const confirmed = window.confirm(`Do you want to repay ₹${amount}?`);
    if (confirmed) {
      try {
        const response = await API.post(`/loans/${loanId}/repay`, {
          amount,
          fromUserId: farmerId,
          toUserId: investorId,
        });

        if (response.data?.message) {
          toast.success(response.data.message);
          fetchLoans();
        } else {
          toast.error("Unexpected response.");
        }
      } catch (err) {
        if (err.response?.data?.expectedAmount) {
          toast.error(
            `Please repay full amount: ₹${err.response.data.expectedAmount} (Overdue: ₹${err.response.data.overdueAmount})`
          );
        } else {
          toast.error("Error while repaying amount.");
        }
      }
    }
  };

  useEffect(() => {
    fetchLoans();
  }, []);

  const openModal = (loan) => {
    setSelectedLoan(loan);
    const modal = new window.bootstrap.Modal(
      document.getElementById("loanModal")
    );
    modal.show();
  };

  return (
    <>
      <Navbar UserType={"farmer"} />
      <div className="my-loans-container">
        <h1 style={{ marginTop: "30px" }} className="title">
          My Loans
        </h1>

        {loading ? (
          <p className="my-loans-loading">Loading loans...</p>
        ) : loans.length > 0 ? (
          <div className="my-loans-table-wrapper">
            <table className="my-loans-table">
              <thead>
                <tr>
                  <th>Farm Name</th>
                  <th>Loan Amount</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {loans.map((loan) => (
                  <tr key={loan._id} className="my-loans-row">
                    <td>{loan.farm.name}</td>
                    <td>₹{loan.amount.toLocaleString()}</td>
                    <td>
                      <span
                        className={`my-loans-status ${loan.status.toLowerCase()}`}
                      >
                        {loan.status === "pending" ? "⏳ Pending" : loan.status}
                      </span>
                    </td>
                    <td>
                      <button
                        className="my-loans-view-btn"
                        onClick={() => openModal(loan)}
                      >
                        Repayment Details
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="my-loans-empty">No loans found.</p>
        )}

        <NavLink to={`/issue/farmer`}>
          <button className="report-issue-btn"> ⚠️ Report an Issue?</button>
        </NavLink>
      </div>

      <div
        className="modal fade"
        id="loanModal"
        tabIndex="-1"
        aria-labelledby="loanModalLabel"
        aria-hidden="true"
      >
        <div
          className="modal-dialog modal-dialog-scrollable"
          style={{ maxWidth: "700px" }}
        >
          <div className="modal-content">
            <div className="modal-header">
              <h5 style={{color:"blue"}}
                className="modal-title fs-4  fw-bold"
                id="loanModalLabel"
              >
                {selectedLoan?.farm?.name || "Repayment Details"}
              </h5>
              <button
                type="button"
                className="btn-close"
                data-bs-dismiss="modal"
                aria-label="Close"
              ></button>
            </div>
            <div className="modal-body text-start">
              {selectedLoan && (
                <>
                  <p>
                    <strong>Loan Amount:</strong> ₹
                    {selectedLoan.amount.toLocaleString()}
                  </p>
                  <p>
                    <strong>Status:</strong>{" "}
                    <span
                      className={`my-loans-status ${selectedLoan.status.toLowerCase()}`}
                    >
                      {selectedLoan.status === "pending"
                        ? "⏳ Pending"
                        : selectedLoan.status}
                    </span>
                  </p>

                  {selectedLoan.repaymentSchedule.map((payment, index) => {
                    const dueDate = new Date(payment.dueDate);
                    const today = new Date();
                    const overdueDays = Math.max(
                      0,
                      Math.floor((today - dueDate) / (1000 * 60 * 60 * 24))
                    );
                    const baseAmount = payment.amount;
                    const penaltyBlocks = Math.ceil(baseAmount / 10000);
                    const overdueAmount =
                      overdueDays > 0 ? penaltyBlocks * 20 * overdueDays : 0;
                    const totalDue = baseAmount + overdueAmount;

                    const statusClass =
                      payment.status === "paid"
                        ? "paid"
                        : overdueDays > 0
                        ? "overdue"
                        : "pending";

                    const statusLabel =
                      payment.status === "paid"
                        ? "✅ Paid"
                        : overdueDays > 0
                        ? "⚠️ Overdue"
                        : "⏳ Pending";

                    return (
                      <li
                        key={index}
                        className="border rounded p-3 mb-3 bg-light"
                      >
                        <p>
                          <strong>Due Date:</strong>{" "}
                          {dueDate.toLocaleDateString()}
                        </p>
                        <p>
                          <strong>Base Amount:</strong> ₹
                          {baseAmount.toLocaleString()}
                        </p>
                        <p>
                          <strong>Status:</strong>{" "}
                          <span className={`my-loans-status ${statusClass}`}>
                            {statusLabel}
                          </span>
                        </p>
                        {statusClass === "overdue" && (
                          <>
                            <p>
                              <strong>Overdue Days:</strong> {overdueDays} days
                            </p>
                            <p>
                              <strong>Overdue Amount:</strong> ₹
                              {overdueAmount.toLocaleString()}
                            </p>
                            <p>
                              <strong>Total Due:</strong> ₹
                              {totalDue.toLocaleString()}
                            </p>
                          </>
                        )}
                        {payment.status === "pending" && (
                          <button
                            className="btn btn-success btn-lg mt-2 fw-bold px-4 py-2"
                            onClick={() =>
                              handleRepayment(
                                selectedLoan._id,
                                totalDue,
                                selectedLoan.investors[0]?.investor._id
                              )
                            }
                          >
                            Repay ₹{totalDue.toLocaleString()}
                          </button>
                        )}
                      </li>
                    );
                  })}
                </>
              )}
            </div>
            <div className="modal-footer">
              <button
                type="button"
                className="btn btn-secondary"
                data-bs-dismiss="modal"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default MyLoan;
