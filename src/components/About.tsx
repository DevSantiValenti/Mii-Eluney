import { motion } from 'motion/react';
import { Heart, Tag, Layers, Star } from 'lucide-react';
import { useSiteContent } from '../context/SiteContentContext';

export default function About() {
  const { content } = useSiteContent();
  const highlights = [
    {
      icon: <Heart className="w-6 h-6 text-primary-600" />,
      title: "Atención personalizada",
      description: "Te asesoramos para que encuentres lo mejor para tu negocio."
    },
    {
      icon: <Tag className="w-6 h-6 text-primary-600" />,
      title: "Precios mayoristas",
      description: "Márgenes de ganancia excelentes para revendedores."
    },
    {
      icon: <Layers className="w-6 h-6 text-primary-600" />,
      title: "Variedad de prendas",
      description: "Amplio catálogo actualizado con las últimas tendencias."
    },
    {
      icon: <Star className="w-6 h-6 text-primary-600" />,
      title: "Excelente calidad",
      description: "Materiales duraderos y confección de primera."
    }
  ];

  return (
    <section id="about" className="py-20 bg-sand-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
          
          {/* Image Side */}
          <motion.div 
            initial={{ opacity: 0, x: -30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, margin: "-100px" }}
            transition={{ duration: 0.8 }}
            className="relative"
          >
            <div className="aspect-[4/5] rounded-2xl overflow-hidden relative z-10">
              <img 
                src={content.aboutImage} 
                alt="Interior de tienda de ropa" 
                className="w-full h-full object-cover"
                referrerPolicy="no-referrer"
              />
            </div>
            {/* Decorative elements */}
            <div className="absolute -bottom-6 -right-6 w-2/3 aspect-square bg-primary-100 rounded-2xl -z-10" />
            <div className="absolute -top-6 -left-6 w-1/2 aspect-square border-2 border-sand-300 rounded-2xl -z-10" />
          </motion.div>

          {/* Text Side */}
          <motion.div
            initial={{ opacity: 0, x: 30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, margin: "-100px" }}
            transition={{ duration: 0.8 }}
          >
            <h2 className="text-3xl sm:text-4xl font-serif font-bold text-gray-900 mb-6">
              Sobre <span className="text-primary-600 italic">Mii Eluney</span>
            </h2>
            <p className="text-lg text-gray-600 mb-8 leading-relaxed">
              Mii Eluney Mayorista es una tienda de ropa mayorista liderada por mujeres en Resistencia, Chaco. Nos destacamos por ofrecer prendas modernas, excelente atención y precios accesibles para clientes y revendedores.
            </p>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              {highlights.map((item, index) => (
                <div key={index} className="flex gap-4">
                  <div className="flex-shrink-0 w-12 h-12 bg-white rounded-full flex items-center justify-center shadow-sm border border-sand-100">
                    {item.icon}
                  </div>
                  <div>
                    <h3 className="font-semibold text-gray-900 mb-1">{item.title}</h3>
                    <p className="text-sm text-gray-600">{item.description}</p>
                  </div>
                </div>
              ))}
            </div>
          </motion.div>

        </div>
      </div>
    </section>
  );
}
