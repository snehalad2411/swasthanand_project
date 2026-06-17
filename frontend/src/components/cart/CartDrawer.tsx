import React from 'react';
import { ShoppingCart, X, Plus, Minus, Trash2, ArrowRight, Leaf, Tag, ShieldCheck } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useCart } from '../../context/CartContext';

interface CartDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  onCheckout: () => void;
}

const FREE_SHIPPING_THRESHOLD = 999;

const CartDrawer: React.FC<CartDrawerProps> = ({ isOpen, onClose, onCheckout }) => {
  const { cart, removeFromCart, decrementQuantity, addToCart, totalItems } = useCart();

  const subtotal = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const shippingProgress = Math.min((subtotal / FREE_SHIPPING_THRESHOLD) * 100, 100);
  const amountToFreeShipping = Math.max(FREE_SHIPPING_THRESHOLD - subtotal, 0);
  const shipping = subtotal >= FREE_SHIPPING_THRESHOLD ? 0 : 60;
  const total = subtotal + shipping;

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Overlay */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/40 backdrop-blur-sm z-[100]"
          />

          {/* Drawer */}
          <motion.div
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 28, stiffness: 220 }}
            className="fixed right-0 top-0 h-full w-full max-w-[420px] bg-[#FAFAF8] shadow-2xl z-[101] flex flex-col"
          >
            {/* ── Header ── */}
            <div className="px-6 py-5 bg-white border-b border-slate-100 flex items-center justify-between shrink-0">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-emerald-500 to-teal-500 flex items-center justify-center shadow-md shadow-emerald-200">
                  <ShoppingCart size={18} strokeWidth={2.5} className="text-white" />
                </div>
                <div>
                  <h2 className="text-[17px] font-black text-slate-800 leading-none">Your Basket</h2>
                  <p className="text-[11px] text-slate-400 font-semibold mt-0.5">
                    {totalItems === 0 ? 'Empty' : `${totalItems} item${totalItems > 1 ? 's' : ''} added`}
                  </p>
                </div>
              </div>
              <button
                onClick={onClose}
                className="w-9 h-9 rounded-full bg-slate-100 hover:bg-slate-200 flex items-center justify-center text-slate-500 transition-colors"
              >
                <X size={18} />
              </button>
            </div>

            {/* ── Free Shipping Progress ── */}
            {cart.length > 0 && (
              <div className="px-6 py-3 bg-emerald-50 border-b border-emerald-100 shrink-0">
                {amountToFreeShipping > 0 ? (
                  <p className="text-[11px] font-bold text-emerald-700 mb-1.5">
                    Add <span className="font-black">₹{amountToFreeShipping}</span> more for free delivery 🚚
                  </p>
                ) : (
                  <p className="text-[11px] font-black text-emerald-700 mb-1.5">🎉 You've unlocked Free Delivery!</p>
                )}
                <div className="w-full h-1.5 bg-emerald-100 rounded-full overflow-hidden">
                  <motion.div
                    className="h-full bg-gradient-to-r from-emerald-400 to-teal-500 rounded-full"
                    initial={{ width: 0 }}
                    animate={{ width: `${shippingProgress}%` }}
                    transition={{ duration: 0.5, ease: 'easeOut' }}
                  />
                </div>
              </div>
            )}

            {/* ── Items List ── */}
            <div className="flex-1 overflow-y-auto px-5 py-4 space-y-3 custom-scrollbar">
              {cart.length === 0 ? (
                /* Empty State */
                <motion.div
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="h-full flex flex-col items-center justify-center text-center py-16 gap-5"
                >
                  <div className="w-24 h-24 rounded-3xl bg-emerald-50 flex items-center justify-center">
                    <ShoppingCart size={40} strokeWidth={1.2} className="text-emerald-300" />
                  </div>
                  <div>
                    <p className="text-lg font-black text-slate-700 mb-1">Your basket is empty</p>
                    <p className="text-sm text-slate-400 font-medium max-w-[220px] leading-relaxed">
                      Explore our organic products and add them here!
                    </p>
                  </div>
                  <button
                    onClick={onClose}
                    className="mt-2 px-6 py-2.5 rounded-full bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-black transition-colors"
                  >
                    Browse Products
                  </button>
                </motion.div>
              ) : (
                cart.map((item, index) => (
                  <motion.div
                    layout
                    key={item.id}
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -20, height: 0 }}
                    transition={{ delay: index * 0.04 }}
                    className="bg-white rounded-2xl border border-slate-100 p-3.5 flex gap-3.5 shadow-sm hover:shadow-md transition-shadow"
                  >
                    {/* Product Image */}
                    <div className="w-[72px] h-[72px] rounded-xl overflow-hidden bg-slate-50 flex-shrink-0 border border-slate-100">
                      {item.image ? (
                        <img
                          src={item.image}
                          alt={item.name}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center">
                          <Leaf size={28} className="text-emerald-300" strokeWidth={1.5} />
                        </div>
                      )}
                    </div>

                    {/* Details */}
                    <div className="flex-1 min-w-0 flex flex-col justify-between gap-1.5">
                      <div className="flex items-start justify-between gap-2">
                        <h3 className="text-[13px] font-black text-slate-800 leading-snug line-clamp-2">{item.name}</h3>
                        <button
                          onClick={() => removeFromCart(item.id)}
                          className="text-slate-300 hover:text-red-400 transition-colors shrink-0 mt-0.5"
                          title="Remove item"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>

                      <div className="flex items-center justify-between">
                        {/* Price */}
                        <div>
                          <p className="text-[15px] font-black text-emerald-700">₹{(item.price * item.quantity).toLocaleString()}</p>
                          {item.quantity > 1 && (
                            <p className="text-[10px] text-slate-400 font-semibold">₹{item.price} each</p>
                          )}
                        </div>

                        {/* Quantity Stepper */}
                        <div className="flex items-center gap-0 bg-slate-50 border border-slate-200 rounded-xl overflow-hidden">
                          <button
                            className="w-8 h-8 flex items-center justify-center text-slate-500 hover:text-emerald-600 hover:bg-emerald-50 transition-colors"
                            onClick={() => decrementQuantity(item.id)}
                          >
                            <Minus size={13} strokeWidth={2.5} />
                          </button>
                          <span className="w-8 text-center text-[13px] font-black text-slate-800 border-x border-slate-200">
                            {item.quantity}
                          </span>
                          <button
                            className="w-8 h-8 flex items-center justify-center text-slate-500 hover:text-emerald-600 hover:bg-emerald-50 transition-colors"
                            onClick={() => addToCart({ id: item.id, name: item.name, price: item.price, image: item.image })}
                          >
                            <Plus size={13} strokeWidth={2.5} />
                          </button>
                        </div>
                      </div>
                    </div>
                  </motion.div>
                ))
              )}
            </div>

            {/* ── Footer / Order Summary ── */}
            {cart.length > 0 && (
              <div className="bg-white border-t border-slate-100 px-6 pt-5 pb-6 shrink-0 space-y-4">

                {/* Trust badges */}
                <div className="flex items-center justify-around border border-slate-100 rounded-2xl py-2.5 px-3 bg-slate-50/60">
                  <div className="flex items-center gap-1.5 text-[10px] font-black text-slate-500">
                    <ShieldCheck size={13} className="text-emerald-500" /> 100% Organic
                  </div>
                  <div className="w-px h-4 bg-slate-200" />
                  <div className="flex items-center gap-1.5 text-[10px] font-black text-slate-500">
                    <Leaf size={13} className="text-emerald-500" /> Farm-to-Door
                  </div>
                  <div className="w-px h-4 bg-slate-200" />
                  <div className="flex items-center gap-1.5 text-[10px] font-black text-slate-500">
                    <Tag size={13} className="text-emerald-500" /> Best Price
                  </div>
                </div>

                {/* Price Breakdown */}
                <div className="space-y-2">
                  <div className="flex justify-between text-sm text-slate-500 font-semibold">
                    <span>Subtotal ({totalItems} item{totalItems > 1 ? 's' : ''})</span>
                    <span className="text-slate-700 font-bold">₹{subtotal.toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between text-sm text-slate-500 font-semibold">
                    <span>Delivery</span>
                    {shipping === 0 ? (
                      <span className="text-emerald-600 font-bold">FREE</span>
                    ) : (
                      <span className="text-slate-700 font-bold">₹{shipping}</span>
                    )}
                  </div>
                  <div className="h-px bg-slate-100 my-1" />
                  <div className="flex justify-between text-base font-black text-slate-900">
                    <span>Total</span>
                    <span className="text-[20px] tracking-tight">₹{total.toLocaleString()}</span>
                  </div>
                </div>

                {/* Checkout Button */}
                <button
                  onClick={onCheckout}
                  className="w-full bg-gradient-to-r from-emerald-600 to-teal-500 hover:from-emerald-700 hover:to-teal-600 text-white font-black py-4 rounded-2xl flex items-center justify-center gap-2.5 shadow-lg shadow-emerald-200 transition-all duration-300 hover:shadow-emerald-300 hover:-translate-y-0.5 active:translate-y-0 text-[15px]"
                >
                  Proceed to Checkout
                  <ArrowRight size={18} strokeWidth={2.5} />
                </button>

                <p className="text-center text-[10px] text-slate-400 font-semibold">
                  Secure checkout · SSL encrypted · Easy returns
                </p>
              </div>
            )}
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
};

export default CartDrawer;
