import { Instagram, Facebook, MapPin, Phone } from 'lucide-react';
import { useSiteContent } from '../context/SiteContentContext';

export default function Footer() {
  const { content } = useSiteContent();
  const phoneNumber = content.contactPhone || '543625202847';

  return (
    <footer className="bg-gray-900 text-white py-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-12 md:gap-8">
          
          {/* Brand */}
          <div className="space-y-4">
            <h3 className="font-serif text-3xl font-bold tracking-tight text-white mb-6">
              Mii Eluney
            </h3>
            <p className="text-gray-400 max-w-xs">
              Tienda de ropa mayorista en Resistencia, Chaco. Moda, calidad y los mejores precios para revendedores.
            </p>
            <div className="flex gap-4 pt-4">
              <a href="https://www.instagram.com/miieluney_mayorista/" target="_blank" rel="noopener noreferrer" className="w-10 h-10 rounded-full bg-gray-800 flex items-center justify-center text-gray-400 hover:bg-primary-600 hover:text-white transition-colors">
                <Instagram size={20} />
              </a>
              <a href="https://www.facebook.com/mayorista.eluney/" target="_blank" rel="noopener noreferrer" className="w-10 h-10 rounded-full bg-gray-800 flex items-center justify-center text-gray-400 hover:bg-primary-600 hover:text-white transition-colors">
                <Facebook size={20} />
              </a>
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="text-lg font-semibold mb-6 text-white">Enlaces Rápidos</h4>
            <ul className="space-y-3">
              <li><a href="#home" className="text-gray-400 hover:text-primary-400 transition-colors">Inicio</a></li>
              <li><a href="#about" className="text-gray-400 hover:text-primary-400 transition-colors">Nosotros</a></li>
              <li><a href="#categories" className="text-gray-400 hover:text-primary-400 transition-colors">Categorías</a></li>
              <li><a href="#gallery" className="text-gray-400 hover:text-primary-400 transition-colors">Galería</a></li>
              <li><a href="#contact" className="text-gray-400 hover:text-primary-400 transition-colors">Contacto</a></li>
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h4 className="text-lg font-semibold mb-6 text-white">Contacto</h4>
            <ul className="space-y-4">
              <li className="flex items-start gap-3 text-gray-400">
                <MapPin size={20} className="flex-shrink-0 text-primary-500 mt-1" />
                <span>
                  Roque Sáenz Peña 253<br />
                  Cocomarola Sur 495<br />
                  Av. Chaco 1145<br />
                  <span className="text-sm text-gray-500">Resistencia, Chaco</span>
                </span>
              </li>
              <li className="flex items-center gap-3 text-gray-400">
                <Phone size={20} className="flex-shrink-0 text-primary-500" />
                <a href={`https://wa.me/${phoneNumber}`} className="hover:text-primary-400 transition-colors">
                  +{phoneNumber}
                </a>
              </li>
            </ul>
          </div>

        </div>

        <div className="mt-16 pt-8 border-t border-gray-800 text-center text-gray-500 text-sm flex flex-col md:flex-row justify-between items-center gap-4">
          <p>&copy; {new Date().getFullYear()} Mii Eluney Mayorista. Todos los derechos reservados.</p>
          <p className="flex items-center gap-1">
            Diseñado con <span className="text-primary-500">♥</span> en Argentina
          </p>
        </div>
      </div>
    </footer>
  );
}
