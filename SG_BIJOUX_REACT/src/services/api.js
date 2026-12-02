const API_BASE_URL =
  import.meta.env.VITE_API_URL || "http://localhost:8000";

function getAuthHeaders() {
  const token = localStorage.getItem("sgbijoux_token");
  return token ? { Authorization: `Bearer ${token}` } : {};
}

async function request(path, options = {}) {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    headers: {
      "Content-Type": "application/json",
      ...getAuthHeaders(),
      ...(options.headers || {}),
    },
    ...options,
  });

  if (response.status === 204) {
    return null;
  }

  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    const message =
      typeof data.detail === "string"
        ? data.detail
        : data.message || `Error HTTP ${response.status}`;
    throw new Error(message);
  }
  return data;
}

export const api = {
  getProducts: () => request("/api/v1/productos"),

  getInventoryByProduct: (productId) =>
    request(`/api/v1/inventario?productoId=${encodeURIComponent(productId)}`),

  getCart: () => request("/api/v1/carrito"),

  addCartItem: (product_id, quantity = 1) =>
    request("/api/v1/carrito/items", {
      method: "POST",
      body: JSON.stringify({ product_id, quantity }),
    }),

  updateCartItem: (itemId, payload) =>
    request(`/api/v1/carrito/items/${itemId}`, {
      method: "PATCH",
      body: JSON.stringify(payload),
    }),

  deleteCartItem: (itemId) =>
    request(`/api/v1/carrito/items/${itemId}`, {
      method: "DELETE",
    }),

  createOrderFromCart: () =>
    request("/api/v1/pedidos", {
      method: "POST",
    }),

  upsertOrderShipping: (orderId, payload) =>
    request(`/api/v1/pedidos/${orderId}/envio`, {
      method: "PUT",
      body: JSON.stringify(payload),
    }),

  getOrderShipping: (orderId) =>
    request(`/api/v1/pedidos/${orderId}/envio`),
};