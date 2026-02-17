// Service API pour les fonctionnalités Admin
import { api } from './api';
import { authService } from './auth-service';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8081/api';

import type {
  StatistiquesGlobales,
  MetriquePerformance,
  Alerte,
  ResumeDashboard,
  UtilisateurResponse,
  CreerUtilisateurRequest,
  ModifierUtilisateurRequest,
  LogementResponse,
  CreerLogementRequest,
  ModifierLogementRequest,
  PlanifierMaintenanceRequest,
  AttributionResponse,
  CreerAttributionRequest,
  PaiementResponse,
  IncidentResponse,
  PageResponse,
  PageRequest,
  RoleUtilisateur,
} from '@/types/admin';

const getToken = () => authService.getAccessToken() || undefined;

// Type pour la réponse API wrapper
interface ApiWrapper<T> {
  success: boolean;
  message: string;
  data: T;
  timestamp: string;
}

// ===== Dashboard =====
export const dashboardService = {
  async getStatistiques(): Promise<StatistiquesGlobales> {
    const response: ApiWrapper<StatistiquesGlobales> = await api.get('/admin/dashboard/statistiques', { token: getToken() });
    return response.data;
  },

  async getMetriques(): Promise<MetriquePerformance> {
    const response: ApiWrapper<MetriquePerformance> = await api.get('/admin/dashboard/metriques', { token: getToken() });
    return response.data;
  },

  async getAlertes(): Promise<Alerte[]> {
    const response: ApiWrapper<Alerte[]> = await api.get('/admin/dashboard/alertes', { token: getToken() });
    return response.data || [];
  },

  async getResume(): Promise<ResumeDashboard> {
    const response: ApiWrapper<ResumeDashboard> = await api.get('/admin/dashboard/resume', { token: getToken() });
    return response.data;
  },
};

// ===== Utilisateurs =====
export const utilisateurService = {
  async list(params?: PageRequest): Promise<UtilisateurResponse[]> {
    const query = params ? `?page=${params.page || 0}&size=${params.size || 100}` : '';
    const response: ApiWrapper<UtilisateurResponse[]> = await api.get(`/admin/utilisateurs${query}`, { token: getToken() });
    return response.data || [];
  },

  async getById(id: string): Promise<UtilisateurResponse> {
    const response: ApiWrapper<UtilisateurResponse> = await api.get(`/admin/utilisateurs/${id}`, { token: getToken() });
    return response.data;
  },

  async create(data: CreerUtilisateurRequest): Promise<UtilisateurResponse> {
    const response: ApiWrapper<UtilisateurResponse> = await api.post('/admin/utilisateurs', data, { token: getToken() });
    return response.data;
  },

  async update(id: string, data: ModifierUtilisateurRequest): Promise<UtilisateurResponse> {
    const response: ApiWrapper<UtilisateurResponse> = await api.put(`/admin/utilisateurs/${id}`, data, { token: getToken() });
    return response.data;
  },

  async delete(id: string): Promise<void> {
    await api.delete(`/admin/utilisateurs/${id}`, { token: getToken() });
  },

  async changeRole(id: string, nouveauRole: RoleUtilisateur): Promise<UtilisateurResponse> {
    const response: ApiWrapper<UtilisateurResponse> = await api.patch(`/admin/utilisateurs/${id}/role?nouveauRole=${nouveauRole}`, null, { token: getToken() });
    return response.data;
  },

  async activer(id: string): Promise<UtilisateurResponse> {
    const response: ApiWrapper<UtilisateurResponse> = await api.patch(`/admin/utilisateurs/${id}/activer`, null, { token: getToken() });
    return response.data;
  },

  async desactiver(id: string): Promise<UtilisateurResponse> {
    const response: ApiWrapper<UtilisateurResponse> = await api.patch(`/admin/utilisateurs/${id}/desactiver`, null, { token: getToken() });
    return response.data;
  },

  async resetPassword(id: string): Promise<void> {
    await api.patch(`/admin/utilisateurs/${id}/reset-password`, null, { token: getToken() });
  },
};

