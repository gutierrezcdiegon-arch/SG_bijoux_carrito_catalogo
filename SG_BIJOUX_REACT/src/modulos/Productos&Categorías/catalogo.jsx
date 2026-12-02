import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useStore } from "../../context/StoreContext";

const formatCOP = (value) =>
  new Intl.NumberFormat("es-CO", {
    style: "currency",
    currency: "COP",
    maximumFractionDigits: 0,
  }).format(Number(value) || 0);

export default function CatalogoModule() {
  const navigate = useNavigate();
  const { products, addToCartFromCatalog, feedback } = useStore();

  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("todas");
  const [color, setColor] = useState("todos");
  const [size, setSize] = useState("todos");
  const [sortPrice, setSortPrice] = useState("default");

  const categories = useMemo(
    () => ["todas", ...Array.from(new Set(products.map((p) => p.category).filter(Boolean)))],
    [products]
  );
  const colors = useMemo(
    () => ["todos", ...Array.from(new Set(products.map((p) => p.color).filter(Boolean)))],
    [products]
  );
  const sizes = useMemo(
    () => ["todos", ...Array.from(new Set(products.map((p) => p.size).filter(Boolean)))],
    [products]
  );

  const filteredProducts = useMemo(() => {
    const list = products.filter((p) => {
      const okSearch =
        p.name.toLowerCase().includes(search.trim().toLowerCase()) ||
        (p.sku || "").toLowerCase().includes(search.trim().toLowerCase());
      const okCat = category === "todas" || p.category === category;
      const okColor = color === "todos" || p.color === color;
      const okSize = size === "todos" || p.size === size;
      return okSearch && okCat && okColor && okSize;
    });

    if (sortPrice === "asc") return [...list].sort((a, b) => a.price - b.price);
    if (sortPrice === "desc") return [...list].sort((a, b) => b.price - a.price);
    return list;
  }, [products, search, category, color, size, sortPrice]);

  return (
    <div className="page-container">
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "12px", marginBottom: "16px" }}>
        <div>
          <h1 className="page-title">Catálogo de Joyas</h1>
          <p className="page-description" style={{ marginBottom: 0 }}>
            Accesorios artesanales en mostacilla — selecciona y agrega al carrito
          </p>
        </div>
        <button
          type="button"
          className="btn-secondary"
          onClick={() => navigate("/carrito")}
        >
          <i className="bi bi-cart3" style={{ marginRight: "8px" }} />
          Ir al Carrito
        </button>
      </div>

      {feedback && (
        <div
          className="card"
          style={{
            marginBottom: "20px",
            borderColor:
              feedback.type === "error"
                ? "var(--danger)"
                : feedback.type === "success"
                ? "var(--success)"
                : "var(--info)",
          }}
        >
          <p style={{ color: "var(--text)", fontWeight: 500 }}>{feedback.message}</p>
        </div>
      )}

      {/* Barra de filtros */}
      <div className="card" style={{ marginBottom: "24px" }}>
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))",
            gap: "12px",
          }}
        >
          <input
            type="text"
            className="form-control"
            placeholder="Buscar por nombre o SKU..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />

          <select
            className="form-control"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
          >
            {categories.map((c) => (
              <option key={c} value={c}>
                {c === "todas" ? "Todas las categorías" : c}
              </option>
            ))}
          </select>

          <select
            className="form-control"
            value={color}
            onChange={(e) => setColor(e.target.value)}
          >
            {colors.map((cl) => (
              <option key={cl} value={cl}>
                {cl === "todos" ? "Todos los colores" : cl}
              </option>
            ))}
          </select>

          <select
            className="form-control"
            value={size}
            onChange={(e) => setSize(e.target.value)}
          >
            {sizes.map((s) => (
              <option key={s} value={s}>
                {s === "todos" ? "Todos los tamaños" : s}
              </option>
            ))}
          </select>

          <select
            className="form-control"
            value={sortPrice}
            onChange={(e) => setSortPrice(e.target.value)}
          >
            <option value="default">Ordenar precio</option>
            <option value="asc">Menor a mayor</option>
            <option value="desc">Mayor a menor</option>
          </select>
        </div>
      </div>

      <p style={{ marginBottom: "16px" }}>
        Mostrando {filteredProducts.length}{" "}
        {filteredProducts.length === 1 ? "producto" : "productos"}
      </p>

      {/* Grid de productos */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fill, minmax(250px, 1fr))",
          gap: "20px",
        }}
      >
        {filteredProducts.map((product) => {
          const available = Boolean(product.isActive && product.stock > 0);
          return (
            <div key={product.id} className="card" style={{ display: "flex", flexDirection: "column", justifyContent: "space-between", gap: "12px" }}>
              <div>
                <div
                  style={{
                    aspectRatio: "1 / 1",
                    borderRadius: "var(--radius-medium)",
                    overflow: "hidden",
                    background: "var(--background)",
                    marginBottom: "12px",
                  }}
                >
                  <img
                    src={product.image}
                    alt={product.name}
                    style={{ width: "100%", height: "100%", objectFit: "cover" }}
                  />
                </div>

                <h3 style={{ fontSize: "var(--font-lg)", marginBottom: "4px" }}>
                  {product.name}
                </h3>
                <p style={{ fontSize: "var(--font-xs)", marginBottom: "8px" }}>
                  {product.category} · {product.color} · Stock: {product.stock}
                </p>
                <p style={{ fontSize: "var(--font-xl)", color: "var(--primary)", fontWeight: 600 }}>
                  {formatCOP(product.price)}
                </p>
              </div>

              <button
                type="button"
                className="btn-primary w-100"
                disabled={!available}
                onClick={() => addToCartFromCatalog(product, 1)}
                style={{ opacity: available ? 1 : 0.55 }}
              >
                {available ? "Agregar al carrito" : "Agotado"}
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
}