import React from 'react';
import { Link } from 'react-router-dom';
import { Leaf, SearchX } from 'lucide-react';
import { motion } from 'framer-motion';

const NotFoundPage: React.FC = () => {
  return (
    <div className="min-h-screen pt-32 pb-20 px-6 flex items-center justify-center bg-slate-50 relative overflow-hidden">
      {/* Decorative background elements */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-emerald-100 rounded-full blur-[100px] opacity-50 pointer-events-none" />
      
      <motion.div 
        initial={{ opacity: 0, y: 30, scale: 0.95 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.6, ease: "easeOut" }}
        className="relative z-10 text-center max-w-lg mx-auto bg-white/80 backdrop-blur-xl p-12 rounded-[40px] shadow-2xl border border-white/50"
      >
        <div className="relative inline-block mb-8">
          <div className="w-24 h-24 bg-emerald-100 rounded-full flex items-center justify-center mx-auto text-emerald-600 shadow-inner">
            <SearchX size={40} />
          </div>
          <motion.div 
            animate={{ rotate: 360 }}
            transition={{ duration: 10, repeat: Infinity, ease: "linear" }}
            className="absolute -top-4 -right-4 w-12 h-12 bg-emerald-500 rounded-full flex items-center justify-center text-white shadow-lg"
          >
            <Leaf size={20} />
          </motion.div>
        </div>
        
        <h1 className="text-5xl font-black text-slate-900 mb-4 tracking-tight">404</h1>
        <h2 className="text-2xl font-bold text-slate-800 mb-4">Page Not Found</h2>
        <p className="text-slate-500 font-medium mb-10 leading-relaxed">
          Looks like you've wandered off the trail. The organic goodness you're looking for might have been moved or doesn't exist.
        </p>
        
        <Link 
          to="/" 
          className="btn-premium px-8 py-4 inline-flex items-center gap-2 w-full justify-center shadow-lg shadow-emerald-200"
        >
          <Leaf size={18} />
          Back to Farm
        </Link>
      </motion.div>
    </div>
  );
};

export default NotFoundPage;