// ===== Logements =====
export const logementService = {
  async list(params?: PageRequest & { statut?: string; type?: string }): Promise<PageResponse<LogementResponse>> {
    let query = `?page=${params?.page || 0}&size=${params?.size || 10}`;
    if (params?.statut) query += `&statut=${params.statut}`;
    if (params?.type) query += `&type=${params.type}`;
    return api.get(`/admin/logements${query}`, { token: getToken() });
  },

  async getById(id: string): Promise<LogementResponse> {
    return api.get(`/admin/logements/${id}`, { token: getToken() });
  },

  async getByCode(code: string): Promise<LogementResponse> {
    return api.get(`/admin/logements/code/${code}`, { token: getToken() });
  },

  async create(data: CreerLogementRequest): Promise<LogementResponse> {
    return api.post('/admin/logements', data, { token: getToken() });
  },

  async update(id: string, data: ModifierLogementRequest): Promise<LogementResponse> {
    return api.put(`/admin/logements/${id}`, data, { token: getToken() });
  },

  async delete(id: string): Promise<void> {
    return api.delete(`/admin/logements/${id}`, { token: getToken() });
  },

  async archiver(id: string): Promise<LogementResponse> {
    return api.patch(`/admin/logements/${id}/archiver`, null, { token: getToken() });
  },

  async planifierMaintenance(id: string, data: PlanifierMaintenanceRequest): Promise<void> {
    return api.post(`/admin/logements/${id}/maintenance`, data, { token: getToken() });
  },
};

// ===== Attributions =====
export const attributionService = {
  async list(params?: PageRequest & { statut?: string }): Promise<PageResponse<AttributionResponse>> {
    let query = `?page=${params?.page || 0}&size=${params?.size || 10}`;
    if (params?.statut) query += `&statut=${params.statut}`;
    return api.get(`/admin/attributions${query}`, { token: getToken() });
  },

  async getById(id: string): Promise<AttributionResponse> {
    return api.get(`/admin/attributions/${id}`, { token: getToken() });
  },

  async getByNumeroContrat(numero: string): Promise<AttributionResponse> {
    return api.get(`/admin/attributions/contrat/${numero}`, { token: getToken() });
  },

  async create(data: CreerAttributionRequest): Promise<AttributionResponse> {
    return api.post('/admin/attributions', data, { token: getToken() });
  },

  async revoquer(id: string, motif: string): Promise<AttributionResponse> {
    return api.patch(`/admin/attributions/${id}/revoquer?motif=${encodeURIComponent(motif)}`, null, { token: getToken() });
  },

  async terminer(id: string): Promise<AttributionResponse> {
    return api.patch(`/admin/attributions/${id}/terminer`, null, { token: getToken() });
  },

  async prolonger(id: string, nouvelleDateFin: string): Promise<AttributionResponse> {
    return api.patch(`/admin/attributions/${id}/prolonger?nouvelleDateFin=${nouvelleDateFin}`, null, { token: getToken() });
  },

  async checkin(id: string): Promise<AttributionResponse> {
    return api.patch(`/admin/attributions/${id}/checkin`, null, { token: getToken() });
  },

  async checkout(id: string): Promise<AttributionResponse> {
    return api.patch(`/admin/attributions/${id}/checkout`, null, { token: getToken() });
  },

  async getExpirant(): Promise<AttributionResponse[]> {
    return api.get('/admin/attributions/expirant', { token: getToken() });
  },
};

