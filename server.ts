import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";
import dotenv from "dotenv";
import { PRODUCTS } from "./src/products.js"; // In Node with ESM/TSX, .js can work or importing ts directly. With tsx, directly importing .ts or .js works. Let's do direct typescript import:

// Load environment variables
dotenv.config();

// Ensure lazy loading of Gemini API
let aiClient: GoogleGenAI | null = null;

function getGenAI(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error("GEMINI_API_KEY is not defined in the environment. Please configure it in your Secrets tab.");
  }
  if (!aiClient) {
    aiClient = new GoogleGenAI({
      apiKey: apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        }
      }
    });
  }
  return aiClient;
}

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // API Route: Check AI Configuration & health
  app.get("/api/health", (req, res) => {
    res.json({
      status: "ok",
      hasApiKey: !!process.env.GEMINI_API_KEY,
      time: new Date().toISOString()
    });
  });

  // API Route: Get available product database
  app.get("/api/products", (req, res) => {
    res.json({ products: PRODUCTS });
  });

  // API Route: AI assistant recipe suggestions & cart mapping
  app.post("/api/ai/recipe", async (req, res) => {
    try {
      const { prompt } = req.body;
      if (!prompt || typeof prompt !== "string") {
        return res.status(400).json({ error: "El campo 'prompt' es requerido." });
      }

      const client = getGenAI();
      
      // Simplify inventory for the prompt context
      const miniInventory = PRODUCTS.map(p => ({
        id: p.id,
        name: p.name,
        category: p.category,
        priceInLempiras: p.price,
        unit: p.unit,
        description: p.description
      }));

      const systemPrompt = `Eres el asistente culinario e inteligente del Súper "Inversiones Acosta Paz". 
Tu labor es responder a la solicitud del cliente (que busca sugerencias de recetas, menús o comidas para su hogar) brindando una respuesta en español sumamente cálida, familiar y profesional.
Debes sugerir una receta o plan en formato Markdown para la narrativa, y además asimilar los ingredientes con los productos reales disponibles en nuestro súper.

Inventario real disponible en Inversiones Acosta Paz:
${JSON.stringify(miniInventory, null, 2)}

Importante:
1. Trata de encontrar coincidencias lógicas entre los ingredientes que requiera tu receta y los productos que tenemos en el súper.
2. Si un ingrediente clave coincide, agrégalo a "matchedProducts" especificando el "productId", una cantidad razonable sugerida para la receta, y una justificación breve en "reason".
3. Responde estrictamente con un formato JSON adecuado acorde a la estructura solicitada. No agregues formatos de bloque Markdown como \`\`\`json fuera de la respuesta limpia.`;

      const response = await client.models.generateContent({
        model: "gemini-3.5-flash",
        contents: prompt,
        config: {
          systemInstruction: systemPrompt,
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              recipeTitle: { type: Type.STRING, description: "El título de la receta o menú sugerido." },
              narrative: { type: Type.STRING, description: "Una explicación detallada con paso a paso e ingredientes descrita de manera sumamente cálida en español usando formato Markdown." },
              cookingTime: { type: Type.STRING, description: "Tiempo aproximado de preparación (ej: '45 minutos')." },
              difficulty: { type: Type.STRING, description: "Dificultad (ej: 'Fácil', 'Intermedio', 'Avanzado')." },
              matchedProducts: {
                type: Type.ARRAY,
                description: "Lista de productos del súper real que coinciden perfectamente con los ingredientes.",
                items: {
                  type: Type.OBJECT,
                  properties: {
                    productId: { type: Type.STRING, description: "ID exacto del producto (ej: 'prod-2')." },
                    quantityNeeded: { type: Type.INTEGER, description: "Cantidad sugerida de este producto." },
                    reason: { type: Type.STRING, description: "Explicación breve de para qué se usará en la receta (ej: 'Para la base de la salsa de tomate de la lasaña')." }
                  },
                  required: ["productId", "quantityNeeded", "reason"]
                }
              }
            },
            required: ["recipeTitle", "narrative", "cookingTime", "difficulty", "matchedProducts"]
          }
        }
      });

      const responseText = response.text;
      if (!responseText) {
        throw new Error("No se obtuvo respuesta del modelo.");
      }

      const parsedJSON = JSON.parse(responseText.trim());
      res.json(parsedJSON);
    } catch (error: any) {
      console.error("Error en /api/ai/recipe:", error);
      res.status(500).json({ error: error.message || "Error al procesar la receta con Inteligencia Artificial." });
    }
  });

  // API Route: AI smart list parsing
  app.post("/api/ai/parse-list", async (req, res) => {
    try {
      const { listText } = req.body;
      if (!listText || typeof listText !== "string") {
        return res.status(400).json({ error: "El campo 'listText' es requerido." });
      }

      const client = getGenAI();

      const miniInventory = PRODUCTS.map(p => ({
        id: p.id,
        name: p.name,
        category: p.category,
        priceInLempiras: p.price,
        unit: p.unit
      }));

      const systemPrompt = `Eres el extractor de listas de compras de "Inversiones Acosta Paz". 
Tu labor es recibir un bloque de texto libre desordenado, manuscrito o dictado con cosas que el cliente quiere comprar.
Debes interpretar cada artículo, identificar de qué producto se trata, estimar la cantidad solicitada (si especifican un número u otra indicación, sino por defecto 1), y mapearlo al ID del producto que de verdad tenemos en nuestra tienda.

Inventario real disponible en Inversiones Acosta Paz:
${JSON.stringify(miniInventory, null, 2)}

Reglas de Negocio:
- Intenta emparejar de manera inteligente. Por ejemplo, "leche" se empareja con "prod-10" (Leche Entera Acosta Paz 1L).
- "un cartón de huevos" o "huevos" se empareja con "prod-12" (Huevos de Granja Súper).
- "aguacate" se empareja con "prod-1".
- Retorna únicamente el objeto JSON con la lista ordenada de productos que coincidieron.`;

      const response = await client.models.generateContent({
        model: "gemini-3.5-flash",
        contents: listText,
        config: {
          systemInstruction: systemPrompt,
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              parsedItems: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    rawInput: { type: Type.STRING, description: "El texto original escrito del producto (ej: '3 manzanas')." },
                    matchedProductId: { type: Type.STRING, description: "El ID del producto coincidente de las opciones de nuestra tienda, o vacío '' si no se encontró coincidencia clara." },
                    quantity: { type: Type.INTEGER, description: "La cantidad deducida que el cliente desea comprar." },
                    confidence: { type: Type.STRING, description: "Nivel de confianza: 'alto', 'medio', 'bajo'." },
                    reason: { type: Type.STRING, description: "Justificación de la equivalencia (ej: 'Mapeado a Manzana Gala, cantidad 3 sugerida')." }
                  },
                  required: ["rawInput", "quantity", "confidence", "reason"]
                }
              }
            },
            required: ["parsedItems"]
          }
        }
      });

      const responseText = response.text;
      if (!responseText) {
        throw new Error("No se obtuvo respuesta de extracción del modelo.");
      }

      const parsedJSON = JSON.parse(responseText.trim());
      res.json(parsedJSON);
    } catch (error: any) {
      console.error("Error en /api/ai/parse-list:", error);
      res.status(500).json({ error: error.message || "Error al interpretar la lista de compras." });
    }
  });

  // Vite integration for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
