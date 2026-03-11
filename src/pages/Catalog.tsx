import { useState, useMemo, useEffect, useRef } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useSiteContent } from '../context/SiteContentContext';
import { useCart } from '../context/CartContext';
import { ShoppingBag, ChevronLeft, ChevronRight, Plus } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';

const ITEMS_PER_PAGE = 12;

export default function Catalog() {
  const { content } = useSiteContent();
  const { addToCart } = useCart();
  const [searchParams, setSearchParams] = useSearchParams();
  const categoriesRef = useRef<HTMLDivElement>(null);
  
  // Initialize state from URL or default
  const initialCategory = searchParams.get('category') || 'all';
  const initialPage = parseInt(searchParams.get('page') || '1', 10);
  const initialMinPrice = searchParams.get('minPrice') ? parseInt(searchParams.get('minPrice')!, 10) : '';
  const initialMaxPrice = searchParams.get('maxPrice') ? parseInt(searchParams.get('maxPrice')!, 10) : '';
  const initialWholesale = searchParams.get('wholesale') === 'true';

  const [selectedCategory, setSelectedCategory] = useState<string>(initialCategory);
  const [showWholesaleOnly, setShowWholesaleOnly] = useState(initialWholesale);
  const [minPrice, setMinPrice] = useState<number | ''>(initialMinPrice);
  const [maxPrice, setMaxPrice] = useState<number | ''>(initialMaxPrice);
  const [currentPage, setCurrentPage] = useState<number>(initialPage);
  const [showLeftArrow, setShowLeftArrow] = useState(false);
  const [showRightArrow, setShowRightArrow] = useState(false);

  // Sync URL when filters change
  useEffect(() => {
    const params = new URLSearchParams();
    if (selectedCategory !== 'all') params.set('category', selectedCategory);
    if (showWholesaleOnly) params.set('wholesale', 'true');
    if (minPrice !== '') params.set('minPrice', minPrice.toString());
    if (maxPrice !== '') params.set('maxPrice', maxPrice.toString());
    if (currentPage > 1) params.set('page', currentPage.toString());
    
    setSearchParams(params, { replace: true });
  }, [selectedCategory, showWholesaleOnly, minPrice, maxPrice, currentPage, setSearchParams]);

  // Sync state if URL changes externally (e.g., back button)
  useEffect(() => {
    const categoryFromUrl = searchParams.get('category') || 'all';
    const pageFromUrl = parseInt(searchParams.get('page') || '1', 10);
    const minPriceFromUrl = searchParams.get('minPrice') ? parseInt(searchParams.get('minPrice')!, 10) : '';
    const maxPriceFromUrl = searchParams.get('maxPrice') ? parseInt(searchParams.get('maxPrice')!, 10) : '';
    const wholesaleFromUrl = searchParams.get('wholesale') === 'true';

    setSelectedCategory(categoryFromUrl);
    setCurrentPage(pageFromUrl);
    setMinPrice(minPriceFromUrl);
    setMaxPrice(maxPriceFromUrl);
    setShowWholesaleOnly(wholesaleFromUrl);
  }, [searchParams]);

  // Scroll to top on mount
  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  // Handle category scroll arrows visibility
  useEffect(() => {
    const handleScroll = () => {
      if (categoriesRef.current) {
        const { scrollLeft, scrollWidth, clientWidth } = categoriesRef.current;
        setShowLeftArrow(scrollLeft > 0);
        setShowRightArrow(scrollLeft < scrollWidth - clientWidth - 1); // -1 to account for rounding errors
      }
    };

    // Initial check
    handleScroll();

    const currentRef = categoriesRef.current;
    if (currentRef) {
      currentRef.addEventListener('scroll', handleScroll);
    }
    
    window.addEventListener('resize', handleScroll);

    return () => {
      if (currentRef) {
        currentRef.removeEventListener('scroll', handleScroll);
      }
      window.removeEventListener('resize', handleScroll);
    };
  }, [content.categories]);

  const scrollCategories = (direction: 'left' | 'right') => {
    if (categoriesRef.current) {
      const scrollAmount = 200;
      categoriesRef.current.scrollBy({
        left: direction === 'left' ? -scrollAmount : scrollAmount,
        behavior: 'smooth'
      });
    }
  };

  const handleCategoryChange = (cat: string) => {
    setSelectedCategory(cat);
    setCurrentPage(1);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleWholesaleChange = (checked: boolean) => {
    setShowWholesaleOnly(checked);
    setCurrentPage(1);
  };

  const handleMinPriceChange = (val: string) => {
    setMinPrice(val === '' ? '' : Number(val));
    setCurrentPage(1);
  };

  const handleMaxPriceChange = (val: string) => {
    setMaxPrice(val === '' ? '' : Number(val));
    setCurrentPage(1);
  };

  const clearFilters = () => {
    handleCategoryChange('all');
    handleWholesaleChange(false);
    handleMinPriceChange('');
    handleMaxPriceChange('');
  };

  const filteredProducts = useMemo(() => {
    return content.products.filter(product => {
      const matchesCategory = selectedCategory === 'all' || product.categoryId === selectedCategory;
      const matchesWholesale = showWholesaleOnly ? product.isWholesale : true;
      const matchesMinPrice = minPrice === '' || product.price >= minPrice;
      const matchesMaxPrice = maxPrice === '' || product.price <= maxPrice;
      return matchesCategory && matchesWholesale && matchesMinPrice && matchesMaxPrice;
    });
  }, [content.products, selectedCategory, showWholesaleOnly, minPrice, maxPrice]);

  const totalPages = Math.ceil(filteredProducts.length / ITEMS_PER_PAGE);
  const paginatedProducts = filteredProducts.slice(
    (currentPage - 1) * ITEMS_PER_PAGE,
    currentPage * ITEMS_PER_PAGE
  );

  return (
    <div className="min-h-screen bg-sand-50 font-sans text-gray-900 flex flex-col">
      <Navbar />
      
      <main className="flex-grow pt-24 pb-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          
          <div className="text-center mb-10">
            <h1 className="text-4xl font-serif font-bold text-gray-900">Catálogo</h1>
            <p className="text-gray-600 mt-2">Descubre nuestra colección completa de prendas.</p>
          </div>

          {/* Top Filters */}
          <div className="bg-white p-4 rounded-2xl shadow-sm border border-gray-100 mb-8">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              
              {/* Category Pills */}
              <div className="relative flex-grow min-w-0">
                {showLeftArrow && (
                  <button 
                    onClick={() => scrollCategories('left')}
                    className="absolute left-0 top-1/2 -translate-y-1/2 z-10 bg-white/90 backdrop-blur-sm shadow-sm border border-gray-100 p-1.5 rounded-full text-gray-600 hover:text-primary-600 hidden md:flex"
                    aria-label="Scroll left"
                  >
                    <ChevronLeft size={18} />
                  </button>
                )}
                
                <div 
                  ref={categoriesRef}
                  className="flex gap-2 whitespace-nowrap overflow-x-auto pb-2 md:pb-0 hide-scrollbar scroll-smooth px-1"
                >
                  <button
                    onClick={() => handleCategoryChange('all')}
                    className={`px-4 py-2 rounded-full text-sm font-medium transition-colors flex-shrink-0 ${
                      selectedCategory === 'all' 
                        ? 'bg-primary-600 text-white shadow-sm' 
                        : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                    }`}
                  >
                    Todas
                  </button>
                  {content.categories.map(category => (
                    <button
                      key={category.id}
                      onClick={() => handleCategoryChange(category.id)}
                      className={`px-4 py-2 rounded-full text-sm font-medium transition-colors flex-shrink-0 ${
                        selectedCategory === category.id 
                          ? 'bg-primary-600 text-white shadow-sm' 
                          : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                      }`}
                    >
                      {category.title}
                    </button>
                  ))}
                </div>

                {showRightArrow && (
                  <button 
                    onClick={() => scrollCategories('right')}
                    className="absolute right-0 top-1/2 -translate-y-1/2 z-10 bg-white/90 backdrop-blur-sm shadow-sm border border-gray-100 p-1.5 rounded-full text-gray-600 hover:text-primary-600 hidden md:flex"
                    aria-label="Scroll right"
                  >
                    <ChevronRight size={18} />
                  </button>
                )}
              </div>

              {/* Special Filters */}
              <div className="flex items-center gap-4 pl-0 md:pl-4 md:border-l border-gray-200 flex-shrink-0 flex-wrap">
                
                {/* Price Range */}
                <div className="flex items-center gap-2 bg-gray-50 px-3 py-1.5 rounded-lg border border-gray-200">
                  <span className="text-sm font-medium text-gray-500">$</span>
                  <input 
                    type="number" 
                    placeholder="Min" 
                    value={minPrice}
                    onChange={(e) => handleMinPriceChange(e.target.value)}
                    className="w-16 bg-transparent text-sm outline-none text-gray-700 placeholder-gray-400"
                    min="0"
                  />
                  <span className="text-gray-300">-</span>
                  <input 
                    type="number" 
                    placeholder="Max" 
                    value={maxPrice}
                    onChange={(e) => handleMaxPriceChange(e.target.value)}
                    className="w-16 bg-transparent text-sm outline-none text-gray-700 placeholder-gray-400"
                    min="0"
                  />
                </div>

                {/* Wholesale Toggle */}
                <label className="flex items-center gap-2 cursor-pointer group">
                  <div className="relative flex items-center">
                    <input 
                      type="checkbox" 
                      checked={showWholesaleOnly}
                      onChange={(e) => handleWholesaleChange(e.target.checked)}
                      className="peer sr-only"
                    />
                    <div className="w-10 h-6 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-primary-600"></div>
                  </div>
                  <span className="text-sm font-medium text-gray-700 group-hover:text-gray-900 transition-colors">
                    Solo Mayoristas
                  </span>
                </label>
              </div>

            </div>
          </div>

          {/* Product Grid */}
          <div>
            {filteredProducts.length === 0 ? (
              <motion.div 
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="bg-white p-12 rounded-2xl shadow-sm border border-gray-100 text-center"
              >
                <ShoppingBag className="w-16 h-16 mx-auto text-gray-300 mb-4" />
                <h3 className="text-xl font-serif font-bold text-gray-900 mb-2">No hay productos</h3>
                <p className="text-gray-500">No encontramos productos que coincidan con los filtros seleccionados.</p>
                <button 
                  onClick={clearFilters}
                  className="mt-6 text-primary-600 font-medium hover:text-primary-700"
                >
                  Limpiar filtros
                </button>
              </motion.div>
            ) : (
              <>
                <motion.div 
                  layout
                  className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6"
                >
                  <AnimatePresence mode="popLayout">
                    {paginatedProducts.map((product, index) => (
                      <motion.div 
                        key={product.id}
                        layout
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.9 }}
                        transition={{ duration: 0.3, delay: index * 0.05 }}
                        className="bg-white rounded-2xl overflow-hidden shadow-sm hover:shadow-md transition-shadow border border-gray-100 group flex flex-col"
                      >
                        <div className="aspect-[4/5] relative overflow-hidden bg-gray-100">
                          <img 
                            src={product.image} 
                            alt={product.name} 
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                          />
                          {product.isWholesale && (
                            <div className="absolute top-3 left-3 bg-primary-600 text-white text-xs font-bold px-3 py-1.5 rounded-full uppercase tracking-wide shadow-sm">
                              Mayorista
                            </div>
                          )}
                        </div>
                        <div className="p-5 flex flex-col flex-grow">
                          <div className="text-xs text-primary-600 font-medium mb-2 uppercase tracking-wider">
                            {content.categories.find(c => c.id === product.categoryId)?.title || 'Sin categoría'}
                          </div>
                          <h3 className="font-serif font-bold text-lg text-gray-900 mb-2 line-clamp-2">{product.name}</h3>
                          <p className="text-gray-600 text-sm mb-4 line-clamp-2 flex-grow">{product.description}</p>
                          <div className="flex items-center justify-between mt-auto pt-4 border-t border-gray-100">
                            <span className="text-xl font-bold text-gray-900">${product.price.toLocaleString('es-AR')}</span>
                            <div className="flex gap-2">
                              <button 
                                onClick={() => addToCart(product)}
                                className="bg-primary-50 text-primary-600 p-2 rounded-lg hover:bg-primary-100 transition-colors"
                                aria-label="Añadir al carrito"
                              >
                                <Plus size={20} />
                              </button>
                              <a 
                                href={`https://wa.me/543625202847?text=Hola!%20Me%20interesa%20el%20producto:%20${encodeURIComponent(product.name)}`}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="bg-gray-900 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-primary-600 transition-colors"
                              >
                                Consultar
                              </a>
                            </div>
                          </div>
                        </div>
                      </motion.div>
                    ))}
                  </AnimatePresence>
                </motion.div>

                {/* Pagination Controls */}
                {totalPages > 1 && (
                  <div className="flex justify-center items-center gap-2 mt-12">
                    <button 
                      onClick={() => {
                        setCurrentPage(p => Math.max(1, p - 1));
                        window.scrollTo({ top: 0, behavior: 'smooth' });
                      }}
                      disabled={currentPage === 1}
                      className="p-2 rounded-lg border border-gray-200 text-gray-600 disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50 transition-colors"
                    >
                      <ChevronLeft size={20} />
                    </button>
                    
                    <div className="flex items-center gap-1 overflow-x-auto hide-scrollbar max-w-[200px] sm:max-w-none">
                      {Array.from({ length: totalPages }).map((_, i) => (
                        <button
                          key={i}
                          onClick={() => {
                            setCurrentPage(i + 1);
                            window.scrollTo({ top: 0, behavior: 'smooth' });
                          }}
                          className={`w-10 h-10 flex-shrink-0 rounded-lg font-medium transition-colors ${
                            currentPage === i + 1 
                              ? 'bg-primary-600 text-white shadow-sm' 
                              : 'border border-gray-200 text-gray-600 hover:bg-gray-50'
                          }`}
                        >
                          {i + 1}
                        </button>
                      ))}
                    </div>

                    <button 
                      onClick={() => {
                        setCurrentPage(p => Math.min(totalPages, p + 1));
                        window.scrollTo({ top: 0, behavior: 'smooth' });
                      }}
                      disabled={currentPage === totalPages}
                      className="p-2 rounded-lg border border-gray-200 text-gray-600 disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50 transition-colors"
                    >
                      <ChevronRight size={20} />
                    </button>
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </main>
      
      <Footer />
    </div>
  );
}
