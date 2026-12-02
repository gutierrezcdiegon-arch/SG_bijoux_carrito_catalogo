import { useMemo, useState } from "react";
import { Link, Route, Routes, useNavigate } from "react-router-dom";
import Layout from "./footer&navbar/Layout";
import { StoreProvider, useStore } from "./context/StoreContext";
import "./styles/catalogo-carrito.css";

function formatMoney(value) {
  return `$${Number(value || 0)}`;
}

function ToastNotification() {
  const { feedback, notify } = useStore();
  if (!feedback || !feedback.message) return null;

  return (
    <div
      className="sg-m2m3-toast"
      role="status"
      onClick={() => notify(null, "")}
    >
      <span
        style={{
          width: "20px",
          height: "20px",
          borderRadius: "50%",
          background: feedback.type === "error" ? "#fdecea" : "#e3f6e8",
          color: feedback.type === "error" ? "#c62828" : "#1e7e34",
          display: "inline-flex",
          alignItems: "center",
          justifyContent: "center",
          fontWeight: 700,
          fontSize: "0.8rem",
        }}
      >
        {feedback.type === "error" ? "!" : "✓"}
      </span>
      <span>{feedback.message}</span>
    </div>
  );
}

function CatalogoView() {
  const { products, addToCartFromCatalog } = useStore();

  const [query, setQuery] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("");
  const [lineFilter, setLineFilter] = useState("");
  const [colorFilter, setColorFilter] = useState("");
  const [sizeFilter, setSizeFilter] = useState("");
  const [sortBy, setSortBy] = useState("default");

  const categories = useMemo(
    () => [...new Set(products.map((p) => p.category).filter(Boolean))],
    [products]
  );
  const lines = useMemo(
    () => [...new Set(products.map((p) => p.line).filter(Boolean))],
    [products]
  );
  const colors = useMemo(
    () => [...new Set(products.map((p) => p.color).filter(Boolean))],
    [products]
  );
  const sizes = useMemo(
    () => [...new Set(products.map((p) => p.size).filter(Boolean))],
    [products]
  );

  const filteredProducts = useMemo(() => {
    const list = products.filter((item) => {
      const matchesQ =
        !query.trim() ||
        String(item.name || "").toLowerCase().includes(query.trim().toLowerCase());
      const matchesCat = !categoryFilter || item.category === categoryFilter;
      const matchesLine = !lineFilter || item.line === lineFilter;
      const matchesColor = !colorFilter || item.color === colorFilter;
      const matchesSize = !sizeFilter || item.size === sizeFilter;
      return matchesQ && matchesCat && matchesLine && matchesColor && matchesSize;
    });

    if (sortBy === "price-asc") {
      return [...list].sort((a, b) => Number(a.price) - Number(b.price));
    }
    if (sortBy === "price-desc") {
      return [...list].sort((a, b) => Number(b.price) - Number(a.price));
    }
    return list;
  }, [products, query, categoryFilter, lineFilter, colorFilter, sizeFilter, sortBy]);

  return (
    <div className="page-container">
      <h1
        className="page-title"
        style={{ fontFamily: 'Georgia, "Times New Roman", serif' }}
      >
        Catálogo de Joyas
      </h1>
      <p className="page-description">
        Explora nuestra colección completa de joyería artesanal
      </p>

      <div className="sg-m2m3-filters-bar">
        <div style={{ fontWeight: 600, fontSize: "0.95rem" }}>
          <i className="bi bi-sliders" style={{ marginRight: "8px" }} />
          Filtros
        </div>

        <div className="sg-m2m3-filters-row">
          <input
            type="text"
            className="sg-m2m3-filter-input"
            placeholder="Buscar producto po..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            style={{ minWidth: "185px" }}
          />

          <select
            className="sg-m2m3-filter-select"
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
          >
            <option value="">Todas las categorías</option>
            {categories.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>

          <select
            className="sg-m2m3-filter-select"
            value={lineFilter}
            onChange={(e) => setLineFilter(e.target.value)}
          >
            <option value="">Todas las líneas</option>
            {lines.map((ln) => (
              <option key={ln} value={ln}>
                {ln}
              </option>
            ))}
          </select>

          <select
            className="sg-m2m3-filter-select"
            value={colorFilter}
            onChange={(e) => setColorFilter(e.target.value)}
          >
            <option value="">Todos los colores</option>
            {colors.map((col) => (
              <option key={col} value={col}>
                {col}
              </option>
            ))}
          </select>

          <select
            className="sg-m2m3-filter-select"
            value={sizeFilter}
            onChange={(e) => setSizeFilter(e.target.value)}
          >
            <option value="">Todos los tamaños</option>
            {sizes.map((sz) => (
              <option key={sz} value={sz}>
                {sz}
              </option>
            ))}
          </select>

          <select
            className="sg-m2m3-filter-select"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
          >
            <option value="default">Por defecto</option>
            <option value="price-asc">Menor precio</option>
            <option value="price-desc">Mayor precio</option>
          </select>
        </div>
      </div>

      <p style={{ color: "#6e675f", fontSize: "0.9rem", marginBottom: "14px" }}>
        Mostrando {filteredProducts.length} productos
      </p>

      <div className="sg-m2m3-grid">
        {filteredProducts.map((product) => {
          const available = product.isActive && Number(product.stock) > 0;
          return (
            <article key={product.id} className="sg-m2m3-product-card">
              <img
                src={product.image}
                alt={product.name}
                className="sg-m2m3-product-img"
              />
              <div className="sg-m2m3-product-body">
                <h3 className="sg-m2m3-product-title">{product.name}</h3>

                <div className="sg-m2m3-badges">
                  {product.color && (
                    <span className="sg-m2m3-badge-color">{product.color}</span>
                  )}
                  <span className="sg-m2m3-badge-stock">
                    {available ? "Disponible" : "Agotado"}
                  </span>
                </div>

                <div className="sg-m2m3-price">{formatMoney(product.price)}</div>

                <button
                  type="button"
                  className="sg-m2m3-btn-primary"
                  disabled={!available}
                  onClick={() => addToCartFromCatalog(product, 1)}
                >
                  <i className="bi bi-cart3" />
                  Agregar al carrito
                </button>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}

function CarritoView() {
  const navigate = useNavigate();
  const {
    cart,
    updateCartQuantity,
    toggleCartItemSelection,
    removeFromCart,
    confirmOrderFromSelected,
  } = useStore();

  const selectedItems = cart.filter((item) => item.selected);
  const selectedCount = selectedItems.length;
  const totalUnits = selectedItems.reduce(
    (sum, item) => sum + Number(item.quantity || 0),
    0
  );
  const subtotal = selectedItems.reduce(
    (sum, item) => sum + Number(item.price || 0) * Number(item.quantity || 0),
    0
  );

  const handleContinue = async () => {
    if (selectedItems.length === 0) return;
    const order = await confirmOrderFromSelected();
    if (order) {
      navigate("/pago");
    }
  };

  if (cart.length === 0) {
    return (
      <div className="page-container">
        <div className="sg-m2m3-empty-cart">
          <div className="sg-m2m3-empty-icon">
            <i className="bi bi-bag" />
          </div>
          <h2
            style={{
              fontFamily: 'Georgia, "Times New Roman", serif',
              fontSize: "1.65rem",
              margin: "0 0 8px",
            }}
          >
            Tu carrito está vacío
          </h2>
          <p style={{ color: "#6e675f", margin: "0 0 22px" }}>
            Agrega productos a tu carrito para continuar con tu compra
          </p>
          <Link
            to="/catalogo"
            className="sg-m2m3-btn-primary"
            style={{ width: "auto", padding: "11px 24px" }}
          >
            Explorar Productos
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="page-container">
      <h1
        className="page-title"
        style={{ fontFamily: 'Georgia, "Times New Roman", serif' }}
      >
        Carrito de Compras
      </h1>

      <div className="sg-m2m3-cart-layout">
        <div style={{ display: "flex", flexDirection: "column", gap: "14px" }}>
          {cart.map((item) => (
            <div
              key={item.productId}
              className="sg-m2m3-panel"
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
                  style={{ width: "16px", height: "16px", accentColor: "#b55a30" }}
                />
                <img
                  src={item.image}
                  alt={item.name}
                  style={{
                    width: "76px",
                    height: "76px",
                    objectFit: "cover",
                    borderRadius: "10px",
                  }}
                />
                <div>
                  <div
                    style={{
                      fontFamily: 'Georgia, "Times New Roman", serif',
                      fontSize: "1.05rem",
                      fontWeight: 600,
                    }}
                  >
                    {item.name}
                  </div>
                  <div style={{ color: "#6e675f", fontSize: "0.85rem" }}>
                    Color: {item.color}
                  </div>
                  <div
                    style={{
                      color: "#b55a30",
                      fontWeight: 600,
                      marginTop: "4px",
                    }}
                  >
                    {formatMoney(item.price)}
                  </div>
                </div>
              </div>

              <div style={{ display: "flex", alignItems: "center", gap: "14px" }}>
                <div className="sg-m2m3-qty-box">
                  <button
                    type="button"
                    onClick={() =>
                      updateCartQuantity(item.productId, Number(item.quantity) - 1)
                    }
                    disabled={Number(item.quantity) <= 1}
                  >
                    −
                  </button>
                  <span>{item.quantity}</span>
                  <button
                    type="button"
                    onClick={() =>
                      updateCartQuantity(item.productId, Number(item.quantity) + 1)
                    }
                  >
                    +
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => removeFromCart(item.productId)}
                  aria-label="Eliminar producto"
                  style={{
                    background: "transparent",
                    border: "none",
                    color: "#6e675f",
                    cursor: "pointer",
                    fontSize: "1rem",
                  }}
                >
                  <i className="bi bi-trash3" />
                </button>
              </div>
            </div>
          ))}
        </div>

        <aside className="sg-m2m3-panel">
          <h2
            style={{
              fontFamily: 'Georgia, "Times New Roman", serif',
              fontSize: "1.3rem",
              marginTop: 0,
            }}
          >
            Resumen del pedido
          </h2>

          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              marginBottom: "10px",
              fontSize: "0.92rem",
            }}
          >
            <span style={{ color: "#6e675f" }}>Productos seleccionados:</span>
            <strong>{selectedCount}</strong>
          </div>

          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              paddingBottom: "12px",
              borderBottom: "1px solid #e6dfd3",
              marginBottom: "12px",
              fontSize: "0.92rem",
            }}
          >
            <span style={{ color: "#6e675f" }}>Cantidad total:</span>
            <strong>{totalUnits}</strong>
          </div>

          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              marginBottom: "10px",
              fontSize: "0.95rem",
            }}
          >
            <span>Subtotal:</span>
            <strong>{formatMoney(subtotal)}</strong>
          </div>

          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              gap: "12px",
              fontSize: "0.85rem",
              color: "#6e675f",
            }}
          >
            <span>Envío:</span>
            <span style={{ textAlign: "right" }}>
              Calculado al pagar según la dirección de entrega
            </span>
          </div>

          <div className="sg-m2m3-summary-highlight">
            <span style={{ fontWeight: 600 }}>Total:</span>
            <span
              style={{
                fontFamily: 'Georgia, "Times New Roman", serif',
                color: "#b55a30",
                fontSize: "1.25rem",
                fontWeight: 700,
              }}
            >
              {formatMoney(subtotal)}
            </span>
          </div>

          <button
            type="button"
            className="sg-m2m3-btn-primary"
            disabled={selectedCount === 0}
            onClick={handleContinue}
          >
            Continuar Compra
          </button>

          <p
            style={{
              textAlign: "center",
              color: "#6e675f",
              fontSize: "0.78rem",
              margin: "10px 0 0",
            }}
          >
            El pago se realiza inmediatamente al confirmar la compra.
          </p>
        </aside>
      </div>
    </div>
  );
}

