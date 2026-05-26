import React, { useState } from "react";
import { Sparkles, BrainCircuit, ChefHat, Clock, Layers, ArrowRight, Check, ShoppingCart, Loader2, Plus } from "lucide-react";
import { Product, AIResponse, CartItem } from "../types";
import { PRODUCTS } from "../products";

interface AIPlannerProps {
  onAddMultipleToCart: (items: { product: Product; qty: number }[]) => void;
  isBackendHealthy: boolean;
}

const PRESETS = [
  {
    title: "Almuerzo Típico Familiar",
    icon: "🇭🇳",
    prompt: "Sugerencia de Almuerzo Típico Hondureño familiar. Debe incluir plátano maduro frito, queso blanco semi-seco, frijoles nuevos y crema."
  },
  {
    title: "Arroz con Pollo Acosta",
    icon: "🍗",
    prompt: "Receta casera de Arroz con Pollo Acosta para 4 personas. Quiero ingredientes como pechuga de pollo, arroz y cebolla roja."
  },
  {
    title: "Cena Romántica de Lujo",
    icon: "🕯️",
    prompt: "Quiero preparar una Cena Romántica de Lujo fácil para 2 personas. Sugiere algo con carnes seleccionadas y una ensalada fresca con aguacate."
  },
  {
    title: "Dieta Saludable / Verde",
    icon: "🥗",
    prompt: "Ideas de Desayuno y Cena Saludable baja en carbohidratos usando lechuga romana, aguacate premium, tomates y huevos orgánicos."
  }
];

