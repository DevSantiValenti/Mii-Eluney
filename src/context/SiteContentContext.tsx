import { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import { doc, onSnapshot } from 'firebase/firestore';
import { db } from '../firebase';

export interface Category {
  id: string;
  title: string;
  description: string;
  image: string;
}

export interface GalleryImage {
  id: string;
  src: string;
  alt: string;
  className: string;
}

export interface Product {
  id: string;
  name: string;
  description: string;
  price: number;
  image: string;
  categoryId: string;
  isWholesale: boolean;
}

export interface SiteContent {
  heroImage: string;
  aboutImage: string;
  contactPhone: string;
  categories: Category[];
  gallery: GalleryImage[];
  products: Product[];
}

const defaultContent: SiteContent = {
  heroImage: "https://images.unsplash.com/photo-1490481651871-ab68de25d43d?q=80&w=2070&auto=format&fit=crop",
  aboutImage: "https://images.unsplash.com/photo-1567401893414-76b7b1e5a7a5?q=80&w=2070&auto=format&fit=crop",
  contactPhone: "543625202847",
  categories: [
    {
      id: "cat-1",
      title: "Ropa femenina",
      description: "Blusas, remeras y tops de última moda.",
      image: "https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?q=80&w=1920&auto=format&fit=crop"
    },
    {
      id: "cat-2",
      title: "Conjuntos",
      description: "Armados perfectos para cualquier ocasión.",
      image: "https://images.unsplash.com/photo-1550614000-4b95d4662247?q=80&w=1920&auto=format&fit=crop"
    },
    {
      id: "cat-3",
      title: "Vestidos",
      description: "Elegantes, casuales y de fiesta.",
      image: "https://images.unsplash.com/photo-1539008835657-9e8e9680c956?q=80&w=1920&auto=format&fit=crop"
    },
    {
      id: "cat-4",
      title: "Prendas de temporada",
      description: "Lo más nuevo para cada estación.",
      image: "https://images.unsplash.com/photo-1483985988355-763728e1935b?q=80&w=1920&auto=format&fit=crop"
    },
    {
      id: "cat-5",
      title: "Ofertas mayoristas",
      description: "Lotes y promociones especiales.",
      image: "https://images.unsplash.com/photo-1607083206869-4c7672e72a8a?q=80&w=1920&auto=format&fit=crop"
    }
  ],
  gallery: [
    {
      id: "gal-1",
      src: "https://images.unsplash.com/photo-1445205170230-053b83016050?q=80&w=1920&auto=format&fit=crop",
      alt: "Ropa de moda",
      className: "col-span-1 row-span-2"
    },
    {
      id: "gal-2",
      src: "https://images.unsplash.com/photo-1485230895905-31d011713626?q=80&w=1920&auto=format&fit=crop",
      alt: "Perchero de ropa",
      className: "col-span-1 row-span-1"
    },
    {
      id: "gal-3",
      src: "https://images.unsplash.com/photo-1525507119028-ed4c629a60a3?q=80&w=1920&auto=format&fit=crop",
      alt: "Interior de tienda",
      className: "col-span-1 row-span-1"
    },
    {
      id: "gal-4",
      src: "https://images.unsplash.com/photo-1483985988355-763728e1935b?q=80&w=1920&auto=format&fit=crop",
      alt: "Outfit de temporada",
      className: "col-span-2 row-span-2"
    },
    {
      id: "gal-5",
      src: "https://images.unsplash.com/photo-1567401893414-76b7b1e5a7a5?q=80&w=1920&auto=format&fit=crop",
      alt: "Detalle de prendas",
      className: "col-span-1 row-span-1"
    }
  ],
  products: [
    {
      id: "prod-1",
      name: "Blusa de Seda Elegante",
      description: "Blusa de seda suave, ideal para eventos formales o salidas casuales.",
      price: 15000,
      image: "https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?q=80&w=1920&auto=format&fit=crop",
      categoryId: "cat-1",
      isWholesale: false
    },
    {
      id: "prod-2",
      name: "Lote 10 Remeras Básicas",
      description: "Pack mayorista de remeras de algodón en colores surtidos.",
      price: 45000,
      image: "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?q=80&w=1920&auto=format&fit=crop",
      categoryId: "cat-5",
      isWholesale: true
    },
    {
      id: "prod-3",
      name: "Vestido de Noche Largo",
      description: "Vestido elegante con detalles en encaje.",
      price: 35000,
      image: "https://images.unsplash.com/photo-1539008835657-9e8e9680c956?q=80&w=1920&auto=format&fit=crop",
      categoryId: "cat-3",
      isWholesale: false
    },
    {
      id: "prod-4",
      name: "Top Deportivo Seamless",
      description: "Top sin costuras, máxima comodidad para entrenar o uso diario.",
      price: 12000,
      image: "https://images.unsplash.com/photo-1622519407650-3cb98286aa8e?q=80&w=1920&auto=format&fit=crop",
      categoryId: "cat-1",
      isWholesale: false
    },
    {
      id: "prod-5",
      name: "Camisa de Lino Blanca",
      description: "Camisa fresca y versátil, un básico infaltable en tu placard.",
      price: 18500,
      image: "https://images.unsplash.com/photo-1598554747436-c9293d6a588f?q=80&w=1920&auto=format&fit=crop",
      categoryId: "cat-1",
      isWholesale: false
    },
    {
      id: "prod-6",
      name: "Conjunto Sastrero 2 Piezas",
      description: "Pantalón de vestir y blazer a juego. Elegancia total.",
      price: 42000,
      image: "https://images.unsplash.com/photo-1550614000-4b95d4662247?q=80&w=1920&auto=format&fit=crop",
      categoryId: "cat-2",
      isWholesale: false
    },
    {
      id: "prod-7",
      name: "Conjunto Deportivo Algodón",
      description: "Buzo y pantalón jogger, ideal para estar cómoda y abrigada.",
      price: 28000,
      image: "https://images.unsplash.com/photo-1556821840-3a63f95609a7?q=80&w=1920&auto=format&fit=crop",
      categoryId: "cat-2",
      isWholesale: false
    },
    {
      id: "prod-8",
      name: "Vestido Corto Casual",
      description: "Vestido de día con estampado floral, tela súper fresca.",
      price: 19000,
      image: "https://images.unsplash.com/photo-1572804013309-59a88b7e92f1?q=80&w=1920&auto=format&fit=crop",
      categoryId: "cat-3",
      isWholesale: false
    },
    {
      id: "prod-9",
      name: "Vestido Midi Estampado",
      description: "Corte midi favorecedor, perfecto para eventos de tarde.",
      price: 24000,
      image: "https://images.unsplash.com/photo-1612336307429-8a898d10e223?q=80&w=1920&auto=format&fit=crop",
      categoryId: "cat-3",
      isWholesale: false
    },
    {
      id: "prod-10",
      name: "Campera Puffer Invierno",
      description: "Campera súper abrigada e impermeable para los días más fríos.",
      price: 48000,
      image: "https://images.unsplash.com/photo-1551028719-00167b16eac5?q=80&w=1920&auto=format&fit=crop",
      categoryId: "cat-4",
      isWholesale: false
    },
    {
      id: "prod-11",
      name: "Short de Jean Tiro Alto",
      description: "Short de denim clásico, calce perfecto para el verano.",
      price: 16000,
      image: "https://images.unsplash.com/photo-1591369822096-bbcdd8dd5882?q=80&w=1920&auto=format&fit=crop",
      categoryId: "cat-4",
      isWholesale: false
    },
    {
      id: "prod-12",
      name: "Sweater Tejido Grueso",
      description: "Sweater de punto grueso, cuello redondo y mangas globo.",
      price: 22000,
      image: "https://images.unsplash.com/photo-1620799140408-edc6dcb6d633?q=80&w=1920&auto=format&fit=crop",
      categoryId: "cat-4",
      isWholesale: false
    },
    {
      id: "prod-13",
      name: "Lote 5 Jeans Surtidos",
      description: "Curva de talles surtidos en jeans clásicos. Excelente margen.",
      price: 65000,
      image: "https://images.unsplash.com/photo-1542272604-787c3835535d?q=80&w=1920&auto=format&fit=crop",
      categoryId: "cat-5",
      isWholesale: true
    },
    {
      id: "prod-14",
      name: "Curva Completa Sweaters",
      description: "Lote de 6 sweaters en diferentes colores, talle único.",
      price: 85000,
      image: "https://images.unsplash.com/photo-1576566588028-4147f3842f27?q=80&w=1920&auto=format&fit=crop",
      categoryId: "cat-5",
      isWholesale: true
    },
    {
      id: "prod-15",
      name: "Remera Estampada Vintage",
      description: "Remera de algodón con estampa retro, corte oversize.",
      price: 11000,
      image: "https://images.unsplash.com/photo-1503342217505-b0a15ec3261c?q=80&w=1920&auto=format&fit=crop",
      categoryId: "cat-1",
      isWholesale: false
    }
  ]
};

interface SiteContentContextType {
  content: SiteContent;
  loading: boolean;
}

const SiteContentContext = createContext<SiteContentContextType>({
  content: defaultContent,
  loading: true,
});

export function SiteContentProvider({ children }: { children: ReactNode }) {
  const [content, setContent] = useState<SiteContent>(defaultContent);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = onSnapshot(
      doc(db, 'content', 'main'),
      (docSnap) => {
        if (docSnap.exists()) {
          const data = docSnap.data() as Partial<SiteContent>;
          
          // Ensure arrays exist and items have IDs if they were created before IDs were added
          const categories = (data.categories || defaultContent.categories).map((c, i) => ({
            ...c,
            id: c.id || `cat-legacy-${i}`
          }));
          
          const gallery = (data.gallery || defaultContent.gallery).map((g, i) => ({
            ...g,
            id: g.id || `gal-legacy-${i}`
          }));

          const products = (data.products || defaultContent.products).map((p, i) => ({
            ...p,
            id: p.id || `prod-legacy-${i}`
          }));

          setContent({ 
            ...defaultContent, 
            ...data,
            categories,
            gallery,
            products
          });
        }
        setLoading(false);
      },
      (error) => {
        console.error("Error fetching site content:", error);
        setLoading(false);
      }
    );

    return () => unsubscribe();
  }, []);

  return (
    <SiteContentContext.Provider value={{ content, loading }}>
      {children}
    </SiteContentContext.Provider>
  );
}

export function useSiteContent() {
  return useContext(SiteContentContext);
}
