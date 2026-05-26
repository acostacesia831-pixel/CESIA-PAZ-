import React, { useState } from "react";
import { CartItem, Product } from "../types";
import { 
  ShoppingCart, Trash2, Plus, Minus, X, Truck, Store, MapPin, 
  Clock, FileText, CheckCircle2, Ticket, Printer, MessageSquare, Landmark 
} from "lucide-react";

interface CartCheckoutProps {
  cart: CartItem[];
  onUpdateCartQuantity: (productId: string, quantity: number) => void;
  onRemoveFromCart: (productId: string) => void;
  onClearCart: () => void;
  onClose: () => void;
}

export default function CartCheckout({
  cart,
  onUpdateCartQuantity,
  onRemoveFromCart,
  onClearCart,
  onClose
}: CartCheckoutProps) {
  // Checkout Form State
  const [fullName, setFullName] = useState("");
  const [phoneNumber, setPhoneNumber] = useState("");
  const [shippingMethod, setShippingMethod] = useState<"envio" | "retiro">("envio");
  const [address, setAddress] = useState("");
  const [distanceKm, setDistanceKm] = useState(3); // Default 3 kilometers
  const [timeSlot, setTimeSlot] = useState("9:00 AM - 11:00 AM");
  const [deliveryNotes, setDeliveryNotes] = useState("");

  const [couponCode, setCouponCode] = useState("");
  const [appliedDiscount, setAppliedDiscount] = useState(0); // In percent %
  const [couponStatus, setCouponStatus] = useState<string | null>(null);

  // Receipt compilation triggered
  const [invoiceResult, setInvoiceResult] = useState<any | null>(null);

  const subtotal = cart.reduce((acc, item) => acc + item.product.price * item.quantity, 0);
  
  // Home shipping cost formula: L. 25.00 base + L. 8.00 per Km. If pickup, cost is L. 0.00
  const shippingFee = shippingMethod === "envio" ? 25.00 + (distanceKm * 8.00) : 0.00;
  
  // Coupon validity checker
  const handleApplyCoupon = () => {
    const uppercaseCode = couponCode.trim().toUpperCase();
    if (uppercaseCode === "ACOSTA10") {
      setAppliedDiscount(10);
      setCouponStatus("¡Felicidades! Código ACOSTA10 aplicado para un 10% de descuento en el subtotal.");
    } else if (uppercaseCode === "PASIONFRESCA") {
      setAppliedDiscount(15);
      setCouponStatus("¡Felicidades! Código PASIONFRESCA aplicado para un 15% de descuento en el subtotal.");
    } else {
      setAppliedDiscount(0);
      setCouponStatus("Código inválido o expirado. Pruebe con ACOSTA10 o PASIONFRESCA.");
    }
  };

  const discountAmount = subtotal * (appliedDiscount / 100);
  const finalTotal = subtotal - discountAmount + shippingFee;

  // Estimated preparation time or delivery ETA helper
  const etaMinutes = shippingMethod === "envio" ? 30 + (distanceKm * 3.5) : 25;

  const handleCreateOrder = (e: React.FormEvent) => {
    e.preventDefault();
    if (cart.length === 0) return;

    // Compile virtual ticket receipt
    const orderNumber = "AP-" + Math.floor(100000 + Math.random() * 900000);
    const invoiceDate = new Date().toLocaleString("es-HN", {
      dateStyle: "medium",
      timeStyle: "short"
    });

    const receipt = {
      orderId: orderNumber,
      dateTime: invoiceDate,
      customerName: fullName || "Cliente Acosta Paz",
      customerPhone: phoneNumber || "No proporcionado",
      method: shippingMethod,
      targetAddress: shippingMethod === "envio" ? address : "Retiro en Sede Central Acosta Paz",
      deliveryInstructions: deliveryNotes || "Ninguna",
      distanceUsed: shippingMethod === "envio" ? `${distanceKm} km` : "N/A",
      itemsOrdered: [...cart],
      calcSubtotal: subtotal,
      discountUsed: discountAmount,
      deliveryCost: shippingFee,
      calculatedTotal: finalTotal,
      etaDescription: `${Math.round(etaMinutes)} minutos aproximados`,
      scheduledTime: timeSlot
    };

    setInvoiceResult(receipt);
  };

  const handleWhatsappConfirm = () => {
    if (!invoiceResult) return;

    // Compose a highly professional WhatsApp purchase request string URL
    const productsString = invoiceResult.itemsOrdered
      .map((item: CartItem) => `• ${item.quantity}x ${item.product.name} (${item.product.unit}) - L. ${(item.product.price * item.quantity).toFixed(2)}`)
      .join("\n");

    const textPayload = `*NUEVO PEDIDO - INVERSIONES ACOSTA PAZ*\n` +
      `------------------------------------------\n` +
      `*Orden:* \`${invoiceResult.orderId}\`\n` +
      `*Cliente:* ${invoiceResult.customerName}\n` +
      `*Celular:* ${invoiceResult.customerPhone}\n` +
      `*Servicio:* ${invoiceResult.method === "envio" ? "Envío a Domicilio 🚚" : "Retiro en Tienda 🏪"}\n` +
      `${invoiceResult.method === "envio" ? `*Dirección:* ${invoiceResult.targetAddress}\n` : ""}` +
      `*Horario:* ${invoiceResult.scheduledTime}\n\n` +
      `*PRODUCTOS SOLICITADOS:*\n${productsString}\n\n` +
      `*RESUMEN TOTAL:*\n` +
      `• Subtotal: L. ${invoiceResult.calcSubtotal.toFixed(2)}\n` +
      `${invoiceResult.discountUsed > 0 ? `• Descuento: -L. ${invoiceResult.discountUsed.toFixed(2)}\n` : ""}` +
      `• Recargo Envío: L. ${invoiceResult.deliveryCost.toFixed(2)}\n` +
      `*----------------------------*\n` +
      `*TOTAL NETO:* *L. ${invoiceResult.calculatedTotal.toFixed(2)}*\n\n` +
      `*Tiempo sugerido:* ${invoiceResult.etaDescription}\n` +
      `_Por favor, confírmenme los datos de pago para transferir._`;

    const encodedText = encodeURIComponent(textPayload);
    window.open(`https://api.whatsapp.com/send?phone=50499881122&text=${encodedText}`, "_blank");
  };

  const handleCloseReceipt = () => {
    setInvoiceResult(null);
    onClearCart();
    onClose();
  };

  if (invoiceResult) {
    // Elegant Thermal Receipt Visualizer
    return (
      <div id="thermal-receipt-overlay" className="fixed inset-0 z-50 overflow-y-auto bg-stone-900/60 backdrop-blur-xs flex items-center justify-center p-4">
        <div id="receipt-container" className="bg-white rounded-3xl w-full max-w-md shadow-2xl border border-stone-200 overflow-hidden transform transition-all animate-in zoom-in-95 duration-200">
          <div className="bg-emerald-950 px-6 py-4 flex justify-between items-center text-white">
            <h3 className="font-extrabold text-sm flex items-center gap-1.5 uppercase font-mono tracking-widest">
              <CheckCircle2 className="w-5 h-5 text-amber-400" />
              <span>Pedido Compilado</span>
            </h3>
            <button 
              onClick={handleCloseReceipt} 
              className="p-1 hover:bg-white/10 rounded-lg text-stone-300 hover:text-white transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="p-6 space-y-6">
            {/* The physical merchant style thermal invoice */}
            <div 
              id="raw-thermal-invoice" 
              className="bg-stone-50 border border-stone-200 p-5 rounded-2xl relative shadow-inner overflow-hidden font-mono text-[11px] leading-relaxed text-stone-800"
            >
              {/* Paper jagged top tearing accent */}
              <div className="absolute top-0 left-0 right-0 h-1 flex justify-between select-none">
                {Array.from({ length: 30 }).map((_, i) => (
                  <span key={i} className="w-4 h-2 bg-white rotate-45 border-b border-stone-200 transform origin-top-left -translate-y-1"></span>
                ))}
              </div>

              {/* Store header address inside invoice */}
              <div className="text-center space-y-1 pb-4 border-b-2 border-dashed border-stone-300">
                <h4 className="text-sm font-black tracking-tight text-stone-900 uppercase">Inversiones Acosta Paz</h4>
                <p className="text-[10px] text-stone-500">Municipalidad de Cortés, Honduras</p>
                <p className="text-[10px] text-stone-500">Tel: +504 9988-1122 | RTN: 05011985223311</p>
                <p className="text-[10px] bg-emerald-100 text-emerald-900 font-bold px-2 py-0.5 rounded-sm inline-block mt-1">
                  ORDEN: {invoiceResult.orderId}
                </p>
              </div>

              {/* Order Meta details */}
              <div className="py-3 space-y-1 border-b border-dotted border-stone-200">
                <p><span className="text-stone-500">F. EMISIÓN:</span> {invoiceResult.dateTime}</p>
                <p className="truncate"><span className="text-stone-500">SOPORTE A:</span> {invoiceResult.customerName}</p>
                <p><span className="text-stone-500">TELÉFONO:</span> {invoiceResult.customerPhone}</p>
                <p><span className="text-stone-500">HORA SLOT:</span> {invoiceResult.scheduledTime}</p>
                <p><span className="text-stone-500">ENTREGA:</span> {invoiceResult.method === "envio" ? `DOMICILIO (${invoiceResult.distanceUsed})` : "RETIRO EN SEDE"}</p>
                {invoiceResult.method === "envio" && (
                  <p className="text-[10px] text-stone-600 truncate"><span className="text-stone-500 font-mono">DIRECCIÓN:</span> {invoiceResult.targetAddress}</p>
                )}
              </div>

              {/* Items Table details within thermal ticket */}
              <div className="py-3 border-b border-dotted border-stone-200 space-y-2">
                <div className="flex justify-between font-black text-stone-900">
                  <span>DESCRIPCIÓN</span>
                  <span>TOTAL</span>
                </div>
                <div className="space-y-1">
                  {invoiceResult.itemsOrdered.map((item: CartItem, idx: number) => (
                    <div key={idx} className="flex justify-between text-stone-600">
                      <span className="truncate max-w-[240px]">
                        {item.quantity} x {item.product.name}
                      </span>
                      <span>L. {(item.product.price * item.quantity).toFixed(2)}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Totals Table */}
              <div className="py-3 space-y-1.5 text-right font-medium">
                <div className="flex justify-between">
                  <span className="text-stone-400">SUBTOTAL OPERACIONES:</span>
                  <span className="text-stone-700">L. {invoiceResult.calcSubtotal.toFixed(2)}</span>
                </div>
                {invoiceResult.discountUsed > 0 && (
                  <div className="flex justify-between text-emerald-700">
                    <span>DESCUENTO APLICADO:</span>
                    <span>-L. {invoiceResult.discountUsed.toFixed(2)}</span>
                  </div>
                )}
                <div className="flex justify-between">
                  <span className="text-stone-400">RECARGO DE LOGÍSTICA:</span>
                  <span className="text-stone-700">L. {invoiceResult.deliveryCost.toFixed(2)}</span>
                </div>
                <div className="flex justify-between font-black text-sm text-stone-900 border-t-2 border-dotted border-stone-300 pt-2">
                  <span>TOTAL NETO COMPRA:</span>
                  <span>L. {invoiceResult.calculatedTotal.toFixed(2)}</span>
                </div>
              </div>

              {/* Footer and dynamic Barcode indicator */}
              <div className="text-center pt-4 border-t-2 border-dashed border-stone-300 space-y-2">
                <div className="font-bold text-[10px] text-stone-700">ESTIMACIÓN DE ENTREGA: {invoiceResult.etaDescription}</div>
                <p className="text-[9px] text-stone-400 leading-normal">
                  ¡Gracias por comprar en Inversiones Acosta Paz! Su pedido ha sido guardado localmente de forma provisional. Envíelo a WhatsApp para autorizar el despacho.
                </p>

                {/* Stylish simulated vector barcode */}
                <div className="flex justify-center items-center h-8 gap-0.5 pt-1.5 opacity-80" aria-hidden="true">
                  {[1, 3, 1, 2, 4, 1, 3, 2, 1, 4, 2, 1, 3, 1, 2].map((w, i) => (
                    <span 
                      key={i} 
                      className="bg-black h-full" 
                      style={{ width: `${w * 1.5}px` }}
                    ></span>
                  ))}
                </div>
                <div className="text-[8px] text-stone-400 mt-1 font-mono">{invoiceResult.orderId}</div>
              </div>
            </div>

            {/* Receipt Actions panel */}
            <div className="space-y-2.5 pt-2">
              <button
                id="receipt-whatsapp-confirm"
                onClick={handleWhatsappConfirm}
                className="w-full py-3.5 px-4 bg-emerald-600 hover:bg-emerald-700 text-white font-black text-sm rounded-xl flex items-center justify-center space-x-2 shadow-md transition-all scale-100 hover:scale-[1.01] cursor-pointer"
              >
                <MessageSquare className="w-5 h-5 fill-white text-emerald-600" />
                <span>Confirmar Pedido por WhatsApp</span>
              </button>

              <button
                id="receipt-print-action"
                onClick={() => window.print()}
                className="w-full py-2.5 px-4 bg-stone-50 border border-stone-250 hover:bg-stone-100 text-stone-700 font-semibold text-xs rounded-xl flex items-center justify-center space-x-2 transition-colors cursor-pointer"
              >
                <Printer className="w-4 h-4 text-stone-500" />
                <span>Imprimir Recibo de Compra</span>
              </button>

              <button
                id="receipt-close-btn"
                onClick={handleCloseReceipt}
                className="w-full py-2.5 text-stone-400 hover:text-stone-600 text-center text-xs font-semibold hover:underline cursor-pointer"
              >
                Cerrar e iniciar nueva lista
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div id="cart-drawer-backdrop" className="fixed inset-0 z-50 bg-stone-900/40 backdrop-blur-xs flex justify-end">
      {/* Drawer content drawer block */}
      <div 
        id="cart-drawer"
        className="w-full max-w-2xl bg-stone-50 h-full flex flex-col shadow-2xl border-l border-stone-200 transform transition-transform duration-300 animate-in slide-in-from-right"
      >
        {/* Drawer Header detail */}
        <div className="bg-emerald-950 p-5 text-white flex justify-between items-center border-b border-emerald-800">
          <div className="flex items-center space-x-2">
            <div className="p-2 bg-emerald-900 rounded-lg text-amber-400">
              <ShoppingCart className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-extrabold text-base tracking-tight">Mi Carrito de Compras</h3>
              <p className="text-stone-300 text-[11px] font-mono">{cart.length} artículos agregados</p>
            </div>
          </div>
          <button 
            onClick={onClose} 
            className="p-2 hover:bg-emerald-900/70 text-emerald-200 hover:text-white rounded-xl transition-all cursor-pointer"
            id="close-cart-btn"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Empty state list */}
        {cart.length === 0 ? (
          <div className="flex-1 flex flex-col justify-center items-center text-center p-12 bg-white" id="cart-empty-view">
            <div className="w-16 h-16 bg-stone-100/80 rounded-full flex items-center justify-center mb-4 border border-stone-200/50">
              <ShoppingCart className="w-8 h-8 text-stone-300" />
            </div>
            <h4 className="text-stone-800 font-bold text-base">Su carrito está actualmente vacío</h4>
            <p className="text-stone-500 text-xs max-w-sm mt-1">
              Explore las diferentes categorías de alimentos Acosta Paz, use nuestro Planificador de Recetas Gourmet con IA o cargue su lista rápida manuscrita.
            </p>
            <button
              id="empty-cart-return-shopping"
              onClick={onClose}
              className="mt-5 px-5 py-2.5 bg-emerald-850 hover:bg-emerald-900 text-white font-bold text-xs rounded-xl shadow-xs cursor-pointer"
            >
              Comenzar a Comprar
            </button>
          </div>
        ) : (
          <div className="flex-1 overflow-y-auto min-h-0 divide-y divide-stone-200 grid grid-cols-1 md:grid-cols-12" id="cart-active-checkout-flow">
            {/* Left side list inside cart: Items list */}
            <div className="md:col-span-6 p-4 space-y-4 bg-white overflow-y-auto" id="cart-scrollable-items-list">
              <div className="flex justify-between items-center pb-2 border-b border-stone-100">
                <span className="text-xs font-black text-stone-500 uppercase tracking-wider">Productos en Cesta</span>
                <button
                  id="clear-all-cart-items"
                  onClick={onClearCart}
                  className="text-[10px] text-stone-400 hover:text-red-600 font-bold flex items-center gap-1 cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  Vaciar cesta
                </button>
              </div>

              <div className="space-y-3">
                {cart.map((item) => (
                  <div 
                    key={item.product.id} 
                    id={`cart-item-row-${item.product.id}`}
                    className="p-3 bg-stone-50 rounded-xl border border-stone-150 flex items-center justify-between gap-3 shadow-xxs"
                  >
                    <div className="flex items-center space-x-3">
                      <img
                        src={item.product.image}
                        alt={item.product.name}
                        referrerPolicy="no-referrer"
                        className="w-12 h-12 object-cover rounded-lg border border-stone-100"
                        loading="lazy"
                      />
                      <div>
                        <h5 className="text-[11px] sm:text-xs font-bold text-stone-900 truncate max-w-[120px]">{item.product.name}</h5>
                        <p className="text-[10px] text-stone-400 font-mono mt-0.5">
                          L. {item.product.price.toFixed(2)} x {item.product.unit}
                        </p>
                      </div>
                    </div>

                    <div className="flex flex-col items-end justify-between space-y-2">
                      <button
                        id={`delete-item-${item.product.id}`}
                        onClick={() => onRemoveFromCart(item.product.id)}
                        className="text-stone-300 hover:text-red-500 p-1 rounded transition-colors cursor-pointer"
                        title="Eliminar del carrito"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>

                      {/* Quantity select inputs */}
                      <div className="flex items-center bg-white rounded-lg border border-stone-200 p-0.5">
                        <button
                          id={`cart-decrease-${item.product.id}`}
                          onClick={() => onUpdateCartQuantity(item.product.id, item.quantity - 1)}
                          className="w-6 h-6 rounded bg-stone-50 border border-stone-200 text-stone-600 flex items-center justify-center hover:bg-stone-100 active:scale-95 cursor-pointer"
                        >
                          <Minus className="w-3 h-3 text-stone-600" />
                        </button>
                        <span className="text-xs font-black font-mono text-stone-800 px-2 min-w-[18px] text-center">
                          {item.quantity}
                        </span>
                        <button
                          id={`cart-increase-${item.product.id}`}
                          onClick={() => onUpdateCartQuantity(item.product.id, item.quantity + 1)}
                          className="w-6 h-6 rounded bg-stone-50 border border-stone-200 text-stone-600 flex items-center justify-center hover:bg-stone-100 active:scale-95 cursor-pointer"
                        >
                          <Plus className="w-3 h-3 text-stone-600" />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {/* Coupon inputs segment */}
              <div className="pt-4 border-t border-stone-100 space-y-2">
                <label htmlFor="coupon-code-input" className="block text-xs font-bold text-stone-700">Cupón de Descuento</label>
                <div className="flex gap-2">
                  <input
                    id="coupon-code-input"
                    type="text"
                    placeholder="Ej: ACOSTA10 o PASIONFRESCA"
                    value={couponCode}
                    onChange={(e) => setCouponCode(e.target.value)}
                    className="flex-1 p-2 border border-stone-200 rounded-lg text-xs placeholder-stone-400 focus:outline-hidden text-stone-800 uppercase"
                  />
                  <button
                    id="apply-coupon-btn"
                    onClick={handleApplyCoupon}
                    className="bg-emerald-900 text-white font-bold px-3 py-1.5 rounded-lg text-xs hover:bg-emerald-990 transition-colors cursor-pointer"
                  >
                    Aplicar
                  </button>
                </div>
                {couponStatus && (
                  <p className={`text-[10px] leading-normal font-medium ${
                    appliedDiscount > 0 ? "text-emerald-700" : "text-amber-800"
                  }`}>
                    {couponStatus}
                  </p>
                )}
              </div>
            </div>

            {/* Right side list inside cart: Delivery details & Checkout form */}
            <form 
              id="checkout-form"
              onSubmit={handleCreateOrder} 
              className="md:col-span-6 p-4 bg-stone-100 border-l border-stone-200 flex flex-col justify-between overflow-y-auto"
            >
              <div className="space-y-4">
                <span className="text-xs font-black text-stone-500 uppercase tracking-wider block">Método de Atención</span>
                
                {/* Visual choice Pick up or Delivery */}
                <div className="grid grid-cols-2 gap-2" id="delivery-method-grid">
                  <button
                    type="button"
                    id="delivery-choice-home"
                    onClick={() => setShippingMethod("envio")}
                    className={`p-3 rounded-xl border flex flex-col items-center justify-center gap-1.5 transition-all text-xs cursor-pointer ${
                      shippingMethod === "envio"
                        ? "bg-white border-emerald-800 text-emerald-950 font-black shadow-xs-emerald bg-gradient-to-b from-white to-emerald-50/10"
                        : "bg-stone-50 border-stone-200 text-stone-500 font-semibold"
                    }`}
                  >
                    <Truck className="w-5 h-5 text-emerald-700" />
                    <span>Envío a Domicilio</span>
                  </button>

                  <button
                    type="button"
                    id="delivery-choice-pickup"
                    onClick={() => setShippingMethod("retiro")}
                    className={`p-3 rounded-xl border flex flex-col items-center justify-center gap-1.5 transition-all text-xs cursor-pointer ${
                      shippingMethod === "retiro"
                        ? "bg-white border-emerald-800 text-emerald-950 font-black shadow-xs-emerald bg-gradient-to-b from-white to-emerald-50/10"
                        : "bg-stone-50 border-stone-200 text-stone-500 font-semibold"
                    }`}
                  >
                    <Store className="w-5 h-5 text-emerald-700" />
                    <span>Retiro en Tienda</span>
                  </button>
                </div>

                {/* Form fields */}
                <div className="space-y-3.5">
                  <div className="space-y-1">
                    <label htmlFor="customer-name" className="block text-xs font-bold text-stone-700">Nombre Completo *</label>
                    <input
                      id="customer-name"
                      type="text"
                      required
                      placeholder="Cesia Acosta"
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      className="w-full p-2.5 bg-white border border-stone-200 rounded-lg text-xs text-stone-850 placeholder-stone-400 focus:ring-emerald-600/30"
                    />
                  </div>

                  <div className="space-y-1">
                    <label htmlFor="customer-phone" className="block text-xs font-bold text-stone-700">Teléfono Celular *</label>
                    <input
                      id="customer-phone"
                      type="tel"
                      required
                      placeholder="+504 9988-7766"
                      value={phoneNumber}
                      onChange={(e) => setPhoneNumber(e.target.value)}
                      className="w-full p-2.5 bg-white border border-stone-200 rounded-lg text-xs text-stone-850 placeholder-stone-400 uppercase"
                    />
                  </div>

                  {shippingMethod === "envio" ? (
                    <>
                      <div className="space-y-1">
                        <label htmlFor="shipping-address" className="block text-xs font-bold text-stone-700">Dirección Exacta de Envío *</label>
                        <textarea
                          id="shipping-address"
                          required
                          rows={2}
                          placeholder="Bo. El Centro, atrás de la Alcaldía de Cortés, frente a la farmacia..."
                          value={address}
                          onChange={(e) => setAddress(e.target.value)}
                          className="w-full p-2.5 bg-white border border-stone-200 rounded-lg text-xs text-stone-850 placeholder-stone-400"
                        />
                      </div>

                      {/* Interactive distance calculator slider */}
                      <div className="bg-white p-3 rounded-xl border border-stone-200/80 space-y-2">
                        <div className="flex justify-between items-baseline text-xs font-bold">
                          <span className="text-stone-700 flex items-center gap-1">
                            <MapPin className="w-3.5 h-3.5 text-emerald-800" />
                            Distancia desde Acosta Paz Sede:
                          </span>
                          <span className="text-emerald-900 font-mono">{distanceKm} kilómetros</span>
                        </div>
                        <input
                          id="distance-slider"
                          type="range"
                          min={1}
                          max={30}
                          value={distanceKm}
                          onChange={(e) => setDistanceKm(Number(e.target.value))}
                          className="w-full h-1.5 bg-stone-100 rounded-lg appearance-none cursor-pointer accent-emerald-800"
                        />
                        <div className="flex justify-between text-[10px] text-stone-400 font-medium">
                          <span>Cerca (1 km)</span>
                          <span>Tarifa flexible</span>
                          <span>Hasta 30 km</span>
                        </div>
                        
                        {/* Summary details on shipping fee */}
                        <div className="bg-stone-50 border-t border-stone-100 pt-2 flex justify-between items-center text-[10px] text-stone-600 font-medium">
                          <span>Tarifa de despacho (L. 25 + L. 8/km)</span>
                          <span className="font-bold text-stone-900">L. {shippingFee.toFixed(2)}</span>
                        </div>
                      </div>
                    </>
                  ) : (
                    <div className="bg-amber-50 p-3.5 rounded-xl border border-amber-150 text-amber-900 text-xs leading-normal flex gap-2">
                      <Clock className="w-4 h-4 text-amber-600 flex-shrink-0 mt-0.5" />
                      <span>
                        Se le enviará un correo o mensaje cuando su pedido esté empacado y listo para retirar. No aplicará tarifas adicionales de transporte.
                      </span>
                    </div>
                  )}

                  <div className="grid grid-cols-2 gap-2">
                    <div className="space-y-1">
                      <label htmlFor="time-slots" className="block text-xs font-bold text-stone-700">Horario de Entrega</label>
                      <select
                        id="time-slots"
                        value={timeSlot}
                        onChange={(e) => setTimeSlot(e.target.value)}
                        className="w-full p-2 bg-white border border-stone-200 rounded-lg text-xs"
                      >
                        <option value="9:00 AM - 11:00 AM">9 AM - 11 AM</option>
                        <option value="11:00 AM - 1:00 PM">11 AM - 1 PM</option>
                        <option value="1:00 PM - 3:00 PM">1 PM - 3 PM</option>
                        <option value="3:00 PM - 5:00 PM">3 PM - 5 PM</option>
                        <option value="5:00 PM - 7:00 PM">5 PM - 7 PM</option>
                      </select>
                    </div>

                    <div className="space-y-1">
                      <div className="flex justify-between items-baseline">
                        <label htmlFor="delivery-notes" className="text-xs font-bold text-stone-700">Instrucciones</label>
                        <span className="text-[9px] text-stone-400">Opcional</span>
                      </div>
                      <input
                        id="delivery-notes"
                        type="text"
                        placeholder="Ej: Tocar el timbre café, etc."
                        value={deliveryNotes}
                        onChange={(e) => setDeliveryNotes(e.target.value)}
                        className="w-full p-2 bg-white border border-stone-200 rounded-lg text-xs"
                      />
                    </div>
                  </div>
                </div>
              </div>

              {/* Dynamic Bill section inside form footer */}
              <div className="border-t border-stone-200 pt-4 mt-6 space-y-4">
                <div className="bg-white p-4 rounded-xl border border-stone-200/50 space-y-2">
                  <div className="flex justify-between text-xs text-stone-500 font-medium">
                    <span>Subtotal de Artículos:</span>
                    <span className="font-mono">L. {subtotal.toFixed(2)}</span>
                  </div>
                  {discountAmount > 0 && (
                    <div className="flex justify-between text-xs text-emerald-700 font-bold">
                      <span>Descuento aplicado:</span>
                      <span className="font-mono">-L. {discountAmount.toFixed(2)}</span>
                    </div>
                  )}
                  {shippingMethod === "envio" && (
                    <div className="flex justify-between text-xs text-stone-500 font-medium">
                      <span>Logística de Envío ({distanceKm} km):</span>
                      <span className="font-mono">L. {shippingFee.toFixed(2)}</span>
                    </div>
                  )}
                  <div className="flex justify-between items-center text-sm font-black text-stone-900 border-t border-stone-100 pt-2">
                    <span className="uppercase text-xs tracking-wider">Total Acosta Paz:</span>
                    <span className="text-lg text-emerald-950 font-mono">L. {finalTotal.toFixed(2)}</span>
                  </div>
                  <div className="text-[10px] text-stone-400 mt-1 flex justify-between">
                    <span>Estimación de entrega (ETA):</span>
                    <span>{Math.round(etaMinutes)} Mins aprox</span>
                  </div>
                </div>

                <button
                  type="submit"
                  id="checkout-submit-btn"
                  className="w-full py-4 px-4 bg-emerald-850 hover:bg-emerald-950 text-white font-black text-sm rounded-xl flex items-center justify-center space-x-2 shadow-lg transition-transform hover:scale-[1.01] active:scale-99"
                >
                  <FileText className="w-5 h-5" />
                  <span>Procesar Mi Recibo Acosta</span>
                </button>
              </div>
            </form>
          </div>
        )}
      </div>
    </div>
  );
}
