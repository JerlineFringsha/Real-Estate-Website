export type Role = 'USER' | 'AGENT' | 'ADMIN';

export interface User {
  id: string;
  name: string;
  email: string;
  role: Role;
  createdAt: string;
}

export interface Property {
  id: string;
  title: string;
  description: string;
  price: number;
  location: string;
  address: string;
  bedrooms: number;
  bathrooms: number;
  area: number;
  type: string;
  status: 'FOR_SALE' | 'FOR_RENT';
  images: string[];
  featured: boolean;
  agentId: string;
  agent: {
    id: string;
    name: string;
    email: string;
  };
  createdAt: string;
  updatedAt: string;
}

export interface Inquiry {
  id: string;
  propertyId: string;
  userId: string;
  message: string;
  phone?: string;
  createdAt: string;
  property: {
    id: string;
    title: string;
    price: number;
    images: string[];
  };
  user: {
    id: string;
    name: string;
    email: string;
  };
}
