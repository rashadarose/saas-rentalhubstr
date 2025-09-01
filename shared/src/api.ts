import { CreateUser, CreateSite, CreateProperty, CreateBooking, CheckAvailability } from './types';

// API Response types
export interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}

export interface PaginatedResponse<T> extends ApiResponse<T[]> {
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

// Auth types
export interface AuthTokens {
  accessToken: string;
  refreshToken: string;
}

export interface JWTPayload {
  userId: string;
  email: string;
  role: string;
}

// API endpoint types
export interface UserAPI {
  register: (data: CreateUser) => Promise<ApiResponse<{ user: any; tokens: AuthTokens }>>;
  login: (data: { email: string; password: string }) => Promise<ApiResponse<{ user: any; tokens: AuthTokens }>>;
  me: () => Promise<ApiResponse<any>>;
  refresh: (refreshToken: string) => Promise<ApiResponse<AuthTokens>>;
}

export interface SiteAPI {
  create: (data: CreateSite) => Promise<ApiResponse<any>>;
  getAll: () => Promise<ApiResponse<any[]>>;
  getById: (id: string) => Promise<ApiResponse<any>>;
  update: (id: string, data: Partial<CreateSite>) => Promise<ApiResponse<any>>;
  delete: (id: string) => Promise<ApiResponse<void>>;
  deploy: (id: string) => Promise<ApiResponse<{ deploymentUrl: string }>>;
}

export interface PropertyAPI {
  create: (data: CreateProperty) => Promise<ApiResponse<any>>;
  getBySiteId: (siteId: string) => Promise<ApiResponse<any[]>>;
  getById: (id: string) => Promise<ApiResponse<any>>;
  update: (id: string, data: Partial<CreateProperty>) => Promise<ApiResponse<any>>;
  delete: (id: string) => Promise<ApiResponse<void>>;
  checkAvailability: (data: CheckAvailability) => Promise<ApiResponse<{ available: boolean; totalPrice: number }>>;
}

export interface BookingAPI {
  create: (data: CreateBooking) => Promise<ApiResponse<any>>;
  getAll: (filters?: { siteId?: string; propertyId?: string }) => Promise<ApiResponse<any[]>>;
  getById: (id: string) => Promise<ApiResponse<any>>;
  update: (id: string, data: Partial<CreateBooking>) => Promise<ApiResponse<any>>;
  cancel: (id: string) => Promise<ApiResponse<void>>;
  confirm: (id: string) => Promise<ApiResponse<void>>;
}

// Utility types
export interface FileUpload {
  file: any; // File object for browser, Buffer for Node.js
  path: string;
  filename: string;
  mimetype: string;
}

export interface S3UploadResult {
  url: string;
  key: string;
}

export interface StripePaymentIntent {
  id: string;
  clientSecret: string;
  amount: number;
  currency: string;
  status: string;
}