function PagoView() {
  const { lastOrder, notify } = useStore();
  const [method, setMethod] = useState("Nequi");
  const [reference, setReference] = useState("");
  const [paidOrder, setPaidOrder] = useState(null);

  const orderData = paidOrder || lastOrder;
  const orderNumber = orderData?.id ? `#${orderData.id}` : "#1796185719927";
  const orderItems = orderData?.items || [];
  const totalAmount = orderData?.total ?? 0;

  if (!orderData && !paidOrder) {
    return (
      <div className="page-container">
        <div className="sg-m2m3-panel" style={{ textAlign: "center" }}>
          <h2 style={{ fontFamily: 'Georgia, "Times New Roman", serif' }}>
            Realizar Pago
          </h2>
          <p style={{ color: "#6e675f" }}>
            Aún no has confirmado un pedido desde el carrito.
          </p>
          <Link
            to="/carrito"
            className="sg-m2m3-btn-primary"
            style={{ width: "auto", padding: "10px 20px" }}
          >
            Ir al carrito
          </Link>
        </div>
      </div>
    );
  }

  if (paidOrder) {
    const formattedDate = new Date().toLocaleDateString("es-CO", {
      day: "numeric",
      month: "long",
      year: "numeric",
    });

    return (
      <div className="page-container" style={{ maxWidth: "760px" }}>
        <div style={{ textAlign: "center", marginBottom: "24px" }}>
          <div
            style={{
              width: "56px",
              height: "56px",
              borderRadius: "50%",
              background: "#e3f6e8",
              color: "#1e7e34",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              margin: "0 auto 14px",
              fontSize: "1.6rem",
            }}
          >
            ✓
          </div>
          <h1
            className="page-title"
            style={{ fontFamily: 'Georgia, "Times New Roman", serif' }}
          >
            ¡Pago Confirmado!
          </h1>
          <p className="page-description">
            Tu pedido está siendo preparado para el envío
          </p>
        </div>

        <div className="sg-m2m3-panel">
          <h2
            style={{
              fontFamily: 'Georgia, "Times New Roman", serif',
              fontSize: "1.25rem",
              marginTop: 0,
            }}
          >
            Comprobante de Compra
          </h2>

          <div className="sg-m2m3-receipt-grid">
            <div className="sg-m2m3-receipt-box">
              <div style={{ color: "#6e675f", fontSize: "0.82rem" }}>
                Número de Pedido
              </div>
              <div style={{ fontWeight: 600, marginTop: "4px" }}>{orderNumber}</div>
            </div>

            <div className="sg-m2m3-receipt-box">
              <div style={{ color: "#6e675f", fontSize: "0.82rem" }}>
                Fecha
              </div>
              <div style={{ fontWeight: 600, marginTop: "4px" }}>{formattedDate}</div>
            </div>

            <div className="sg-m2m3-receipt-box">
              <div style={{ color: "#6e675f", fontSize: "0.82rem" }}>
                Estado
              </div>
              <div style={{ fontWeight: 600, marginTop: "4px" }}>Pagado</div>
            </div>

            <div className="sg-m2m3-receipt-box">
              <div style={{ color: "#6e675f", fontSize: "0.82rem" }}>
                Total Pagado
              </div>
              <div
                style={{
                  fontFamily: 'Georgia, "Times New Roman", serif',
                  color: "#b55a30",
                  fontWeight: 700,
                  fontSize: "1.15rem",
                  marginTop: "4px",
                }}
              >
                {formatMoney(paidOrder.total)}
              </div>
            </div>
          </div>

          <h3
            style={{
              fontFamily: 'Georgia, "Times New Roman", serif',
              fontSize: "1.1rem",
            }}
          >
            Productos
          </h3>

          {(paidOrder.items || []).map((item, idx) => (
            <div
              key={`${item.productId || idx}-${idx}`}
              style={{
                background: "#f9f5ee",
                borderRadius: "10px",
                padding: "12px 16px",
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                marginBottom: "10px",
              }}
            >
              <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
                {item.image && (
                  <img
                    src={item.image}
                    alt={item.name}
                    style={{
                      width: "48px",
                      height: "48px",
                      objectFit: "cover",
                      borderRadius: "8px",
                    }}
                  />
                )}
                <div>
                  <div style={{ fontWeight: 600 }}>{item.name}</div>
                  <div style={{ color: "#6e675f", fontSize: "0.82rem" }}>
                    Cantidad: {item.quantity} • {formatMoney(item.price)} c/u
                  </div>
                </div>
              </div>
              <div style={{ color: "#b55a30", fontWeight: 600 }}>
                {formatMoney(Number(item.price) * Number(item.quantity))}
              </div>
            </div>
          ))}

          <div
            style={{
              borderTop: "1px solid #e6dfd3",
              paddingTop: "14px",
              marginTop: "14px",
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
            }}
          >
            <span style={{ fontWeight: 600 }}>Total:</span>
            <span
              style={{
                fontFamily: 'Georgia, "Times New Roman", serif',
                color: "#b55a30",
                fontSize: "1.3rem",
                fontWeight: 700,
              }}
            >
              {formatMoney(paidOrder.total)}
            </span>
          </div>
        </div>

        <div style={{ display: "flex", gap: "14px", marginTop: "20px" }}>
          <Link to="/catalogo" className="sg-m2m3-btn-primary" style={{ flex: 1 }}>
            Seguir Comprando
          </Link>
          <Link to="/mis-pedidos" className="sg-m2m3-btn-outline" style={{ flex: 1 }}>
            <i className="bi bi-box-seam" />
            Ver Todos mis Pedidos
          </Link>
        </div>
      </div>
    );
  }

  const totalUnits = orderItems.reduce(
    (sum, item) => sum + Number(item.quantity || 0),
    0
  );

  return (
    <div className="page-container" style={{ maxWidth: "760px" }}>
      <h1
        className="page-title"
        style={{
          fontFamily: 'Georgia, "Times New Roman", serif',
          textAlign: "center",
        }}
      >
        Realizar Pago
      </h1>

      <div className="sg-m2m3-panel">
        <h2
          style={{
            fontFamily: 'Georgia, "Times New Roman", serif',
            fontSize: "1.25rem",
            marginTop: 0,
          }}
        >
          Resumen del Pedido
        </h2>

        <div
          style={{
            background: "#f9f5ee",
            borderRadius: "10px",
            padding: "16px",
            marginBottom: "22px",
          }}
        >
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              marginBottom: "8px",
              fontSize: "0.92rem",
            }}
          >
            <span style={{ color: "#6e675f" }}>Pedido:</span>
            <span>{orderNumber}</span>
          </div>
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              paddingBottom: "12px",
              borderBottom: "1px solid #e6dfd3",
              marginBottom: "12px",
              fontSize: "0.92rem",
            }}
          >
            <span style={{ color: "#6e675f" }}>Productos:</span>
            <span>{totalUnits}</span>
          </div>
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
            }}
          >
            <span style={{ fontWeight: 600 }}>Total a pagar:</span>
            <span
              style={{
                fontFamily: 'Georgia, "Times New Roman", serif',
                color: "#b55a30",
                fontSize: "1.25rem",
                fontWeight: 700,
              }}
            >
              {formatMoney(totalAmount)}
            </span>
          </div>
        </div>

        <h2
          style={{
            fontFamily: 'Georgia, "Times New Roman", serif',
            fontSize: "1.25rem",
          }}
        >
          Método de Pago
        </h2>

        <select
          value={method}
          onChange={(e) => setMethod(e.target.value)}
          style={{
            width: "100%",
            padding: "11px 14px",
            borderRadius: "8px",
            border: "1px solid #e6dfd3",
            marginBottom: "16px",
            background: "#ffffff",
          }}
        >
          <option value="Nequi">Nequi</option>
          <option value="Daviplata">Daviplata</option>
          <option value="Bancolombia">Bancolombia</option>
        </select>

        <div
          style={{
            background: "#f9f5ee",
            borderRadius: "10px",
            padding: "16px",
            marginBottom: "18px",
          }}
        >
          <div style={{ fontWeight: 600, marginBottom: "4px" }}>
            <i className="bi bi-credit-card" style={{ marginRight: "8px" }} />
            Transferencia Bancaria
          </div>
          <div style={{ color: "#6e675f", fontSize: "0.85rem", marginBottom: "12px" }}>
            Realiza tu transferencia a la siguiente cuenta ({method}):
          </div>
          <div style={{ fontSize: "0.88rem", lineHeight: 1.7 }}>
            <div style={{ display: "flex", justifyContent: "space-between" }}>
              <span style={{ color: "#6e675f" }}>Banco:</span>
              <span>Banco Nacional</span>
            </div>
            <div style={{ display: "flex", justifyContent: "space-between" }}>
              <span style={{ color: "#6e675f" }}>Cuenta:</span>
              <span>1234-5678-9012-3456</span>
            </div>
            <div style={{ display: "flex", justifyContent: "space-between" }}>
              <span style={{ color: "#6e675f" }}>Titular:</span>
              <span>SG Bijoux S.L.</span>
            </div>
            <div style={{ display: "flex", justifyContent: "space-between" }}>
              <span style={{ color: "#6e675f" }}>Concepto:</span>
              <span>Pedido {orderNumber}</span>
            </div>
          </div>
        </div>

        <label
          style={{
            display: "block",
            fontWeight: 600,
            fontSize: "0.9rem",
            marginBottom: "8px",
          }}
        >
          Referencia o comprobante de pago
        </label>
        <textarea
          rows={3}
          value={reference}
          onChange={(e) => setReference(e.target.value)}
          placeholder="Ingresa el número de referencia de tu transferencia o pago..."
          style={{
            width: "100%",
            borderRadius: "10px",
            border: "1px solid #e6dfd3",
            padding: "12px",
            resize: "vertical",
            marginBottom: "6px",
          }}
        />
        <div style={{ color: "#6e675f", fontSize: "0.78rem", marginBottom: "18px" }}>
          Este dato nos ayudará a verificar tu pago más rápido
        </div>

        <div
          style={{
            background: "#fffbe6",
            border: "1px solid #f7d774",
            borderRadius: "10px",
            padding: "12px 16px",
            fontSize: "0.88rem",
            marginBottom: "18px",
          }}
        >
          ⚠ Una vez realizado el pago, el pedido no podrá ser cancelado.
        </div>

        <button
          type="button"
          className="sg-m2m3-btn-primary"
          onClick={() => {
            setPaidOrder({
              ...orderData,
              paymentMethod: method,
              paymentReference: reference,
            });
            notify("success", "Pago registrado exitosamente");
          }}
        >
          <i className="bi bi-check-circle" />
          Confirmar Pago
        </button>

        <p
          style={{
            textAlign: "center",
            color: "#6e675f",
            fontSize: "0.78rem",
            margin: "12px 0 0",
          }}
        >
          Al confirmar, recibirás una notificación cuando tu pedido sea enviado
        </p>
      </div>
    </div>
  );
}