// ===== Paiements =====
export const paiementService = {
  async list(params?: PageRequest & { statut?: string; mode?: string }): Promise<PageResponse<PaiementResponse>> {
    let query = `?page=${params?.page || 0}&size=${params?.size || 10}`;
    if (params?.statut) query += `&statut=${params.statut}`;
    if (params?.mode) query += `&mode=${params.mode}`;
    return api.get(`/admin/paiements${query}`, { token: getToken() });
  },

  async getById(id: string): Promise<PaiementResponse> {
    return api.get(`/admin/paiements/${id}`, { token: getToken() });
  },

  async valider(id: string): Promise<PaiementResponse> {
    return api.patch(`/admin/paiements/${id}/valider`, null, { token: getToken() });
  },

  async rejeter(id: string, motif: string): Promise<PaiementResponse> {
    return api.patch(`/admin/paiements/${id}/rejeter?motif=${encodeURIComponent(motif)}`, null, { token: getToken() });
  },

  async annuler(id: string, motif: string): Promise<PaiementResponse> {
    return api.patch(`/admin/paiements/${id}/annuler?motif=${encodeURIComponent(motif)}`, null, { token: getToken() });
  },

  async getEnRetard(): Promise<PaiementResponse[]> {
    return api.get('/admin/paiements/en-retard', { token: getToken() });
  },

  async downloadRecu(id: string): Promise<Blob> {
    const response = await fetch(`${API_URL}/admin/paiements/${id}/recu`, {
      headers: { Authorization: `Bearer ${getToken()}` },
      credentials: 'include',
    });
    if (!response.ok) throw new Error('Erreur téléchargement');
    return response.blob();
  },
};

// ===== Incidents =====
export const incidentService = {
  async list(params?: PageRequest & { statut?: string; niveau?: string }): Promise<PageResponse<IncidentResponse>> {
    let query = `?page=${params?.page || 0}&size=${params?.size || 10}`;
    if (params?.statut) query += `&statut=${params.statut}`;
    if (params?.niveau) query += `&niveau=${params.niveau}`;
    return api.get(`/admin/incidents${query}`, { token: getToken() });
  },

  async getById(id: string): Promise<IncidentResponse> {
    return api.get(`/admin/incidents/${id}`, { token: getToken() });
  },

  async prendre(id: string): Promise<IncidentResponse> {
    return api.patch(`/admin/incidents/${id}/prendre`, null, { token: getToken() });
  },

  async resoudre(id: string, commentaire: string): Promise<IncidentResponse> {
    return api.patch(`/admin/incidents/${id}/resoudre?commentaire=${encodeURIComponent(commentaire)}`, null, { token: getToken() });
  },

  async fermer(id: string): Promise<IncidentResponse> {
    return api.patch(`/admin/incidents/${id}/fermer`, null, { token: getToken() });
  },
};

// ===== Rapports =====
export const rapportService = {
  async getOccupation(annee: number, mois?: number): Promise<unknown> {
    const query = mois ? `?annee=${annee}&mois=${mois}` : `?annee=${annee}`;
    return api.get(`/admin/rapports/occupation${query}`, { token: getToken() });
  },

  async getFinancier(annee: number, mois?: number): Promise<unknown> {
    const query = mois ? `?annee=${annee}&mois=${mois}` : `?annee=${annee}`;
    return api.get(`/admin/rapports/financier${query}`, { token: getToken() });
  },

  async getIncidents(annee: number): Promise<unknown> {
    return api.get(`/admin/rapports/incidents?annee=${annee}`, { token: getToken() });
  },

  async exporterPDF(type: string, params: Record<string, string>): Promise<Blob> {
    const query = new URLSearchParams(params).toString();
    return api.get(`/admin/rapports/export/${type}?${query}`, { token: getToken() });
  },

  async genererPDF(endpoint: string, params: Record<string, string>): Promise<Blob> {
    const query = new URLSearchParams(params).toString();
    const response = await fetch(`${API_URL}/admin/rapports/${endpoint}/pdf?${query}`, {
      headers: { Authorization: `Bearer ${getToken()}` },
      credentials: 'include',
    });
    if (!response.ok) throw new Error('Erreur génération PDF');
    return response.blob();
  },

  async genererExcel(endpoint: string, params: Record<string, string>): Promise<Blob> {
    const query = new URLSearchParams(params).toString();
    const response = await fetch(`${API_URL}/admin/rapports/${endpoint}/excel?${query}`, {
      headers: { Authorization: `Bearer ${getToken()}` },
      credentials: 'include',
    });
    if (!response.ok) throw new Error('Erreur génération Excel');
    return response.blob();
  },
};
