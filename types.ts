
export interface ProductDeal {
  id: string;
  name: string;
  price: string;
  store: 'Jumia' | 'Konga' | 'Other';
  url: string;
  description?: string;
}

export interface SearchResult {
  deals: ProductDeal[];
  summary: string;
  sources: { title: string; url: string }[];
}

export interface TrackingItem {
  id: string;
  name: string;
  targetPrice: number;
  currentPrice: number;
  addedAt: number;
}
