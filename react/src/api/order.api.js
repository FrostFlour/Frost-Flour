import { apiFetch } from "./client";

export const createOrder = async (items) => {
  return apiFetch("/api/orders", {
    method: "POST",
    body: { items },
  });
};

export const listMyOrders = async () => {
  return apiFetch("/api/orders/mine");
};

export const getOrderById = async (id) => {
  return apiFetch(`/api/orders/${id}`);
};

export const listAllOrders = async (status) => {
  const query = status ? `?status=${encodeURIComponent(status)}` : "";
  return apiFetch(`/api/orders${query}`);
};

export const updateOrderStatus = async (id) => {
  return apiFetch(`/api/orders/${id}/status`, { method: "PATCH" });
  };

export const cancelOrder = async (id) => {
  return apiFetch(`/api/orders/${id}/cancel`, {
    method: "PATCH",
  });
};
