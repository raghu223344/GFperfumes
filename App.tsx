import React, { useState, useEffect, useContext, createContext, useRef, Suspense } from 'react';
import { HashRouter as Router, Routes, Route, Link, useNavigate, useLocation, useParams } from 'react-router-dom';
import { ShoppingBag, Heart, Menu, X, Star, Search, Droplet, ChevronRight, ChevronLeft, Sparkles } from 'lucide-react';
import { motion, AnimatePresence, useScroll, useTransform, useSpring } from 'framer-motion';
import { GoogleGenAI } from "@google/genai";
import { getPerfumeConsultation } from './services/geminiService';
import { Perfume, CartItem } from './types';
import { PERFUMES } from './constants';
import { Button, Modal } from './components/Components';

// --- Contexts ---

interface AppState {
  cart: CartItem[];
  wishlist: string[];
  addToCart: (product: Perfume) => void;
  removeFromCart: (id: string) => void;
  toggleWishlist: (id: string) => void;
  clearCart: () => void;
}

const AppContext = createContext<AppState | null>(null);

const useAppContext = () => {
  const context = useContext(AppContext);
  if (!context) throw new Error("useAppContext must be used within AppProvider");
  return context;
};

const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [cart, setCart] = useState<CartItem[]>([]);
  const [wishlist, setWishlist] = useState<string[]>([]);

  const addToCart = (product: Perfume) => {
    setCart(prev => {
      const existing = prev.find(item => item.id === product.id);
      if (existing) {
        return prev.map(item => item.id === product.id ? { ...item, quantity: item.quantity + 1 } : item);
      }
      return [...prev, { ...product, quantity: 1 }];
    });
  };

  const removeFromCart = (id: string) => {
    setCart(prev => prev.filter(item => item.id !== id));
  };

  const clearCart = () => setCart([]);

  const toggleWishlist = (id: string) => {
    setWishlist(prev => prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id]);
  };

  return (
    <AppContext.Provider value={{ cart, wishlist, addToCart, removeFromCart, toggleWishlist, clearCart }}>
      {children}
    </AppContext.Provider>
  );
};

// --- Navbar ---

