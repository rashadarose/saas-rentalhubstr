const API_BASE_URL = 'http://localhost:5000/api';

interface AuthTokens {
  accessToken: string;
  refreshToken: string;
}

interface AuthResponse {
  success: boolean;
  data?: {
    user: {
      id: string;
      email: string;
      name: string;
      role: string;
      createdAt?: string;
    };
    tokens: AuthTokens;
  };
  error?: string;
  message?: string;
}

interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}

interface PropertyConfig {
  businessName: string;
  propertyName: string;
  tagline: string;
  description: string;
  location: string;
  pricePerNight: number;
  cleaningFee: number;
  maxGuests: number;
  bedrooms: number;
  bathrooms: number;
  phone: string;
  email: string;
  amenities: string[];
  houseRules: string[];
}

interface Property {
  id: string;
  siteId?: string;
  name: string;
  location: string;
  pricePerNight: number;
  maxGuests: number;
  bedrooms: number;
  bathrooms: number;
  createdAt: string;
  status: 'active' | 'inactive';
}

class ApiClient {
  private baseUrl: string;
  private accessToken: string | null = null;
  private refreshToken: string | null = null;

  constructor(baseUrl: string = API_BASE_URL) {
    this.baseUrl = baseUrl;
    // Load tokens from localStorage on initialization
    this.loadTokensFromStorage();
  }

  private loadTokensFromStorage() {
    if (typeof window !== 'undefined') {
      this.accessToken = localStorage.getItem('accessToken');
      this.refreshToken = localStorage.getItem('refreshToken');
    }
  }

  private saveTokensToStorage(tokens: AuthTokens) {
    if (typeof window !== 'undefined') {
      localStorage.setItem('accessToken', tokens.accessToken);
      localStorage.setItem('refreshToken', tokens.refreshToken);
      this.accessToken = tokens.accessToken;
      this.refreshToken = tokens.refreshToken;
    }
  }

  private clearTokensFromStorage() {
    if (typeof window !== 'undefined') {
      localStorage.removeItem('accessToken');
      localStorage.removeItem('refreshToken');
      this.accessToken = null;
      this.refreshToken = null;
    }
  }

  private async request<T>(
    endpoint: string,
    options: RequestInit = {}
  ): Promise<T> {
    const url = `${this.baseUrl}${endpoint}`;
    
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      ...(options.headers as Record<string, string>),
    };

    // Add authorization header if we have an access token
    if (this.accessToken) {
      headers.Authorization = `Bearer ${this.accessToken}`;
    }
    
    const config: RequestInit = {
      headers,
      ...options,
    };

    const response = await fetch(url, config);
    
    if (!response.ok) {
      // If we get a 401 and have a refresh token, try to refresh
      if (response.status === 401 && this.refreshToken && endpoint !== '/auth/refresh') {
        try {
          await this.refreshAccessToken();
          // Retry the original request with new token
          return this.request(endpoint, options);
        } catch (refreshError) {
          // If refresh fails, clear tokens and throw error
          this.clearTokensFromStorage();
          throw new Error('Authentication failed');
        }
      }
      
      const errorData = await response.json().catch(() => ({}));
      throw new Error(errorData.error || `HTTP error! status: ${response.status}`);
    }
    
