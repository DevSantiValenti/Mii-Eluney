import { motion } from 'motion/react';
import { Star } from 'lucide-react';

export default function Reviews() {
  const reviews = [
    {
      text: "Excelente atención y muy buenos precios.",
      author: "Cliente de Google",
      rating: 5
    },
    {
      text: "Excelente lugar, muy lindas cosas y gran atención.",
      author: "Cliente de Google",
      rating: 5
    },
    {
      text: "Excelente atención y precios muy accesibles.",
      author: "Cliente de Google",
      rating: 5
    }
  ];

  return (
    <section className="py-24 bg-sand-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <div className="flex justify-center items-center gap-2 mb-4">
            <span className="text-4xl font-bold text-gray-900">4.4</span>
            <div className="flex text-yellow-400">
              {[...Array(4)].map((_, i) => (
                <Star key={i} className="w-6 h-6 fill-current" />
              ))}
              <Star className="w-6 h-6 fill-current opacity-50" />
            </div>
          </div>
          <h2 className="text-3xl sm:text-4xl font-serif font-bold text-gray-900 mb-4">
            Lo que dicen <span className="text-primary-600 italic">nuestros clientes</span>
          </h2>
          <p className="text-gray-600">Basado en 35 reseñas de Google</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {reviews.map((review, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, scale: 0.95 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: index * 0.1 }}
              className="bg-white p-8 rounded-2xl shadow-sm border border-sand-100 relative"
            >
              <div className="flex text-yellow-400 mb-6">
                {[...Array(review.rating)].map((_, i) => (
                  <Star key={i} className="w-5 h-5 fill-current" />
                ))}
              </div>
              <p className="text-gray-700 text-lg italic mb-6">"{review.text}"</p>
              <p className="text-sm font-semibold text-gray-900 uppercase tracking-wider">
                {review.author}
              </p>
              <div className="absolute top-8 right-8 text-sand-200 opacity-20">
                <svg width="40" height="40" viewBox="0 0 24 24" fill="currentColor" xmlns="http://www.w3.org/2000/svg">
                  <path d="M14.017 21L16.41 14.594C16.643 13.921 16.76 13.216 16.76 12.5C16.76 9.462 14.3 7 11.26 7V10C12.641 10 13.76 11.119 13.76 12.5C13.76 12.727 13.73 12.95 13.674 13.166L11.26 21H14.017ZM6.017 21L8.41 14.594C8.643 13.921 8.76 13.216 8.76 12.5C8.76 9.462 6.3 7 3.26 7V10C4.641 10 5.76 11.119 5.76 12.5C5.76 12.727 5.73 12.95 5.674 13.166L3.26 21H6.017Z" />
                </svg>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
