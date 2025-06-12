export interface Client {
  id: string;
  name: string;
  email: string;
  cartLinks: string[];
}

export interface Product {
  name: string;
  price: string;
  quantity: number;
  rawPrice: string;
}

export interface ProcessedClient {
  client: string;
  email: string;
  success: boolean;
  data?: {
    name: string;
    email: string;
    products: Product[];
    totalUsd: number;
    totalEur: number;
    totalMur: number;
    totalFcfa: number;
    cartCount: number;
    exchangeRate: number;
    productCount: number;
  };
  error?: string;
}

export interface EmailResult {
  client: string;
  email: string;
  success: boolean;
  messageId?: string;
  error?: string;
}

export interface OrderHistory {
  id: string;
  timestamp: string;
  orderDate: string;
  exchangeRate: number;
  currency: {
    from: string;
    to: string;
  };
  clients: {
    name: string;
    email: string;
    totalUsd: number;
    totalEur: number;
    totalFcfa: number;
    exchangeRate: number;
    totalMur: number;
    productCount: number;
  }[];
  emailResults: EmailResult[];
}
