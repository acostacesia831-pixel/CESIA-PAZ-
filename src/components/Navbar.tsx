import React from "react";
import { Store, Clock, Phone, ShoppingCart, Loader2 } from "lucide-react";
import { CartItem } from "../types";

interface NavbarProps {
  cart: CartItem[];
  onOpenCart: () => void;
  activeTab: string;
  setActiveTab: (tab: string) => void;
  isBackendHealthy: boolean;
  isValidatingKey: boolean;
}

export default function Navbar({
  cart,
  onOpenCart,
  activeTab,
  setActiveTab,
  isBackendHealthy,
  isValidatingKey
}: NavbarProps) {
  const totalItems = cart.reduce((acc, item) => acc + item.quantity, 0);

  return (
    <header id="app-header" className="sticky top-0 z-50 bg-[#F9F7F2]/95 backdrop-blur-md text-[#2C3319] shadow-xs border-b border-[#E5E2D9]">
      {/* Top micro bar for corporate information */}
      <div id="top-micro-bar" className="bg-[#FEFAE0]/80 py-1.5 text-xs border-b border-[#E5E2D9] px-4 font-sans text-[#606C38]">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row justify-between items-center gap-1.5 font-medium">
          <div className="flex items-center space-x-4">
            <span className="flex items-center">
              <Clock className="w-3.5 h-3.5 mr-1 text-[#BC6C25]" />
              Lunes a Sábado: 7:00 AM - 9:00 PM | Domingo: 8:00 AM - 6:00 PM
            </span>
          </div>
          <div className="flex items-center space-x-4 font-mono text-[11px]">
            <span className="flex items-center">
              <Phone className="w-3.5 h-3.5 mr-1 text-[#BC6C25]" />
              Soporte Acosta Paz: +504 9988-1122
            </span>
            <div className="flex items-center space-x-1.5 bg-[#606C38]/10 px-2.5 py-0.5 rounded-full border border-[#606C38]/20">
              <span className={`w-2 h-2 rounded-full ${isBackendHealthy ? 'bg-[#606C38] animate-pulse' : 'bg-[#BC6C25]'}`}></span>
              <span className="text-[#283618] font-semibold text-[10px] tracking-wide">
                {isBackendHealthy ? 'Asistente IA Conectado' : 'Modo Autónomo'}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Main navigation header */}
      <div id="main-nav-bar" className="max-w-7xl mx-auto px-4 py-4 flex justify-between items-center">
        <div 
          onClick={() => setActiveTab("catalogo")} 
          className="flex items-center space-x-3 cursor-pointer group"
          id="logo-container"
        >
          <div className="w-10 h-10 bg-[#606C38] rounded-full flex items-center justify-center text-white font-serif text-xl italic select-none group-hover:scale-105 transition-all duration-200 shadow-xs">
            A
          </div>
          <div>
            <h1 className="text-xl font-serif font-black tracking-tight text-[#283618]">
              Inversiones Acosta Paz
            </h1>
            <p className="text-[10px] text-[#BC6C25] tracking-widest uppercase font-bold">
              Supermercado Familiar e Inteligente
            </p>
          </div>
        </div>

        {/* Navigation Tabs */}
        <nav id="nav-tabs" className="hidden md:flex space-x-1 bg-[#E5E2D9]/45 p-1 rounded-full border border-[#E5E2D9]">
          <button
            id="nav-catalogo"
            onClick={() => setActiveTab("catalogo")}
            className={`px-4 py-1.5 rounded-full text-xs font-bold uppercase tracking-widest transition-all duration-150 ${
              activeTab === "catalogo"
                ? "bg-[#606C38] text-white shadow-xs"
                : "text-[#606C38] hover:text-[#283618] hover:bg-[#E5E2D9]/40"
            }`}
          >
            Catálogo
          </button>
          <button
            id="nav-recetas"
            onClick={() => setActiveTab("recetas")}
            className={`px-4 py-1.5 rounded-full text-xs font-bold uppercase tracking-widest transition-all duration-150 flex items-center gap-1.5 ${
              activeTab === "recetas"
                ? "bg-[#606C38] text-white shadow-xs"
                : "text-[#606C38] hover:text-[#283618] hover:bg-[#E5E2D9]/40"
            }`}
          >
            <span>Crear con IA</span>
            <span className="bg-[#BC6C25] text-white text-[9px] px-1.5 py-0.5 rounded-full font-black uppercase tracking-normal">Recetas</span>
          </button>
          <button
            id="nav-lista-rapida"
            onClick={() => setActiveTab("lista-rapida")}
            className={`px-4 py-1.5 rounded-full text-xs font-bold uppercase tracking-widest transition-all duration-150 flex items-center gap-1.5 ${
              activeTab === "lista-rapida"
                ? "bg-[#606C38] text-white shadow-xs"
                : "text-[#606C38] hover:text-[#283618] hover:bg-[#E5E2D9]/40"
            }`}
          >
            <span>Lista Rápida</span>
            <span className="bg-[#283618] text-white text-[9px] px-1.5 py-0.5 rounded-full font-medium tracking-normal">Escribir</span>
          </button>
          <button
            id="nav-contacto"
            onClick={() => setActiveTab("contacto")}
            className={`px-4 py-1.5 rounded-full text-xs font-bold uppercase tracking-widest transition-all duration-150 ${
              activeTab === "contacto"
                ? "bg-[#606C38] text-white shadow-xs"
                : "text-[#606C38] hover:text-[#283618] hover:bg-[#E5E2D9]/40"
            }`}
          >
            Contacto
          </button>
        </nav>

        {/* Shopping Cart button trigger */}
        <div className="flex items-center space-x-3" id="navbar-actions">
          <button
            id="cart-trigger-btn"
            onClick={onOpenCart}
            className="relative px-5 py-2.5 bg-[#BC6C25] hover:bg-[#a55f1f] text-white rounded-full text-xs font-bold uppercase tracking-widest transition-all duration-150 flex items-center hover:scale-103 active:scale-97 shadow-xs group cursor-pointer"
          >
            <ShoppingCart className="w-4 h-4 mr-2" />
            <span className="hidden sm:inline">Mi Carrito</span>
            {totalItems > 0 && (
              <span className="absolute -top-1.5 -right-1.5 bg-[#283618] text-[#FEFAE0] text-[10px] font-bold min-w-5.5 h-5.5 px-1 rounded-full flex items-center justify-center animate-bounce shadow-sm border border-[#FEFAE0]">
                {totalItems}
              </span>
            )}
          </button>
        </div>
      </div>
    </header>
  );
}