export default function AIPlanner({ onAddMultipleToCart, isBackendHealthy }: AIPlannerProps) {
  const [userInput, setUserInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [loadingStep, setLoadingStep] = useState(0);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [aiResponse, setAiResponse] = useState<AIResponse | null>(null);
  const [addedDirectly, setAddedDirectly] = useState(false);

  const startLoadingSteps = () => {
    setLoadingStep(0);
    const interval = setInterval(() => {
      setLoadingStep((prev) => {
        if (prev >= 3) {
          clearInterval(interval);
          return 3;
        }
        return prev + 1;
      });
    }, 1800);
    return interval;
  };

  const executeRecipeAI = async (promptText: string) => {
    setIsLoading(true);
    setErrorMessage(null);
    setAiResponse(null);
    setAddedDirectly(false);
    const intervalId = startLoadingSteps();

    try {
      const res = await fetch("/api/ai/recipe", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt: promptText })
      });

      clearInterval(intervalId);

      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        throw new Error(errData.error || `Error del servidor: código ${res.status}`);
      }

      const data: AIResponse = await res.json();
      setAiResponse(data);
    } catch (err: any) {
      console.error(err);
      setErrorMessage(err.message || "No se pudo conectar con el asistente AI. Asegúrese de tener el Secrets GEMINI_API_KEY configurado.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleAddAllToCart = () => {
    if (!aiResponse || !aiResponse.matchedProducts) return;

    const itemsToAdd = aiResponse.matchedProducts
      .map((item) => {
        const realProduct = PRODUCTS.find((p) => p.id === item.productId);
        if (realProduct) {
          return { product: realProduct, qty: item.quantityNeeded };
        }
        return null;
      })
      .filter((item): item is { product: Product; qty: number } => item !== null);

    if (itemsToAdd.length > 0) {
      onAddMultipleToCart(itemsToAdd);
      setAddedDirectly(true);
      setTimeout(() => setAddedDirectly(false), 2000);
    }
  };

  const getProductInfo = (productId: string) => {
    return PRODUCTS.find((p) => p.id === productId);
  };

  const loadingMessages = [
    "Consultando al Chef Digital Acosta Paz...",
    "Buscando los ingredientes más frescos en las estanterías de nuestra tienda...",
    "Amalgamando paso a paso para su receta ideal...",
    "Dando los últimos toques gourmet a su menú..."
  ];

  return (
    <div id="ai-planner-container" className="space-y-6">
      {/* Introduction box */}
      <div className="bg-gradient-to-br from-emerald-900 to-emerald-950 p-6 sm:p-8 rounded-3xl text-white shadow-lg space-y-4 border border-emerald-800">
        <div className="flex items-center space-x-3" id="ai-planner-header">
          <div className="p-3 bg-amber-500 rounded-2xl text-emerald-950 shadow-inner">
            <BrainCircuit className="w-6 h-6 animate-pulse" />
          </div>
          <div>
            <span className="text-[10px] bg-amber-500/25 text-amber-300 font-bold px-2.5 py-0.5 rounded-full uppercase tracking-widest border border-amber-500/20">
              Usa Tecnología Gemini 3.5
            </span>
            <h2 className="text-xl sm:text-2xl font-black mt-1">Crea tu Menú con Inteligencia Artificial</h2>
          </div>
        </div>
        <p className="text-emerald-200 text-sm leading-relaxed max-w-2xl">
          Escribe lo que quieres preparar en casa o selecciona una opción rápida. 
          Nuestra Inteligencia Artificial redactará una receta paso a paso para ti y, además, 
          <strong> buscará en tiempo real qué ingredientes tenemos en Inversiones Acosta Paz </strong> 
          para que los agregues directamente a tu lista sin tener que buscarlos uno por uno.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left column: input field & shortcuts */}
        <div className="lg:col-span-5 space-y-4" id="ai-input-column">
          <div className="bg-white rounded-2xl p-5 border border-stone-200/80 shadow-xs space-y-4">
            <h3 className="font-bold text-stone-900 text-sm flex items-center justify-between">
              <span>¿Qué prepararás hoy?</span>
            </h3>

            {/* AI Prompt Input Bar */}
            <div className="space-y-2">
              <textarea
                id="ai-prompt-textarea"
                rows={4}
                value={userInput}
                onChange={(e) => setUserInput(e.target.value)}
                placeholder="Ej: Quiero cenar algo ligero con aguacate y tomates para 3 personas, o una sugerencia para comer con frijoles..."
                className="w-full p-3.5 rounded-xl border border-stone-200 focus:outline-hidden focus:ring-2 focus:ring-emerald-600/30 focus:border-emerald-600 placeholder-stone-400 text-stone-800 text-sm transition-all resize-none bg-stone-50/50"
              />
              <button
                id="submit-ai-prompt-btn"
                onClick={() => executeRecipeAI(userInput)}
                disabled={isLoading || !userInput.trim()}
                className="w-full py-3 px-4 bg-emerald-850 hover:bg-emerald-900 text-white font-bold rounded-xl text-sm transition-all flex items-center justify-center space-x-2 shadow-xs cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
              >
                {isLoading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Calculando receta inteligente...</span>
                  </>
                ) : (
                  <>
                    <ChefHat className="w-4 h-4" />
                    <span>Generar Receta e Ingredientes</span>
                  </>
                )}
              </button>
            </div>

            {/* Preset shortcut buttons */}
            <div className="border-t border-stone-100 pt-4 space-y-2">
              <span className="text-[11px] text-stone-400 font-bold uppercase tracking-wider block">Sugerencias Acosta Paz</span>
              <div className="grid grid-cols-1 gap-2" id="ai-presets">
                {PRESETS.map((preset, idx) => (
                  <button
                    key={idx}
                    id={`ai-preset-${idx}`}
                    onClick={() => {
                      setUserInput(preset.prompt);
                      executeRecipeAI(preset.prompt);
                    }}
                    disabled={isLoading}
                    className="w-full p-3 rounded-xl border border-stone-150 hover:border-emerald-600/40 hover:bg-stone-50 text-left text-xs text-stone-700 font-semibold transition-all flex items-center justify-between group cursor-pointer disabled:opacity-50"
                  >
                    <div className="flex items-center space-x-2.5">
                      <span className="text-base">{preset.icon}</span>
                      <span className="group-hover:text-emerald-900">{preset.title}</span>
                    </div>
                    <ArrowRight className="w-3.5 h-3.5 text-stone-400 group-hover:translate-x-1 transition-transform" />
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Right column: AI results or Loading bar */}
        <div className="lg:col-span-7" id="ai-results-column">
          {isLoading && (
            <div className="bg-white rounded-2xl p-8 border border-stone-200 text-center space-y-6 flex flex-col justify-center items-center min-h-[400px]">
              <div className="relative">
                <div className="w-16 h-16 rounded-full border-4 border-emerald-100 border-t-emerald-800 animate-spin"></div>
                <ChefHat className="absolute inset-0 m-auto w-6 h-6 text-emerald-800 animate-pulse" />
              </div>
              <div className="space-y-2">
                <h4 className="text-stone-900 font-bold font-mono text-sm">
                  {loadingMessages[loadingStep]}
                </h4>
                <div className="w-48 bg-stone-100 h-1.5 rounded-full overflow-hidden mx-auto">
                  <div 
                    className="bg-emerald-800 h-full transition-all duration-1000"
                    style={{ width: `${(loadingStep + 1) * 25}%` }}
                  ></div>
                </div>
                <p className="text-stone-400 text-xs">Mapeando base de datos de productos en vivo...</p>
              </div>
            </div>
          )}

          {errorMessage && (
            <div className="bg-amber-50 border border-amber-200 rounded-2xl p-6 text-center space-y-3" id="ai-error-panel">
              <span className="text-2xl">⚠️</span>
              <h4 className="text-amber-800 font-bold text-sm">Nota de Configuración del Asistente</h4>
              <p className="text-stone-600 text-xs leading-relaxed max-w-sm mx-auto">
                No pudimos conectar con los servicios de Inteligencia Artificial. Esto se debe comúnmente a que el 
                <strong> Secrets GEMINI_API_KEY</strong> de Google AI Studio aún no ha sido cargado.
              </p>
              <div className="bg-amber-100/60 p-3.5 rounded-xl text-left border border-amber-200/50">
                <p className="text-[11px] font-mono text-amber-900 leading-normal break-all">
                  Detalle técnico: {errorMessage}
                </p>
              </div>
              <p className="text-[11px] text-stone-400">
                Por favor, define la variable <code>GEMINI_API_KEY</code> en la barra superior o en tu configuración local.
              </p>
            </div>
          )}

          {!isLoading && !errorMessage && !aiResponse && (
            <div className="bg-stone-50 border-2 border-dashed border-stone-200 rounded-2xl p-8 text-center flex flex-col justify-center items-center min-h-[400px]" id="ai-blank-state">
              <ChefHat className="w-12 h-12 text-stone-300 mb-3" />
              <h4 className="text-stone-700 font-bold text-sm">Su receta se mostrará aquí</h4>
              <p className="text-stone-400 text-xs max-w-xs mt-1">
                Escriba qué desea cocinar y nuestro chef Acosta Paz le organizará el menú en segundos.
              </p>
            </div>
          )}

          {!isLoading && aiResponse && (
            <div className="bg-white rounded-2xl border border-stone-200/80 shadow-md divide-y divide-stone-100 overflow-hidden" id="ai-recipe-result-card">
              {/* Recipe title Header */}
              <div className="p-5 sm:p-6 bg-gradient-to-r from-emerald-50 to-amber-50 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
                <div>
                  <span className="text-[10px] text-emerald-800 font-black uppercase tracking-wider">Menú Recomendado</span>
                  <h3 className="text-lg font-black text-stone-900 mt-1">{aiResponse.recipeTitle}</h3>
                </div>
                <div className="flex space-x-2 text-xs">
                  <span className="bg-white border border-stone-200 px-3 py-1 rounded-lg flex items-center space-x-1 font-semibold text-stone-600">
                    <Clock className="w-3.5 h-3.5 text-stone-400" />
                    <span>{aiResponse.cookingTime}</span>
                  </span>
                  <span className="bg-emerald-800 text-white px-3 py-1 rounded-lg font-semibold flex items-center space-x-1">
                    <Layers className="w-3.5 h-3.5" />
                    <span>{aiResponse.difficulty}</span>
                  </span>
                </div>
              </div>

              {/* Recipe Steps narrative */}
              <div className="p-5 sm:p-6 space-y-4">
                <h4 className="text-xs font-bold text-stone-400 uppercase tracking-widest flex items-center gap-1">
                  <ChefHat className="w-4 h-4 text-emerald-600" /> Insctrucciones y Preparación
                </h4>
                {/* Styled text blocks representation container */}
                <div className="text-stone-700 text-sm leading-relaxed whitespace-pre-wrap max-h-80 overflow-y-auto pr-2 scrollbar-thin">
                  {aiResponse.narrative}
                </div>
              </div>

              {/* Real products in-store integrated */}
              <div className="p-5 sm:p-6 bg-stone-50/50 space-y-4">
                <div className="flex justify-between items-center">
                  <div>
                    <h4 className="text-xs font-bold text-stone-800 uppercase tracking-widest flex items-center gap-1.5">
                      <ShoppingCart className="w-4 h-4 text-amber-500" />
                      <span>Ingredientes disponibles en Acosta Paz</span>
                    </h4>
                    <p className="text-[10px] text-stone-400">Ahorre tiempo agregándolos en combo directamente.</p>
                  </div>
                  
                  {aiResponse.matchedProducts.length > 0 && (
                    <button
                      id="ai-add-combo-btn"
                      onClick={handleAddAllToCart}
                      disabled={addedDirectly}
                      className={`px-3 py-1.5 rounded-lg text-xs font-bold flex items-center space-x-1.5 transition-all cursor-pointer ${
                        addedDirectly 
                          ? "bg-emerald-600 text-white" 
                          : "bg-amber-500 hover:bg-amber-600 text-emerald-950 font-black shadow-xs"
                      }`}
                    >
                      {addedDirectly ? (
                        <>
                          <Check className="w-3.5 h-3.5" />
                          <span>¡Agregados al Carrito!</span>
                        </>
                      ) : (
                        <>
                          <Plus className="w-3.5 h-3.5" />
                          <span>Llevar ingredientes ({aiResponse.matchedProducts.length})</span>
                        </>
                      )}
                    </button>
                  )}
                </div>

                {aiResponse.matchedProducts.length === 0 ? (
                  <p className="text-stone-500 text-xs italic">La receta requiere de ingredientes que se asumen en alacena básica, no se requieren compras adicionales.</p>
                ) : (
                  <div className="grid grid-cols-1 gap-2.5" id="ai-ingredient-rows">
                    {aiResponse.matchedProducts.map((item, idx) => {
                      const realP = getProductInfo(item.productId);
                      if (!realP) return null;

                      return (
                        <div 
                          key={idx} 
                          id={`ai-ingredient-${item.productId}`}
                          className="bg-white p-3 rounded-xl border border-stone-150 flex items-center justify-between shadow-xxs gap-4"
                        >
                          <div className="flex items-center space-x-3">
                            <img
                              src={realP.image}
                              alt={realP.name}
                              referrerPolicy="no-referrer"
                              className="w-10 h-10 object-cover rounded-lg border border-stone-100"
                            />
                            <div>
                              <p className="text-xs font-bold text-stone-900">{realP.name}</p>
                              <div className="flex items-center space-x-1.5 mt-0.5 text-[10px] text-stone-500 font-medium">
                                <span className="bg-stone-100 px-1.5 py-0.2 rounded font-semibold text-stone-600">
                                  L. {realP.price.toFixed(2)}
                                </span>
                                <span>• Receta sugiere: {item.quantityNeeded} {realP.unit}(s)</span>
                              </div>
                              <p className="text-[10px] text-emerald-800 leading-normal italic mt-1 font-medium bg-emerald-50/50 px-2 py-0.5 rounded">
                                " {item.reason} "
                              </p>
                            </div>
                          </div>

                          <div className="text-right">
                            <span className="text-xs font-bold text-emerald-950 font-mono block">
                              L. {(realP.price * item.quantityNeeded).toFixed(2)}
                            </span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
