import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useStore } from "../../context/StoreContext";

const formatCOP = (value) =>
  new Intl.NumberFormat("es-CO", {
    style: "currency",
    currency: "COP",
    maximumFractionDigits: 0,
  }).format(Number(value) || 0);

export default function InventarioCarritoModule() {
  const navigate = useNavigate();
  const {
    cart,
    lastOrder,
    feedback,
    updateCartQuantity,
    toggleCartItemSelection,
    removeFromCart,
    confirmOrderFromSelected,
  } = useStore();

  const [shipping, setShipping] = useState({
    address: "",
    locality: "",
    neighborhood: "",
    additional_info: "",
  });

  const selectedItems = cart.filter((i) => i.selected);
  const subtotalCOP = selectedItems.reduce(
    (sum, item) => sum + Number(item.price) * Number(item.quantity),
    0
  );

  const handleConfirmOrder = async (e) => {
    e.preventDefault();
    const hasShipping =
      shipping.address.trim() &&
      shipping.locality.trim() &&
      shipping.neighborhood.trim();
    await confirmOrderFromSelected(hasShipping ? shipping : null);
  };

  if (cart.length === 0) {
    return (
      <div className="page-container text-center">
        <h1 className="page-title">Carrito de Compras</h1>
        <p className="page-description">Tu carrito está vacío.</p>
        {lastOrder && (
          <div className="card" style={{ maxWidth: "520px", margin: "0 auto 24px", textAlign: "left" }}>
            <h3 style={{ marginBottom: "8px" }}>Último pedido generado #{lastOrder.id}</h3>
            <p>Estado: <strong>{lastOrder.status}</strong></p>
            <p>Total: <strong>{formatCOP(lastOrder.total)}</strong></p>
          </div>
        )}
        <button
          type="button"
          className="btn-primary"
          onClick={() => navigate("/catalogo")}
        >
          Ir al Catálogo
        </button>
      </div>
    );
  }

  return (
    <div className="page-container">
      <h1 className="page-title">Carrito de Compras</h1>
      <p className="page-description">
        Selecciona los productos, ajusta cantidades según stock y confirma tu pedido
      </p>

      {feedback && (
        <div
          className="card"
          style={{
            marginBottom: "20px",
            borderColor:
              feedback.type === "error" ? "var(--danger)" : "var(--success)",
          }}
        >
          <p style={{ color: "var(--text)", fontWeight: 500 }}>{feedback.message}</p>
        </div>
      )}

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))",
          gap: "24px",
          alignItems: "start",
        }}
      >
        {/* Ítems del carrito */}
        <div style={{ display: "flex", flexDirection: "column", gap: "14px", gridColumn: "span 2" }}>
          {cart.map((item) => (
            <div
              key={item.productId}
              className="card"
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                gap: "16px",
                flexWrap: "wrap",
              }}
            >
              <div style={{ display: "flex", alignItems: "center", gap: "14px" }}>
                <input
                  type="checkbox"
                  checked={Boolean(item.selected)}
                  onChange={() => toggleCartItemSelection(item.productId)}
                  aria-label={`Seleccionar ${item.name}`}
                />
                <img
                  src={item.image}
                  alt={item.name}
                  style={{
                    width: "72px",
                    height: "72px",
                    objectFit: "cover",
                    borderRadius: "var(--radius-small)",
                  }}
                />
                <div>
                  <h3 style={{ fontSize: "var(--font-md)" }}>{item.name}</h3>
                  <p style={{ fontSize: "var(--font-sm)" }}>
                    {formatCOP(item.price)} c/u · Stock máx.: {item.stock}
                  </p>
                  <p style={{ fontSize: "var(--font-sm)", color: "var(--primary)", fontWeight: 600 }}>
                    Subtotal ítem: {formatCOP(item.price * item.quantity)}
                  </p>
                </div>
              </div>

              <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                <button
                  type="button"
                  className="btn-secondary"
                  style={{ padding: "6px 12px" }}
                  onClick={() => updateCartQuantity(item.productId, item.quantity - 1)}
                >
                  -
                </button>
                <span style={{ minWidth: "24px", textAlign: "center", fontWeight: 600 }}>
                  {item.quantity}
                </span>
                <button
                  type="button"
                  className="btn-secondary"
                  style={{ padding: "6px 12px" }}
                  onClick={() => updateCartQuantity(item.productId, item.quantity + 1)}
                >
                  +
                </button>
                <button
                  type="button"
                  className="btn-secondary"
                  style={{ padding: "6px 12px", borderColor: "var(--danger)", color: "var(--danger)" }}
                  onClick={() => removeFromCart(item.productId)}
                >
                  Eliminar
                </button>
              </div>
            </div>
          ))}
        </div>

        {/* Resumen y envío */}
        <form onSubmit={handleConfirmOrder} className="card">
          <h2 style={{ fontSize: "var(--font-xl)", marginBottom: "16px" }}>
            Resumen y Envío
          </h2>
          <p style={{ marginBottom: "8px" }}>
            Ítems seleccionados: <strong>{selectedItems.length}</strong>
          </p>
          <p style={{ fontSize: "var(--font-xl)", color: "var(--primary)", fontWeight: 600, marginBottom: "16px" }}>
            Subtotal (COP): {formatCOP(subtotalCOP)}
          </p>

          <div className="form-group">
            <label>Dirección de entrega</label>
            <input
              type="text"
              className="form-control"
              placeholder="Ej. Cra 15 # 80-20"
              value={shipping.address}
              onChange={(e) => setShipping({ ...shipping, address: e.target.value })}
            />
          </div>
          <div className="form-group">
            <label>Localidad / Ciudad</label>
            <input
              type="text"
              className="form-control"
              placeholder="Ej. Chapinero"
              value={shipping.locality}
              onChange={(e) => setShipping({ ...shipping, locality: e.target.value })}
            />
          </div>
          <div className="form-group">
            <label>Barrio</label>
            <input
              type="text"
              className="form-control"
              placeholder="Ej. El Lago"
              value={shipping.neighborhood}
              onChange={(e) => setShipping({ ...shipping, neighborhood: e.target.value })}
            />
          </div>
          <div className="form-group">
            <label>Información adicional (opcional)</label>
            <input
              type="text"
              className="form-control"
              placeholder="Apto, portería, referencias..."
              value={shipping.additional_info}
              onChange={(e) => setShipping({ ...shipping, additional_info: e.target.value })}
            />
          </div>

          <button
            type="submit"
            className="btn-primary w-100"
            disabled={selectedItems.length === 0}
          >
            Confirmar Pedido
          </button>
        </form>
      </div>
    </div>
  );
}