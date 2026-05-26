import React, { useState } from "react";
import { ClipboardList, BrainCircuit, Play, Check, ShoppingCart, Loader2, Info } from "lucide-react";
import { Product, CartItem, ParsedItem } from "../types";
import { PRODUCTS } from "../products";

interface SmartListProps {
  onAddMultipleToCart: (items: { product: Product; qty: number }[]) => void;
  isBackendHealthy: boolean;
}

export default function SmartList({ onAddMultipleToCart, isBackendHealthy }: SmartListProps) {
  const [inputText, setInputText] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [errorText, setErrorText] = useState<string | null>(null);
  const [parsedList, setParsedList] = useState<ParsedItem[]>([]);
  const [allSelected, setAllSelected] = useState<Record<string, boolean>>({});
  const [addedSuccess, setAddedSuccess] = useState(false);

  const handleParseList = async () => {
    if (!inputText.trim()) return;
    setIsLoading(true);
    setErrorText(null);
    setParsedList([]);
    setAddedSuccess(false);

    try {
      const response = await fetch("/api/ai/parse-list", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ listText: inputText })
      });

      if (!response.ok) {
        const errData = await response.json().catch(() => ({}));
        throw new Error(errData.error || `Error del servidor: código ${response.status}`);
      }

      const data = await response.json();
      
      if (data && data.parsedItems) {
        setParsedList(data.parsedItems);
        // Default select all matched elements
        const tracker: Record<string, boolean> = {};
        data.parsedItems.forEach((item: ParsedItem, idx: number) => {
          if (item.matchedProductId) {
            tracker[`${item.matchedProductId}-${idx}`] = true;
          }
        });
        setAllSelected(tracker);
      } else {
        throw new Error("No se pudo estructurar la información.");
      }
    } catch (err: any) {
      console.error(err);
      setErrorText(err.message || "Error al procesar su lista manuscrita.");
    } finally {
      setIsLoading(false);
    }
  };

  const getProductInfo = (productId: string) => {
    return PRODUCTS.find((p) => p.id === productId);
  };

  const toggleSelection = (key: string) => {
    setAllSelected((prev) => ({
      ...prev,
      [key]: !prev[key]
    }));
  };

  const handleApplyToCart = () => {
    const itemsToAdd: { product: Product; qty: number }[] = [];

    parsedList.forEach((item, idx) => {
      const isChecked = allSelected[`${item.matchedProductId}-${idx}`];
      if (isChecked && item.matchedProductId) {
        const prod = getProductInfo(item.matchedProductId);
        if (prod) {
          itemsToAdd.push({
            product: prod,
            qty: item.quantity > 0 ? item.quantity : 1
          });
        }
      }
    });

    if (itemsToAdd.length > 0) {
      onAddMultipleToCart(itemsToAdd);
      setAddedSuccess(true);
      setTimeout(() => setAddedSuccess(false), 2000);
    }
  };

  return (
    <div id="smart-list-container" className="space-y-6">
      {/* Intro visual banner */}
      <div className="bg-gradient-to-br from-emerald-900 to-emerald-950 p-6 sm:p-8 rounded-3xl text-white shadow-lg space-y-3 border border-emerald-800">
        <div className="flex items-center space-x-3" id="smart-list-title-block">
          <div className="p-3 bg-emerald-500 rounded-2xl text-white shadow-inner">
            <ClipboardList className="w-6 h-6" />
          </div>
          <div>
            <span className="text-[10px] bg-emerald-400/20 text-emerald-300 font-bold px-2.5 py-0.5 rounded-full uppercase tracking-wider border border-emerald-500/15">
              Escáner de Lista Libre
            </span>
            <h2 className="text-xl sm:text-2xl font-black mt-1">Interprete su nota o mensaje con un click</h2>
          </div>
        </div>
        <p className="text-emerald-200 text-sm leading-relaxed max-w-2xl">
          ¿Tiene su lista escrita en una nota rápida o se la enviaron desordenada por mensaje? 
          Péguela aquí tal como está. El Asistente Acosta Paz analizará y emparejará el texto con nuestros productos disponibles, estimando las cantidades idóneas.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left column: Text Input Area */}
        <div className="lg:col-span-5 space-y-4" id="smart-list-input-column">
          <div className="bg-white rounded-2xl p-5 border border-stone-200/80 shadow-xs space-y-4">
            <div>
              <label htmlFor="raw-list-textarea" className="block text-sm font-bold text-stone-900">
                Pegue su lista de compras manuscrita o dictada
              </label>
              <p className="text-[11px] text-stone-500 mt-0.5">Separe las líneas por comas o saltos de línea.</p>
            </div>

            <div className="space-y-3">
              <textarea
                id="raw-list-textarea"
                rows={6}
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                placeholder="Ejemplo:&#10;- 2 aguacates maduros&#10;- un cartón de huevos de 30 unidades&#10;- un litro de leche&#10;- plátano maduro frito"
                className="w-full p-3.5 rounded-xl border border-stone-200 focus:outline-hidden focus:ring-2 focus:ring-emerald-600/30 focus:border-emerald-600 placeholder-stone-400 text-stone-800 text-xs transition-all font-mono leading-relaxed bg-stone-50/50"
              />

              <button
                id="process-smart-list-btn"
                onClick={handleParseList}
                disabled={isLoading || !inputText.trim()}
                className="w-full py-3 px-4 bg-emerald-850 hover:bg-emerald-950 text-white font-bold rounded-xl text-sm transition-all flex items-center justify-center space-x-2 shadow-xs cursor-pointer disabled:opacity-40"
              >
                {isLoading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Traduciendo lista Acosta Paz...</span>
                  </>
                ) : (
                  <>
                    <Play className="w-4 h-4" />
                    <span>Llenar carrito automáticamente</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>

        {/* Right column: Extracted matched products */}
        <div className="lg:col-span-7" id="smart-list-results-column">
          {isLoading && (
            <div className="bg-white rounded-2xl p-8 border border-stone-200 text-center space-y-5 flex flex-col justify-center items-center min-h-[360px]">
              <div className="relative">
                <BrainCircuit className="w-12 h-12 text-emerald-800 animate-pulse" />
                <span className="absolute -top-1 -right-1 flex h-3 w-3">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-3 w-3 bg-emerald-500"></span>
                </span>
              </div>
              <div className="space-y-1">
                <h4 className="text-stone-900 font-bold text-sm">El Asistente está descifrando su mensaje...</h4>
                <p className="text-stone-400 text-xs max-w-xs mx-auto">Calculando correspondencia con frutas, carnes, lácteos y abarrotes de la casa.</p>
              </div>
            </div>
          )}

          {errorText && (
            <div className="bg-amber-50 border border-amber-200 rounded-2xl p-6 text-center space-y-3" id="smart-list-error">
              <span className="text-xl">⚠️</span>
              <h4 className="text-amber-800 font-bold text-sm">Nota de Configuración de la Lista Rápida</h4>
              <p className="text-stone-600 text-xs leading-relaxed max-w-xs mx-auto">
                No pudimos procesar la lista usando IA. Por favor verifique que su clave secreta de Gemini API esté activa en su panel del editor.
              </p>
              <div className="bg-amber-100/50 p-3 rounded-lg text-left font-mono text-[10px] text-amber-900 break-all">
                {errorText}
              </div>
            </div>
          )}

          {!isLoading && !errorText && parsedList.length === 0 && (
            <div className="bg-stone-50 border-2 border-dashed border-stone-200 rounded-2xl p-8 text-center flex flex-col justify-center items-center min-h-[360px]" id="smart-list-empty-state">
              <ClipboardList className="w-12 h-12 text-stone-300 mb-3" />
              <h4 className="text-stone-700 font-bold text-sm">Su lista resuelta aparecerá aquí</h4>
              <p className="text-stone-400 text-xs max-w-sm mt-1">
                Copie de su bloc de notas o chat de teléfono, péguelo en el recuadro izquierdo y presione el botón para resolver su lista.
              </p>
            </div>
          )}

          {!isLoading && parsedList.length > 0 && (
            <div className="bg-white rounded-2xl border border-stone-200/80 shadow-md divide-y divide-stone-100 overflow-hidden" id="smart-list-resolved-card">
              {/* Card Header with count and apply button */}
              <div className="p-4 bg-stone-50 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
                <div>
                  <h3 className="text-sm font-black text-stone-900">Artículos Identificados</h3>
                  <p className="text-[10px] text-stone-500">Marque las casillas para confirmar qué llevará.</p>
                </div>

                <button
                  id="smart-list-apply-btn"
                  onClick={handleApplyToCart}
                  disabled={addedSuccess}
                  className={`px-4 py-2 rounded-xl text-xs font-bold flex items-center space-x-1.5 transition-all cursor-pointer ${
                    addedSuccess
                      ? "bg-emerald-600 text-white"
                      : "bg-emerald-800 hover:bg-emerald-950 text-white shadow-xs"
                  }`}
                >
                  {addedSuccess ? (
                    <>
                      <Check className="w-4 h-4" />
                      <span>¡Carrito Llenado!</span>
                    </>
                  ) : (
                    <>
                      <ShoppingCart className="w-4 h-4" />
                      <span>Añadir seleccionados al carrito</span>
                    </>
                  )}
                </button>
              </div>

              {/* Parsed items checklist */}
              <div className="p-4 sm:p-5 divide-y divide-stone-100 max-h-96 overflow-y-auto" id="smart-list-matched-items">
                {parsedList.map((item, idx) => {
                  const hasMatch = !!item.matchedProductId;
                  const matchedP = hasMatch ? getProductInfo(item.matchedProductId) : null;
                  const selectKey = `${item.matchedProductId}-${idx}`;
                  const isChecked = hasMatch && allSelected[selectKey];

                  return (
                    <div 
                      key={idx} 
                      id={`parsed-item-row-${idx}`}
                      className={`py-3 flex items-start justify-between gap-4 ${
                        !hasMatch ? "opacity-60 bg-stone-50/50 p-2.5 rounded-lg my-1" : ""
                      }`}
                    >
                      <div className="flex items-start space-x-3 flex-1">
                        {/* Custom status action checkbox */}
                        {hasMatch ? (
                          <input
                            type="checkbox"
                            id={`parse-checkbox-${idx}`}
                            checked={!!isChecked}
                            onChange={() => toggleSelection(selectKey)}
                            className="mt-1 w-4.5 h-4.5 text-emerald-800 rounded border-stone-300 focus:ring-emerald-600 cursor-pointer accent-emerald-800"
                          />
                        ) : (
                          <span className="text-xs text-amber-500 mt-1">⚠️</span>
                        )}

                        <div>
                          <div className="flex items-center space-x-1.5">
                            <span className="text-xs font-semibold text-stone-500">Usted escribió:</span>
                            <span className="text-xs font-black italic text-stone-800">"{item.rawInput}"</span>
                          </div>

                          {matchedP ? (
                            <div className="mt-1 flex items-center space-x-2">
                              <img
                                src={matchedP.image}
                                alt={matchedP.name}
                                referrerPolicy="no-referrer"
                                className="w-8 h-8 rounded-lg object-cover border border-stone-100"
                              />
                              <div>
                                <p className="text-xs font-bold text-emerald-950">{matchedP.name}</p>
                                <p className="text-[10px] text-stone-400 font-mono">
                                  Precio sugerido: L. {matchedP.price.toFixed(2)} x {item.quantity || 1} {matchedP.unit}(s) = 
                                  <span className="text-emerald-900 font-bold ml-1">L. {(matchedP.price * (item.quantity || 1)).toFixed(2)}</span>
                                </p>
                              </div>
                            </div>
                          ) : (
                            <p className="text-[10px] text-stone-500 mt-1 italic">
                              No encontramos equivalencia exacta para este artículo de forma directa.
                            </p>
                          )}

                          {/* Confidence badge and clarification reason */}
                          <div className="flex items-center space-x-2 mt-2">
                            <span className={`text-[9px] font-black uppercase px-2 py-0.5 rounded-full ${
                              item.confidence === "alto" 
                                ? "bg-emerald-100 text-emerald-800 border border-emerald-250" 
                                : "bg-amber-100 text-amber-850 border border-amber-250"
                            }`}>
                              Confianza {item.confidence}
                            </span>
                            <span className="text-[10px] text-stone-500">• {item.reason}</span>
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
