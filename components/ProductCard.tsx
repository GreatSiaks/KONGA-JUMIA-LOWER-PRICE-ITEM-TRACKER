
import React from 'react';
import { ProductDeal } from '../types';
import { ExternalLink, ShoppingCart, Tag } from 'lucide-react';

interface ProductCardProps {
  deal: ProductDeal;
}

export const ProductCard: React.FC<ProductCardProps> = ({ deal }) => {
  const getStoreColor = (store: string) => {
    switch (store) {
      case 'Jumia': return 'bg-orange-100 text-orange-700 border-orange-200';
      case 'Konga': return 'bg-pink-100 text-pink-700 border-pink-200';
      default: return 'bg-blue-100 text-blue-700 border-blue-200';
    }
  };

  return (
    <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden hover:shadow-md transition-shadow group">
      <div className="p-5">
        <div className="flex justify-between items-start mb-3">
          <span className={`px-2.5 py-0.5 rounded-full text-xs font-semibold border ${getStoreColor(deal.store)}`}>
            {deal.store}
          </span>
          <Tag className="w-4 h-4 text-slate-400" />
        </div>
        
        <h3 className="text-slate-800 font-bold text-lg mb-2 line-clamp-2 leading-tight group-hover:text-blue-600 transition-colors">
          {deal.name}
        </h3>
        
        <div className="flex items-center justify-between mt-4">
          <div className="flex flex-col">
            <span className="text-xs text-slate-500 uppercase font-medium">Starting from</span>
            <span className="text-xl font-bold text-slate-900">{deal.price}</span>
          </div>
          
          <a 
            href={deal.url} 
            target="_blank" 
            rel="noopener noreferrer"
            className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg text-sm font-semibold transition-colors"
          >
            View Deal <ExternalLink className="w-4 h-4" />
          </a>
        </div>
      </div>
    </div>
  );
};
