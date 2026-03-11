import { useState, useEffect } from 'react';
import { signInWithPopup, GoogleAuthProvider, signOut, onAuthStateChanged, User } from 'firebase/auth';
import { doc, setDoc, getDoc } from 'firebase/firestore';
import { auth, db } from '../firebase';
import { useSiteContent, SiteContent } from '../context/SiteContentContext';
import { LogOut, Upload, Image as ImageIcon, Loader2, ShoppingBag, Tags, LayoutDashboard, Settings } from 'lucide-react';
import toast from 'react-hot-toast';

import CategoryCrud from '../components/admin/CategoryCrud';
import GalleryCrud from '../components/admin/GalleryCrud';
import ProductCrud from '../components/admin/ProductCrud';
import SettingsCrud from '../components/admin/SettingsCrud';

interface ImageUploaderProps {
  key?: string | number;
  title: string;
  currentImage: string;
  storagePath: string;
  uploading: string | null;
  onUpload: (url: string, content: SiteContent) => SiteContent;
  handleFileUpload: (file: File, path: string, updateFn: (url: string, content: SiteContent) => SiteContent) => void;
}

function ImageUploader({ title, currentImage, storagePath, uploading, onUpload, handleFileUpload }: ImageUploaderProps) {
  return (
    <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
      <h3 className="font-semibold text-gray-900 mb-4">{title}</h3>
      <div className="aspect-video w-full bg-gray-100 rounded-xl overflow-hidden mb-4 relative group">
        <img src={currentImage} alt={title} className="w-full h-full object-cover" />
        <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
          <label className="cursor-pointer bg-white text-gray-900 px-4 py-2 rounded-lg font-medium flex items-center gap-2 hover:bg-gray-50 transition-colors">
            {uploading === storagePath ? <Loader2 className="w-5 h-5 animate-spin" /> : <Upload className="w-5 h-5" />}
            <span>Cambiar Imagen</span>
            <input 
              type="file" 
              accept="image/*" 
              className="hidden" 
              disabled={uploading === storagePath}
              onChange={(e) => {
                if (e.target.files && e.target.files[0]) {
                  handleFileUpload(e.target.files[0], storagePath, onUpload);
                }
              }}
            />
          </label>
        </div>
      </div>
    </div>
  );
}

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

type Tab = 'products' | 'categories' | 'gallery' | 'main_images' | 'settings';

