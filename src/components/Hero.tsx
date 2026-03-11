import { motion } from 'motion/react';
import { ArrowRight, MessageCircle } from 'lucide-react';
import { useSiteContent } from '../context/SiteContentContext';

export default function Hero() {
  const { content } = useSiteContent();

  return (
    <section id="home" className="relative h-screen min-h-[600px] flex items-center justify-center overflow-hidden">
      {/* Background Image */}
      <div className="absolute inset-0 w-full h-full">
        <img
          src={content.heroImage}
          alt="Ropa de moda mayorista"
          className="w-full h-full object-cover object-center"
          referrerPolicy="no-referrer"
        />
        {/* Overlay */}
        <div className="absolute inset-0 bg-black/40 mix-blend-multiply" />
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/20 to-transparent" />
      </div>

      {/* Content */}
      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, ease: "easeOut" }}
          className="max-w-3xl mx-auto"
        >
          <span className="block text-primary-200 font-medium tracking-wider uppercase mb-4 text-sm sm:text-base">
            Mii Eluney Mayorista
          </span>
          <h1 className="text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-serif font-bold text-white leading-tight mb-6">
            Moda mayorista <br className="hidden sm:block" />
            <span className="italic font-light text-primary-100">al mejor precio</span>
          </h1>
          <p className="text-lg sm:text-xl text-gray-200 mb-10 max-w-2xl mx-auto font-light">
            Ropa de calidad con precios accesibles para revendedores y clientes en Resistencia, Chaco.
          </p>
          
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <a
              href="#categories"
              className="w-full sm:w-auto px-8 py-4 bg-white text-gray-900 rounded-full font-medium hover:bg-gray-50 transition-colors flex items-center justify-center gap-2 group"
            >
              Ver productos
              <ArrowRight size={18} className="group-hover:translate-x-1 transition-transform" />
            </a>
            <a
              href="https://wa.me/543625202847"
              target="_blank"
              rel="noopener noreferrer"
              className="w-full sm:w-auto px-8 py-4 bg-primary-600 text-white rounded-full font-medium hover:bg-primary-700 transition-colors flex items-center justify-center gap-2 shadow-lg shadow-primary-600/30"
            >
              <MessageCircle size={20} />
              Contactar por WhatsApp
            </a>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
