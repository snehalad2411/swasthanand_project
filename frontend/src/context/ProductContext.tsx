import React, { createContext, useContext, useState, type ReactNode } from 'react';
import { mockStore, type MockProduct } from '../lib/mockData';
import toast from 'react-hot-toast';

export type Product = MockProduct;

interface ProductContextType {
  products: Product[];
  addProduct: (product: Omit<Product, 'id'>) => void;
  updateProduct: (id: string, updates: Partial<Product>) => void;
  deleteProduct: (id: string) => void;
  categories: string[];
  isOffline: boolean;
  lastSynced: string | null;
  refreshProducts: () => void;
  isLoading: boolean;
}

const buildCategories = (products: Product[]): string[] => {
  const unique = Array.from(new Set(products.map(p => p.category)));
  return ['All', ...unique.sort()];
};

const ProductContext = createContext<ProductContextType | undefined>(undefined);

export const ProductProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [products, setProducts] = useState<Product[]>(() => mockStore.getProducts());
  const [categories, setCategories] = useState<string[]>(() => buildCategories(mockStore.getProducts()));

  const refreshProducts = () => {
    const fresh = mockStore.getProducts();
    setProducts(fresh);
    setCategories(buildCategories(fresh));
  };

  const addProduct = (product: Omit<Product, 'id'>) => {
    const newProd: Product = { ...product, id: `prod-${Date.now()}` };
    mockStore.addProduct(newProd);
    refreshProducts();
    toast.success('Product added to catalog!');
  };

  const updateProduct = (id: string, updates: Partial<Product>) => {
    mockStore.updateProduct(id, updates);
    refreshProducts();
    toast.success('Product updated!');
  };

  const deleteProduct = (id: string) => {
    mockStore.deleteProduct(id);
    refreshProducts();
    toast.success('Product removed from catalog.');
  };

  return (
    <ProductContext.Provider value={{
      products,
      addProduct,
      updateProduct,
      deleteProduct,
      categories,
      isOffline: false,
      lastSynced: new Date().toLocaleString('en-IN'),
      refreshProducts,
      isLoading: false,
    }}>
      {children}
    </ProductContext.Provider>
  );
};

export const useProducts = () => {
  const context = useContext(ProductContext);
  if (!context) throw new Error('useProducts must be used within a ProductProvider');
  return context;
};
