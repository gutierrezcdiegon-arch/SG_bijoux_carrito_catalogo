import React, { createContext, useContext, useState, useEffect } from "react";
import { api } from "../services/api";

const INITIAL_PRODUCTS = [
  {
    id: 1,
    sku: "PRD-1",
    name: "Collar Sol Naciente",
    price: 35000,
    category: "collares",
    color: "Dorado",
    size: "Único",
    image: "/img/productos/collares/RosaRoja2.png",
    description: "Collar artesanal de la colección dorada.",
    stock: 15,
    isActive: true,
  },
  {
    id: 2,
    sku: "PRD-2",
    name: "Pulsera Hilos de Plata",
    price: 45000,
    category: "pulseras",
    color: "Plateado",
    size: "Único",
    image: "/img/productos/pulseras/PulseraElegante.png",
    description: "Pulsera artesanal de la colección plateada.",
    stock: 20,
    isActive: true,
  },
  {
    id: 3,
    sku: "PRD-3",
    name: "Anillo Minimalista Círculo",
    price: 22000,
    category: "anillos",
    color: "Negro",
    size: "Único",
    image: "/img/productos/aretes/RosaRoja1.png",
    description: "Anillo minimalista hecho a mano.",
    stock: 30,
    isActive: true,
  },
  {
    id: 4,
    sku: "PRD-4",
    name: "Aretes Cascada Dorada",
    price: 60000,
    category: "aros y aretes",
    color: "Dorado",
    size: "Grande",
    image: "/img/productos/aretes/Colibris.png",
    description: "Aretes largos en tono dorado.",
    stock: 10,
    isActive: true,
  },
  {
    id: 5,
    sku: "PRD-5",
    name: "Collar Gota de Rocío",
    price: 28000,
    category: "collares",
    color: "Plateado",
    size: "Pequeño",
    image: "/img/productos/collares/RosaAmarilla2.png",
    description: "Collar delicado en tono plateado.",
    stock: 25,
    isActive: true,
  },
  {
    id: 6,
    sku: "PRD-6",
    name: "Pulsera Infinito Brillante",
    price: 55000,
    category: "pulseras",
    color: "Dorado",
    size: "Único",
    image: "/img/productos/pulseras/PulseraElegante.png",
    description: "Pulsera artesanal con acabado brillante.",
    stock: 12,
    isActive: true,
  },
  {
    id: 7,
    sku: "PRD-7",
    name: "Anillo Ajustable Geométrico",
    price: 18000,
    category: "anillos",
    color: "Plateado",
    size: "Ajustable",
    image: "/img/productos/aretes/RosaAmarilla1.png",
    description: "Anillo geométrico ajustable.",
    stock: 40,
    isActive: true,
  },
  {
    id: 8,
    sku: "PRD-8",
    name: "Aretes Perla Clásica",
    price: 40000,
    category: "aros y aretes",
    color: "Blanco",
    size: "Pequeño",
    image: "/img/productos/aretes/RosasAzules.png",
    description: "Aretes clásicos de edición artesanal.",
    stock: 18,
    isActive: true,
  },
];

const DEFAULT_IMAGES = [
  "/img/productos/aretes/Colibris.png",
  "/img/productos/aretes/RosaRoja1.png",
  "/img/productos/aretes/RosaAmarilla1.png",
  "/img/productos/aretes/RosasAzules.png",
  "/img/productos/collares/RosaRoja2.png",
  "/img/productos/collares/RosaAmarilla2.png",
  "/img/productos/pulseras/PulseraElegante.png",
];

