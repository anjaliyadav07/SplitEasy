
import axios from "axios";

const API = axios.create({
  baseURL: "https://spliteasy-backend-45bi.onrender.com/api",
});

// Automatically attach JWT token to every request
API.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");

  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  return config;
});

// Automatically log out when token is invalid or expired
API.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem("token");
      localStorage.removeItem("user");
      window.location.href = "/";
    }

    return Promise.reject(error);
  }
);

// Authentication APIs
export const registerUser = (userData) =>
  API.post("/auth/register", userData);

export const loginUser = (userData) =>
  API.post("/auth/login", userData);

export const getCurrentUser = () =>
  API.get("/auth/me");

// Group APIs
export const getGroups = () =>
  API.get("/groups");

export const createGroup = (groupData) =>
  API.post("/groups", groupData);

export const deleteGroup = (groupId) =>
  API.delete(`/groups/${groupId}`);

// Expense APIs
export const getExpenses = (groupId) =>
  API.get(`/groups/${groupId}/expenses`);

export const addExpense = (groupId, expenseData) =>
  API.post(`/groups/${groupId}/expenses`, expenseData);

export const updateExpense = (groupId, expenseId, expenseData) =>
  API.put(`/groups/${groupId}/expenses/${expenseId}`, expenseData);

export const deleteExpense = (groupId, expenseId) =>
  API.delete(`/groups/${groupId}/expenses/${expenseId}`);

export default API;
