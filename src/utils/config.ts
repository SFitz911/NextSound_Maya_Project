
// Spotify Web API configuration
export const SPOTIFY_CLIENT_ID: string | undefined = import.meta.env.VITE_SPOTIFY_CLIENT_ID;
// SPOTIFY_CLIENT_SECRET removed from frontend for security - handled by backend proxy

// Spotify Auth endpoints
export const SPOTIFY_AUTH_URL = 'https://accounts.spotify.com/authorize';
export const SPOTIFY_TOKEN_URL = 'https://accounts.spotify.com/api/token';

// Architecture improvement configuration
// Always use backend proxy for security (client secret not exposed in frontend)
export const USE_BACKEND_PROXY = import.meta.env.VITE_USE_BACKEND_PROXY !== 'false';
export const PROXY_SERVER_URL: string = import.meta.env.VITE_PROXY_SERVER_URL || 'http://localhost:3001';
export const ENABLE_OFFLINE_CACHE = import.meta.env.VITE_ENABLE_OFFLINE_CACHE === 'true';
export const API_RETRY_ENABLED = import.meta.env.VITE_API_RETRY_ENABLED === 'true';

// Dynamic API URLs based on proxy configuration
export const SPOTIFY_API_BASE_URL = USE_BACKEND_PROXY 
  ? `${PROXY_SERVER_URL}/api/spotify` 
  : 'https://api.spotify.com/v1';

export const THROTTLE_DELAY = 150;

// Supabase configuration
export const SUPABASE_URL: string = import.meta.env.VITE_SUPABASE_URL || 'https://squpbapugccswpssfkig.supabase.co';
export const SUPABASE_ANON_KEY: string = import.meta.env.VITE_SUPABASE_ANON_KEY || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InNxdXBiYXB1Z2Njc3dwc3Nma2lnIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjM5Mjk4NDUsImV4cCI6MjA3OTUwNTg0NX0.YtEiGmdrcCnWnlN3IF2XXGs3DY7uqXg5Rzy5Dr0mD34';