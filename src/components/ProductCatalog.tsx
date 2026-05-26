import React, { useState } from "react";
import { Product, CartItem } from "../types";
import { CATEGORIES, PRODUCTS } from "../products";
import { Search, Plus, Minus, Check, ShoppingCart, Info, Tag } from "lucide-react";

interface ProductCatalogProps {
  cart: CartItem[];
  onAddToCart: (product: Product, quantity: number) => void;
  onUpdateCartQuantity: (productId: string, quantity: number) => void;
}

export default function ProductCatalog({
  cart,
  onAddToCart,
  onUpdateCartQuantity
}: ProductCatalogProps) {
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [justAddedProduct, setJustAddedProduct] = useState<string | null>(null);

  // Filter products based on category and search query
  const filteredProducts = PRODUCTS.filter((product) => {
    const matchesCategory = selectedCategory === "all" || product.category === selectedCategory;
    const matchesSearch = product.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          product.description.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  // Check if product is already in cart and return its quantity
  const getProductQuantityInCart = (productId: string) => {
    const found = cart.find((item) => item.product.id === productId);
    return found ? found.quantity : 0;
  };

  const handleAddToCartWrapper = (product: Product) => {
    onAddToCart(product, 1);
    setJustAddedProduct(product.id);
    setTimeout(() => {
      setJustAddedProduct(null);
    }, 1500);
  };

  return (
    <div id="product-catalog-section" className="space-y-6">
      {/* Top action block with Search & Category filters */}
      <div className="bg-white rounded-2xl p-5 border border-stone-200/80 shadow-xs space-y-4" id="catalog-control-panel">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h2 className="text-xl font-bold text-stone-900 flex items-center gap-2">
              <Tag className="w-5 h-5 text-emerald-600" />
              Nuestras Estanterías Virtuales
            </h2>
            <p className="text-xs text-stone-500">Seleccione los artículos Acosta Paz que desea añadir a su cesta de compras.</p>
          </div>

          {/* Search bar */}
          <div className="relative flex-1 max-w-md w-full" id="search-bar-wrapper">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-stone-400" />
            <input
              id="product-search-input"
              type="text"
              placeholder="Buscar aguacate, leche, carne, frijoles..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-9 pr-4 py-2.5 rounded-xl border border-stone-200 focus:outline-hidden focus:ring-2 focus:ring-emerald-600/30 focus:border-emerald-600 text-sm placeholder-stone-400 text-stone-800 transition-all bg-stone-50/50"
            />
            {searchTerm && (
              <button
                onClick={() => setSearchTerm("")}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-stone-400 hover:text-stone-700 cursor-pointer"
              >
                Limpiar
              </button>
            )}
          </div>
        </div>

        {/* Categories Carousel */}
        <div className="border-t border-stone-100 pt-3 overflow-x-auto scrollbar-none flex space-x-1.5 pb-1" id="category-scroller">
          {CATEGORIES.map((cat) => (
            <button
              key={cat.id}
              id={`cat-button-${cat.id}`}
              onClick={() => setSelectedCategory(cat.id)}
              className={`px-4 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition-all duration-150 flex items-center space-x-1 border cursor-pointer ${
                selectedCategory === cat.id
                  ? "bg-emerald-800 text-white border-emerald-900 shadow-sm"
                  : "bg-stone-50 text-stone-600 border-stone-200 hover:bg-stone-100 hover:text-stone-900"
              }`}
            >
              <span>{cat.name}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Grid of Products */}
      {filteredProducts.length === 0 ? (
        <div id="empty-catalog-results" className="bg-white rounded-2xl border border-stone-100/80 p-12 text-center max-w-md mx-auto shadow-xs">
          <Info className="w-12 h-12 text-amber-500 mx-auto mb-3" />
          <h3 className="text-stone-900 font-bold text-base">No encontramos coincidencias</h3>
          <p className="text-stone-500 text-xs mt-1">Intente buscar con otros términos, o navegue por nuestras categorías limpias.</p>
          <button
            onClick={() => {
              setSearchTerm("");
              setSelectedCategory("all");
            }}
            className="mt-4 px-4 py-2 bg-emerald-50 text-emerald-900 border border-emerald-200 rounded-xl text-xs font-bold hover:bg-emerald-100 transition-colors cursor-pointer"
          >
            Ver todo el catálogo
          </button>
        </div>
      ) : (
        <div id="products-grid" className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6">
          {filteredProducts.map((p) => {
            const qtyInCart = getProductQuantityInCart(p.id);

            return (
              <div
                key={p.id}
                id={`product-card-${p.id}`}
                className="bg-white rounded-2xl border border-stone-200/60 shadow-xs hover:shadow-md hover:border-emerald-600/35 transition-all duration-200 flex flex-col overflow-hidden group"
              >
                {/* Product Image Wrapper */}
                <div className="relative aspect-4/3 overflow-hidden bg-stone-100">
                  <img
                    src={p.image}
                    alt={p.name}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    loading="lazy"
                  />
                  {/* Category Pill Tag */}
                  <span className="absolute top-3 left-3 bg-white/90 backdrop-blur-xs text-emerald-950 font-bold px-2.5 py-0.5 rounded-full text-[10px] shadow-xs uppercase tracking-wider">
                    {p.category.replace("-", " ")}
                  </span>
                </div>

                {/* Content info block */}
                <div className="p-4 flex-1 flex flex-col justify-between space-y-3">
                  <div className="space-y-1">
                    <h3 className="text-sm font-bold text-stone-900 line-clamp-1 group-hover:text-emerald-850 transition-colors">
                      {p.name}
                    </h3>
                    <p className="text-[11px] text-stone-500 line-clamp-2 min-h-8">
                      {p.description}
                    </p>
                  </div>

                  <div className="space-y-3 pt-1 border-t border-stone-50">
                    <div className="flex justify-between items-baseline">
                      <div className="flex flex-col">
                        <span className="text-xs text-stone-400">Precio</span>
                        <div className="flex items-baseline space-x-1">
                          <span className="text-base font-black text-emerald-900">L. {p.price.toFixed(2)}</span>
                          <span className="text-[10px] text-stone-400 font-mono">/ {p.unit}</span>
                        </div>
                      </div>
                      
                      {/* Equivalence guide in USD */}
                      <span className="text-[10px] bg-stone-50 text-stone-400 font-mono px-1.5 py-0.5 rounded border border-stone-150">
                        ~${(p.price / 24.6).toFixed(2)} USD
                      </span>
                    </div>

                    {/* Interactive AddToCart / Adjust quantity buttons */}
                    <div className="pt-1">
                      {qtyInCart > 0 ? (
                        <div className="flex items-center justify-between bg-emerald-50 rounded-xl p-1 border border-emerald-100">
                          <button
                            id={`decrease-qty-${p.id}`}
                            onClick={() => onUpdateCartQuantity(p.id, qtyInCart - 1)}
                            className="w-8 h-8 rounded-lg bg-white border border-emerald-200 flex items-center justify-center text-emerald-900 hover:bg-emerald-100 hover:border-emerald-300 active:scale-90 transition-all cursor-pointer"
                            title="Disminuir"
                          >
                            <Minus className="w-3.5 h-3.5 pointer-events-none" />
                          </button>
                          
                          <span className="text-sm font-black text-emerald-950 font-mono px-3">
                            {qtyInCart}
                          </span>

                          <button
                            id={`increase-qty-${p.id}`}
                            onClick={() => onUpdateCartQuantity(p.id, qtyInCart + 1)}
                            className="w-8 h-8 rounded-lg bg-white border border-emerald-200 flex items-center justify-center text-emerald-900 hover:bg-emerald-100 hover:border-emerald-300 active:scale-90 transition-all cursor-pointer"
                            title="Aumentar"
                          >
                            <Plus className="w-3.5 h-3.5 pointer-events-none" />
                          </button>
                        </div>
                      ) : (
                        <button
                          id={`add-to-cart-btn-${p.id}`}
                          onClick={() => handleAddToCartWrapper(p)}
                          className={`w-full py-2 px-3 rounded-xl font-bold text-xs flex items-center justify-center space-x-2 transition-all cursor-pointer ${
                            justAddedProduct === p.id
                              ? "bg-emerald-600 text-white shadow-xs"
                              : "bg-emerald-900 hover:bg-emerald-950 text-white shadow-xs hover:shadow-md"
                          }`}
                        >
                          {justAddedProduct === p.id ? (
                            <>
                              <Check className="w-4 h-4 pointer-events-none" />
                              <span>¡Añadido!</span>
                            </>
                          ) : (
                            <>
                              <ShoppingCart className="w-4 h-4 pointer-events-none" />
                              <span>Añadir al Carrito</span>
                            </>
                          )}
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