    return response.json();
  }

  private async refreshAccessToken(): Promise<void> {
    if (!this.refreshToken) {
      throw new Error('No refresh token available');
    }

    // Make direct fetch request to avoid infinite recursion
    const url = `${this.baseUrl}/auth/refresh`;
    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ refreshToken: this.refreshToken }),
    });

    if (!response.ok) {
      throw new Error('Failed to refresh token');
    }

    const data = await response.json();
    if (data.success && data.data) {
      this.saveTokensToStorage(data.data);
    } else {
      throw new Error('Invalid refresh response');
    }
  }

  // Auth endpoints
  async register(userData: {
    name: string;
    email: string;
    password: string;
  }): Promise<AuthResponse> {
    const response = await this.request<AuthResponse>('/auth/register', {
      method: 'POST',
      body: JSON.stringify(userData),
    });

    if (response.success && response.data) {
      this.saveTokensToStorage(response.data.tokens);
    }

    return response;
  }

  async login(credentials: {
    email: string;
    password: string;
  }): Promise<AuthResponse> {
    const response = await this.request<AuthResponse>('/auth/login', {
      method: 'POST',
      body: JSON.stringify(credentials),
    });

    if (response.success && response.data) {
      this.saveTokensToStorage(response.data.tokens);
    }

    return response;
  }

  async logout(): Promise<void> {
    this.clearTokensFromStorage();
  }

  // Check if user is authenticated
  isAuthenticated(): boolean {
    return !!this.accessToken;
  }

  // Enhanced authentication check with token validation
  async validateSession(): Promise<boolean> {
    if (!this.accessToken) {
      return false;
    }

    try {
      // Try to make a simple authenticated request to validate the token
      await this.request('/auth/validate');
      return true;
    } catch (error) {
      // If validation fails, clear tokens
      this.clearTokensFromStorage();
      return false;
    }
  }

  // Get current user from token (basic implementation)
  getCurrentUser() {
    if (!this.accessToken) return null;
    
    try {
      // Decode JWT payload (basic implementation - in production use a proper JWT library)
      const payload = JSON.parse(atob(this.accessToken.split('.')[1]));
      return {
        userId: payload.userId,
        email: payload.email,
        name: payload.name || '',
        role: payload.role
      };
    } catch {
      return null;
    }
  }

  // Health check
  async healthCheck() {
    return this.request('/health');
  }
  
  // Update user profile
  async updateProfile(profileData: {
    name: string;
  }): Promise<ApiResponse<any>> {
    return this.request('/users/me', {
      method: 'PUT',
      body: JSON.stringify(profileData),
    });
  }

  // Contact form submission
  async submitContact(contactData: {
    firstName: string;
    lastName: string;
    email: string;
    subject: string;
    message: string;
  }) {
    return this.request('/contact', {
      method: 'POST',
      body: JSON.stringify(contactData),
    });
  }

  // Sites API methods
  async getSites(): Promise<ApiResponse<any[]>> {
    return this.request('/sites');
  }

  async createSite(siteData: {
    name: string;
    subdomain: string;
    description?: string;
    customDomain?: string;
  }): Promise<ApiResponse<any>> {
    return this.request('/sites', {
      method: 'POST',
      body: JSON.stringify(siteData),
    });
  }

  async getSite(id: string): Promise<ApiResponse<any>> {
    return this.request(`/sites/${id}`);
  }

  async updateSite(id: string, siteData: {
    name?: string;
    subdomain?: string;
    description?: string;
    customDomain?: string;
    isActive?: boolean;
  }): Promise<ApiResponse<any>> {
    return this.request(`/sites/${id}`, {
      method: 'PUT',
      body: JSON.stringify(siteData),
    });
  }

  async deleteSite(id: string): Promise<ApiResponse<any>> {
    return this.request(`/sites/${id}`, {
      method: 'DELETE',
    });
  }

  async generateSite(id: string): Promise<ApiResponse<any>> {
    return this.request(`/sites/${id}/generate`, {
      method: 'POST',
    });
  }

  async saveSiteConfig(siteId: string, config: PropertyConfig): Promise<ApiResponse<any>> {
    try {
      console.log('ApiClient.saveSiteConfig called with:', { siteId, config });
      const result = await this.request<ApiResponse<any>>(`/sites/${siteId}/config`, {
        method: 'PUT',
        body: JSON.stringify(config),
      });
      console.log('ApiClient.saveSiteConfig result:', result);
      return result;
    } catch (error) {
      console.error('ApiClient.saveSiteConfig error:', error);
      throw error;
    }
  }

  async getSiteConfig(siteId: string): Promise<ApiResponse<PropertyConfig>> {
    return this.request(`/sites/${siteId}/config`);
  }

  // Property Management
  async getProperties(): Promise<ApiResponse<Property[]>> {
    return this.request('/properties');
  }

  // Booking Management
  async getBookings(siteId?: string, propertyId?: string) {
    const params = new URLSearchParams();
    if (siteId) params.append('siteId', siteId);
    if (propertyId) params.append('propertyId', propertyId);
    
    const queryString = params.toString();
    const url = `/bookings${queryString ? `?${queryString}` : ''}`;
    
    return this.request(url);
  }

  async confirmBooking(bookingId: string) {
    return this.request(`/bookings/${bookingId}/confirm`, {
      method: 'POST'
    });
  }

  async cancelBooking(bookingId: string) {
    return this.request(`/bookings/${bookingId}/cancel`, {
      method: 'POST'
    });
  }

  // Availability management methods
  async getAvailability(siteId: string): Promise<ApiResponse<any[]>> {
    return this.request(`/sites/${siteId}/availability`);
  }

  async updateAvailability(siteId: string, data: {
    date: string;
    isAvailable: boolean;
    price?: number;
    minimumStay?: number;
    notes?: string;
  }): Promise<ApiResponse<any>> {
    return this.request(`/sites/${siteId}/availability`, {
      method: 'POST',
      body: JSON.stringify(data)
    });
  }

  async bulkUpdateAvailability(siteId: string, updates: Array<{
    date: string;
    isAvailable: boolean;
    price?: number;
    minimumStay?: number;
    notes?: string;
  }>): Promise<ApiResponse<any>> {
    return this.request(`/sites/${siteId}/availability/bulk`, {
      method: 'POST',
      body: JSON.stringify({ updates })
    });
  }

  async deleteAvailability(siteId: string, date: string): Promise<ApiResponse<any>> {
    return this.request(`/sites/${siteId}/availability/${date}`, {
      method: 'DELETE'
    });
  }
}
export const apiClient = new ApiClient();
export default apiClient;