function normalizeProduct(raw, index = 0) {
  const pid = raw.id_producto ?? raw.product_id ?? raw.id ?? index + 1;
  const stockVal = Number(raw.prod_stock ?? raw.stock ?? 0);
  const priceVal = Number(raw.prod_precio ?? raw.price_cop ?? raw.price ?? 0);
  const categoryVal = String(
    raw.category || raw.cat_nombre || raw.ID_Categoria || "accesorios"
  ).toLowerCase();

  return {
    id: pid,
    sku: raw.sku || `PRD-${pid}`,
    name: raw.prod_nombre ?? raw.name ?? `Accesorio ${pid}`,
    price: Number.isNaN(priceVal) ? 0 : priceVal,
    category: categoryVal,
    color: raw.color || "Artesanal",
    size: raw.size || "Único",
    image:
      raw.image_url ||
      raw.image ||
      DEFAULT_IMAGES[index % DEFAULT_IMAGES.length],
    description: raw.description || "",
    stock: Number.isNaN(stockVal) ? 0 : stockVal,
    isActive:
      raw.is_active !== undefined
        ? Boolean(raw.is_active)
        : raw.isAvailable !== undefined
        ? Boolean(raw.isAvailable)
        : stockVal > 0,
  };
}

const StoreContext = createContext(null);

