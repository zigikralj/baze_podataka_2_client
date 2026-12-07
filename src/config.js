// Osnovni URL bekenda preuzet iz Vite promenljive okruženja; uklanja se eventualna završna kosa crta ("/")
export const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000').replace(/\/$/, '');
