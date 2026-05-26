import React, { useState, useEffect } from "react";
import { Product, CartItem } from "./types";
import Navbar from "./components/Navbar";
import Hero from "./components/Hero";
import ProductCatalog from "./components/ProductCatalog";
import AIPlanner from "./components/AIPlanner";
import SmartList from "./components/SmartList";
import CartCheckout from "./components/CartCheckout";
import { 
  Building2, MapPin, Phone, Mail, Clock, ShieldCheck, 
  ChevronRight, Sparkles, Star, Users, Award, Landmark 
} from "lucide-react";

export default function App() {
  // Navigation & Side views state
  const [activeTab, setActiveTab] = useState<string>("catalogo");
  const [isCartOpen, setIsCartOpen] = useState<boolean>(false);
  const [isBackendHealthy, setIsBackendHealthy] = useState<boolean>(true);

  // Cart Local Storage Persistence
  const [cart, setCart] = useState<CartItem[]>(() => {
    try {
      const saved = localStorage.getItem("acostapaz_cart");
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  // Persist cart updates
  useEffect(() => {
    try {
      localStorage.setItem("acostapaz_cart", JSON.stringify(cart));
    } catch (e) {
      console.error("No se pudo guardar la cesta de compras:", e);
    }
  }, [cart]);

  // Ping Express health to check if backend/Gemini integrations are responsive
  useEffect(() => {
    fetch("/api/health")
      .then((res) => {
        if (!res.ok) throw new Error("No saludable");
        return res.json();
      })
      .then((data) => {
        setIsBackendHealthy(data.hasApiKey);
      })
      .catch((err) => {
        console.warn("Backend en espera:", err);
        setIsBackendHealthy(false);
      });
  }, []);

  // Cart Actions
  const handleAddToCart = (product: Product, quantity: number = 1) => {
    setCart((prevCart) => {
      const existing = prevCart.find((item) => item.product.id === product.id);
      if (existing) {
        return prevCart.map((item) =>
          item.product.id === product.id
            ? { ...item, quantity: item.quantity + quantity }
            : item
        );
      }
      return [...prevCart, { product, quantity }];
    });
  };

  const handleUpdateCartQuantity = (productId: string, quantity: number) => {
    if (quantity <= 0) {
      handleRemoveFromCart(productId);
      return;
    }
    setCart((prevCart) =>
      prevCart.map((item) =>
        item.product.id === productId ? { ...item, quantity } : item
      )
    );
  };

  const handleRemoveFromCart = (productId: string) => {
    setCart((prevCart) => prevCart.filter((item) => item.product.id !== productId));
  };

  const handleClearCart = () => {
    setCart([]);
  };

  // Bulk addition of products (useful for Recipe AI or Smart Text lists output)
  const handleAddMultipleToCart = (items: { product: Product; qty: number }[]) => {
    setCart((prevCart) => {
      let updatedCart = [...prevCart];
      items.forEach((itemToAdd) => {
        const existingIdx = updatedCart.findIndex(
          (cartItem) => cartItem.product.id === itemToAdd.product.id
        );
        if (existingIdx !== -1) {
          updatedCart[existingIdx] = {
            ...updatedCart[existingIdx],
            quantity: updatedCart[existingIdx].quantity + itemToAdd.qty
          };
        } else {
          updatedCart.push({ product: itemToAdd.product, quantity: itemToAdd.qty });
        }
      });
      return updatedCart;
    });
    // Visual feedback, open cart instantly so they can confirm results!
    setIsCartOpen(true);
  };

  // Contacts Form state
  const [contactName, setContactName] = useState("");
  const [contactEmail, setContactEmail] = useState("");
  const [contactMessage, setContactMessage] = useState("");
  const [isSubmitted, setIsSubmitted] = useState(false);

  const handleContactSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitted(true);
    setTimeout(() => {
      setContactName("");
      setContactEmail("");
      setContactMessage("");
      setIsSubmitted(false);
    }, 4000);
  };

  return (
    <div id="root-layout" className="min-h-screen bg-stone-50 flex flex-col font-sans selection:bg-emerald-800 selection:text-white">
      {/* Dynamic Header Navbar navigation */}
      <Navbar
        cart={cart}
        onOpenCart={() => setIsCartOpen(true)}
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        isBackendHealthy={isBackendHealthy}
        isValidatingKey={false}
      />

      {/* Main workspace */}
      <main className="flex-1">
        {activeTab === "catalogo" && (
          <div id="catalogo-tab-view">
            {/* Visual hero section */}
            <Hero
              onStartShopping={() => {
                const catalogEl = document.getElementById("catalog-anchor");
                if (catalogEl) {
                  catalogEl.scrollIntoView({ behavior: "smooth" });
                }
              }}
              onExploreAI={() => setActiveTab("recetas")}
            />

            {/* Scroll anchor marker */}
            <div id="catalog-anchor" className="max-w-7xl mx-auto px-4 py-8">
              <ProductCatalog
                cart={cart}
                onAddToCart={handleAddToCart}
                onUpdateCartQuantity={handleUpdateCartQuantity}
              />
            </div>
          </div>
        )}

        {activeTab === "recetas" && (
          <div id="recetas-tab-view" className="max-w-7xl mx-auto px-4 py-8">
            <AIPlanner 
              onAddMultipleToCart={handleAddMultipleToCart}
              isBackendHealthy={isBackendHealthy}
            />
          </div>
        )}

        {activeTab === "lista-rapida" && (
          <div id="lista-rapida-tab-view" className="max-w-7xl mx-auto px-4 py-8">
            <SmartList 
              onAddMultipleToCart={handleAddMultipleToCart}
              isBackendHealthy={isBackendHealthy}
            />
          </div>
        )}

        {activeTab === "contacto" && (
          <div id="contacto-tab-view" className="max-w-7xl mx-auto px-4 py-8 space-y-12">
            {/* About us bento grid visual */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center" id="about-brand-acosta">
              <div className="lg:col-span-6 space-y-5">
                <div className="inline-flex items-center space-x-1.5 bg-emerald-50 text-emerald-800 border border-emerald-200/50 px-3 py-1 rounded-full text-xs font-bold">
                  <Star className="w-3.5 h-3.5 text-amber-500 fill-amber-500" />
                  <span>Historia de Esfuerzo Familiar</span>
                </div>
                <h2 className="text-3xl font-black text-stone-900 leading-tight">
                  Inversiones Acosta Paz: Más de una década uniendo familias
                </h2>
                <p className="text-stone-600 text-sm leading-relaxed text-justify">
                  El Supermercado Inversiones Acosta Paz nació como un pequeño puesto familiar y ha evolucionado gracias a la confianza depositada por nuestros queridos vecinos. Nos dedicamos a seleccionar los frutos cosechados por manos locales hondureñas, apoyar a nuestros productores nacionales y salvaguardar la economía familiar brindando siempre precios razonables y accesibles.
                </p>
                <p className="text-stone-600 text-sm leading-relaxed text-justify">
                  Hoy nos digitalizamos para estar más cerca de usted, uniendo los mejores productos frescos con herramientas de Inteligencia Artificial que simplifican su alimentación diaria.
                </p>

                {/* Cultural corporate metrics */}
                <div className="grid grid-cols-3 gap-4 pt-2 text-center" id="metrics-grid">
                  <div className="bg-white p-3.5 rounded-xl border border-stone-200 shadow-xxs">
                    <Users className="w-5 h-5 text-emerald-800 mx-auto mb-1" />
                    <span className="block text-lg font-black text-stone-900">5,000+</span>
                    <span className="text-[10px] text-stone-400 font-semibold uppercase">Vecinos felices</span>
                  </div>
                  <div className="bg-white p-3.5 rounded-xl border border-stone-200 shadow-xxs">
                    <Award className="w-5 h-5 text-emerald-800 mx-auto mb-1" />
                    <span className="block text-lg font-black text-stone-900">100%</span>
                    <span className="text-[10px] text-stone-400 font-semibold uppercase">Garantía Frescura</span>
                  </div>
                  <div className="bg-white p-3.5 rounded-xl border border-stone-200 shadow-xxs">
                    <Landmark className="w-5 h-5 text-emerald-800 mx-auto mb-1" />
                    <span className="block text-lg font-black text-stone-900">12 Años</span>
                    <span className="text-[10px] text-stone-400 font-semibold uppercase">Trayectoria</span>
                  </div>
                </div>
              </div>

              {/* Interactive map representation container */}
              <div className="lg:col-span-6" id="location-representation-wrapper">
                <div className="bg-white p-4 rounded-2xl border border-stone-200 shadow-md space-y-4">
                  <div className="flex justify-between items-center">
                    <h3 className="font-bold text-stone-900 text-sm flex items-center gap-1.5">
                      <MapPin className="w-4 h-4 text-emerald-800" />
                      Instalación Acosta Paz Principal
                    </h3>
                    <span className="bg-emerald-50 text-emerald-950 font-bold text-[10px] px-2 py-0.5 rounded border border-emerald-250">
                      Bo. El Centro, Cortés
                    </span>
                  </div>

                  {/* Simulated interactive clean map with route indicators */}
                  <div className="aspect-16/10 bg-emerald-50 rounded-xl relative border border-emerald-100 flex flex-col justify-center items-center text-center p-6 overflow-hidden">
                    <div className="absolute inset-0 opacity-15" style={{ backgroundImage: "linear-gradient(rgba(16,185,129,0.3) 1px, transparent 1px), linear-gradient(90deg, rgba(16,185,129,0.3) 1px, transparent 1px)", backgroundSize: "16px 16px" }}></div>
                    <div className="absolute top-1/3 left-1/4 bg-white/90 text-stone-600 font-mono text-[9px] px-2 py-1 rounded shadow-xs border border-stone-205">Calle Central 5</div>
                    <div className="absolute bottom-1/4 right-1/4 bg-white/90 text-stone-600 font-mono text-[9px] px-2 py-1 rounded shadow-xs border border-stone-205">Alcaldía Municipal</div>
                    
                    {/* Pulsing center marker pointer */}
                    <div className="relative z-10 space-y-2">
                      <div className="w-12 h-12 bg-emerald-800 border-4 border-white text-white rounded-full flex items-center justify-center mx-auto shadow-lg animate-bounce pointer-events-none">
                        <Building2 className="w-5 h-5 text-amber-300" />
                      </div>
                      <div>
                        <h4 className="text-xs font-bold text-emerald-950">Inversiones Acosta Paz Súper</h4>
                        <p className="text-[10px] text-stone-500 mt-0.5">Visítenos o programe su recogida express.</p>
                      </div>
                      <a 
                        href="https://maps.google.com" 
                        target="_blank" 
                        rel="noreferrer"
                        className="inline-flex items-center space-x-1 text-[10px] font-bold text-emerald-800 hover:underline pt-1.5 cursor-pointer"
                      >
                        <span>Abrir rutas en Google Maps</span>
                        <ChevronRight className="w-3 h-3" />
                      </a>
                    </div>
                  </div>

                  {/* Schedulers and services detail block */}
                  <div className="grid grid-cols-2 gap-3 pt-1 text-xs" id="schedule-blocks">
                    <div className="p-3 bg-stone-50 rounded-xl border border-stone-150">
                      <Clock className="w-4 h-4 text-emerald-800 mb-1" />
                      <h4 className="font-bold text-stone-900">Horarios</h4>
                      <p className="text-[10px] text-stone-500 mt-0.5">Lun - Sáb: 7am - 9pm</p>
                      <p className="text-[10px] text-stone-500">Dom: 8am - 6pm</p>
                    </div>
                    <div className="p-3 bg-stone-50 rounded-xl border border-stone-150">
                      <Phone className="w-4 h-4 text-emerald-800 mb-1" />
                      <h4 className="font-bold text-stone-900">Contactos rápidos</h4>
                      <p className="text-[10px] text-stone-500 mt-0.5">WhatsApp: +504 9988-1122</p>
                      <p className="text-[10px] text-stone-500">oficina@acostapazhn.com</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Structured Contact Form */}
            <div className="max-w-2xl mx-auto bg-white rounded-3xl border border-stone-200 p-6 sm:p-8 shadow-sm space-y-6" id="brand-contact-form">
              <div className="text-center space-y-1">
                <h3 className="text-xl font-bold text-stone-900">Envíenos sus Comentarios o Preguntas</h3>
                <p className="text-xs text-stone-500">La familia Acosta Paz responderá directamente a su solicitud o feedback en el menor tiempo.</p>
              </div>

              {isSubmitted ? (
                <div className="bg-emerald-50 border border-emerald-250 p-6 rounded-2xl text-center space-y-3 animate-in fade-in" id="contact-success-alert">
                  <span className="text-2xl">📬</span>
                  <h4 className="text-emerald-900 font-extrabold text-sm">¡Mensaje Enviado con Éxito!</h4>
                  <p className="text-stone-600 text-xs max-w-sm mx-auto leading-relaxed">
                    Agradecemos enormemente su contacto. Nos comunicaremos de vuelta en su correo o número telefónico.
                  </p>
                </div>
              ) : (
                <form onSubmit={handleContactSubmit} className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-1">
                      <label htmlFor="cont-name" className="text-xs font-bold text-stone-700">Nombre *</label>
                      <input
                        id="cont-name"
                        type="text"
                        required
                        placeholder="Ingrese su nombre"
                        value={contactName}
                        onChange={(e) => setContactName(e.target.value)}
                        className="w-full p-2.5 bg-stone-50 border border-stone-205 rounded-xl text-xs text-stone-850"
                      />
                    </div>
                    <div className="space-y-1">
                      <label htmlFor="cont-email" className="text-xs font-bold text-stone-700">Correo Electrónico *</label>
                      <input
                        id="cont-email"
                        type="email"
                        required
                        placeholder="cesia@gmail.com"
                        value={contactEmail}
                        onChange={(e) => setContactEmail(e.target.value)}
                        className="w-full p-2.5 bg-stone-50 border border-stone-205 rounded-xl text-xs text-stone-850"
                      />
                    </div>
                  </div>

                  <div className="space-y-1">
                    <label htmlFor="cont-msg" className="text-xs font-bold text-stone-700">Mensaje o Sugerencia *</label>
                    <textarea
                      id="cont-msg"
                      rows={4}
                      required
                      placeholder="Escriba aquí sus comentarios, sugerencias o pedidos especiales de la semana..."
                      value={contactMessage}
                      onChange={(e) => setContactMessage(e.target.value)}
                      className="w-full p-2.5 bg-stone-50 border border-stone-205 rounded-xl text-xs text-stone-850 resize-none font-sans"
                    />
                  </div>

                  <button
                    type="submit"
                    id="contact-submit-btn"
                    className="w-full py-3 bg-emerald-850 hover:bg-emerald-950 text-white font-bold text-xs rounded-xl shadow-xs cursor-pointer transition-colors"
                  >
                    Enviar Mensaje Seguro
                  </button>
                </form>
              )}
            </div>
          </div>
        )}
      </main>

      {/* Structured drawer: Cart checkout container rendering */}
      {isCartOpen && (
        <CartCheckout
          cart={cart}
          onUpdateCartQuantity={handleUpdateCartQuantity}
          onRemoveFromCart={handleRemoveFromCart}
          onClearCart={handleClearCart}
          onClose={() => setIsCartOpen(false)}
        />
      )}

      {/* Standard brand footer */}
      <footer id="app-footer" className="bg-emerald-950 text-stone-200 py-8 border-t border-emerald-900 mt-12 text-xs">
        <div className="max-w-7xl mx-auto px-4 grid grid-cols-1 md:grid-cols-12 gap-8 items-start">
          <div className="md:col-span-5 space-y-3">
            <h4 className="font-extrabold text-sm tracking-tight text-white">Inversiones Acosta Paz Súper</h4>
            <p className="text-emerald-300/80 leading-relaxed max-w-sm">
              Proveyendo alimentos de alta frescura y productos de primera necesidad al por mayor y menor. Visítanos en nuestra sede física o pídelo cómodamente en línea.
            </p>
            <p className="text-[10px] text-emerald-400 font-mono">RTN: 05011985223311</p>
          </div>

          <div className="md:col-span-3 space-y-3">
            <h4 className="font-extrabold text-sm text-white">Secciones</h4>
            <ul id="footer-section-links" className="space-y-1.5 font-medium text-emerald-200">
              <li>
                <button onClick={() => { setActiveTab("catalogo"); window.scrollTo({top:0, behavior:'smooth'}); }} className="hover:text-amber-300 hover:underline cursor-pointer">
                  Catálogo de Productos
                </button>
              </li>
              <li>
                <button onClick={() => { setActiveTab("recetas"); window.scrollTo({top:0, behavior:'smooth'}); }} className="hover:text-amber-300 hover:underline cursor-pointer">
                  Planificador con IA (Crea Recetas)
                </button>
              </li>
              <li>
                <button onClick={() => { setActiveTab("lista-rapida"); window.scrollTo({top:0, behavior:'smooth'}); }} className="hover:text-amber-300 hover:underline cursor-pointer">
                  Copiar e interpretar lista rápida
                </button>
              </li>
              <li>
                <button onClick={() => { setActiveTab("contacto"); window.scrollTo({top:0, behavior:'smooth'}); }} className="hover:text-amber-300 hover:underline cursor-pointer">
                  Soporte & Ubicación física
                </button>
              </li>
            </ul>
          </div>

          <div className="md:col-span-4 space-y-3 font-medium">
            <h4 className="font-extrabold text-sm text-white">Sede Central Directa</h4>
            <p className="text-emerald-250 flex items-center gap-1.5">
              <MapPin className="w-3.5 h-3.5 text-amber-500" />
              Barrio El Centro, Frente a la Alcaldía de Cortés, Honduras.
            </p>
            <p className="text-emerald-250 flex items-center gap-1.5">
              <Phone className="w-3.5 h-3.5 text-amber-500" />
              +504 9988-1122
            </p>
            <p className="text-emerald-250 flex items-center gap-1.5">
              <Mail className="w-3.5 h-3.5 text-amber-500" />
              ventas@inversionesacostapaz.com
            </p>
          </div>
        </div>

        {/* Bottom micro branding rights */}
        <div className="max-w-7xl mx-auto px-4 border-t border-emerald-900/65 mt-8 pt-4 text-center text-[10px] text-emerald-400/70">
          <p>© {new Date().getFullYear()} Inversiones Acosta Paz. Todos los derechos reservados. Diseñado con Frescura y Paz familiar.</p>
        </div>
      </footer>
    </div>
  );
}
