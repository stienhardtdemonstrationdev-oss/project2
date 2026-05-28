import { useEffect, useMemo, useState } from "react";
import { Navigate, Route, Routes, useNavigate } from "react-router-dom";
import {
  bootstrapAdmin,
  convertMemoToInvoice,
  createCustomer,
  createDiamond,
  createInvoice,
  createMemo,
  createStaff,
  deleteCustomerById,
  deleteMemoById,
  deleteInvoiceById,
  deleteDiamondById,
  deleteStaffByEmail,
  fetchCustomers,
  fetchDiamonds,
  fetchHealth,
  fetchInvoices,
  fetchMemos,
  fetchStaff,
  finalizeInvoice,
  login,
  uploadDiamondsExcel,
  updateCustomerById,
  updateMemoById,
  updateInvoiceById,
  updateDiamondById,
  updateStaffByEmail
} from "./services/api";
import Navbar from "./components/Navbar";
import AuthPage from "./pages/AuthPage";
import DashboardPage from "./pages/DashboardPage";
import DiamondsPage from "./pages/DiamondsPage";
import DiamondManagePage from "./pages/DiamondManagePage";
import StaffPage from "./pages/StaffPage";
import StaffManagePage from "./pages/StaffManagePage";
import MemoPage from "./pages/MemoPage";
import InvoicePage from "./pages/InvoicePage";
import CustomersPage from "./pages/CustomersPage";
import FinalizedPage from "./pages/FinalizedPage";