const Navbar: React.FC = () => {
  const { cart, wishlist } = useAppContext();
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const location = useLocation();

  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 50);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const navLinks = [
    { name: 'Women', path: '/women' },
    { name: 'Men', path: '/men' },
    { name: 'Unisex', path: '/unisex' },
    { name: 'Sale', path: '/sale' },
  ];

  return (
    <nav className={`fixed top-0 w-full z-50 transition-all duration-500 ${isScrolled ? 'bg-black/95 backdrop-blur-md py-4 shadow-[0_2px_20px_rgba(114,47,55,0.2)]' : 'bg-transparent py-6'}`}>
      <div className="container mx-auto px-6 flex justify-between items-center">
        {/* Logo */}
        <Link to="/" className="text-2xl font-serif text-white tracking-widest relative group z-50">
          <span className="text-gold">GF</span> PERFUMES <span className="text-xs text-wine-dark align-top">SD</span>
          <span className="block h-0.5 bg-gradient-to-r from-wine to-gold w-0 group-hover:w-full transition-all duration-300 absolute -bottom-2"></span>
        </Link>

        {/* Desktop Links */}
        <div className="hidden md:flex space-x-12">
          {navLinks.map(link => (
            <Link 
              key={link.path} 
              to={link.path} 
              className={`uppercase tracking-widest text-sm font-medium hover:text-gold transition-colors ${location.pathname === link.path ? 'text-gold border-b border-gold' : 'text-gray-300'}`}
            >
              {link.name}
            </Link>
          ))}
        </div>

        {/* Icons */}
        <div className="flex items-center space-x-6 text-white z-50">
          <Link to="/wishlist" className="relative hover:text-wine transition-colors">
            <Heart size={20} className={wishlist.length > 0 ? 'fill-wine text-wine' : ''} />
          </Link>
          <Link to="/cart" className="relative hover:text-gold transition-colors group">
            <ShoppingBag size={20} />
            {cart.length > 0 && (
              <span className="absolute -top-2 -right-2 bg-wine text-white text-[10px] w-4 h-4 flex items-center justify-center rounded-full animate-bounce">
                {cart.reduce((a, b) => a + b.quantity, 0)}
              </span>
            )}
          </Link>
          <button className="md:hidden" onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}>
            {isMobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>
      </div>

      {/* Mobile Menu */}
      <AnimatePresence>
        {isMobileMenuOpen && (
          <motion.div 
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: '100vh' }}
            exit={{ opacity: 0, height: 0 }}
            className="md:hidden absolute top-0 left-0 w-full bg-black flex flex-col items-center justify-center space-y-8 z-40"
          >
            {navLinks.map(link => (
              <Link 
                key={link.path} 
                to={link.path} 
                onClick={() => setIsMobileMenuOpen(false)}
                className="text-white hover:text-gold uppercase tracking-widest text-xl font-serif"
              >
                {link.name}
              </Link>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
};

// --- Hero Section with Single Rotating Bottle ---

const Hero: React.FC = () => {
  const heroProduct = PERFUMES[0]; // Focusing on the first product as the "Star"
  const { scrollY } = useScroll();
  const rotateY = useTransform(scrollY, [0, 800], [0, 360]); // Spins 360 deg on scroll
  
  const [sprayed, setSprayed] = useState(false);
  const [showNotes, setShowNotes] = useState(false);

  const handleSpray = (e: React.MouseEvent) => {
    e.stopPropagation();
    setSprayed(true);
    setShowNotes(true);
    
    // Auto hide effects
    setTimeout(() => setSprayed(false), 2000); 
    setTimeout(() => setShowNotes(false), 7000);
  };

  return (
    <div className="relative h-screen w-full bg-rich-black overflow-hidden flex items-center justify-center">
       {/* Background Elements */}
       <div className="absolute inset-0 bg-gradient-to-b from-black via-wine-dark/10 to-black pointer-events-none" />
       <div className="absolute top-0 right-0 w-1/2 h-full bg-gradient-to-l from-wine/5 to-transparent pointer-events-none" />
       
       {/* Gold accent line */}
       <div className="absolute left-10 md:left-20 h-full w-[1px] bg-white/5 hidden md:block" />

       <div className="container mx-auto px-6 grid grid-cols-1 md:grid-cols-2 gap-12 items-center h-full pt-20 relative z-10">
          
          {/* Left Content */}
          <div className="order-2 md:order-1 space-y-8 text-center md:text-left">
             <div className="space-y-2">
                <motion.div 
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.2 }}
                  className="flex items-center justify-center md:justify-start gap-3"
                >
                   <div className="h-[1px] w-12 bg-gold"></div>
                   <p className="text-gold uppercase tracking-[0.4em] text-xs font-bold">
                     GF Perfumes SD
                   </p>
                </motion.div>
                
                <motion.h1 
                  initial={{ opacity: 0, y: 30 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.4 }}
                  className="text-6xl md:text-8xl font-serif text-white leading-[1.1]"
                >
                  <span className="block text-transparent bg-clip-text bg-gradient-to-r from-wine-dark to-wine">Midnight</span>
                  <span className="block text-gold drop-shadow-lg">Velour</span>
                </motion.h1>
             </div>
             
             <motion.p 
               initial={{ opacity: 0 }}
               animate={{ opacity: 1 }}
               transition={{ delay: 0.6 }}
               className="text-gray-400 text-lg font-light max-w-md mx-auto md:mx-0 leading-relaxed"
             >
               {heroProduct.description}
             </motion.p>

             <motion.div
               initial={{ opacity: 0, y: 20 }}
               animate={{ opacity: 1, y: 0 }}
               transition={{ delay: 0.8 }}
               className="flex gap-6 justify-center md:justify-start pt-4"
             >
                <Link to={`/product/${heroProduct.id}`}>
                  <Button variant="gold" className="px-10 py-4 text-lg shadow-[0_0_20px_rgba(212,175,55,0.3)]">
                    Discover Now
                  </Button>
                </Link>
                <button 
                  onClick={handleSpray} 
                  className="px-6 py-4 border border-white/20 text-white uppercase tracking-widest hover:border-gold hover:text-gold transition-colors text-sm"
                >
                  Try Scent
                </button>
             </motion.div>
          </div>

          {/* Right Content - Rotating Individual Bottle */}
          <div className="order-1 md:order-2 flex justify-center items-center relative perspective-[1200px] h-[500px]">
             
             {/* Decorative rotating ring behind */}
             <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[400px] h-[400px] border border-gold/10 rounded-full animate-[spin_20s_linear_infinite] pointer-events-none" />
             <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[300px] h-[300px] border border-white/5 rounded-full animate-[spin_15s_linear_infinite_reverse] pointer-events-none" />

             <motion.div 
               style={{ rotateY }}
               className="relative w-72 md:w-80 aspect-[3/4] preserve-3d cursor-grab active:cursor-grabbing"
               whileTap={{ scale: 0.95 }}
             >
                {/* Bottle Card Container */}
                <div className="w-full h-full relative group shadow-[0_30px_60px_rgba(0,0,0,0.8)] rounded-3xl bg-black/20 backdrop-blur-sm">
                   <img 
                     src={heroProduct.image} 
                     alt="Hero Perfume" 
                     className="w-full h-full object-cover rounded-3xl border border-white/10 opacity-90 group-hover:opacity-100 transition-opacity"
                   />
                   
                   {/* Interactive Spray Nozzle Button */}
                   <button 
                     onClick={handleSpray}
                     className="absolute top-4 right-4 w-12 h-12 bg-white/10 hover:bg-gold/90 text-white hover:text-black rounded-full backdrop-blur-md flex items-center justify-center border border-white/20 transition-all duration-300 z-50 shadow-[0_0_15px_rgba(0,0,0,0.5)]"
                     title="Press to release notes"
                   >
                      <Droplet size={20} className={sprayed ? 'animate-ping' : ''} />
                   </button>

                   {/* Spray Mist Effect */}
                   <AnimatePresence>
                    {sprayed && (
                        <motion.div 
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            className="absolute inset-0 pointer-events-none flex items-center justify-center z-40 overflow-hidden rounded-3xl"
                        >
                            <div className="w-full h-full bg-gradient-to-t from-wine/30 to-white/10 blur-xl animate-mist"></div>
                            {/* Sparkling Particles */}
                            {[...Array(15)].map((_, i) => (
                            <motion.div
                                key={i}
                                initial={{ x: 0, y: 0, opacity: 1, scale: 0 }}
                                animate={{ 
                                    x: (Math.random() - 0.5) * 250, 
                                    y: (Math.random() - 0.5) * 250, 
                                    opacity: 0,
                                    scale: Math.random() * 2 
                                }}
                                transition={{ duration: 1.5, ease: "easeOut" }}
                                className="absolute w-1 h-1 bg-gold rounded-full shadow-[0_0_5px_#D4AF37]"
                            />
                            ))}
                        </motion.div>
                    )}
                   </AnimatePresence>

                   {/* Notes Popup Overlay */}
                   <AnimatePresence>
                     {showNotes && (
                       <motion.div
                         initial={{ opacity: 0, scale: 0.8, y: 50, rotateX: -20 }}
                         animate={{ opacity: 1, scale: 1, y: 0, rotateX: 0 }}
                         exit={{ opacity: 0, scale: 0.8, y: -50 }}
                         transition={{ type: "spring", damping: 20 }}
                         className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[110%] bg-black/85 backdrop-blur-xl border border-gold/40 p-6 text-center shadow-2xl z-50 rounded-xl"
                       >
                          <h4 className="text-gold font-serif text-xl mb-4 border-b border-white/10 pb-3 tracking-widest">
                            {heroProduct.name}
                          </h4>
                          <div className="grid grid-cols-1 gap-3 font-light text-white text-sm">
                             <div className="flex flex-col items-center">
                                <span className="text-gray-500 uppercase text-[10px] tracking-widest mb-1">Top Notes</span>
                                <span className="text-gold-light">{heroProduct.notes.top.join(" • ")}</span>
                             </div>
                             <div className="flex flex-col items-center">
                                <span className="text-gray-500 uppercase text-[10px] tracking-widest mb-1">Heart Notes</span>
                                <span className="text-white">{heroProduct.notes.middle.join(" • ")}</span>
                             </div>
                             <div className="flex flex-col items-center">
                                <span className="text-gray-500 uppercase text-[10px] tracking-widest mb-1">Base Notes</span>
                                <span className="text-wine-dark font-medium">{heroProduct.notes.base.join(" • ")}</span>
                             </div>
                          </div>
                       </motion.div>
                     )}
                   </AnimatePresence>

                </div>
             </motion.div>
          </div>

       </div>
    </div>
  );
};

// --- Product Card with Spray Interaction ---

const ProductCard: React.FC<{ perfume: Perfume }> = ({ perfume }) => {
  const [sprayed, setSprayed] = useState(false);
  const [showNotes, setShowNotes] = useState(false);

  const handleSpray = (e: React.MouseEvent) => {
    e.stopPropagation(); // Prevent navigation
    e.preventDefault();
    setSprayed(true);
    setShowNotes(true);
    setTimeout(() => setSprayed(false), 1000); // Reset spray animation
    setTimeout(() => setShowNotes(false), 5000); // Hide notes after 5s
  };

  return (
    <Link to={`/product/${perfume.id}`} className="group relative w-full bg-off-black border border-white/5 hover:border-wine/50 transition-all duration-300 rounded-lg overflow-hidden flex flex-col">
      <div className="relative h-80 overflow-hidden bg-gray-900">
        <img 
          src={perfume.image} 
          alt={perfume.name} 
          className="w-full h-full object-cover opacity-80 group-hover:opacity-100 group-hover:scale-110 transition-all duration-700"
        />
        
        {/* Spray Button Interaction */}
        <button 
          onClick={handleSpray}
          className="absolute top-4 right-4 z-10 bg-black/50 p-2 rounded-full hover:bg-gold hover:text-black text-white transition-all backdrop-blur-md tooltip-trigger border border-white/10"
          title="Spray to smell notes"
        >
          <Droplet size={18} />
        </button>

        {/* Spray Mist Animation */}
        {sprayed && (
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full h-full flex items-center justify-center pointer-events-none z-20">
             <div className="w-64 h-64 bg-white/20 blur-3xl rounded-full animate-mist opacity-0"></div>
             {/* Particles */}
             {[...Array(10)].map((_, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 1, x: 0, y: 0, scale: 0 }}
                  animate={{ opacity: 0, x: (Math.random() - 0.5) * 100, y: (Math.random() - 0.5) * 100, scale: 1.5 }}
                  transition={{ duration: 0.8 }}
                  className="absolute w-2 h-2 bg-gold/60 rounded-full blur-[1px]"
                />
             ))}
          </div>
        )}

        {/* Revealed Notes Overlay */}
        <AnimatePresence>
          {showNotes && (
            <motion.div 
              initial={{ opacity: 0, backdropFilter: "blur(0px)" }}
              animate={{ opacity: 1, backdropFilter: "blur(10px)" }}
              exit={{ opacity: 0, backdropFilter: "blur(0px)" }}
              className="absolute inset-0 bg-black/80 flex flex-col items-center justify-center text-center p-4 z-10"
            >
              <h4 className="text-gold font-serif mb-2 tracking-widest uppercase text-sm">Notes</h4>
              <div className="text-xs text-white space-y-2 font-light">
                <p><span className="text-gray-500">Top:</span> {perfume.notes.top.join(", ")}</p>
                <p><span className="text-gray-500">Heart:</span> {perfume.notes.middle.join(", ")}</p>
                <p><span className="text-gray-500">Base:</span> {perfume.notes.base.join(", ")}</p>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {perfume.isSale && (
          <span className="absolute top-4 left-4 bg-wine text-white text-[10px] px-3 py-1 uppercase tracking-widest font-bold">Sale</span>
        )}
      </div>

      <div className="p-6 flex flex-col flex-grow">
        <h3 className="text-xl font-serif text-white group-hover:text-gold transition-colors">{perfume.name}</h3>
        <p className="text-sm text-gray-500 mb-4 uppercase tracking-wider text-[10px]">{perfume.category}</p>
        <div className="mt-auto flex justify-between items-center">
          <div className="flex flex-col">
             {perfume.isSale ? (
               <>
                 <span className="text-gray-500 line-through text-xs">${perfume.price}</span>
                 <span className="text-gold font-bold text-lg">${perfume.salePrice}</span>
               </>
             ) : (
               <span className="text-gold font-bold text-lg">${perfume.price}</span>
             )}
          </div>
          <span className="text-xs uppercase tracking-widest text-gray-400 group-hover:text-white transition-colors flex items-center gap-1">
            View <ChevronRight size={14} />
          </span>
        </div>
      </div>
    </Link>
  );
};

// --- Product Grid Page ---

const Shop: React.FC<{ filter?: 'Men' | 'Women' | 'Unisex' | 'Sale' }> = ({ filter }) => {
  const [products, setProducts] = useState(PERFUMES);

  useEffect(() => {
    window.scrollTo(0,0);
    if (filter === 'Sale') {
      setProducts(PERFUMES.filter(p => p.isSale));
    } else if (filter) {
      setProducts(PERFUMES.filter(p => p.category === filter));
    } else {
      setProducts(PERFUMES);
    }
  }, [filter]);

  return (
    <div className="pt-32 pb-20 container mx-auto px-6 min-h-screen">
       <div className="mb-16 text-center">
         <h1 className="text-5xl font-serif text-white mb-6">{filter ? `${filter} Collection` : 'All Fragrances'}</h1>
         <div className="w-24 h-0.5 bg-gradient-to-r from-transparent via-gold to-transparent mx-auto"></div>
       </div>

       <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
         {products.map(p => <ProductCard key={p.id} perfume={p} />)}
       </div>

       {products.length === 0 && (
         <div className="text-center text-gray-500 py-20">No perfumes found in this collection.</div>
       )}
    </div>
  );
};

// --- Product Details Page ---

const ProductDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { addToCart, toggleWishlist, wishlist } = useAppContext();
  const perfume = PERFUMES.find(p => p.id === id);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  if (!perfume) return <div className="text-white pt-40 text-center">Product not found</div>;

  const currentPrice = perfume.isSale ? perfume.salePrice : perfume.price;

  return (
    <div className="pt-32 pb-20 min-h-screen bg-black">
      <div className="container mx-auto px-6">
        <button onClick={() => navigate(-1)} className="mb-8 text-gray-400 hover:text-gold flex items-center gap-2 uppercase text-xs tracking-widest">
          <ChevronLeft size={16} /> Back to Collection
        </button>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-16">
          {/* Image */}
          <div className="relative bg-off-black rounded-lg overflow-hidden border border-white/5 h-[600px] group shadow-2xl">
            <img src={perfume.image} alt={perfume.name} className="w-full h-full object-cover opacity-90 group-hover:scale-105 transition-transform duration-1000" />
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 to-transparent opacity-60"></div>
          </div>

          {/* Details */}
          <div className="flex flex-col justify-center space-y-8">
            <div>
              <div className="flex items-center gap-2 mb-2">
                 <span className="h-[1px] w-8 bg-gold inline-block"></span>
                 <h3 className="text-gold tracking-[0.3em] uppercase text-sm">{perfume.brand}</h3>
              </div>
              <h1 className="text-5xl md:text-6xl font-serif text-white mb-6 leading-tight">{perfume.name}</h1>
              <p className="text-3xl text-white font-light border-l-4 border-wine pl-4">${currentPrice}</p>
            </div>

            <p className="text-gray-300 leading-relaxed text-lg font-light">
              {perfume.description}
            </p>

            <div className="grid grid-cols-3 gap-6 border-t border-b border-white/10 py-8">
              <div className="text-center group">
                <h4 className="text-gold font-serif mb-2 group-hover:text-white transition-colors">Top</h4>
                <p className="text-xs text-gray-400 uppercase tracking-wider">{perfume.notes.top.join('\n')}</p>
              </div>
              <div className="text-center border-l border-r border-white/10 group">
                <h4 className="text-gold font-serif mb-2 group-hover:text-white transition-colors">Heart</h4>
                <p className="text-xs text-gray-400 uppercase tracking-wider">{perfume.notes.middle.join('\n')}</p>
              </div>
              <div className="text-center group">
                <h4 className="text-gold font-serif mb-2 group-hover:text-white transition-colors">Base</h4>
                <p className="text-xs text-gray-400 uppercase tracking-wider">{perfume.notes.base.join('\n')}</p>
              </div>
            </div>

            <div className="flex gap-4 pt-4">
              <Button onClick={() => addToCart(perfume)} className="flex-1 h-14 text-lg bg-wine hover:bg-wine-dark border border-transparent">
                Add to Cart
              </Button>
              <button 
                onClick={() => toggleWishlist(perfume.id)}
                className={`w-14 h-14 border border-white/20 flex items-center justify-center hover:border-wine transition-colors ${wishlist.includes(perfume.id) ? 'bg-wine border-wine' : ''}`}
              >
                <Heart className={wishlist.includes(perfume.id) ? 'fill-white text-white' : 'text-white'} />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

// --- Cart Modal/Page ---

const Cart: React.FC = () => {
  const { cart, removeFromCart, clearCart } = useAppContext();
  const [isProcessing, setIsProcessing] = useState(false);

  const total = cart.reduce((acc, item) => acc + ((item.isSale ? item.salePrice! : item.price) * item.quantity), 0);

  const handleCheckout = () => {
    setIsProcessing(true);
    setTimeout(() => {
      alert("Payment Processed Successfully! Thank you for shopping at GF Perfumes.");
      clearCart();
      setIsProcessing(false);
    }, 2000);
  };

  return (
    <div className="pt-32 pb-20 container mx-auto px-6 min-h-screen text-white">
      <h1 className="text-4xl font-serif mb-12 border-b border-white/10 pb-6">Your Shopping Bag</h1>
      
      {cart.length === 0 ? (
        <div className="text-center py-32 bg-off-black/50 rounded-lg border border-white/5">
          <ShoppingBag size={48} className="mx-auto text-gray-600 mb-4" />
          <p className="text-gray-400 text-xl mb-6">Your cart is currently empty.</p>
          <Link to="/" className="text-gold hover:text-white underline underline-offset-4 uppercase tracking-widest text-sm">Continue Shopping</Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
          <div className="lg:col-span-2 space-y-6">
            {cart.map(item => (
              <div key={item.id} className="flex items-center gap-6 bg-off-black p-6 rounded-lg border border-white/5 hover:border-gold/30 transition-colors">
                <img src={item.image} alt={item.name} className="w-24 h-24 object-cover rounded shadow-lg" />
                <div className="flex-1">
                  <h3 className="font-serif text-xl text-white">{item.name}</h3>
                  <p className="text-xs text-gray-500 uppercase tracking-wider mb-2">{item.brand}</p>
                  <p className="text-gold font-mono">${item.isSale ? item.salePrice : item.price} <span className="text-gray-500 text-sm">x {item.quantity}</span></p>
                </div>
                <button onClick={() => removeFromCart(item.id)} className="text-gray-500 hover:text-red-500 transition-colors p-2">
                  <X />
                </button>
              </div>
            ))}
          </div>
          
          <div className="bg-wine-dark/5 p-8 rounded-lg border border-wine/20 h-fit backdrop-blur-sm">
            <h3 className="font-serif text-2xl mb-6 text-gold">Order Summary</h3>
            <div className="flex justify-between mb-4 text-gray-300 font-light">
              <span>Subtotal</span>
              <span>${total.toFixed(2)}</span>
            </div>
            <div className="flex justify-between mb-8 text-gray-300 font-light">
              <span>Shipping</span>
              <span className="text-green-400">Complimentary</span>
            </div>
            <div className="flex justify-between mb-8 text-xl font-serif text-white border-t border-white/10 pt-4">
              <span>Total</span>
              <span>${total.toFixed(2)}</span>
            </div>
            <Button variant="gold" className="w-full h-14 text-sm tracking-widest" onClick={handleCheckout} isLoading={isProcessing}>
              Proceed to Checkout
            </Button>
            <div className="mt-4 flex justify-center gap-2 opacity-50">
               {/* Mock Payment Icons */}
               <div className="w-8 h-5 bg-white rounded"></div>
               <div className="w-8 h-5 bg-white rounded"></div>
               <div className="w-8 h-5 bg-white rounded"></div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

// --- AI Consultant Modal ---

const AIConsultant: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [response, setResponse] = useState('');
  const [loading, setLoading] = useState(false);

  const handleConsult = async () => {
    if (!query.trim()) return;
    setLoading(true);
    setResponse('');
    
    // Simulate getting available product names
    const productNames = PERFUMES.map(p => `${p.name} (${p.notes.middle.join(', ')})`);
    
    const result = await getPerfumeConsultation(query, productNames);
    setResponse(result);
    setLoading(false);
  };

  return (
    <>
      <button 
        onClick={() => setIsOpen(true)}
        className="fixed bottom-8 right-8 z-40 bg-gradient-to-r from-wine to-wine-dark text-white p-4 rounded-full shadow-[0_0_20px_rgba(114,47,55,0.6)] hover:scale-110 transition-transform border border-gold/20 group"
      >
        <Sparkles className="group-hover:animate-spin text-gold" />
      </button>

      <Modal isOpen={isOpen} onClose={() => setIsOpen(false)} title="AI Scent Consultant">
        <div className="space-y-4">
          <p className="text-gray-400 text-sm font-light">
            Describe your mood, occasion, or favorite notes (e.g., "I want a dark winter scent for a gala" or "Fresh citrus for summer").
          </p>
          <textarea
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="w-full bg-black/50 border border-white/10 rounded p-3 text-white focus:border-gold outline-none h-32 resize-none"
            placeholder="Tell us what you desire..."
          />
          <Button variant="gold" onClick={handleConsult} isLoading={loading} className="w-full">
            Find My Signature Scent
          </Button>

          {response && (
            <motion.div 
              initial={{ opacity: 0 }} 
              animate={{ opacity: 1 }} 
              className="mt-6 p-4 bg-white/5 border border-gold/20 rounded italic text-gray-300 font-serif leading-relaxed"
            >
              "{response}"
            </motion.div>
          )}
        </div>
      </Modal>
    </>
  );
};

// --- Main App Component ---

const App: React.FC = () => {
  return (
    <AppProvider>
      <Router>
        <div className="bg-black min-h-screen text-gray-100 font-sans selection:bg-wine selection:text-white">
          <Navbar />
          
          <Routes>
            <Route path="/" element={
              <>
                <Hero />
                <div className="py-24 bg-black relative">
                   <div className="container mx-auto px-6 mb-16 flex justify-between items-end border-b border-white/5 pb-4">
                      <h2 className="text-3xl font-serif text-white">New Arrivals</h2>
                      <Link to="/sale" className="text-gold hover:text-white transition-colors uppercase tracking-widest text-xs font-bold">View Collection</Link>
                   </div>
                   <div className="container mx-auto px-6 grid grid-cols-1 md:grid-cols-3 gap-8">
                     {PERFUMES.slice(1, 4).map(p => <ProductCard key={p.id} perfume={p} />)}
                   </div>
                </div>
              </>
            } />
            <Route path="/women" element={<Shop filter="Women" />} />
            <Route path="/men" element={<Shop filter="Men" />} />
            <Route path="/unisex" element={<Shop filter="Unisex" />} />
            <Route path="/sale" element={<Shop filter="Sale" />} />
            <Route path="/product/:id" element={<ProductDetail />} />
            <Route path="/cart" element={<Cart />} />
            <Route path="/wishlist" element={<div className="pt-32 text-center text-white"><p className="text-2xl font-serif">Wishlist</p><p className="text-gray-500 mt-4">Save your favorite scents here.</p></div>} />
          </Routes>

          <AIConsultant />

          {/* Footer */}
          <footer className="bg-rich-black border-t border-white/5 py-20 mt-20">
             <div className="container mx-auto px-6 text-center">
                <h2 className="text-3xl font-serif text-gold mb-6 tracking-widest">GF PERFUMES SD</h2>
                <div className="w-12 h-0.5 bg-wine mx-auto mb-8"></div>
                <p className="text-gray-500 mb-12 max-w-lg mx-auto font-light leading-loose">
                  Embrace the essence of elegance. Curated scents for the discerning soul. 
                  Experience the art of perfumery redefined.
                </p>
                <div className="flex justify-center space-x-8 mb-12 text-gray-400 text-sm uppercase tracking-widest">
                   <Link to="/women" className="hover:text-gold transition-colors">Women</Link>
                   <Link to="/men" className="hover:text-gold transition-colors">Men</Link>
                   <Link to="/unisex" className="hover:text-gold transition-colors">Unisex</Link>
                   <Link to="/sale" className="hover:text-gold transition-colors">Sale</Link>
                </div>
                <div className="text-[10px] text-gray-700 uppercase tracking-widest">
                  © 2024 GF Perfumes SD. All rights reserved.
                </div>
             </div>
          </footer>
        </div>
      </Router>
    </AppProvider>
  );
};

export default App;