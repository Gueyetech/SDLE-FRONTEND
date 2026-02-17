// Service d'authentification
import { api, ApiError } from './api';
import type { 
  ConnexionRequest, 
  ConnexionResponse, 
  InscriptionRequest, 
  Utilisateur 
} from '@/types/auth';

const TOKEN_KEY = 'sgle_access_token';
const REFRESH_TOKEN_KEY = 'sgle_refresh_token';
const USER_KEY = 'sgle_user';

// Utilitaires pour les cookies
const setCookie = (name: string, value: string, days: number = 7) => {
  if (typeof document === 'undefined') return;
  const expires = new Date(Date.now() + days * 864e5).toUTCString();
  document.cookie = `${name}=${encodeURIComponent(value)}; expires=${expires}; path=/; SameSite=Lax`;
};

const getCookie = (name: string): string | null => {
  if (typeof document === 'undefined') return null;
  const value = `; ${document.cookie}`;
  const parts = value.split(`; ${name}=`);
  if (parts.length === 2) {
    const cookieValue = parts.pop()?.split(';').shift();
    return cookieValue ? decodeURIComponent(cookieValue) : null;
  }
  return null;
};

const deleteCookie = (name: string) => {
  if (typeof document === 'undefined') return;
  document.cookie = `${name}=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/`;
};

export const authService = {
  // Connexion
  async connexion(credentials: ConnexionRequest): Promise<ConnexionResponse> {
    const response = await api.post<ConnexionResponse>('/auth/connexion', credentials);
    this.saveTokens(response);
    return response;
  },

  // Inscription
  async inscription(data: InscriptionRequest): Promise<ConnexionResponse> {
    const response = await api.post<ConnexionResponse>('/auth/inscription', data);
    this.saveTokens(response);
    return response;
  },

  // Rafraîchir le token
  async rafraichirToken(): Promise<ConnexionResponse | null> {
    const refreshToken = this.getRefreshToken();
    if (!refreshToken) return null;

    try {
      const response = await api.post<ConnexionResponse>(
        `/auth/rafraichir?refreshToken=${refreshToken}`
      );
      this.saveTokens(response);
      return response;
    } catch (error) {
      this.deconnexion();
      throw error;
    }
  },

  // Valider le token et récupérer le profil
  async validerToken(): Promise<Utilisateur | null> {
    const token = this.getAccessToken();
    if (!token) return null;

    try {
      const utilisateur = await api.get<Utilisateur>('/auth/valider', { token });
      return utilisateur;
    } catch (error) {
      if (error instanceof ApiError && error.status === 401) {
        // Token expiré, essayer de rafraîchir
        const refreshed = await this.rafraichirToken();
        if (refreshed) {
          return this.extractUtilisateur(refreshed);
        }
      }
      this.deconnexion();
      return null;
    }
  },

  // Récupérer le profil
  async getProfil(): Promise<Utilisateur> {
    const token = this.getAccessToken();
    return api.get<Utilisateur>('/auth/profil', { token: token || undefined });
  },

  // Changer le mot de passe
  async changerMotDePasse(ancienMotDePasse: string, nouveauMotDePasse: string): Promise<void> {
    const token = this.getAccessToken();
    await api.post(
      `/auth/changer-mot-de-passe?ancienMotDePasse=${encodeURIComponent(ancienMotDePasse)}&nouveauMotDePasse=${encodeURIComponent(nouveauMotDePasse)}`,
      null,
      { token: token || undefined }
    );
  },

  // Déconnexion
  deconnexion(): void {
    if (typeof window !== 'undefined') {
      deleteCookie(TOKEN_KEY);
      deleteCookie(REFRESH_TOKEN_KEY);
      localStorage.removeItem(USER_KEY);
    }
  },

  // Extraire l'utilisateur de la réponse de connexion
  extractUtilisateur(response: ConnexionResponse): Utilisateur {
    return {
      id: response.utilisateurId,
      email: response.email,
      role: response.role,
      actif: true,
      dateCreation: new Date().toISOString(),
      nom: response.nom,
      prenom: response.prenom,
      numeroEtudiant: response.matricule,
    };
  },

  // Sauvegarder les tokens et l'utilisateur
  saveTokens(response: ConnexionResponse): void {
    if (typeof window !== 'undefined') {
      // Stocker les tokens dans les cookies (pour le middleware)
      setCookie(TOKEN_KEY, response.accessToken, 1); // 1 jour pour access token
      setCookie(REFRESH_TOKEN_KEY, response.refreshToken, 4); // 7 jours pour refresh token
      // Stocker l'utilisateur dans localStorage
      const utilisateur = this.extractUtilisateur(response);
      localStorage.setItem(USER_KEY, JSON.stringify(utilisateur));
    }
  },

  // Récupérer le token d'accès
  getAccessToken(): string | null {
    const token = getCookie(TOKEN_KEY);
    if (!token || token === 'undefined' || token === 'null') {
      return null;
    }
    return token;
  },

  // Récupérer le refresh token
  getRefreshToken(): string | null {
    const token = getCookie(REFRESH_TOKEN_KEY);
    if (!token || token === 'undefined' || token === 'null') {
      return null;
    }
    return token;
  },

  // Récupérer l'utilisateur stocké
  getStoredUser(): Utilisateur | null {
    if (typeof window === 'undefined') return null;
    try {
      const user = localStorage.getItem(USER_KEY);
      if (!user || user === 'undefined' || user === 'null') {
        return null;
      }
      return JSON.parse(user);
    } catch {
      // En cas d'erreur de parsing, nettoyer et retourner null
      localStorage.removeItem(USER_KEY);
      return null;
    }
  },

  // Vérifier si connecté
  isAuthenticated(): boolean {
    return !!this.getAccessToken();
  },
};
