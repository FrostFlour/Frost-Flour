
import { apiFetch } from "./client";


export const createCategory = async (data) => {
  return apiFetch("/api/categories", { method: "POST", body: data });
};

export const listCategories = async () => {
  const data = await apiFetch("/api/categories");
  return data.categories; 
};


export const getCategory = (id) => apiFetch(`/api/categories/${id}`);

export const updateCategory = (id, data) =>
  apiFetch(`/api/categories/${id}`, { method: "PATCH", body: data });

export const deleteCategory = (id) =>
  apiFetch(`/api/categories/${id}`, { method: "DELETE" });
