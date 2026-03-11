import { useState, useEffect } from 'react';
import { doc, setDoc } from 'firebase/firestore';
import { db } from '../../firebase';
import { useSiteContent, SiteContent } from '../../context/SiteContentContext';
import { Check, Loader2, Phone } from 'lucide-react';
import toast from 'react-hot-toast';

export default function SettingsCrud() {
  const { content } = useSiteContent();
  const [loading, setLoading] = useState(false);
  const [contactPhone, setContactPhone] = useState(content.contactPhone || '');

  useEffect(() => {
    setContactPhone(content.contactPhone || '');
  }, [content.contactPhone]);

  const handleSave = async () => {
    if (!contactPhone) {
      toast.error("El número de teléfono es obligatorio");
      return;
    }

    setLoading(true);
    const loadingToast = toast.loading('Guardando configuración...');
    try {
      const newContent: SiteContent = { ...content, contactPhone };
      await setDoc(doc(db, 'content', 'main'), newContent, { merge: true });
      toast.success('Configuración guardada con éxito', { id: loadingToast });
    } catch (error) {
      console.error("Error saving settings:", error);
      toast.error("Error al guardar la configuración", { id: loadingToast });
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
      <div className="mb-6">
        <h2 className="text-2xl font-serif font-bold text-gray-900">Configuración General</h2>
        <p className="text-gray-600 mt-1">Administra los ajustes globales de tu tienda.</p>
      </div>

      <div className="space-y-6 max-w-2xl">
        <div className="border border-gray-200 p-6 rounded-xl">
          <h3 className="font-medium text-gray-900 mb-4 flex items-center gap-2">
            <Phone size={20} className="text-primary-600" />
            Contacto de WhatsApp
          </h3>
          
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Número de Teléfono
              </label>
              <p className="text-xs text-gray-500 mb-2">
                Ingresa el número con el código de país sin el símbolo "+" (ej. 5491123456789 para Argentina).
              </p>
              <input 
                type="text" 
                value={contactPhone}
                onChange={e => setContactPhone(e.target.value)}
                placeholder="543625202847"
                className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 outline-none transition-all"
              />
            </div>

            <div className="flex justify-end">
              <button 
                onClick={handleSave} 
                disabled={loading || contactPhone === content.contactPhone} 
                className="px-6 py-2.5 bg-primary-600 text-white rounded-lg text-sm font-medium flex items-center gap-2 hover:bg-primary-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {loading ? <Loader2 size={18} className="animate-spin" /> : <Check size={18} />} 
                Guardar Cambios
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
