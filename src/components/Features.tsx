import { motion } from 'motion/react';
import { Truck, Smile, CheckCircle, Package, DollarSign } from 'lucide-react';

export default function Features() {
  const features = [
    {
      icon: <DollarSign className="w-8 h-8" />,
      title: "Precios competitivos",
      description: "Márgenes ideales para revendedores."
    },
    {
      icon: <Smile className="w-8 h-8" />,
      title: "Excelente atención",
      description: "Asesoramiento personalizado."
    },
    {
      icon: <Package className="w-8 h-8" />,
      title: "Variedad de prendas",
      description: "Catálogo amplio y actualizado."
    },
    {
      icon: <Truck className="w-8 h-8" />,
      title: "Entrega a domicilio",
      description: "Envíos rápidos y seguros."
    },
    {
      icon: <CheckCircle className="w-8 h-8" />,
      title: "Buena calidad",
      description: "Materiales y confección premium."
    }
  ];

  return (
    <section className="py-20 bg-primary-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <h2 className="text-3xl sm:text-4xl font-serif font-bold text-gray-900 mb-4">
            ¿Por qué <span className="text-primary-600 italic">elegirnos?</span>
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-8">
          {features.map((feature, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: index * 0.1 }}
              className="bg-white p-6 rounded-2xl shadow-sm text-center hover:shadow-md transition-shadow border border-primary-100"
            >
              <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-primary-100 text-primary-600 mb-6">
                {feature.icon}
              </div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">{feature.title}</h3>
              <p className="text-sm text-gray-600">{feature.description}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
