export interface Product {
  id: string;
  name: string;
  category: string;
  price: number;
  unit: string;
  image: string;
  description: string;
  inStock: boolean;
}

export interface CartItem {
  product: Product;
  quantity: number;
}

export interface MatchedProduct {
  productId: string;
  quantityNeeded: number;
  reason: string;
}

export interface AIResponse {
  recipeTitle: string;
  narrative: string;
  cookingTime: string;
  difficulty: string;
  matchedProducts: MatchedProduct[];
}

export interface ParsedItem {
  rawInput: string;
  matchedProductId: string;
  quantity: number;
  confidence: "alto" | "medio" | "bajo" | string;
  reason: string;
}

export interface SmartListResponse {
  parsedItems: ParsedItem[];
}
