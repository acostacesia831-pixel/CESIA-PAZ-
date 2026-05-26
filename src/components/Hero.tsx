import React from "react";
import { Sparkles, ShoppingBag, ShieldCheck, Truck } from "lucide-react";

interface HeroProps {
  onStartShopping: () => void;
  onExploreAI: () => void;
}

export default function Hero({ onStartShopping, onExploreAI }: HeroProps) {
  // We use the exact generated file to ensure it displays nicely, or fallback perfectly.
  const heroImageSrc = "/src/assets/images/supermarket_hero_1779827218193.png";

  return (
    <section id="hero-section" className="relative overflow-hidden bg-[#FEFAE0] border-b border-[#E5E2D9]">
      <div className="max-w-7xl mx-auto px-4 py-10 lg:py-16 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
        {/* Slogan and value proposition */}
        <div className="lg:col-span-7 space-y-6" id="hero-text-content">
          <div className="inline-flex items-center space-x-2 bg-white/70 text-[#283618] border border-[#E5E2D9] px-3.5 py-1.5 rounded-full text-xs font-bold uppercase tracking-wider">
            <Sparkles className="w-3.5 h-3.5 text-[#BC6C25]" />
            <span>Abastecimiento Seguro y Fresco para su Hogar</span>
          </div>

          <span className="text-[#BC6C25] font-serif italic text-xl block mb-1">Frescura rural garantizada</span>
          <h1 className="text-4xl sm:text-6xl font-serif font-black text-[#283618] leading-[1.1] tracking-tight">
            Del campo directo <br />
            <span className="italic font-normal text-[#606C38]">a su mesa familiar.</span>
          </h1>

          <p className="text-[#606C38] text-sm sm:text-base leading-relaxed max-w-2xl font-medium">
            Bienvenidos a su supermercado en línea de <strong className="text-[#283618] font-bold">Inversiones Acosta Paz</strong>. 
            Nos enorgullece servir a nuestra comunidad con las frutas y verduras cosechadas al alba, carnes seleccionadas de primera, lácteos artesanales y abarrotes de alta despensa seleccionados con amor para su hogar.
          </p>

          <div className="flex flex-col sm:flex-row gap-3 pt-2">
            <button
              id="hero-go-shopping-btn"
              onClick={onStartShopping}
              className="px-6 py-3.5 bg-[#BC6C25] hover:bg-[#a65d1d] text-white font-bold text-xs uppercase tracking-wider rounded-xl shadow-md hover:shadow-lg transition-all duration-150 flex items-center justify-center space-x-2 group cursor-pointer"
            >
              <ShoppingBag className="w-4 h-4 group-hover:rotate-12 transition-transform duration-150" />
              <span>Explorar Catálogo</span>
            </button>
            <button
              id="hero-ai-planner-btn"
              onClick={onExploreAI}
              className="px-6 py-3.5 bg-white/80 text-[#283618] hover:bg-white hover:text-[#BC6C25] font-bold text-xs uppercase tracking-wider rounded-xl border border-[#E5E2D9] shadow-xs transition-all duration-150 flex items-center justify-center space-x-2 cursor-pointer"
            >
              <Sparkles className="w-4 h-4 text-[#BC6C25]" />
              <span>Planificador con IA</span>
            </button>
          </div>

          {/* Quick value indicators */}
          <div className="grid grid-cols-3 gap-4 pt-6 text-stone-700" id="hero-quick-features">
            <div className="p-3 bg-white rounded-xl border border-stone-100 flex flex-col justify-between shadow-xs">
              <ShieldCheck className="w-5 h-5 text-emerald-600 mb-1" />
              <div>
                <h4 className="text-xs font-bold text-stone-900">Control de Calidad</h4>
                <p className="text-[10px] text-stone-500">Frescura garantizada</p>
              </div>
            </div>
            <div className="p-3 bg-white rounded-xl border border-stone-100 flex flex-col justify-between shadow-xs">
              <Truck className="w-5 h-5 text-emerald-600 mb-1" />
              <div>
                <h4 className="text-xs font-bold text-stone-900">Envíos Rápidos</h4>
                <p className="text-[10px] text-stone-500">A todo el municipio</p>
              </div>
            </div>
            <div className="p-3 bg-white rounded-xl border border-stone-100 flex flex-col justify-between shadow-xs">
              <div className="w-2.5 h-2.5 rounded-full bg-emerald-500 mb-1 animate-pulse"></div>
              <div>
                <h4 className="text-xs font-bold text-stone-900">Atención directa</h4>
                <p className="text-[10px] text-stone-500">Por la familia Acosta</p>
              </div>
            </div>
          </div>
        </div>

        {/* Beautiful storefront thumbnail generated via AI */}
        <div className="lg:col-span-5 relative" id="hero-image-wrapper">
          <div className="absolute -inset-1 bg-gradient-to-tr from-emerald-600 to-amber-400 rounded-2xl blur-lg opacity-25"></div>
          <div className="relative bg-white p-2.5 rounded-2xl border border-stone-200/80 shadow-2xl overflow-hidden aspect-video sm:aspect-4/3 lg:aspect-square flex items-center justify-center">
            <img
              src={heroImageSrc}
              alt="Supermercado Acosta Paz Estantería Premium"
              referrerPolicy="no-referrer"
              className="rounded-xl object-cover w-full h-full hover:scale-[1.02] transition-transform duration-300"
              onError={(e) => {
                // If there's ever a load error on the generated asset, fallback nicely with standard gorgeous Food image
                e.currentTarget.src = "https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&q=80&w=800";
              }}
            />
            {/* Soft overlay banner with current operational state */}
            <div className="absolute bottom-6 left-6 right-6 bg-stone-900/90 backdrop-blur-md px-4 py-3 rounded-xl text-white flex items-center justify-between border border-white/10 shadow-lg">
              <div>
                <span className="text-[10px] text-emerald-300 uppercase tracking-widest font-bold">Inversiones Acosta Paz</span>
                <p className="text-xs font-medium text-stone-200">Abierto & Despachando Hoy</p>
              </div>
              <span className="bg-emerald-500 text-white text-[10px] px-2.5 py-1 rounded-full font-bold uppercase tracking-wider animate-pulse">
                Activo
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
