
const API_BASE_URL = "http://localhost:5000/api";

// Common API request handler
const apiRequest = async (url, options = {}) => {
  const response = await fetch(`${API_BASE_URL}${url}`, {
    headers: {
      "Content-Type": "application/json",
    },
    ...options,
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "Something went wrong");
  }

  return data;
};

// People APIs
export const getPeople = () => apiRequest("/people");

export const addPerson = (name) =>
  apiRequest("/people", {
    method: "POST",
    body: JSON.stringify({ name }),
  });

export const deletePerson = (id) =>
  apiRequest(`/people/${id}`, {
    method: "DELETE",
  });

// Expense APIs
export const getExpenses = () => apiRequest("/expenses");

export const addExpense = (expense) =>
  apiRequest("/expenses", {
    method: "POST",
    body: JSON.stringify(expense),
  });

export const updateExpense = (id, expense) =>
  apiRequest(`/expenses/${id}`, {
    method: "PUT",
    body: JSON.stringify(expense),
  });

export const deleteExpense = (id) =>
  apiRequest(`/expenses/${id}`, {
    method: "DELETE",
  });
