
import axios from "axios";

const API = axios.create({
  baseURL: "https://spliteasy-backend-45bi.onrender.com/api",
});

// Attach JWT token to every request
API.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");

  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  return config;
});

// Handle authentication errors
API.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem("token");
      localStorage.removeItem("user");

      if (window.location.pathname !== "/") {
        window.location.href = "/";
      }
    }

    return Promise.reject(error);
  }
);

// ================================
// AUTHENTICATION APIs
// ================================

export const registerUser = (userData) =>
  API.post("/auth/register", userData);

export const loginUser = (userData) =>
  API.post("/auth/login", userData);

export const getCurrentUser = () =>
  API.get("/auth/me");

// ================================
// GROUP APIs
// ================================

export const getGroups = () =>
  API.get("/groups");

export const createGroup = (groupData) =>
  API.post("/groups", groupData);

export const deleteGroup = (groupId) =>
  API.delete(`/groups/${groupId}`);

// Add member
export const addGroupMember = (groupId, name) =>
  API.post(`/groups/${groupId}/members`, { name });

// Remove member
export const removeGroupMember = (groupId, name) =>
  API.delete(`/groups/${groupId}/members`, {
    data: { name },
  });

// ================================
// EXPENSE APIs
// ================================

export const getExpenses = (groupId) =>
  API.get(`/groups/${groupId}/expenses`);

export const addExpense = (groupId, expenseData) =>
  API.post(`/groups/${groupId}/expenses`, expenseData);

export const updateExpense = (
  groupId,
  expenseId,
  expenseData
) =>
  API.put(
    `/groups/${groupId}/expenses/${expenseId}`,
    expenseData
  );

export const deleteExpense = (groupId, expenseId) =>
  API.delete(`/groups/${groupId}/expenses/${expenseId}`);

// ================================
// SETTLEMENT APIs - WEEK 4
// ================================

export const getSettlements = (groupId) =>
  API.get(`/groups/${groupId}/settlements`);

export default API;
