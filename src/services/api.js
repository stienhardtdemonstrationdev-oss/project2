import axios from "axios";

const RAW_API_BASE_URL = import.meta.env.VITE_API_BASE_URL;
const FALLBACK_PROD_API_BASE_URL = "https://backend-7er9.onrender.com/api";
const FALLBACK_DEV_API_BASE_URL = "https://backend-7er9.onrender.com/api";

const API_BASE_URL = (RAW_API_BASE_URL || (
  import.meta.env.PROD ? FALLBACK_PROD_API_BASE_URL : FALLBACK_DEV_API_BASE_URL
)).replace(/\/+$/, "");

const api = axios.create({
  baseURL: API_BASE_URL
});

function authHeader(token) {
  return token ? { Authorization: `Bearer ${token}` } : {};
}

export async function fetchHealth() {
  const response = await api.get("/health");
  return response.data;
}

export async function bootstrapAdmin(payload) {
  const response = await api.post("/auth/bootstrap-admin", payload);
  return response.data;
}

export async function login(payload) {
  const response = await api.post("/auth/login", payload);
  return response.data;
}

export async function fetchDiamonds(token) {
  const response = await api.get("/diamonds", { headers: authHeader(token) });
  return response.data;
}

export async function createDiamond(payload, token) {
  const response = await api.post("/diamonds", payload, { headers: authHeader(token) });
  return response.data;
}

export async function updateDiamondById(id, payload, token) {
  const response = await api.patch(`/diamonds/${id}`, payload, { headers: authHeader(token) });
  return response.data;
}

export async function deleteDiamondById(id, token) {
  const response = await api.delete(`/diamonds/${id}`, { headers: authHeader(token) });
  return response.data;
}

export async function uploadDiamondsExcel(file, token) {
  const formData = new FormData();
  formData.append("file", file);
  const response = await api.post("/diamonds/bulk-upload", formData, {
    headers: {
      ...authHeader(token),
      "Content-Type": "multipart/form-data"
    }
  });
  return response.data;
}

export async function fetchStaff(token) {
  const response = await api.get("/staff", { headers: authHeader(token) });
  return response.data;
}

export async function fetchStaffByEmail(email, token) {
  const encodedEmail = encodeURIComponent(email);
  const response = await api.get(`/staff/${encodedEmail}`, { headers: authHeader(token) });
  return response.data;
}

export async function createStaff(payload, token) {
  const response = await api.post("/staff", payload, { headers: authHeader(token) });
  return response.data;
}

export async function updateStaffByEmail(email, payload, token) {
  const encodedEmail = encodeURIComponent(email);
  const response = await api.patch(`/staff/${encodedEmail}`, payload, {
    headers: authHeader(token)
  });
  return response.data;
}

export async function deleteStaffByEmail(email, token) {
  const encodedEmail = encodeURIComponent(email);
  const response = await api.delete(`/staff/${encodedEmail}`, {
    headers: authHeader(token)
  });
  return response.data;
}

export async function fetchCustomers(token) {
  const response = await api.get("/customers", { headers: authHeader(token) });
  return response.data;
}

export async function createCustomer(payload, token) {
  const response = await api.post("/customers", payload, { headers: authHeader(token) });
  return response.data;
}

export async function updateCustomerById(customerId, payload, token) {
  const response = await api.patch(`/customers/${customerId}`, payload, { headers: authHeader(token) });
  return response.data;
}

export async function deleteCustomerById(customerId, token) {
  const response = await api.delete(`/customers/${customerId}`, { headers: authHeader(token) });
  return response.data;
}

export async function fetchMemos(token) {
  const response = await api.get("/memos", { headers: authHeader(token) });
  return response.data;
}

export async function createMemo(payload, token) {
  const response = await api.post("/memos", payload, { headers: authHeader(token) });
  return response.data;
}

export async function convertMemoToInvoice(memoId, token) {
  const response = await api.post(`/memos/${memoId}/convert-to-invoice`, {}, { headers: authHeader(token) });
  return response.data;
}

export async function updateMemoById(memoId, payload, token) {
  const response = await api.patch(`/memos/${memoId}`, payload, { headers: authHeader(token) });
  return response.data;
}

export async function deleteMemoById(memoId, token) {
  const response = await api.delete(`/memos/${memoId}`, { headers: authHeader(token) });
  return response.data;
}

export async function fetchInvoices(token) {
  const response = await api.get("/invoices", { headers: authHeader(token) });
  return response.data;
}

export async function createInvoice(payload, token) {
  const response = await api.post("/invoices", payload, { headers: authHeader(token) });
  return response.data;
}

export async function finalizeInvoice(invoiceId, token) {
  const response = await api.post(`/invoices/${invoiceId}/finalize`, {}, { headers: authHeader(token) });
  return response.data;
}

export async function updateInvoiceById(invoiceId, payload, token) {
  const response = await api.patch(`/invoices/${invoiceId}`, payload, { headers: authHeader(token) });
  return response.data;
}

export async function deleteInvoiceById(invoiceId, token) {
  const response = await api.delete(`/invoices/${invoiceId}`, { headers: authHeader(token) });
  return response.data;
}
