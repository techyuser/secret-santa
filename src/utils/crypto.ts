/**
 * Crypto utilities for URL-safe encrypted/encoded reveal links
 * Uses Web Crypto API (AES-GCM) with clean base64 fallback
 */

// Simple base64url encoding (URL-safe)
function strToBytes(str: string): Uint8Array {
  return new TextEncoder().encode(str);
}

function bytesToBase64Url(bytes: Uint8Array): string {
  let binary = '';
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=/g, '');
}

function base64UrlToBytes(base64url: string): Uint8Array {
  const base64 = base64url.replace(/-/g, '+').replace(/_/g, '/');
  const padded = base64.padEnd(base64.length + ((4 - base64.length % 4) % 4), '=');
  const binary = atob(padded);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

/**
 * Simple base64url encoding fallback (no encryption, just obfuscation)
 */
export function encryptFallback(data: string): string {
  return bytesToBase64Url(strToBytes(data));
}

/**
 * Simple base64url decoding fallback
 */
export function decryptFallback(encoded: string): string {
  const decoder = new TextDecoder();
  return decoder.decode(base64UrlToBytes(encoded));
}

/**
 * Encrypt data - uses base64 fallback for broad compatibility
 * (AES-GCM requires HTTPS/localhost, fallback works everywhere)
 */
export async function encryptRevealData(data: string, _password?: string): Promise<string> {
  // Use base64 fallback for simplicity and broad compatibility
  // For production with HTTPS, you could implement AES-GCM here
  return encryptFallback(data);
}

/**
 * Decrypt data - uses base64 fallback
 */
export async function decryptRevealData(encrypted: string, _password?: string): Promise<string> {
  return decryptFallback(encrypted);
}

/**
 * Generate a shareable reveal link for a specific giver
 */
export function generateRevealLink(
  baseUrl: string,
  giverId: string,
  token: string
): string {
  return `${baseUrl}#reveal/${giverId}/${token}`;
}

/**
 * Parse reveal link hash to extract giverId and token
 */
export function parseRevealLink(hash: string): { giverId: string; token: string } | null {
  const match = hash.match(/^#reveal\/([^/]+)\/(.+)$/);
  if (!match) return null;
  return { giverId: match[1], token: match[2] };
}

import type { WishlistItem } from '../types';

/**
 * Generate a random URL-safe salt for a participant's 4-digit secret PIN
 */
export function generatePinSalt(): string {
  const bytes = new Uint8Array(12);
  if (typeof crypto !== 'undefined' && crypto.getRandomValues) {
    crypto.getRandomValues(bytes);
  } else {
    for (let i = 0; i < bytes.length; i++) {
      bytes[i] = Math.floor(Math.random() * 256);
    }
  }
  return bytesToBase64Url(bytes);
}

/**
 * Pure-JS fallback hash (only used if Web Crypto subtle is unavailable)
 */
function fallbackHash(input: string): string {
  let h1 = 0xdeadbeef ^ input.length;
  let h2 = 0x41c6ce57 ^ input.length;
  for (let i = 0; i < input.length; i++) {
    const ch = input.charCodeAt(i);
    h1 = Math.imul(h1 ^ ch, 2654435761);
    h2 = Math.imul(h2 ^ ch, 1597334677);
  }
  h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
  h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
  return `fb_${(h2 >>> 0).toString(16).padStart(8, '0')}${(h1 >>> 0).toString(16).padStart(8, '0')}`;
}

/**
 * Hash a 4-digit secret PIN with a per-participant salt (SHA-256)
 */
export async function hashPin(pin: string, salt: string): Promise<string> {
  const normalized = `secret-santa:${salt}:${pin}`;
  if (typeof crypto !== 'undefined' && crypto.subtle) {
    const encoded = new TextEncoder().encode(normalized);
    const digest = await crypto.subtle.digest('SHA-256', encoded);
    return bytesToBase64Url(new Uint8Array(digest));
  }
  return fallbackHash(normalized);
}

/**
 * Verify a 4-digit secret PIN against a stored hash and salt
 */
export async function verifyPin(
  pin: string,
  salt: string,
  expectedHash: string
): Promise<boolean> {
  const computed = await hashPin(pin, salt);
  return computed === expectedHash;
}

/**
 * Create reveal token data (JSON stringified)
 */
export function createRevealToken(
  giverName: string,
  receiverName: string,
  receiverWishlist: string,
  budget: number,
  currency: 'INR' | 'USD',
  wishlistItems?: WishlistItem[],
  receiverPreferences?: string,
  pinHash?: string,
  pinSalt?: string
): string {
  return JSON.stringify({
    giver: giverName,
    receiver: receiverName,
    wishlist: receiverWishlist,
    wishlistItems: wishlistItems ?? [],
    preferences: receiverPreferences ?? '',
    budget,
    currency,
    pinHash: pinHash || undefined,
    pinSalt: pinSalt || undefined,
    timestamp: Date.now(),
  });
}

/**
 * Parse reveal token data
 */
export function parseRevealToken(token: string): {
  giver: string;
  receiver: string;
  wishlist: string;
  wishlistItems?: WishlistItem[];
  preferences?: string;
  budget: number;
  currency: 'INR' | 'USD';
  pinHash?: string;
  pinSalt?: string;
  timestamp: number;
} | null {
  try {
    const data = JSON.parse(token);
    if (!data || typeof data.giver !== 'string' || typeof data.receiver !== 'string') {
      return null;
    }
    return {
      giver: data.giver,
      receiver: data.receiver,
      wishlist: data.wishlist || '',
      wishlistItems: Array.isArray(data.wishlistItems) ? data.wishlistItems : [],
      preferences: data.preferences || '',
      budget: typeof data.budget === 'number' ? data.budget : 0,
      currency: data.currency === 'USD' ? 'USD' : 'INR',
      pinHash: typeof data.pinHash === 'string' && data.pinHash ? data.pinHash : undefined,
      pinSalt: typeof data.pinSalt === 'string' && data.pinSalt ? data.pinSalt : undefined,
      timestamp: typeof data.timestamp === 'number' ? data.timestamp : Date.now(),
    };
  } catch {
    return null;
  }
}