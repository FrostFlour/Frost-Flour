
import { apiFetch } from "./client";


export const createProduct = async (formData) => {
  return apiFetch("/api/products", { method: "POST", body: formData });
};


export const listAllProducts = async () => {
  const data = await apiFetch("/api/products/all");
  return data.products;
};


export const getProduct = (id) => apiFetch(`/api/products/${id}`);


export const updateProduct = (id, formData) =>
  apiFetch(`/api/products/${id}`, { method: "PATCH", body: formData });


export const archiveProduct = (id) =>
  apiFetch(`/api/products/${id}/archive`, { method: "PATCH" });


export const restoreProduct = (id) =>
  apiFetch(`/api/products/${id}/restore`, { method: "PATCH" });
