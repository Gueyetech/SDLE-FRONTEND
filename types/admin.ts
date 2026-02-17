// Types pour les fonctionnalités Admin

// ===== Dashboard =====
export interface StatistiquesGlobales {
  // Statistiques Logements
  totalLogements: number;
  logementsDisponibles: number;
  logementsOccupes: number;
  logementsEnMaintenance: number;
  logementsArchives: number;
  tauxOccupation: number;

  // Statistiques Étudiants
  totalEtudiants: number;
  etudiantsActifs: number;
  etudiantsEnAttente: number;
  etudiantsRejetes: number;
  nouveauxEtudiantsMois: number;

  // Statistiques Demandes
  totalDemandes: number;
  demandesEnAttente: number;
  demandesApprouvees: number;
  demandesRejetees: number;
  tauxApprobation: number;

  // Statistiques Attributions
  totalAttributions: number;
  attributionsActives: number;
  attributionsExpirantBientot: number;
  attributionsTerminees: number;

  // Statistiques Financières
  totalRevenusAnnee: number;
  totalRevenusMois: number;
  montantImpayeTotal: number;
  paiementsEnRetard: number;
  tauxRecouvrement: number;

  // Statistiques Incidents
  totalIncidents: number;
  incidentsOuverts: number;
  incidentsCritiques: number;
  tempsResolutionMoyen: number;

  // Statistiques Maintenance
  maintenancesPlanifiees: number;
  maintenancesEnCours: number;
  maintenancesTerminees: number;

  // Statistiques Utilisateurs
  totalUtilisateurs: number;
  utilisateursActifs: number;
  nouveauxUtilisateursMois: number;
}

export interface MetriquePerformance {
  tempsMoyenTraitementDemande: number;
  tempsMoyenResolutionIncident: number;
  tauxSatisfaction: number;
  nombreConnexionsJour: number;
  nombreOperationsJour: number;
}

// Wrapper de réponse API
export interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
  timestamp: string;
}

export type AlerteType = 'PAIEMENT_RETARD' | 'INCIDENT_CRITIQUE' | 'ATTRIBUTION_EXPIRANTE' | 'MAINTENANCE_LONGUE' | 'DEMANDE_EN_ATTENTE' | 'OCCUPATION_BASSE';
export type AlertePriorite = 'CRITIQUE' | 'HAUTE' | 'MOYENNE' | 'BASSE';
export type AlerteCategorie = 'FINANCE' | 'MAINTENANCE' | 'ETUDIANT' | 'LOGEMENT';

export interface Alerte {
  id: string | null;
  type: AlerteType;
  titre: string;
  message: string;
  priorite: AlertePriorite;
  categorie: AlerteCategorie;
  lue: boolean;
  traitee: boolean;
  dateCreation: string;
  dateTraitement: string | null;
  entiteId: string | null;
  entiteType: string | null;
  actionRecommandee: string;
  traitePar: string | null;
}

export interface ResumeDashboard {
  statistiques: StatistiquesGlobales;
  metriques: MetriquePerformance;
  alertes: Alerte[];
}

// ===== Utilisateurs =====
export type RoleUtilisateur = 'ADMIN' | 'GESTIONNAIRE' | 'ETUDIANT' | 'INVITE';

export interface UtilisateurResponse {
  id: string;
  email: string;
  role: RoleUtilisateur;
  actif: boolean;
  dateCreation: string;
  derniereConnexion?: string;
  nom?: string;
  prenom?: string;
  nomComplet?: string;
  telephone?: string;
  typeUtilisateur: string;
  nombreDocuments?: number;
  nombreNotifications?: number;
  nombreNotificationsNonLues?: number;
}

export interface CreerUtilisateurRequest {
  email: string;
  motDePasse: string;
  role: RoleUtilisateur;
  nom?: string;
  prenom?: string;
  telephone?: string;
}

export interface ModifierUtilisateurRequest {
  email?: string;
  role?: RoleUtilisateur;
  nom?: string;
  prenom?: string;
  telephone?: string;
  actif?: boolean;
}

// ===== Logements =====
export type TypeLogement = 
  | 'CHAMBRE_UNIVERSITAIRE' 
  | 'STUDIO' 
  | 'T1' 
  | 'T2' 
  | 'T3' 
  | 'RESIDENCE_ETUDIANTE' 
  | 'APPARTEMENT_PARTAGE';

export type StatutLogement = 
  | 'DISPONIBLE' 
  | 'OCCUPE' 
  | 'RESERVE' 
  | 'EN_MAINTENANCE' 
  | 'HORS_SERVICE' 
  | 'ARCHIVE';

export interface LogementResponse {
  id: string;
  code: string;
  type: TypeLogement;
  capacite: number;
  superficie: number;
  prixMensuel: number;
  description?: string;
  statut: StatutLogement;
  meuble: boolean;
  adresseRue?: string;
  adresseNumero?: string;
  adresseCodePostal?: string;
  adresseVille?: string;
  adresseQuartier?: string;
  adresseRegion?: string;
  adressePays?: string;
  adresseComplete?: string;
  equipements?: string[];
  photos?: string[];
  gestionnaireId?: string;
  gestionnaireNom?: string;
  nombreAttributions?: number;
  nombreIncidents?: number;
  nombreMaintenances?: number;
  dateCreation: string;
  dateModification?: string;
}

