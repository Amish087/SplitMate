import axios from "axios";
const API = axios.create({ baseURL: "http://localhost:5000/api" });

export const getGroups = () => API.get("/groups");
export const createGroup = (data) => API.post("/groups", data);
export const getExpenses = (groupId) => API.get(`/expenses/${groupId}`);
export const addExpense = (data) => API.post("/expenses", data);