export default function Admin() {
  const [user, setUser] = useState<User | null>(null);
  const [loadingAuth, setLoadingAuth] = useState(true);
  const [uploading, setUploading] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<Tab>('products');
  const { content, loading: contentLoading } = useSiteContent();

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setLoadingAuth(false);
    });
    return () => unsubscribe();
  }, []);

  const handleLogin = async () => {
    const provider = new GoogleAuthProvider();
    try {
      await signInWithPopup(auth, provider);
      toast.success('Sesión iniciada correctamente');
    } catch (error) {
      console.error("Error logging in:", error);
      toast.error("Error al iniciar sesión. Por favor, intenta de nuevo.");
    }
  };

  const handleLogout = () => {
    signOut(auth);
    toast.success('Sesión cerrada');
  };

  const handleFileUpload = async (
    file: File, 
    storagePath: string, 
    updateContent: (url: string, currentContent: SiteContent) => SiteContent
  ) => {
    if (!file) return;
    
    setUploading(storagePath);
    const loadingToast = toast.loading('Subiendo imagen...');
    try {
      const base64Image = await compressImage(file);

      const docRef = doc(db, 'content', 'main');
      const docSnap = await getDoc(docRef);
      
      let newContent: SiteContent;
      if (docSnap.exists()) {
        newContent = updateContent(base64Image, docSnap.data() as SiteContent);
      } else {
        newContent = updateContent(base64Image, content);
      }
      
      await setDoc(docRef, newContent, { merge: true });
      toast.success("Imagen actualizada con éxito!", { id: loadingToast });
    } catch (error: any) {
      console.error("Error uploading file:", error);
      if (error.code === 'permission-denied') {
        toast.error("Error: No tienes permisos de administrador para modificar el contenido.", { id: loadingToast });
      } else if (error.code === 'resource-exhausted') {
        toast.error("Error: La imagen es demasiado grande incluso después de comprimir.", { id: loadingToast });
      } else {
        toast.error("Error al subir la imagen. Por favor, intenta de nuevo.", { id: loadingToast });
      }
    } finally {
      setUploading(null);
    }
  };

  if (loadingAuth || contentLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <Loader2 className="w-8 h-8 animate-spin text-primary-600" />
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 px-4">
        <div className="max-w-md w-full bg-white p-8 rounded-2xl shadow-sm border border-gray-100 text-center">
          <div className="w-16 h-16 bg-primary-50 text-primary-600 rounded-full flex items-center justify-center mx-auto mb-6">
            <ImageIcon size={32} />
          </div>
          <h1 className="text-2xl font-serif font-bold text-gray-900 mb-2">Panel de Administración</h1>
          <p className="text-gray-600 mb-8">Inicia sesión para gestionar el contenido del sitio web.</p>
          <button
            onClick={handleLogin}
            className="w-full bg-gray-900 text-white px-6 py-3 rounded-xl font-medium hover:bg-gray-800 transition-colors flex items-center justify-center gap-2"
          >
            <svg className="w-5 h-5" viewBox="0 0 24 24">
              <path fill="currentColor" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
              <path fill="currentColor" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
              <path fill="currentColor" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" />
              <path fill="currentColor" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
            </svg>
            Continuar con Google
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 pb-20">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <ImageIcon className="w-6 h-6 text-primary-600" />
            <span className="font-serif font-bold text-xl text-gray-900">Admin Panel</span>
          </div>
          <div className="flex items-center gap-4">
            <span className="text-sm text-gray-600 hidden sm:block">{user.email}</span>
            <button 
              onClick={handleLogout}
              className="text-gray-500 hover:text-red-600 transition-colors p-2"
              title="Cerrar sesión"
            >
              <LogOut className="w-5 h-5" />
            </button>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 flex flex-col md:flex-row gap-8">
        {/* Sidebar Navigation */}
        <aside className="w-full md:w-64 flex-shrink-0">
          <nav className="flex md:flex-col gap-2 overflow-x-auto pb-4 md:pb-0 hide-scrollbar">
            <button 
              onClick={() => setActiveTab('products')} 
              className={`flex items-center gap-3 px-4 py-3 rounded-xl font-medium transition-colors whitespace-nowrap ${
                activeTab === 'products' ? 'bg-primary-600 text-white shadow-sm' : 'bg-white text-gray-600 hover:bg-gray-100 border border-gray-200'
              }`}
            >
              <ShoppingBag size={20} /> Productos
            </button>
            <button 
              onClick={() => setActiveTab('categories')} 
              className={`flex items-center gap-3 px-4 py-3 rounded-xl font-medium transition-colors whitespace-nowrap ${
                activeTab === 'categories' ? 'bg-primary-600 text-white shadow-sm' : 'bg-white text-gray-600 hover:bg-gray-100 border border-gray-200'
              }`}
            >
              <Tags size={20} /> Categorías
            </button>
            <button 
              onClick={() => setActiveTab('gallery')} 
              className={`flex items-center gap-3 px-4 py-3 rounded-xl font-medium transition-colors whitespace-nowrap ${
                activeTab === 'gallery' ? 'bg-primary-600 text-white shadow-sm' : 'bg-white text-gray-600 hover:bg-gray-100 border border-gray-200'
              }`}
            >
              <ImageIcon size={20} /> Galería
            </button>
            <button 
              onClick={() => setActiveTab('main_images')} 
              className={`flex items-center gap-3 px-4 py-3 rounded-xl font-medium transition-colors whitespace-nowrap ${
                activeTab === 'main_images' ? 'bg-primary-600 text-white shadow-sm' : 'bg-white text-gray-600 hover:bg-gray-100 border border-gray-200'
              }`}
            >
              <LayoutDashboard size={20} /> Imágenes Principales
            </button>
            <button 
              onClick={() => setActiveTab('settings')} 
              className={`flex items-center gap-3 px-4 py-3 rounded-xl font-medium transition-colors whitespace-nowrap ${
                activeTab === 'settings' ? 'bg-primary-600 text-white shadow-sm' : 'bg-white text-gray-600 hover:bg-gray-100 border border-gray-200'
              }`}
            >
              <Settings size={20} /> Configuración
            </button>
          </nav>
        </aside>

        {/* Content Area */}
        <main className="flex-grow min-w-0">
          {activeTab === 'main_images' && (
            <section className="animate-in fade-in duration-300">
              <h2 className="text-2xl font-serif font-bold text-gray-900 mb-6">Imágenes Principales</h2>
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <ImageUploader 
                  title="Imagen Principal (Hero)" 
                  currentImage={content.heroImage} 
                  storagePath="images/hero.jpg"
                  uploading={uploading}
                  handleFileUpload={handleFileUpload}
                  onUpload={(url, current) => ({ ...current, heroImage: url })}
                />
                <ImageUploader 
                  title="Imagen Nosotros (About)" 
                  currentImage={content.aboutImage} 
                  storagePath="images/about.jpg"
                  uploading={uploading}
                  handleFileUpload={handleFileUpload}
                  onUpload={(url, current) => ({ ...current, aboutImage: url })}
                />
              </div>
            </section>
          )}

          {activeTab === 'categories' && (
            <div className="animate-in fade-in duration-300">
              <CategoryCrud />
            </div>
          )}

          {activeTab === 'products' && (
            <div className="animate-in fade-in duration-300">
              <ProductCrud />
            </div>
          )}

          {activeTab === 'gallery' && (
            <div className="animate-in fade-in duration-300">
              <GalleryCrud />
            </div>
          )}

          {activeTab === 'settings' && (
            <div className="animate-in fade-in duration-300">
              <SettingsCrud />
            </div>
          )}
        </main>
      </div>
    </div>
  );
}

