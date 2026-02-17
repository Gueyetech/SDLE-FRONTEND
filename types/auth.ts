// Types pour l'authentification

export enum RoleEnum {
  ADMIN = 'ADMIN',
  GESTIONNAIRE = 'GESTIONNAIRE',
  ETUDIANT = 'ETUDIANT',
}

export interface Utilisateur {
  id: string;
  email: string;
  role: RoleEnum;
  actif: boolean;
  dateCreation: string;
  derniereConnexion?: string;
  // Champs spécifiques étudiant
  nom?: string;
  prenom?: string;
  telephone?: string;
  numeroEtudiant?: string;
}

export interface ConnexionRequest {
  email: string;
  motDePasse: string;
}

export interface InscriptionRequest {
  email: string;
  motDePasse: string;
  nom: string;
  prenom: string;
  telephone?: string;
  numeroEtudiant?: string;
}

export interface ConnexionResponse {
  accessToken: string;
  refreshToken: string;
  tokenType: string;
  expiresIn: number;
  utilisateurId: string;
  email: string;
  role: RoleEnum;
  typeUtilisateur?: string;
  nom?: string;
  prenom?: string;
  matricule?: string;
  departement?: string;
  message?: string;
}

export interface ApiResponse<T> {
  success: boolean;
  data: T;
  message: string;
  timestamp?: string;
}

export interface AuthState {
  utilisateur: Utilisateur | null;
  accessToken: string | null;
  refreshToken: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
}