export interface CreerLogementRequest {
  type: TypeLogement;
  capacite: number;
  superficie: number;
  prixMensuel: number;
  description?: string;
  meuble: boolean;
  adresse: {
    rue: string;
    numero?: string;
    codePostal?: string;
    ville: string;
    quartier?: string;
    region?: string;
    pays?: string;
  };
  equipements?: string[];
  gestionnaireId?: string;
}

export interface ModifierLogementRequest {
  type?: TypeLogement;
  capacite?: number;
  superficie?: number;
  prixMensuel?: number;
  description?: string;
  meuble?: boolean;
  statut?: StatutLogement;
}

export interface PlanifierMaintenanceRequest {
  motif: string;
  dureeEstimee: number;
}

// ===== Attributions =====
export type StatutAttribution = 
  | 'EN_ATTENTE' 
  | 'ACTIVE' 
  | 'TERMINEE' 
  | 'REVOQUEE' 
  | 'ANNULEE';

export interface AttributionResponse {
  id: string;
  numeroContrat: string;
  etudiantId: string;
  etudiantNom: string;
  etudiantEmail: string;
  logementId: string;
  logementCode: string;
  logementAdresse: string;
  dateDebut: string;
  dateFin: string;
  statut: StatutAttribution;
  montantMensuel: number;
  cautionPayee: boolean;
  montantCaution: number;
  dateCheckin?: string;
  dateCheckout?: string;
  observations?: string;
  dateCreation: string;
}

export interface CreerAttributionRequest {
  etudiantId: string;
  logementId: string;
  dateDebut: string;
  dateFin: string;
  montantMensuel: number;
  montantCaution?: number;
  observations?: string;
}

// ===== Paiements =====
export type StatutPaiement = 
  | 'EN_ATTENTE' 
  | 'PAYE' 
  | 'VALIDE'
  | 'EN_RETARD' 
  | 'ANNULE' 
  | 'REJETE'
  | 'REMBOURSE';

export type TypePaiement = 
  | 'LOYER' 
  | 'CAUTION' 
  | 'FRAIS_DOSSIER' 
  | 'PENALITE' 
  | 'AUTRE';

export type ModePaiement = 
  | 'ESPECES' 
  | 'CARTE_BANCAIRE' 
  | 'VIREMENT' 
  | 'MOBILE_MONEY' 
  | 'CHEQUE';

export interface PaiementResponse {
  id: string;
  reference: string;
  attributionId: string;
  etudiantId?: string;
  etudiantNom: string;
  logementCode: string;
  numeroContrat?: string;
  type: TypePaiement;
  mode?: ModePaiement;
  montant: number;
  dateEcheance: string;
  datePaiement?: string;
  dateValidation?: string;
  moisConcerne?: string;
  referenceExterne?: string;
  statut: StatutPaiement;
  methodePaiement?: string;
  observations?: string;
  motifRejet?: string;
}

// ===== Incidents =====
export type NiveauIncident = 'FAIBLE' | 'MOYEN' | 'ELEVE' | 'CRITIQUE';
export type StatutIncident = 'OUVERT' | 'EN_COURS' | 'RESOLU' | 'FERME';
export type TypeIncident = 
  | 'PLOMBERIE' 
  | 'ELECTRICITE' 
  | 'SERRURERIE' 
  | 'CHAUFFAGE' 
  | 'NUISIBLES' 
  | 'DEGRADATION' 
  | 'AUTRE';

export interface IncidentResponse {
  id: string;
  reference: string;
  logementId: string;
  logementCode: string;
  logementAdresse: string;
  declarantId: string;
  declarantNom: string;
  type: TypeIncident;
  niveau: NiveauIncident;
  statut: StatutIncident;
  description: string;
  dateDeclaration: string;
  dateResolution?: string;
  commentaireResolution?: string;
  photos?: string[];
}

// ===== Demandes =====
export type StatutDemande = 
  | 'EN_ATTENTE' 
  | 'EN_COURS_TRAITEMENT' 
  | 'ACCEPTEE' 
  | 'REJETEE' 
  | 'ANNULEE';

export interface DemandeLogementResponse {
  id: string;
  numeroDemande: string;
  etudiantId: string;
  etudiantNom: string;
  etudiantEmail: string;
  typeLogementSouhaite: TypeLogement | string;
  budgetMax: number;
  dateDebutSouhaitee: string;
  statut: StatutDemande;
  priorite: number;
  commentaire?: string;
  motifRejet?: string;
  dateCreation: string;
  dateTraitement?: string;
}

// ===== Rapports =====
export interface RapportOccupation {
  periode: string;
  totalLogements: number;
  logementsOccupes: number;
  tauxOccupation: number;
  revenuPotentiel: number;
  revenuReel: number;
}

export interface RapportFinancier {
  periode: string;
  totalRevenus: number;
  totalImpaye: number;
  nombrePaiements: number;
  tauxRecouvrement: number;
  detailsParType: {
    type: TypePaiement;
    montant: number;
    nombre: number;
  }[];
}

// ===== Pagination =====
export interface PageResponse<T> {
  content: T[];
  totalElements: number;
  totalPages: number;
  size: number;
  number: number;
  first: boolean;
  last: boolean;
}

export interface PageRequest {
  page?: number;
  size?: number;
  sort?: string;
  direction?: 'ASC' | 'DESC';
}
