
import { BrowserRouter, Route, Routes } from "react-router-dom";
import "./App.css";

import { Toaster } from "sonner";

// Authentication
import Register from "./components/Auth/Register";
import Login from "./components/Auth/Login";

// Home and Investor
import HomePage from "./components/HomePage/HomePage";
import InvestorFeed from "./components/InvestorFeed/InvestorFeed";
import InvestorPanel from "./components/InvestorDashboard/InvestorPanel";
import InvestorTracking from "./components/Tracking/InvestorTracking";

// Farmer
import FarmerDashboard from "./components/FarmerDashboard/FarmerDashboard/FarmerDashboard";
import AddFarm from "./components/FarmerDashboard/AddFarm/AddFarm";
import LoanRequest from "./components/FarmerDashboard/LoanRequest/LoanRequest";
import MyLoan from "./components/Myloans/MyLoan";

// Issues
import Issue from "./components/IssuePage/Issue";
import UserIssues from "./components/UserIssues/UserIssues";

// Admin
import AdminUsersDashboard from "./components/AdminDashboard/AdminUsersDashboard/AdminUsersDashboard";
import AdminLoansDashboard from "./components/AdminDashboard/AdminLoansDashboard/AdminLoansDashboard";
import AdminFarmsDashboard from "./components/AdminDashboard/AdminFarmsDashboard/AdminFarmsDashboard";
import AdminIssuesDashboard from "./components/AdminDashboard/AdminIssuesDashboard/AdminIssuesDashboard";
import GetDocuments from "./components/AdminDashboard/AdminDocuments/GetDocumets";
import AdminVerifyInvestments from "./components/AdminDashboard/VerifyInvestments/AdminVerifyInvestments";

// Transactions and Analytics
import UserTransactions from "./components/UserTransactions/UserTransaction";
import Analytics from "./components/Analytics/Analytics";

// Documents
import DocumentsUpload from "./components/Documents/DocumentsUpload";
import MyDocuments from "./components/Documents/MyDocuments";

// Profile and Contact
import UserProfile from "./components/Profile/UserProfile";
import ContactUs from "./components/ContactUs";

function App() {
  return (
    <div className="App">

      {/* GLOBAL SONNER NOTIFICATIONS */}
      <Toaster
        position="top-right"
        richColors
        closeButton
        duration={3500}
        expand={true}
        visibleToasts={4}
        toastOptions={{
          style: {
            fontSize: "15px",
            fontWeight: 600,
            borderRadius: "12px",
          },
        }}
      />

      <BrowserRouter>
        <Routes>

          {/* Authentication */}
          <Route path="/" element={<HomePage />} />
          <Route path="/register" element={<Register />} />
          <Route path="/login" element={<Login />} />

          {/* Investor */}
          <Route path="/investorFeed" element={<InvestorFeed />} />
          <Route path="/investorDashboard" element={<InvestorPanel />} />
          <Route path="/investorTracking" element={<InvestorTracking />} />

          {/* Farmer */}
          <Route path="/farmerDashboard" element={<FarmerDashboard />} />
          <Route path="/addFarm" element={<AddFarm />} />
          <Route path="/loanRequest/:farmId" element={<LoanRequest />} />
          <Route path="/my-loans" element={<MyLoan />} />

          {/* Documents */}
          <Route path="/document-upload" element={<DocumentsUpload />} />
          <Route path="/my-documents" element={<MyDocuments />} />

          {/* Issues */}
          <Route path="/userissues" element={<UserIssues />} />
          <Route path="/issue/:userType" element={<Issue />} />

          {/* Transactions and Analytics */}
          <Route path="/userTransactions" element={<UserTransactions />} />
          <Route path="/Analytics" element={<Analytics />} />

          {/* Profile */}
          <Route path="/profile" element={<UserProfile />} />
          <Route path="/contactus" element={<ContactUs />} />

          {/* Admin */}
          <Route path="/userDocuments" element={<GetDocuments />} />
          <Route
            path="/adminUsersDashboard"
            element={<AdminUsersDashboard />}
          />
          <Route
            path="/adminLoansDashboard"
            element={<AdminLoansDashboard />}
          />
          <Route
            path="/adminFarmsDashboard"
            element={<AdminFarmsDashboard />}
          />
          <Route
            path="/adminIssuesDashboard"
            element={<AdminIssuesDashboard />}
          />
          <Route
            path="/verifyInvestments"
            element={<AdminVerifyInvestments />}
          />

        </Routes>
      </BrowserRouter>

    </div>
  );
}

export default App;
