import { useState, ChangeEvent } from 'react';
import { doc, setDoc } from 'firebase/firestore';
import { db } from '../../firebase';
import { useSiteContent, Product, SiteContent } from '../../context/SiteContentContext';
import { Plus, Edit2, Trash2, X, Check, Loader2, Upload, ChevronLeft, ChevronRight } from 'lucide-react';
import toast from 'react-hot-toast';
import ConfirmModal from './ConfirmModal';
import { motion, AnimatePresence } from 'motion/react';

const compressImage = (file: File): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = (event) => {
      const img = new Image();
      img.src = event.target?.result as string;
      img.onload = () => {
        const canvas = document.createElement('canvas');
        const MAX_WIDTH = 800;
        const MAX_HEIGHT = 800;
        let width = img.width;
        let height = img.height;

        if (width > height) {
          if (width > MAX_WIDTH) {
            height *= MAX_WIDTH / width;
            width = MAX_WIDTH;
          }
        } else {
          if (height > MAX_HEIGHT) {
            width *= MAX_HEIGHT / height;
            height = MAX_HEIGHT;
          }
        }

        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          reject(new Error("Failed to get canvas context"));
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);
        
        const dataUrl = canvas.toDataURL('image/webp', 0.7);
        resolve(dataUrl);
      };
      img.onerror = (error) => reject(error);
    };
    reader.onerror = (error) => reject(error);
  });
};

const ITEMS_PER_PAGE = 10;

