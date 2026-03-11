/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { BrowserRouter as Router, Routes, Route, useLocation } from 'react-router-dom';
import { useEffect } from 'react';
import { SiteContentProvider } from './context/SiteContentContext';
import { CartProvider } from './context/CartContext';
import { AnimatePresence } from 'motion/react';
import { Toaster } from 'react-hot-toast';
import Navbar from './components/Navbar';
import Hero from './components/Hero';
import About from './components/About';
import Categories from './components/Categories';
import Features from './components/Features';
import Reviews from './components/Reviews';
import Gallery from './components/Gallery';
import Location from './components/Location';
import Footer from './components/Footer';
import Admin from './pages/Admin';
import Catalog from './pages/Catalog';
import PageTransition from './components/PageTransition';
import ScrollToTop from './components/ScrollToTop';
import CartDrawer from './components/CartDrawer';

function ScrollToTopOnMount() {
  const { pathname } = useLocation();

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  return null;
}

function MainSite() {
  return (
    <div className="min-h-screen bg-sand-50 font-sans text-gray-900 selection:bg-primary-200 selection:text-primary-900">
      <Navbar />
      <main>
        <Hero />
        <About />
        <Categories />
        <Features />
        <Reviews />
        <Gallery />
        <Location />
      </main>
      <Footer />
      <ScrollToTop />
    </div>
  );
}

function AnimatedRoutes() {
  const location = useLocation();
  
  return (
    <AnimatePresence mode="wait">
      {/* @ts-ignore - react-router-dom v6 Routes doesn't have key in its types but it's required for AnimatePresence */}
      <Routes location={location} key={location.pathname}>
        <Route path="/" element={<PageTransition><MainSite /></PageTransition>} />
        <Route path="/catalogo" element={<PageTransition><Catalog /><ScrollToTop /></PageTransition>} />
        <Route path="/admin" element={<PageTransition><Admin /></PageTransition>} />
      </Routes>
    </AnimatePresence>
  );
}

export default function App() {
  return (
    <SiteContentProvider>
      <CartProvider>
        <Router>
          <ScrollToTopOnMount />
          <Toaster position="top-center" />
          <AnimatedRoutes />
          <CartDrawer />
        </Router>
      </CartProvider>
    </SiteContentProvider>
  );
}


