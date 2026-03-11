import { useState, ChangeEvent } from 'react';
import { doc, setDoc } from 'firebase/firestore';
import { db } from '../../firebase';
import { useSiteContent, Category, SiteContent } from '../../context/SiteContentContext';
import { Plus, Edit2, Trash2, X, Check, Loader2, Upload } from 'lucide-react';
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

export default function CategoryCrud() {
  const { content } = useSiteContent();
  const [editingId, setEditingId] = useState<string | null>(null);
  const [isAdding, setIsAdding] = useState(false);
  const [loading, setLoading] = useState(false);
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const [formData, setFormData] = useState<Partial<Category>>({});

  const handleSave = async () => {
    if (!formData.title || !formData.image) {
      toast.error("El título y la imagen son obligatorios");
      return;
    }

    setLoading(true);
    const loadingToast = toast.loading('Guardando categoría...');
    try {
      let newCategories = [...content.categories];
      
      if (isAdding) {
        const newCat: Category = {
          id: `cat-${Date.now()}`,
          title: formData.title,
          description: formData.description || '',
          image: formData.image
        };
        newCategories.push(newCat);
      } else if (editingId) {
        newCategories = newCategories.map(c => 
          c.id === editingId ? { ...c, ...formData } as Category : c
        );
      }

      const newContent: SiteContent = { ...content, categories: newCategories };
      await setDoc(doc(db, 'content', 'main'), newContent, { merge: true });
      
      setEditingId(null);
      setIsAdding(false);
      setFormData({});
      toast.success('Categoría guardada con éxito', { id: loadingToast });
    } catch (error) {
      console.error("Error saving category:", error);
      toast.error("Error al guardar la categoría", { id: loadingToast });
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteId) return;
    
    setLoading(true);
    const loadingToast = toast.loading('Eliminando categoría...');
    try {
      const newCategories = content.categories.filter(c => c.id !== deleteId);
      const newContent: SiteContent = { ...content, categories: newCategories };
      await setDoc(doc(db, 'content', 'main'), newContent, { merge: true });
      toast.success('Categoría eliminada', { id: loadingToast });
    } catch (error) {
      console.error("Error deleting category:", error);
      toast.error("Error al eliminar la categoría", { id: loadingToast });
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
        title="Eliminar Categoría"
        message="¿Estás seguro de que deseas eliminar esta categoría? Esta acción no se puede deshacer."
        onConfirm={handleDelete}
        onCancel={() => setDeleteId(null)}
      />

      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-serif font-bold text-gray-900">Categorías</h2>
        <button 
          onClick={() => {
            setIsAdding(true);
            setEditingId(null);
            setFormData({ title: '', description: '', image: '' });
          }}
          className="bg-primary-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-primary-700 flex items-center gap-2"
        >
          <Plus size={16} /> Agregar Categoría
        </button>
      </div>

      <div className="space-y-4">
        {isAdding && (
          <div className="border border-primary-200 bg-primary-50 p-4 rounded-xl mb-4">
            <h3 className="font-medium mb-4">Nueva Categoría</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Título</label>
                <input 
                  type="text" 
                  value={formData.title || ''}
                  onChange={e => setFormData({...formData, title: e.target.value})}
                  className="w-full p-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 outline-none transition-all"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Descripción</label>
                <input 
                  type="text" 
                  value={formData.description || ''}
                  onChange={e => setFormData({...formData, description: e.target.value})}
                  className="w-full p-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 outline-none transition-all"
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
          {content.categories.map(category => (
            <motion.div 
              key={category.id}
              layout
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95 }}
              transition={{ duration: 0.2 }}
              className="border border-gray-200 p-4 rounded-xl flex flex-col md:flex-row gap-4 items-start md:items-center hover:shadow-sm transition-shadow"
            >
              {editingId === category.id ? (
              <div className="w-full grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Título</label>
                  <input 
                    type="text" 
                    value={formData.title || ''}
                    onChange={e => setFormData({...formData, title: e.target.value})}
                    className="w-full p-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 outline-none transition-all"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Descripción</label>
                  <input 
                    type="text" 
                    value={formData.description || ''}
                    onChange={e => setFormData({...formData, description: e.target.value})}
                    className="w-full p-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 outline-none transition-all"
                  />
                </div>
                <div className="md:col-span-2 flex items-center gap-4">
                  <img src={formData.image || category.image} alt="Preview" className="w-16 h-16 object-cover rounded-lg" />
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
                <img src={category.image} alt={category.title} className="w-20 h-20 object-cover rounded-lg flex-shrink-0" />
                <div className="flex-grow">
                  <h4 className="font-semibold text-gray-900">{category.title}</h4>
                  <p className="text-sm text-gray-500">{category.description}</p>
                </div>
                <div className="flex gap-2 flex-shrink-0">
                  <button 
                    onClick={() => {
                      setEditingId(category.id);
                      setIsAdding(false);
                      setFormData(category);
                    }} 
                    className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                  >
                    <Edit2 size={18} />
                  </button>
                  <button 
                    onClick={() => setDeleteId(category.id)}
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
      </div>
    </section>
  );
}