export default function ProductCrud() {
  const { content } = useSiteContent();
  const [editingId, setEditingId] = useState<string | null>(null);
  const [isAdding, setIsAdding] = useState(false);
  const [loading, setLoading] = useState(false);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [currentPage, setCurrentPage] = useState(1);

  const [formData, setFormData] = useState<Partial<Product>>({});

  const totalPages = Math.ceil(content.products.length / ITEMS_PER_PAGE);
  const paginatedProducts = content.products.slice(
    (currentPage - 1) * ITEMS_PER_PAGE,
    currentPage * ITEMS_PER_PAGE
  );

  const handleSave = async () => {
    if (!formData.name || !formData.image || !formData.categoryId) {
      toast.error("El nombre, la imagen y la categoría son obligatorios");
      return;
    }

    setLoading(true);
    const loadingToast = toast.loading('Guardando producto...');
    try {
      let newProducts = [...content.products];
      
      if (isAdding) {
        const newProd: Product = {
          id: `prod-${Date.now()}`,
          name: formData.name,
          description: formData.description || '',
          price: formData.price || 0,
          image: formData.image,
          categoryId: formData.categoryId,
          isWholesale: formData.isWholesale || false
        };
        newProducts.unshift(newProd); // Add to beginning
        setCurrentPage(1); // Go to first page to see new product
      } else if (editingId) {
        newProducts = newProducts.map(p => 
          p.id === editingId ? { ...p, ...formData } as Product : p
        );
      }

      const newContent: SiteContent = { ...content, products: newProducts };
      await setDoc(doc(db, 'content', 'main'), newContent, { merge: true });
      
      setEditingId(null);
      setIsAdding(false);
      setFormData({});
      toast.success('Producto guardado con éxito', { id: loadingToast });
    } catch (error) {
      console.error("Error saving product:", error);
      toast.error("Error al guardar el producto", { id: loadingToast });
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteId) return;
    
    setLoading(true);
    const loadingToast = toast.loading('Eliminando producto...');
    try {
      const newProducts = content.products.filter(p => p.id !== deleteId);
      const newContent: SiteContent = { ...content, products: newProducts };
      await setDoc(doc(db, 'content', 'main'), newContent, { merge: true });
      
      // Adjust pagination if deleting last item on page
      if (paginatedProducts.length === 1 && currentPage > 1) {
        setCurrentPage(currentPage - 1);
      }
      
      toast.success('Producto eliminado', { id: loadingToast });
    } catch (error) {
      console.error("Error deleting product:", error);
      toast.error("Error al eliminar el producto", { id: loadingToast });
    } finally {
      setLoading(false);
      setDeleteId(null);
    }
  };

  const handleImageUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const loadingToast = toast.loading('Procesando imagen...');
      try {
        setLoading(true);
        const base64 = await compressImage(e.target.files[0]);
        setFormData({ ...formData, image: base64 });
        toast.success('Imagen procesada', { id: loadingToast });
      } catch (error) {
        console.error("Error compressing image", error);
        toast.error("Error al procesar la imagen", { id: loadingToast });
      } finally {
        setLoading(false);
      }
    }
  };

  return (
    <section className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
      <ConfirmModal 
        isOpen={!!deleteId}
        title="Eliminar Producto"
        message="¿Estás seguro de que deseas eliminar este producto? Esta acción no se puede deshacer."
        onConfirm={handleDelete}
        onCancel={() => setDeleteId(null)}
      />

      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-serif font-bold text-gray-900">Productos / Catálogo</h2>
        <button 
          onClick={() => {
            setIsAdding(true);
            setEditingId(null);
            setFormData({ name: '', description: '', price: 0, image: '', categoryId: content.categories[0]?.id || '', isWholesale: false });
          }}
          className="bg-primary-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-primary-700 flex items-center gap-2 transition-colors"
        >
          <Plus size={16} /> Agregar Producto
        </button>
      </div>

      <div className="space-y-4">
        {isAdding && (
          <div className="border border-primary-200 bg-primary-50 p-4 rounded-xl mb-4">
            <h3 className="font-medium mb-4">Nuevo Producto</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Nombre</label>
                <input 
                  type="text" 
                  value={formData.name || ''}
                  onChange={e => setFormData({...formData, name: e.target.value})}
                  className="w-full p-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 outline-none transition-all"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Categoría</label>
                <select 
                  value={formData.categoryId || ''}
                  onChange={e => setFormData({...formData, categoryId: e.target.value})}
                  className="w-full p-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 outline-none transition-all"
                >
                  <option value="" disabled>Selecciona una categoría</option>
                  {content.categories.map(c => (
                    <option key={c.id} value={c.id}>{c.title}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Precio ($)</label>
                <input 
                  type="number" 
                  value={formData.price || 0}
                  onChange={e => setFormData({...formData, price: Number(e.target.value)})}
                  className="w-full p-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 outline-none transition-all"
                />
              </div>
              <div className="flex items-center mt-6">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input 
                    type="checkbox" 
                    checked={formData.isWholesale || false}
                    onChange={e => setFormData({...formData, isWholesale: e.target.checked})}
                    className="w-5 h-5 text-primary-600 rounded border-gray-300 focus:ring-primary-500 transition-colors"
                  />
                  <span className="text-sm font-medium text-gray-700">Es oferta mayorista</span>
                </label>
              </div>
              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-1">Descripción</label>
                <textarea 
                  value={formData.description || ''}
                  onChange={e => setFormData({...formData, description: e.target.value})}
                  className="w-full p-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 outline-none transition-all"
                  rows={2}
                />
              </div>
              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-1">Imagen</label>
                <div className="flex items-center gap-4">
                  {formData.image && <img src={formData.image} alt="Preview" className="w-16 h-16 object-cover rounded-lg" />}
                  <label className="cursor-pointer bg-white border border-gray-300 px-4 py-2 rounded-lg text-sm font-medium flex items-center gap-2 hover:bg-gray-50 transition-colors">
                    <Upload size={16} /> Subir Imagen
                    <input type="file" accept="image/*" className="hidden" onChange={handleImageUpload} disabled={loading} />
                  </label>
                </div>
              </div>
            </div>
            <div className="flex justify-end gap-2 mt-4">
              <button onClick={() => setIsAdding(false)} className="px-4 py-2 text-gray-600 hover:bg-gray-100 rounded-lg text-sm font-medium transition-colors">Cancelar</button>
              <button onClick={handleSave} disabled={loading} className="px-4 py-2 bg-primary-600 text-white rounded-lg text-sm font-medium flex items-center gap-2 hover:bg-primary-700 transition-colors disabled:opacity-50">
                {loading ? <Loader2 size={16} className="animate-spin" /> : <Check size={16} />} Guardar
              </button>
            </div>
          </div>
          )}
          
          <AnimatePresence>
          {paginatedProducts.map(product => (
            <motion.div 
              key={product.id}
              layout
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95 }}
              transition={{ duration: 0.2 }}
              className="border border-gray-200 p-4 rounded-xl flex flex-col md:flex-row gap-4 items-start md:items-center hover:shadow-sm transition-shadow"
            >
              {editingId === product.id ? (
              <div className="w-full grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Nombre</label>
                  <input 
                    type="text" 
                    value={formData.name || ''}
                    onChange={e => setFormData({...formData, name: e.target.value})}
                    className="w-full p-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 outline-none transition-all"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Categoría</label>
                  <select 
                    value={formData.categoryId || ''}
                    onChange={e => setFormData({...formData, categoryId: e.target.value})}
                    className="w-full p-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 outline-none transition-all"
                  >
                    {content.categories.map(c => (
                      <option key={c.id} value={c.id}>{c.title}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Precio ($)</label>
                  <input 
                    type="number" 
                    value={formData.price || 0}
                    onChange={e => setFormData({...formData, price: Number(e.target.value)})}
                    className="w-full p-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 outline-none transition-all"
                  />
                </div>
                <div className="flex items-center mt-6">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input 
                      type="checkbox" 
                      checked={formData.isWholesale || false}
                      onChange={e => setFormData({...formData, isWholesale: e.target.checked})}
                      className="w-5 h-5 text-primary-600 rounded border-gray-300 focus:ring-primary-500 transition-colors"
                    />
                    <span className="text-sm font-medium text-gray-700">Es oferta mayorista</span>
                  </label>
                </div>
                <div className="md:col-span-2 flex items-center gap-4">
                  <img src={formData.image || product.image} alt="Preview" className="w-16 h-16 object-cover rounded-lg" />
                  <label className="cursor-pointer bg-white border border-gray-300 px-4 py-2 rounded-lg text-sm font-medium flex items-center gap-2 hover:bg-gray-50 transition-colors">
                    <Upload size={16} /> Cambiar Imagen
                    <input type="file" accept="image/*" className="hidden" onChange={handleImageUpload} disabled={loading} />
                  </label>
                  <div className="ml-auto flex gap-2">
                    <button onClick={() => setEditingId(null)} className="p-2 text-gray-500 hover:bg-gray-100 rounded-lg transition-colors"><X size={20} /></button>
                    <button onClick={handleSave} disabled={loading} className="p-2 text-green-600 hover:bg-green-50 rounded-lg transition-colors disabled:opacity-50">
                      {loading ? <Loader2 size={20} className="animate-spin" /> : <Check size={20} />}
                    </button>
                  </div>
                </div>
              </div>
            ) : (
              <>
                <img src={product.image} alt={product.name} className="w-20 h-20 object-cover rounded-lg flex-shrink-0" />
                <div className="flex-grow">
                  <div className="flex items-center gap-2">
                    <h4 className="font-semibold text-gray-900">{product.name}</h4>
                    {product.isWholesale && <span className="bg-primary-100 text-primary-800 text-xs px-2 py-0.5 rounded-full font-medium">Mayorista</span>}
                  </div>
                  <p className="text-sm text-gray-500 mb-1">{content.categories.find(c => c.id === product.categoryId)?.title}</p>
                  <p className="text-sm font-medium text-gray-900">${product.price.toLocaleString()}</p>
                </div>
                <div className="flex gap-2 flex-shrink-0">
                  <button 
                    onClick={() => {
                      setEditingId(product.id);
                      setIsAdding(false);
                      setFormData(product);
                    }} 
                    className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                  >
                    <Edit2 size={18} />
                  </button>
                  <button 
                    onClick={() => setDeleteId(product.id)}
                    className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                  >
                    <Trash2 size={18} />
                  </button>
                </div>
              </>
            )}
            </motion.div>
          ))}
        </AnimatePresence>

        {totalPages > 1 && (
          <div className="flex justify-center items-center gap-2 mt-8">
            <button 
              onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
              disabled={currentPage === 1}
              className="p-2 rounded-lg border border-gray-200 text-gray-600 disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50 transition-colors"
            >
              <ChevronLeft size={20} />
            </button>
            
            <div className="flex items-center gap-1">
              {Array.from({ length: totalPages }).map((_, i) => (
                <button
                  key={i}
                  onClick={() => setCurrentPage(i + 1)}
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
              onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
              disabled={currentPage === totalPages}
              className="p-2 rounded-lg border border-gray-200 text-gray-600 disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50 transition-colors"
            >
              <ChevronRight size={20} />
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
