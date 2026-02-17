'use client';

import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { authService } from '@/lib/auth-service';
import type { 
  Utilisateur, 
  ConnexionRequest, 
  InscriptionRequest, 
  AuthState,
  RoleEnum 
} from '@/types/auth';

interface AuthContextType extends AuthState {
  connexion: (credentials: ConnexionRequest) => Promise<void>;
  inscription: (data: InscriptionRequest) => Promise<void>;
  deconnexion: () => void;
  rafraichirProfil: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const [state, setState] = useState<AuthState>({
    utilisateur: null,
    accessToken: null,
    refreshToken: null,
    isAuthenticated: false,
    isLoading: true,
  });

  // Initialiser l'état depuis le localStorage
  useEffect(() => {
    const initAuth = async () => {
      const token = authService.getAccessToken();
      const user = authService.getStoredUser();

      if (token && user) {
        // Valider le token avec le serveur
        try {
          const validatedUser = await authService.validerToken();
          if (validatedUser) {
            setState({
              utilisateur: validatedUser,
              accessToken: authService.getAccessToken(),
              refreshToken: authService.getRefreshToken(),
              isAuthenticated: true,
              isLoading: false,
            });
            return;
          }
        } catch {
          // Token invalide, on nettoie
          authService.deconnexion();
        }
      }

      setState(prev => ({ ...prev, isLoading: false }));
    };

    initAuth();
  }, []);

  // Fonction de redirection selon le rôle
  const redirectByRole = useCallback((role: RoleEnum) => {
    switch (role) {
      case 'ADMIN':
        router.push('/admin/dashboard');
        break;
      case 'GESTIONNAIRE':
        router.push('/gestionnaire/dashboard');
        break;
      case 'ETUDIANT':
      default:
        router.push('/etudiant/dashboard');
        break;
    }
  }, [router]);

  const connexion = useCallback(async (credentials: ConnexionRequest) => {
    setState(prev => ({ ...prev, isLoading: true }));
    
    try {
      const response = await authService.connexion(credentials);
      const utilisateur = authService.extractUtilisateur(response);
      setState({
        utilisateur,
        accessToken: response.accessToken,
        refreshToken: response.refreshToken,
        isAuthenticated: true,
        isLoading: false,
      });

      // Redirection selon le rôle
      redirectByRole(response.role);
    } catch (error) {
      setState(prev => ({ ...prev, isLoading: false }));
      throw error;
    }
  }, [redirectByRole]);

  const inscription = useCallback(async (data: InscriptionRequest) => {
    setState(prev => ({ ...prev, isLoading: true }));
    
    try {
      const response = await authService.inscription(data);
      const utilisateur = authService.extractUtilisateur(response);
      setState({
        utilisateur,
        accessToken: response.accessToken,
        refreshToken: response.refreshToken,
        isAuthenticated: true,
        isLoading: false,
      });

      // Redirection selon le rôle de l'utilisateur inscrit
      redirectByRole(response.role);
    } catch (error) {
      setState(prev => ({ ...prev, isLoading: false }));
      throw error;
    }
  }, [redirectByRole]);

  const deconnexion = useCallback(() => {
    authService.deconnexion();
    setState({
      utilisateur: null,
      accessToken: null,
      refreshToken: null,
      isAuthenticated: false,
      isLoading: false,
    });
    router.push('/auth/connexion');
  }, [router]);

  const rafraichirProfil = useCallback(async () => {
    try {
      const utilisateur = await authService.getProfil();
      setState(prev => ({ ...prev, utilisateur }));
    } catch {
      // Erreur silencieuse
    }
  }, []);

  return (
    <AuthContext.Provider
      value={{
        ...state,
        connexion,
        inscription,
        deconnexion,
        rafraichirProfil,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth doit être utilisé dans un AuthProvider');
  }
  return context;
}

// Hook pour protéger les pages
export function useRequireAuth(allowedRoles?: RoleEnum[]) {
  const { isAuthenticated, isLoading, utilisateur } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!isLoading) {
      if (!isAuthenticated) {
        router.push('/auth/connexion');
      } else if (allowedRoles && utilisateur && !allowedRoles.includes(utilisateur.role)) {
        // L'utilisateur n'a pas le bon rôle
        router.push('/unauthorized');
      }
    }
  }, [isAuthenticated, isLoading, utilisateur, allowedRoles, router]);

  return { isLoading, isAuthenticated, utilisateur };
}
