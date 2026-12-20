/**
 * API Client for Secret Santa, Sorted AWS Backend
 * (API Gateway + Cognito + Lambda + DynamoDB)
 */
import type { WishlistItem } from '../types';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || '';

export const isCloudBackendConfigured = Boolean(API_BASE_URL);

interface ApiOptions {
  token?: string;
  method?: 'GET' | 'POST' | 'PUT' | 'DELETE';
  body?: unknown;
}

export interface CloudRestrictionInput {
  giverId: string;
  recipientId: string;
  type: 'one-way' | 'mutual';
}

export interface CloudDropoutRepairResponse {
  message: string;
  strategy: 'setup' | 'splice' | 'repaired';
  changedCount: number;
  matchingVersion?: number;
}

export interface CloudAssignmentResponse {
  matchingVersion: number;
  exchange: {
    exchangeName: string;
    budget: number;
    currency: 'INR' | 'USD';
    deadline: string;
  };
  pinLock?: {
    pinHash: string;
    pinSalt: string;
  };
  recipient: {
    displayName: string;
    city?: string;
    wishlist: {
      items: WishlistItem[];
      preferences?: string;
    };
  };
}

async function request<T>(endpoint: string, options: ApiOptions = {}): Promise<T> {
  if (!API_BASE_URL) {
    throw new Error('AWS backend is not configured. Set VITE_API_BASE_URL in your environment.');
  }

  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
  };

  if (options.token) {
    headers['Authorization'] = `Bearer ${options.token}`;
  }

  const response = await fetch(`${API_BASE_URL.replace(/\/$/, '')}${endpoint}`, {
    method: options.method || 'GET',
    headers,
    body: options.body ? JSON.stringify(options.body) : undefined,
  });

  if (!response.ok) {
    const err = await response.json().catch(() => ({ error: 'Unknown error' }));
    throw new Error(err.error || `HTTP error! status: ${response.status}`);
  }

  return response.json() as Promise<T>;
}

export const apiClient = {
  async createExchange(
    data: { exchangeName: string; budget: number; currency: 'INR' | 'USD'; deadline: string },
    token: string
  ) {
    return request<{ message: string; exchangeId: string }>('/exchanges', {
      method: 'POST',
      body: data,
      token,
    });
  },

  async joinExchange(
    exchangeId: string,
    data: { displayName?: string; city?: string },
    token: string
  ) {
    return request<{ message: string }>(`/exchanges/${exchangeId}/join`, {
      method: 'POST',
      body: data,
      token,
    });
  },

  async updateWishlist(
    exchangeId: string,
    data: { items: WishlistItem[]; preferences?: string; pinHash?: string | null; pinSalt?: string | null },
    token: string
  ) {
    return request<{ message: string }>(`/exchanges/${exchangeId}/wishlist`, {
      method: 'POST',
      body: data,
      token,
    });
  },

  async setRestrictions(
    exchangeId: string,
    restrictions: CloudRestrictionInput[],
    token: string
  ) {
    return request<{ message: string; count: number }>(`/exchanges/${exchangeId}/restrictions`, {
      method: 'POST',
      body: { restrictions },
      token,
    });
  },

  async generateMatching(exchangeId: string, token: string) {
    return request<{ message: string; participantCount: number; matchingVersion: number }>(
      `/exchanges/${exchangeId}/matching`,
      { method: 'POST', token }
    );
  },

  async withdrawParticipant(
    exchangeId: string,
    participantId: string | undefined,
    token: string
  ) {
    return request<CloudDropoutRepairResponse>(`/exchanges/${exchangeId}/withdraw`, {
      method: 'POST',
      body: participantId ? { participantId } : {},
      token,
    });
  },

  async getAssignment(exchangeId: string, token: string) {
    return request<CloudAssignmentResponse>(`/exchanges/${exchangeId}/assignment`, {
      method: 'GET',
      token,
    });
  },
};