function PaginaBase({ titulo }) {
  return (
    <div className="page-container">
      <h1 className="page-title">{titulo}</h1>
      <p className="page-description">Módulo en proceso de desarrollo.</p>

      <div className="card">
        <p>Aquí se desarrollará el contenido de esta sección.</p>
      </div>
    </div>
  );
}

function App() {
  return (
    <StoreProvider>
      <ToastNotification />
      <Routes>
        <Route element={<Layout />}>
          <Route path="/" element={<PaginaBase titulo="Inicio" />} />
          <Route path="/catalogo" element={<CatalogoView />} />
          <Route path="/nosotros" element={<PaginaBase titulo="Sobre Nosotros" />} />

          <Route path="/login" element={<PaginaBase titulo="Iniciar Sesión" />} />
          <Route path="/registro" element={<PaginaBase titulo="Registro" />} />

          <Route path="/usuarios" element={<PaginaBase titulo="Gestión de Usuarios" />} />
          <Route path="/inventario" element={<PaginaBase titulo="Inventario" />} />
          <Route path="/reportes" element={<PaginaBase titulo="Reportes" />} />

          <Route path="/pedidos" element={<PaginaBase titulo="Gestión de Pedidos" />} />
          <Route path="/devoluciones" element={<PaginaBase titulo="Devoluciones" />} />
          <Route path="/pqrs" element={<PaginaBase titulo="PQRS" />} />

          <Route path="/perfil" element={<PaginaBase titulo="Mi Perfil" />} />
          <Route path="/carrito" element={<CarritoView />} />
          <Route path="/pago" element={<PagoView />} />
          <Route path="/mis-pedidos" element={<PaginaBase titulo="Mis Pedidos" />} />
          <Route path="/notificaciones" element={<PaginaBase titulo="Notificaciones" />} />
          <Route path="/historial" element={<PaginaBase titulo="Historial de Compras" />} />

          <Route path="*" element={<PaginaBase titulo="Página no encontrada" />} />
        </Route>
      </Routes>
    </StoreProvider>
  );
}

export default App;