function App() {
  const navigate = useNavigate();
  const [health, setHealth] = useState("Checking backend...");
  const [token, setToken] = useState(() => localStorage.getItem("token") || "");
  const [user, setUser] = useState(() => {
    const raw = localStorage.getItem("user");
    return raw ? JSON.parse(raw) : null;
  });
  const [diamonds, setDiamonds] = useState([]);
  const [staff, setStaff] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [memos, setMemos] = useState([]);
  const [invoices, setInvoices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [authMode, setAuthMode] = useState("login");
  const [authForm, setAuthForm] = useState({ name: "", email: "", password: "" });
  const [diamondForm, setDiamondForm] = useState({
    sku: "",
    shape: "",
    carat: "",
    color: "",
    clarity: "",
    price: "",
    status: "Added"
  });
  const [staffCreateForm, setStaffCreateForm] = useState({
    name: "",
    email: "",
    password: "",
    permissions: {
      diamond: true,
      customer: false,
      memo: false,
      invoice: false,
      staffManagement: false
    }
  });

  const canUseDiamondModule = useMemo(
    () => user && (user.role === "admin" || user.permissions?.diamond),
    [user]
  );
  const isAdmin = user?.role === "admin";
  const canUseCustomerModule = useMemo(
    () => user && (user.role === "admin" || user.permissions?.customer),
    [user]
  );
  const canUseMemoModule = useMemo(
    () => user && (user.role === "admin" || user.permissions?.memo),
    [user]
  );
  const canUseInvoiceModule = useMemo(
    () => user && (user.role === "admin" || user.permissions?.invoice),
    [user]
  );

  function saveSession(nextToken, nextUser) {
    setToken(nextToken);
    setUser(nextUser);
    localStorage.setItem("token", nextToken);
    localStorage.setItem("user", JSON.stringify(nextUser));
  }

  function clearSession() {
    setToken("");
    setUser(null);
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/login");
  }

  async function loadProtectedData(activeToken, activeUser) {
    setError("");
    setLoading(true);
    try {
      if (
        activeUser?.role === "admin" ||
        activeUser?.permissions?.diamond ||
        activeUser?.permissions?.memo ||
        activeUser?.permissions?.invoice
      ) {
        const list = await fetchDiamonds(activeToken);
        setDiamonds(list);
      } else {
        setDiamonds([]);
      }

      if (
        activeUser?.role === "admin" ||
        activeUser?.permissions?.customer ||
        activeUser?.permissions?.memo ||
        activeUser?.permissions?.invoice
      ) {
        const customerList = await fetchCustomers(activeToken);
        setCustomers(customerList);
      } else {
        setCustomers([]);
      }

      if (activeUser?.role === "admin" || activeUser?.permissions?.memo) {
        const memoList = await fetchMemos(activeToken);
        setMemos(memoList);
      } else {
        setMemos([]);
      }

      if (activeUser?.role === "admin" || activeUser?.permissions?.invoice) {
        const invoiceList = await fetchInvoices(activeToken);
        setInvoices(invoiceList);
      } else {
        setInvoices([]);
      }

      if (activeUser?.role === "admin") {
        const staffList = await fetchStaff(activeToken);
        setStaff(staffList);
      } else {
        setStaff([]);
      }
    } catch (err) {
      setError(err.response?.data?.message || err.message || "Failed to load protected data");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    async function loadData() {
      try {
        const healthData = await fetchHealth();
        setHealth(healthData.ok ? "Backend connected" : "Backend not healthy");
      } catch (err) {
        setError(err.message || "Failed to load data");
        setHealth("Backend not reachable");
      }
    }

    loadData();
  }, []);

  useEffect(() => {
    if (token && user) {
      loadProtectedData(token, user);
    } else {
      setLoading(false);
    }
  }, []);

  async function handleAuthSubmit(event) {
    event.preventDefault();
    setError("");
    try {
      const payload =
        authMode === "bootstrap-admin"
          ? await bootstrapAdmin(authForm)
          : await login({ email: authForm.email, password: authForm.password });
      saveSession(payload.token, payload.user);
      await loadProtectedData(payload.token, payload.user);
      navigate("/");
    } catch (err) {
      setError(err.response?.data?.message || err.message || "Authentication failed");
    }
  }

  async function handleCreateDiamond(event) {
    event.preventDefault();
    if (!token) return;
    setError("");
    try {
      await createDiamond(
        {
          ...diamondForm,
          carat: Number(diamondForm.carat),
          price: Number(diamondForm.price)
        },
        token
      );
      setDiamondForm({
        sku: "",
        shape: "",
        carat: "",
        color: "",
        clarity: "",
        price: "",
        status: "Added"
      });
      await loadProtectedData(token, user);
    } catch (err) {
      setError(err.response?.data?.message || err.message || "Failed to create diamond");
    }
  }

  async function handleBulkUploadDiamond(file) {
    if (!token || !file) return;
    setError("");
    try {
      await uploadDiamondsExcel(file, token);
      await loadProtectedData(token, user);
    } catch (err) {
      setError(err.response?.data?.message || err.message || "Failed to upload diamonds by Excel");
    }
  }

  async function handleCreateStaff(event) {
    event.preventDefault();
    setError("");
    try {
      await createStaff(staffCreateForm, token);
      setStaffCreateForm({
        name: "",
        email: "",
        password: "",
        permissions: {
          diamond: true,
          customer: false,
          memo: false,
          invoice: false,
          staffManagement: false
        }
      });
      await loadProtectedData(token, user);
    } catch (err) {
      setError(err.response?.data?.message || err.message || "Failed to create staff");
    }
  }

  async function handleUpdateStaffByEmail(email, payload) {
    setError("");
    try {
      await updateStaffByEmail(email, payload, token);
      await loadProtectedData(token, user);
    } catch (err) {
      setError(err.response?.data?.message || err.message || "Failed to update staff");
    }
  }

  async function handleDeleteStaffByEmail(email) {
    setError("");
    try {
      await deleteStaffByEmail(email, token);
      await loadProtectedData(token, user);
    } catch (err) {
      setError(err.response?.data?.message || err.message || "Failed to delete staff");
    }
  }

  async function handleUpdateDiamondById(id, payload) {
    setError("");
    try {
      await updateDiamondById(id, payload, token);
      await loadProtectedData(token, user);
    } catch (err) {
      setError(err.response?.data?.message || err.message || "Failed to update diamond");
    }
  }

  async function handleCreateCustomer(payload) {
    setError("");
    try {
      await createCustomer(payload, token);
      await loadProtectedData(token, user);
    } catch (err) {
      setError(err.response?.data?.message || err.message || "Failed to create customer");
    }
  }

  async function handleUpdateCustomerById(customerId, payload) {
    setError("");
    try {
      await updateCustomerById(customerId, payload, token);
      await loadProtectedData(token, user);
    } catch (err) {
      setError(err.response?.data?.message || err.message || "Failed to update customer");
    }
  }

  async function handleDeleteCustomerById(customerId) {
    setError("");
    try {
      await deleteCustomerById(customerId, token);
      await loadProtectedData(token, user);
    } catch (err) {
      setError(err.response?.data?.message || err.message || "Failed to delete customer");
    }
  }

  async function handleCreateMemo(payload) {
    setError("");
    try {
      await createMemo(payload, token);
      await loadProtectedData(token, user);
    } catch (err) {
      setError(err.response?.data?.message || err.message || "Failed to create memo");
    }
  }

  async function handleConvertMemo(memoId) {
    setError("");
    try {
      await convertMemoToInvoice(memoId, token);
      await loadProtectedData(token, user);
    } catch (err) {
      setError(err.response?.data?.message || err.message || "Failed to convert memo");
    }
  }

  async function handleUpdateMemoById(memoId, payload) {
    setError("");
    try {
      await updateMemoById(memoId, payload, token);
      await loadProtectedData(token, user);
    } catch (err) {
      setError(err.response?.data?.message || err.message || "Failed to update memo");
    }
  }

  async function handleDeleteMemoById(memoId) {
    setError("");
    try {
      await deleteMemoById(memoId, token);
      await loadProtectedData(token, user);
    } catch (err) {
      setError(err.response?.data?.message || err.message || "Failed to delete memo");
    }
  }

  async function handleCreateInvoice(payload) {
    setError("");
    try {
      await createInvoice(payload, token);
      await loadProtectedData(token, user);
    } catch (err) {
      setError(err.response?.data?.message || err.message || "Failed to create invoice");
    }
  }

  async function handleFinalizeInvoice(invoiceId) {
    setError("");
    try {
      await finalizeInvoice(invoiceId, token);
      await loadProtectedData(token, user);
    } catch (err) {
      setError(err.response?.data?.message || err.message || "Failed to finalize invoice");
    }
  }

  async function handleUpdateInvoiceById(invoiceId, payload) {
    setError("");
    try {
      await updateInvoiceById(invoiceId, payload, token);
      await loadProtectedData(token, user);
    } catch (err) {
      setError(err.response?.data?.message || err.message || "Failed to update invoice");
    }
  }

  async function handleDeleteInvoiceById(invoiceId) {
    setError("");
    try {
      await deleteInvoiceById(invoiceId, token);
      await loadProtectedData(token, user);
    } catch (err) {
      setError(err.response?.data?.message || err.message || "Failed to delete invoice");
    }
  }

  async function handleDeleteDiamondById(id) {
    setError("");
    try {
      await deleteDiamondById(id, token);
      await loadProtectedData(token, user);
    } catch (err) {
      setError(err.response?.data?.message || err.message || "Failed to delete diamond");
    }
  }

  function togglePermission(stateSetter, permissionKey) {
    stateSetter((prev) => ({
      ...prev,
      permissions: {
        ...prev.permissions,
        [permissionKey]: !prev.permissions[permissionKey]
      }
    }));
  }

  return (
    <>
      <Navbar user={user} onLogout={clearSession} />
      {error && <p className="error global-error">{error}</p>}
      <main className="container">
        <Routes>
          <Route
            path="/login"
            element={
              token && user ? (
                <Navigate to="/" replace />
              ) : (
                <AuthPage
                  authMode={authMode}
                  setAuthMode={setAuthMode}
                  authForm={authForm}
                  setAuthForm={setAuthForm}
                  error={error}
                  health={health}
                  onSubmit={handleAuthSubmit}
                />
              )
            }
          />
          <Route
            path="/"
            element={
              token && user ? (
                <DashboardPage user={user} health={health} diamonds={diamonds} staff={staff} memos={memos} />
              ) : (
                <Navigate to="/login" replace />
              )
            }
          />
          <Route
            path="/diamonds"
            element={
              token && user ? (
                <DiamondsPage
                  canUseDiamondModule={canUseDiamondModule}
                  diamondForm={diamondForm}
                  setDiamondForm={setDiamondForm}
                  onCreateDiamond={handleCreateDiamond}
                  onBulkUploadDiamond={handleBulkUploadDiamond}
                  loading={loading}
                />
              ) : (
                <Navigate to="/login" replace />
              )
            }
          />
          <Route
            path="/diamonds/manage"
            element={
              token && user ? (
                <DiamondManagePage
                  diamonds={diamonds}
                  loading={loading}
                  onUpdateDiamond={handleUpdateDiamondById}
                  onDeleteDiamond={handleDeleteDiamondById}
                />
              ) : (
                <Navigate to="/login" replace />
              )
            }
          />
          <Route
            path="/staff"
            element={
              token && user ? (
                <StaffPage
                  isAdmin={isAdmin}
                  staffCreateForm={staffCreateForm}
                  setStaffCreateForm={setStaffCreateForm}
                  onCreateStaff={handleCreateStaff}
                  togglePermission={togglePermission}
                />
              ) : (
                <Navigate to="/login" replace />
              )
            }
          />
          <Route
            path="/staff/manage"
            element={
              token && user ? (
                <StaffManagePage
                  isAdmin={isAdmin}
                  staff={staff}
                  onUpdateStaffByEmail={handleUpdateStaffByEmail}
                  onDeleteStaffByEmail={handleDeleteStaffByEmail}
                  togglePermission={togglePermission}
                />
              ) : (
                <Navigate to="/login" replace />
              )
            }
          />
          <Route
            path="/customers"
            element={
              token && user ? (
                <CustomersPage
                  canUseCustomerModule={canUseCustomerModule}
                  customers={customers}
                  onCreateCustomer={handleCreateCustomer}
                  onUpdateCustomer={handleUpdateCustomerById}
                  onDeleteCustomer={handleDeleteCustomerById}
                />
              ) : (
                <Navigate to="/login" replace />
              )
            }
          />
          <Route
            path="/memos"
            element={
              token && user ? (
                <MemoPage
                  canUseMemoModule={canUseMemoModule}
                  customers={customers}
                  diamonds={diamonds}
                  memos={memos}
                  onCreateMemo={handleCreateMemo}
                  onConvertMemo={handleConvertMemo}
                  onUpdateMemo={handleUpdateMemoById}
                  onDeleteMemo={handleDeleteMemoById}
                />
              ) : (
                <Navigate to="/login" replace />
              )
            }
          />
          <Route
            path="/invoices"
            element={
              token && user ? (
                <InvoicePage
                  canUseInvoiceModule={canUseInvoiceModule}
                  customers={customers}
                  diamonds={diamonds}
                  invoices={invoices}
                  onCreateInvoice={handleCreateInvoice}
                  onFinalizeInvoice={handleFinalizeInvoice}
                  onUpdateInvoice={handleUpdateInvoiceById}
                  onDeleteInvoice={handleDeleteInvoiceById}
                />
              ) : (
                <Navigate to="/login" replace />
              )
            }
          />
          <Route
            path="/finalize"
            element={
              token && user ? (
                <FinalizedPage canUseInvoiceModule={canUseInvoiceModule} invoices={invoices} />
              ) : (
                <Navigate to="/login" replace />
              )
            }
          />
          <Route path="*" element={<Navigate to={token ? "/" : "/login"} replace />} />
        </Routes>
      </main>
    </>
  );
}

export default App;
