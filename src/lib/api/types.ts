export interface ApiResponse<T> {
  success: boolean;
  data: T;
  message?: string;
}

export interface PaginatedResponse<T> {
  success: boolean;
  data: T[];
  pagination: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
}

export interface Category {
  _id: string;
  name: string;
  slug: string;
  description: string;
  image: string;
  parentCategory?: string | Category | null;
  showInFrontend?: boolean;
  productCount?: number;
}

export interface Brand {
  _id: string;
  name: string;
  slug: string;
  logo: string;
  description: string;
  country?: string;
  isFeatured?: boolean;
}

export interface Product {
  _id: string;
  name: string;
  slug: string;
  sku: string;
  brand: Brand | string;
  category: Category | string;
  subcategory?: Category | string | null;
  vehicleType?: 'passenger-suv' | 'truck-bus';
  applications?: string[];
  positions?: string[];
  badges?: string[];
  season: 'winter' | 'all-weather' | 'all-season' | 'truck-suv';
  size: {
    width: number;
    aspectRatio: number;
    rimDiameter: number;
    formatted: string;
  };
  priceCAD: number;
  originalPriceCAD?: number;
  stock: number;
  images: string[];
  description: string;
  intendedUse?: string;
  features: string[];
  sizeVariants?: Array<{
    size: string;
    plyRating?: string;
    treadDepth?: string;
    loadIndex?: string;
    maxLoad?: string;
    isPopular?: boolean;
  }>;
  specifications: {
    loadIndex?: string;
    speedRating?: string;
    treadDepth?: string;
    warrantyKm?: number;
    snowflakeRated?: boolean;
  };
  rating: number;
  reviewCount: number;
  isFeatured: boolean;
  compatibleVehicles?: Array<{
    year: number;
    make: string;
    model: string;
    trim?: string;
  }>;
}

export interface ServiceItem {
  _id: string;
  name: string;
  slug: string;
  shortDescription: string;
  description: string;
  priceFromCAD?: number;
  durationMinutes?: number;
  icon: string;
  features: string[];
}

export interface Review {
  _id: string;
  customerName: string;
  location?: string;
  rating: number;
  comment: string;
  productId?: string;
  verifiedPurchase: boolean;
  createdAt: string;
}

export type LeadStatus = 'New' | 'Contacted' | 'Qualified' | 'Converted' | 'Closed';

export interface LeadPayload {
  fullName: string;
  email: string;
  phone: string;
  city?: string;
  province: string;
  postalCode: string;
  vehicleYear?: string;
  vehicleMake?: string;
  vehicleModel?: string;
  tireSize?: string;
  interestedIn?: string;
  source: 'hero' | 'contact' | 'product' | 'tire-finder' | 'service-booking';
  message?: string;
  consent: boolean;
}

export interface LeadRecord extends LeadPayload {
  _id: string;
  leadId: string;
  status: LeadStatus;
  createdAt: string;
}

export interface CartItem {
  _id: string;
  product: Product;
  quantity: number;
}