export function StoreProvider({ children }) {
  const [products, setProducts] = useState(INITIAL_PRODUCTS);
  const [cart, setCart] = useState(() => {
    try {
      const saved = localStorage.getItem("sgbijoux_cart_v1");
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });
  const [lastOrder, setLastOrder] = useState(null);
  const [feedback, setFeedback] = useState(null);

  const notify = (type, message) => {
    setFeedback({ type, message, id: Date.now() });
  };

  useEffect(() => {
    try {
      localStorage.setItem("sgbijoux_cart_v1", JSON.stringify(cart));
    } catch {
      // Ignora errores de almacenamiento
    }
  }, [cart]);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const data = await api.getProducts();
        if (active && Array.isArray(data) && data.length > 0) {
          setProducts(data.map((item, idx) => normalizeProduct(item, idx)));
        }
      } catch {
        // Conserva INITIAL_PRODUCTS si el endpoint aún no responde
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  const checkRealtimeStock = async (product) => {
    try {
      const inv = await api.getInventoryByProduct(product.id);
      if (inv && typeof inv.stock === "number") {
        const isAvail =
          inv.available !== undefined ? Boolean(inv.available) : inv.stock > 0;
        setProducts((prev) =>
          prev.map((p) =>
            p.id === product.id
              ? { ...p, stock: inv.stock, isActive: isAvail }
              : p
          )
        );
        return { stock: inv.stock, available: isAvail };
      }
    } catch {
      // Usa el stock actual en memoria si no hay sesión o backend activo
    }
    return {
      stock: product.stock,
      available: Boolean(product.isActive && product.stock > 0),
    };
  };

  const addToCartFromCatalog = async (product, qtyToAdd = 1) => {
    const live = await checkRealtimeStock(product);
    if (!live.available || live.stock <= 0) {
      notify(
        "error",
        `"${product.name}" no tiene stock disponible en este momento.`
      );
      return false;
    }

    const existing = cart.find((item) => item.productId === product.id);
    const nextQty = (existing ? existing.quantity : 0) + qtyToAdd;

    if (nextQty > live.stock) {
      notify(
        "error",
        `Solo hay ${live.stock} unidad(es) disponibles de "${product.name}".`
      );
      return false;
    }

    if (localStorage.getItem("sgbijoux_token")) {
      try {
        await api.addCartItem(product.id, qtyToAdd);
      } catch (err) {
        notify("error", err.message);
        return false;
      }
    }

    setCart((prev) => {
      const found = prev.find((i) => i.productId === product.id);
      if (found) {
        return prev.map((i) =>
          i.productId === product.id
            ? { ...i, quantity: nextQty, stock: live.stock, selected: true }
            : i
        );
      }
      return [
        ...prev,
        {
          cartItemId: product.id,
          productId: product.id,
          name: product.name,
          sku: product.sku,
          price: product.price,
          color: product.color,
          image: product.image,
          stock: live.stock,
          quantity: qtyToAdd,
          selected: true,
        },
      ];
    });

    notify("success", `"${product.name}" agregado al carrito.`);
    return true;
  };

  const updateCartQuantity = async (productId, newQuantity) => {
    if (newQuantity < 1) return;
    const item = cart.find((i) => i.productId === productId);
    if (!item) return;

    const productInCatalog = products.find((p) => p.id === productId);
    const maxStock = productInCatalog ? productInCatalog.stock : item.stock;

    if (newQuantity > maxStock) {
      notify("error", `No puedes superar el stock disponible (${maxStock}).`);
      return;
    }

    if (localStorage.getItem("sgbijoux_token") && item.cartItemId) {
      try {
        await api.updateCartItem(item.cartItemId, { quantity: newQuantity });
      } catch (err) {
        notify("error", err.message);
        return;
      }
    }

    setCart((prev) =>
      prev.map((i) =>
        i.productId === productId ? { ...i, quantity: newQuantity } : i
      )
    );
  };

  const toggleCartItemSelection = async (productId) => {
    const item = cart.find((i) => i.productId === productId);
    if (!item) return;
    const nextSelected = !item.selected;

    if (localStorage.getItem("sgbijoux_token") && item.cartItemId) {
      try {
        await api.updateCartItem(item.cartItemId, { selected: nextSelected });
      } catch {
        // Continúa actualizando el estado local
      }
    }

    setCart((prev) =>
      prev.map((i) =>
        i.productId === productId ? { ...i, selected: nextSelected } : i
      )
    );
  };

  const removeFromCart = async (productId) => {
    const item = cart.find((i) => i.productId === productId);
    if (localStorage.getItem("sgbijoux_token") && item?.cartItemId) {
      try {
        await api.deleteCartItem(item.cartItemId);
      } catch {
        // Continúa eliminando del estado local
      }
    }

    setCart((prev) => prev.filter((i) => i.productId !== productId));
    notify("info", "Producto eliminado del carrito.");
  };

  const confirmOrderFromSelected = async (shippingData = null) => {
    const selected = cart.filter((i) => i.selected);
    if (selected.length === 0) {
      notify("error", "Selecciona al menos un producto del carrito.");
      return null;
    }

    for (const item of selected) {
      const catProd = products.find((p) => p.id === item.productId);
      const stockNow = catProd ? catProd.stock : item.stock;
      if (!catProd?.isActive || stockNow < item.quantity) {
        notify(
          "error",
          `Sin stock suficiente para "${item.name}" (disponible: ${stockNow}).`
        );
        return null;
      }
    }

    if (localStorage.getItem("sgbijoux_token")) {
      try {
        const created = await api.createOrderFromCart();
        if (shippingData && created?.id) {
          await api.upsertOrderShipping(created.id, shippingData);
        }
        setLastOrder(created);
        setCart((prev) => prev.filter((i) => !i.selected));
        notify("success", `Pedido #${created.id} creado en estado Pendiente.`);
        return created;
      } catch (err) {
        notify("error", err.message);
        return null;
      }
    }

    const subtotal = selected.reduce(
      (acc, i) => acc + Number(i.price) * Number(i.quantity),
      0
    );
    const localOrder = {
      id: Date.now(),
      status: "Pendiente",
      subtotal,
      total: subtotal,
      currency: "COP",
      shipping: shippingData,
      items: selected,
    };
    setLastOrder(localOrder);
    setCart((prev) => prev.filter((i) => !i.selected));
    notify("success", `Pedido #${localOrder.id} confirmado en estado Pendiente.`);
    return localOrder;
  };

  const totalCartUnits = cart.reduce((sum, i) => sum + i.quantity, 0);

  return (
    <StoreContext.Provider
      value={{
        products,
        cart,
        lastOrder,
        feedback,
        notify,
        totalCartUnits,
        addToCartFromCatalog,
        updateCartQuantity,
        toggleCartItemSelection,
        removeFromCart,
        confirmOrderFromSelected,
      }}
    >
      {children}
    </StoreContext.Provider>
  );
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) {
    throw new Error("useStore debe usarse dentro de StoreProvider");
  }
  return ctx;
}