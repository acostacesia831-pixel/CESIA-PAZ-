export interface Product {
  id: string;
  name: string;
  category: string;
  price: number; // In Lempiras (L.)
  unit: string;
  image: string;
  description: string;
  inStock: boolean;
}

export const CATEGORIES = [
  { id: "all", name: "Todos los productos", label: "Todo" },
  { id: "frutas-verduras", name: "Frutas y Verduras", label: "Fresco" },
  { id: "carnes", name: "Carnes y Aves", label: "Carnes" },
  { id: "lacteos-huevos", name: "Lácteos y Huevos", label: "Lácteos" },
  { id: "despensa", name: "Abarrotes y Despensa", label: "Despensa" },
  { id: "bebidas", name: "Bebidas", label: "Bebidas" },
  { id: "limpieza", name: "Cuidado y Limpieza", label: "Limpieza" }
];

export const PRODUCTS: Product[] = [
  // Frutas y Verduras
  {
    id: "prod-1",
    name: "Aguacate Haas Premium",
    category: "frutas-verduras",
    price: 35.00,
    unit: "unidad",
    image: "https://images.unsplash.com/photo-1523049673857-eb18f1d7b578?auto=format&fit=crop&q=80&w=400",
    description: "Aguacate maduro y cremoso, perfecto para guarniciones y guacamoles.",
    inStock: true
  },
  {
    id: "prod-2",
    name: "Tomate Manzano Fresco",
    category: "frutas-verduras",
    price: 24.00,
    unit: "lb",
    image: "https://images.unsplash.com/photo-1595855759920-86582396756a?auto=format&fit=crop&q=80&w=400",
    description: "Tomates jugosos cosechados localmente, ideales para ensaladas y guisados.",
    inStock: true
  },
  {
    id: "prod-3",
    name: "Plátano Maduro de la Casa",
    category: "frutas-verduras",
    price: 8.00,
    unit: "unidad",
    image: "https://images.unsplash.com/photo-1571771894821-ce9b6c11b08e?auto=format&fit=crop&q=80&w=400",
    description: "Plátano dulce para freír, un clásico en los hogares Acosta Paz.",
    inStock: true
  },
  {
    id: "prod-4",
    name: "Manzana Gala Seleccionada",
    category: "frutas-verduras",
    price: 15.00,
    unit: "unidad",
    image: "https://images.unsplash.com/photo-1560806887-1e4cd0b6cbd6?auto=format&fit=crop&q=80&w=400",
    description: "Manzanas crujientes e importadas de la mejor calidad.",
    inStock: true
  },
  {
    id: "prod-5",
    name: "Lechuga Romana Fresca",
    category: "frutas-verduras",
    price: 28.00,
    unit: "unidad",
    image: "https://images.unsplash.com/photo-1622206151226-05ec95ef6abd?auto=format&fit=crop&q=80&w=400",
    description: "Hojas frescas e hidropónicas, de textura crujiente.",
    inStock: true
  },
  {
    id: "prod-6",
    name: "Cebolla Roja Premium",
    category: "frutas-verduras",
    price: 18.00,
    unit: "lb",
    image: "https://images.unsplash.com/photo-1618220179428-22790b461013?auto=format&fit=crop&q=80&w=400",
    description: "Cebollas rojas seleccionadas, de sabor picante y dulce.",
    inStock: true
  },

  // Carnes y Aves
  {
    id: "prod-7",
    name: "Pechuga de Pollo Fresca",
    category: "carnes",
    price: 55.00,
    unit: "lb",
    image: "https://images.unsplash.com/photo-1604503468506-a8da13d82791?auto=format&fit=crop&q=80&w=400",
    description: "Pechuga deshuesada sin piel, limpia y lista para cocinar.",
    inStock: true
  },
  {
    id: "prod-8",
    name: "Carne de Res Molida Especial",
    category: "carnes",
    price: 85.00,
    unit: "lb",
    image: "https://images.unsplash.com/photo-1588168333986-5078647a5c0e?auto=format&fit=crop&q=80&w=400",
    description: "Corte magro de res de primera calidad, molido higiénicamente.",
    inStock: true
  },
  {
    id: "prod-9",
    name: "Chuleta de Cerdo Fresca",
    category: "carnes",
    price: 68.00,
    unit: "lb",
    image: "https://images.unsplash.com/photo-1432139786598-c11255044aa7?auto=format&fit=crop&q=80&w=400",
    description: "Chuletas tiernas con una jugosidad inigualable para la parrilla.",
    inStock: true
  },

  // Lácteos y Huevos
  {
    id: "prod-10",
    name: "Leche Entera Acosta Paz 1L",
    category: "lacteos-huevos",
    price: 32.00,
    unit: "litro",
    image: "https://images.unsplash.com/photo-1550583724-b2692b85b150?auto=format&fit=crop&q=80&w=400",
    description: "Leche fresca pasteurizada, alta en calcio y enriquecida con vitaminas.",
    inStock: true
  },
  {
    id: "prod-11",
    name: "Queso Blanco Fresco Semi-seco",
    category: "lacteos-huevos",
    price: 75.00,
    unit: "lb",
    image: "https://images.unsplash.com/photo-1528256860356-d41c099172e8?auto=format&fit=crop&q=80&w=400",
    description: "Queso artesanal típico de la región, sabor equilibrado y sal moderada.",
    inStock: true
  },
  {
    id: "prod-12",
    name: "Huevos de Granja Súper (Cartón 30)",
    category: "lacteos-huevos",
    price: 110.00,
    unit: "cartón",
    image: "https://images.unsplash.com/photo-1506976785307-8732e854ad03?auto=format&fit=crop&q=80&w=400",
    description: "Cartón con 30 huevos seleccionados de gallinas criadas en granja.",
    inStock: true
  },
  {
    id: "prod-13",
    name: "Crema de Esmeraldas Acosta",
    category: "lacteos-huevos",
    price: 25.00,
    unit: "vaso",
    image: "https://images.unsplash.com/photo-1517093602195-b40af9688b46?auto=format&fit=crop&q=80&w=400",
    description: "Crema para untar, espesa y deliciosa para acompañar frijoles.",
    inStock: true
  },

  // Despensa y Abarrotes
  {
    id: "prod-14",
    name: "Arroz Blanco Grano Dorado",
    category: "despensa",
    price: 14.00,
    unit: "lb",
    image: "https://images.unsplash.com/photo-1586201375761-83865001e31c?auto=format&fit=crop&q=80&w=400",
    description: "Arroz de grano largo, suelto y perfectamente descascarado.",
    inStock: true
  },
  {
    id: "prod-15",
    name: "Frijoles Negros de Primera",
    category: "despensa",
    price: 16.00,
    unit: "lb",
    image: "https://images.unsplash.com/photo-1551462147-ff29053bfc14?auto=format&fit=crop&q=80&w=400",
    description: "Frijoles nuevos y suaves, ideales para la sopa Acosta tradicional.",
    inStock: true
  },
  {
    id: "prod-16",
    name: "Aceite de Oliva Extra Virgen 500ml",
    category: "despensa",
    price: 145.00,
    unit: "unidad",
    image: "https://images.unsplash.com/photo-1474979266404-7eaacbcd87c5?auto=format&fit=crop&q=80&w=400",
    description: "Aceite prensado en frío, aroma frutado ideal para cocinar ligero.",
    inStock: true
  },
  {
    id: "prod-17",
    name: "Café de Altura Acosta Paz (Molido) 400g",
    category: "despensa",
    price: 85.00,
    unit: "bolsa",
    image: "https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?auto=format&fit=crop&q=80&w=400",
    description: "Café 100% Arábica de altura cosechado en fincas Acosta. Notas achocolatadas.",
    inStock: true
  },
  {
    id: "prod-18",
    name: "Harina de Maíz Acosta 1kg",
    category: "despensa",
    price: 22.00,
    unit: "bolsa",
    image: "https://images.unsplash.com/photo-1608686207856-001b95cf60ca?auto=format&fit=crop&q=80&w=400",
    description: "Harina ideal para preparar tortillas calientes en casa.",
    inStock: true
  },
  {
    id: "prod-19",
    name: "Pan de Barra Blanco Premium",
    category: "despensa",
    price: 36.00,
    unit: "unidad",
    image: "https://images.unsplash.com/photo-1509440159596-0249088772ff?auto=format&fit=crop&q=80&w=400",
    description: "Pan de molde súper suave y enriquecido, horneado diariamente.",
    inStock: true
  },

  // Bebidas
  {
    id: "prod-20",
    name: "Jugo de Naranja 100% natural 1.5L",
    category: "bebidas",
    price: 45.00,
    unit: "unidad",
    image: "https://images.unsplash.com/photo-1621506289937-a8e4df240d0b?auto=format&fit=crop&q=80&w=400",
    description: "Jugo natural sin conservantes, embotellado frío de cítricos locales.",
    inStock: true
  },
  {
    id: "prod-21",
    name: "Agua Mineral Natural Acosta 1.5L",
    category: "bebidas",
    price: 18.00,
    unit: "unidad",
    image: "https://images.unsplash.com/photo-1608885898957-a599fb1b4600?auto=format&fit=crop&q=80&w=400",
    description: "Agua de manantial purificada y equilibrada para hidratarte.",
    inStock: true
  },

  // Limpieza y Cuidado
  {
    id: "prod-22",
    name: "Detergente Líquido Flores Silvestres 3L",
    category: "limpieza",
    price: 180.00,
    unit: "galón",
    image: "https://images.unsplash.com/photo-1607344645866-009c320c5ab8?auto=format&fit=crop&q=80&w=400",
    description: "Fórmula de limpieza honda con aroma duradero que cuida tus colores.",
    inStock: true
  },
  {
    id: "prod-23",
    name: "Jabón de Manos Antibacterial Acosta",
    category: "limpieza",
    price: 42.00,
    unit: "unidad",
    image: "https://images.unsplash.com/photo-1556229174-5e42a09e45af?auto=format&fit=crop&q=80&w=400",
    description: "Protección total para manos con extracto hidratante de Aloe Vera.",
    inStock: true
  }
];
