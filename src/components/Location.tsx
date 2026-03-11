import { motion } from 'motion/react';
import { MapPin, Phone, Clock, ShoppingBag } from 'lucide-react';
import { useSiteContent } from '../context/SiteContentContext';

export default function Location() {
  const { content } = useSiteContent();
  const phoneNumber = content.contactPhone || '543625202847';

  return (
    <section id="contact" className="py-24 bg-sand-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <h2 className="text-3xl sm:text-4xl font-serif font-bold text-gray-900 mb-4">
            Visitá <span className="text-primary-600 italic">Nuestra Tienda</span>
          </h2>
          <p className="text-gray-600 max-w-2xl mx-auto">
            Te esperamos en nuestro local para brindarte la mejor atención personalizada.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          {/* Info Side */}
          <motion.div
            initial={{ opacity: 0, x: -30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8 }}
            className="bg-white p-8 sm:p-10 rounded-3xl shadow-sm border border-sand-100"
          >
            <h3 className="text-2xl font-serif font-bold text-gray-900 mb-8">Información de Contacto</h3>
            
            <div className="space-y-6">
              <div className="flex items-start gap-4">
                <div className="w-12 h-12 bg-primary-50 text-primary-600 rounded-full flex items-center justify-center flex-shrink-0">
                  <MapPin size={24} />
                </div>
                <div>
                  <h4 className="font-semibold text-gray-900 mb-1">Sucursales</h4>
                  <ul className="text-gray-600 space-y-1">
                    <li>Roque Sáenz Peña 253</li>
                    <li>Cocomarola Sur 495</li>
                    <li>Av. Chaco 1145</li>
                    <li className="text-sm text-gray-500 pt-1">Resistencia, Chaco, Argentina</li>
                  </ul>
                </div>
              </div>

              <div className="flex items-start gap-4">
                <div className="w-12 h-12 bg-primary-50 text-primary-600 rounded-full flex items-center justify-center flex-shrink-0">
                  <Phone size={24} />
                </div>
                <div>
                  <h4 className="font-semibold text-gray-900 mb-1">Teléfono / WhatsApp</h4>
                  <a href={`https://wa.me/${phoneNumber}`} target="_blank" rel="noopener noreferrer" className="text-gray-600 hover:text-primary-600 transition-colors">
                    +{phoneNumber}
                  </a>
                </div>
              </div>

              <div className="flex items-start gap-4">
                <div className="w-12 h-12 bg-primary-50 text-primary-600 rounded-full flex items-center justify-center flex-shrink-0">
                  <Clock size={24} />
                </div>
                <div>
                  <h4 className="font-semibold text-gray-900 mb-1">Horarios</h4>
                  <p className="text-gray-600">Lunes a Sábados<br />Consultar horarios por WhatsApp</p>
                </div>
              </div>

              <div className="flex items-start gap-4">
                <div className="w-12 h-12 bg-primary-50 text-primary-600 rounded-full flex items-center justify-center flex-shrink-0">
                  <ShoppingBag size={24} />
                </div>
                <div>
                  <h4 className="font-semibold text-gray-900 mb-1">Servicios</h4>
                  <p className="text-gray-600">Compras en tienda, Retiro en tienda y Entrega a domicilio.</p>
                </div>
              </div>
            </div>

            <div className="mt-10 pt-8 border-t border-sand-100">
              <a
                href={`https://wa.me/${phoneNumber}`}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full bg-primary-600 hover:bg-primary-700 text-white px-8 py-4 rounded-full font-medium transition-colors shadow-sm hover:shadow-md flex items-center justify-center gap-2"
              >
                <Phone size={20} />
                <span>Contactar por WhatsApp</span>
              </a>
            </div>
          </motion.div>

          {/* Map Side */}
          <motion.div
            initial={{ opacity: 0, x: 30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8 }}
            className="h-full min-h-[400px] rounded-3xl overflow-hidden shadow-sm border border-sand-100"
          >
            <iframe
              src="https://maps.google.com/maps?q=Resistencia,%20Chaco,%20Argentina&t=&z=13&ie=UTF8&iwloc=&output=embed"
              width="100%"
              height="100%"
              style={{ border: 0, minHeight: '400px' }}
              allowFullScreen={false}
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              title="Mapa de ubicación de Mii Eluney Mayorista"
            ></iframe>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
