import { useState, ChangeEvent } from 'react';
import { doc, setDoc } from 'firebase/firestore';
import { db } from '../../firebase';
import { useSiteContent, GalleryImage, SiteContent } from '../../context/SiteContentContext';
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
        const MAX_WIDTH = 1200;
        const MAX_HEIGHT = 1200;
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

export default function GalleryCrud() {
  const { content } = useSiteContent();
  const [editingId, setEditingId] = useState<string | null>(null);
  const [isAdding, setIsAdding] = useState(false);
  const [loading, setLoading] = useState(false);
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const [formData, setFormData] = useState<Partial<GalleryImage>>({});

  const handleSave = async () => {
    if (!formData.src) {
      toast.error("La imagen es obligatoria");
      return;
    }

    setLoading(true);
    const loadingToast = toast.loading('Guardando imagen...');
    try {
      let newGallery = [...content.gallery];
      
      if (isAdding) {
        const newImg: GalleryImage = {
          id: `gal-${Date.now()}`,
          src: formData.src,
          alt: formData.alt || 'Imagen de galería',
          className: formData.className || 'col-span-1 row-span-1'
        };
        newGallery.push(newImg);
      } else if (editingId) {
        newGallery = newGallery.map(g => 
          g.id === editingId ? { ...g, ...formData } as GalleryImage : g
        );
      }

      const newContent: SiteContent = { ...content, gallery: newGallery };
      await setDoc(doc(db, 'content', 'main'), newContent, { merge: true });
      
      setEditingId(null);
      setIsAdding(false);
      setFormData({});
      toast.success('Imagen guardada con éxito', { id: loadingToast });
    } catch (error) {
      console.error("Error saving gallery image:", error);
      toast.error("Error al guardar la imagen", { id: loadingToast });
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteId) return;
    
    setLoading(true);
    const loadingToast = toast.loading('Eliminando imagen...');
    try {
      const newGallery = content.gallery.filter(g => g.id !== deleteId);
      const newContent: SiteContent = { ...content, gallery: newGallery };
      await setDoc(doc(db, 'content', 'main'), newContent, { merge: true });
      toast.success('Imagen eliminada', { id: loadingToast });
    } catch (error) {
      console.error("Error deleting gallery image:", error);
      toast.error("Error al eliminar la imagen", { id: loadingToast });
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
        setFormData(prev => ({ ...prev, src: base64 }));
        toast.success('Imagen procesada', { id: loadingToast });
      } catch (error) {
        console.error("Error compressing image", error);
        toast.error("Error al procesar la imagen", { id: loadingToast });
      } finally {
        setLoading(false);
        // Reset the input value so the same file can be selected again if needed
        e.target.value = '';
      }
    }
  };

  return (
    <section className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
      <ConfirmModal 
        isOpen={!!deleteId}
        title="Eliminar Imagen"
        message="¿Estás seguro de que deseas eliminar esta imagen de la galería? Esta acción no se puede deshacer."
        onConfirm={handleDelete}
        onCancel={() => setDeleteId(null)}
      />

      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-serif font-bold text-gray-900">Galería</h2>
        <button 
          onClick={() => {
            setIsAdding(true);
            setEditingId(null);
            setFormData({ alt: '', src: '', className: 'col-span-1 row-span-1' });
          }}
          className="bg-primary-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-primary-700 flex items-center gap-2 transition-colors"
        >
          <Plus size={16} /> Agregar Imagen
        </button>
      </div>

      <div className="space-y-4">
        {isAdding && (
          <div className="border border-primary-200 bg-primary-50 p-4 rounded-xl mb-4">
            <h3 className="font-medium mb-4">Nueva Imagen</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Texto Alternativo (Alt)</label>
                <input 
                  type="text" 
                  value={formData.alt || ''}
                  onChange={e => setFormData({...formData, alt: e.target.value})}
                  className="w-full p-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 outline-none transition-all"
                  placeholder="Ej: Ropa de verano"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Tamaño en grilla (CSS)</label>
                <select 
                  value={formData.className || 'col-span-1 row-span-1'}
                  onChange={e => setFormData({...formData, className: e.target.value})}
                  className="w-full p-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 outline-none transition-all"
                >
                  <option value="col-span-1 row-span-1">Normal (1x1)</option>
                  <option value="col-span-1 row-span-2">Alto (1x2)</option>
                  <option value="col-span-2 row-span-1">Ancho (2x1)</option>
                  <option value="col-span-2 row-span-2">Grande (2x2)</option>
                </select>
              </div>
              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-1">Imagen</label>
                <div className="flex items-center gap-4">
                  {formData.src && <img src={formData.src} alt="Preview" className="w-16 h-16 object-cover rounded-lg" />}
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

        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
          <AnimatePresence>
            {content.gallery.map(img => (
              <motion.div 
                key={img.id}
                layout
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9 }}
                transition={{ duration: 0.2 }}
                className="border border-gray-200 rounded-xl overflow-hidden relative group hover:shadow-sm transition-shadow"
              >
                {editingId === img.id ? (
                <div className="p-4 bg-white absolute inset-0 z-10 flex flex-col gap-2 overflow-y-auto">
                  <input 
                    type="text" 
                    value={formData.alt || ''}
                    onChange={e => setFormData({...formData, alt: e.target.value})}
                    className="w-full p-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-primary-500 focus:border-primary-500 outline-none transition-all"
                    placeholder="Alt text"
                  />
                  <select 
                    value={formData.className || 'col-span-1 row-span-1'}
                    onChange={e => setFormData({...formData, className: e.target.value})}
                    className="w-full p-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-primary-500 focus:border-primary-500 outline-none transition-all"
                  >
                    <option value="col-span-1 row-span-1">Normal</option>
                    <option value="col-span-1 row-span-2">Alto</option>
                    <option value="col-span-2 row-span-1">Ancho</option>
                    <option value="col-span-2 row-span-2">Grande</option>
                  </select>
                  <label className="cursor-pointer bg-gray-100 px-2 py-1 rounded-lg text-xs font-medium text-center hover:bg-gray-200 transition-colors">
                    Cambiar Imagen
                    <input type="file" accept="image/*" className="hidden" onChange={handleImageUpload} disabled={loading} />
                  </label>
                  <div className="flex justify-between mt-auto pt-2 border-t">
                    <button onClick={() => setEditingId(null)} className="p-1 text-gray-500 hover:bg-gray-100 rounded transition-colors"><X size={16} /></button>
                    <button onClick={handleSave} disabled={loading} className="p-1 text-green-600 hover:bg-green-50 rounded transition-colors disabled:opacity-50">
                      {loading ? <Loader2 size={16} className="animate-spin" /> : <Check size={16} />}
                    </button>
                  </div>
                </div>
              ) : (
                <>
                  <div className="aspect-square w-full relative">
                    <img src={img.src} alt={img.alt} className="w-full h-full object-cover" />
                    <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
                      <button 
                        onClick={() => {
                          setEditingId(img.id);
                          setIsAdding(false);
                          setFormData(img);
                        }} 
                        className="p-2 bg-white text-blue-600 rounded-full hover:scale-110 transition-transform"
                      >
                        <Edit2 size={16} />
                      </button>
                      <button 
                        onClick={() => setDeleteId(img.id)}
                        className="p-2 bg-white text-red-600 rounded-full hover:scale-110 transition-transform"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </div>
                  <div className="p-2 text-xs text-gray-500 truncate bg-gray-50 border-t">
                    {img.alt || 'Sin texto alt'}
                  </div>
                </>
              )}
            </motion.div>
          ))}
          </AnimatePresence>
        </div>
      </div>
    </section>
  );
}
