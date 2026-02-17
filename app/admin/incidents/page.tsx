"use client";

import { useEffect, useState, useCallback } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { incidentService } from "@/lib/admin-service";
import { formatDateTime } from "@/lib/utils";
import type { IncidentResponse, StatutIncident, NiveauIncident } from "@/types/admin";
import {
  AlertTriangle,
  Search,
  MoreHorizontal,
  Check,
  CheckCircle2,
  Loader2,
  RefreshCw,
  Eye,
  ChevronLeft,
  ChevronRight,
  Clock,
  XCircle,
  Wrench,
  Zap,
  Key,
  Home,
} from "lucide-react";

const statutConfig: Record<StatutIncident, { color: string; icon: React.ReactNode; label: string }> = {
  OUVERT: { color: "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300", icon: <AlertTriangle className="h-3 w-3" />, label: "Ouvert" },
  EN_COURS: { color: "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-300", icon: <Clock className="h-3 w-3" />, label: "En cours" },
  RESOLU: { color: "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300", icon: <CheckCircle2 className="h-3 w-3" />, label: "Résolu" },
  FERME: { color: "bg-gray-100 text-gray-800 dark:bg-gray-900/30 dark:text-gray-300", icon: <XCircle className="h-3 w-3" />, label: "Fermé" },
};

const niveauConfig: Record<NiveauIncident, { color: string; label: string }> = {
  FAIBLE: { color: "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300", label: "Faible" },
  MOYEN: { color: "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-300", label: "Moyen" },
  ELEVE: { color: "bg-orange-100 text-orange-800 dark:bg-orange-900/30 dark:text-orange-300", label: "Élevé" },
  CRITIQUE: { color: "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300", label: "Critique" },
};

const typeConfig: Record<string, { icon: React.ReactNode; label: string }> = {
  PLOMBERIE: { icon: <Wrench className="h-3 w-3" />, label: "Plomberie" },
  ELECTRICITE: { icon: <Zap className="h-3 w-3" />, label: "Électricité" },
  SERRURERIE: { icon: <Key className="h-3 w-3" />, label: "Serrurerie" },
  AUTRE: { icon: <Home className="h-3 w-3" />, label: "Autre" },
};

const LoadingSkeleton = () => (
  <div className="space-y-4 p-4">
    {[...Array(5)].map((_, i) => (
      <div key={i} className="flex items-center space-x-4">
        <Skeleton className="h-12 w-12 rounded-full" />
        <div className="space-y-2 flex-1">
          <Skeleton className="h-4 w-[250px]" />
          <Skeleton className="h-4 w-[200px]" />
        </div>
      </div>
    ))}
  </div>
);

export default function IncidentsPage() {
  const [incidents, setIncidents] = useState<IncidentResponse[]>([]);
  const [loading, setLoading] = useState(true);
  const [totalElements, setTotalElements] = useState(0);
  const [page, setPage] = useState(0);
  const [search, setSearch] = useState("");
  const [filterStatut, setFilterStatut] = useState<string>("");
  const [filterNiveau, setFilterNiveau] = useState<string>("");
  const [detailDialogOpen, setDetailDialogOpen] = useState(false);
  const [resoudreDialogOpen, setResoudreDialogOpen] = useState(false);
  const [selectedIncident, setSelectedIncident] = useState<IncidentResponse | null>(null);
  const [commentaireResolution, setCommentaireResolution] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const loadIncidents = useCallback(async () => {
    try {
      setLoading(true);
      const response = await incidentService.list({ 
        page, 
        size: 10,
        statut: filterStatut || undefined,
        niveau: filterNiveau || undefined,
      });
      setIncidents(response.content || []);
      setTotalElements(response.totalElements || 0);
    } catch (err) {
      console.error("Erreur chargement incidents:", err);
      // Données de démo
      setIncidents([
        {
          id: "1",
          reference: "INC-2026-001",
          logementId: "l1",
          logementCode: "ST-001",
          logementAdresse: "Point E, Dakar",
          declarantId: "e1",
          declarantNom: "Fatou Ndiaye",
          type: "PLOMBERIE",
          niveau: "ELEVE",
          statut: "OUVERT",
          description: "Fuite d'eau importante dans la salle de bain",
          dateDeclaration: new Date().toISOString(),
        },
        {
          id: "2",
          reference: "INC-2026-002",
          logementId: "l2",
          logementCode: "CU-012",
          logementAdresse: "Campus UCAD",
          declarantId: "e2",
          declarantNom: "Ibrahima Sow",
          type: "ELECTRICITE",
          niveau: "CRITIQUE",
          statut: "EN_COURS",
          description: "Panne électrique totale dans la chambre",
          dateDeclaration: new Date(Date.now() - 86400000).toISOString(),
        },
        {
          id: "3",
          reference: "INC-2025-089",
          logementId: "l3",
          logementCode: "T2-005",
          logementAdresse: "Mermoz, Dakar",
          declarantId: "e3",
          declarantNom: "Aminata Diop",
          type: "SERRURERIE",
          niveau: "MOYEN",
          statut: "RESOLU",
          description: "Serrure de porte bloquée",
          dateDeclaration: new Date(Date.now() - 172800000).toISOString(),
          dateResolution: new Date().toISOString(),
          commentaireResolution: "Serrure remplacée",
        },
      ]);
      setTotalElements(3);
    } finally {
      setLoading(false);
    }
  }, [page, filterStatut, filterNiveau]);

  useEffect(() => {
    loadIncidents();
  }, [loadIncidents]);

  const filteredIncidents = (incidents || []).filter(
    (i) =>
      i.reference.toLowerCase().includes(search.toLowerCase()) ||
      i.logementCode.toLowerCase().includes(search.toLowerCase()) ||
      i.declarantNom.toLowerCase().includes(search.toLowerCase())
  );

  const handlePrendre = async (incident: IncidentResponse) => {
    try {
      await incidentService.prendre(incident.id);
      loadIncidents();
    } catch (err) {
      console.error("Erreur:", err);
    }
  };

  const handleResoudre = async () => {
    if (!selectedIncident || !commentaireResolution) return;
    try {
      setSubmitting(true);
      await incidentService.resoudre(selectedIncident.id, commentaireResolution);
      setResoudreDialogOpen(false);
      setCommentaireResolution("");
      loadIncidents();
    } catch (err) {
      console.error("Erreur:", err);
    } finally {
      setSubmitting(false);
    }
  };

  const handleFermer = async (incident: IncidentResponse) => {
    try {
      await incidentService.fermer(incident.id);
      loadIncidents();
    } catch (err) {
      console.error("Erreur:", err);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight flex items-center gap-2">
            <AlertTriangle className="h-6 w-6" />
            Incidents
          </h1>
          <p className="text-muted-foreground">Gestion des incidents signalés</p>
        </div>
        <Button onClick={loadIncidents} variant="outline" className="gap-2">
          <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
          Actualiser
        </Button>
      </div>

      <Card>
        <CardHeader className="pb-4">
          <CardTitle className="flex items-center gap-2">
            <AlertTriangle className="h-5 w-5" />
            Liste des incidents
          </CardTitle>
          <CardDescription>
            {totalElements} incident{totalElements > 1 ? 's' : ''} au total
          </CardDescription>
        </CardHeader>

        {/* Filtres */}
        <div className="px-6 pb-4 flex flex-wrap gap-4">
          <div className="relative flex-1 min-w-[200px]">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Rechercher par référence, logement, déclarant..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-10"
            />
          </div>
          <Select value={filterStatut || "all"} onValueChange={(value) => setFilterStatut(value === "all" ? "" : value)}>
            <SelectTrigger className="w-[160px]">
              <SelectValue placeholder="Tous les statuts" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Tous les statuts</SelectItem>
              <SelectItem value="OUVERT">Ouvert</SelectItem>
              <SelectItem value="EN_COURS">En cours</SelectItem>
              <SelectItem value="RESOLU">Résolu</SelectItem>
              <SelectItem value="FERME">Fermé</SelectItem>
            </SelectContent>
          </Select>
          <Select value={filterNiveau || "all"} onValueChange={(value) => setFilterNiveau(value === "all" ? "" : value)}>
            <SelectTrigger className="w-[160px]">
              <SelectValue placeholder="Tous les niveaux" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Tous les niveaux</SelectItem>
              <SelectItem value="FAIBLE">Faible</SelectItem>
              <SelectItem value="MOYEN">Moyen</SelectItem>
              <SelectItem value="ELEVE">Élevé</SelectItem>
              <SelectItem value="CRITIQUE">Critique</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <CardContent className="p-0">
          {loading ? (
            <LoadingSkeleton />
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Référence</TableHead>
                  <TableHead>Logement</TableHead>
                  <TableHead>Type</TableHead>
                  <TableHead>Niveau</TableHead>
                  <TableHead>Déclarant</TableHead>
                  <TableHead>Date</TableHead>
                  <TableHead>Statut</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredIncidents.map((incident) => (
                  <TableRow key={incident.id} className="group hover:bg-muted/50">
                    <TableCell>
                      <span className="font-mono font-semibold text-primary">{incident.reference}</span>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-3">
                        <Avatar className="h-8 w-8">
                          <AvatarFallback className="bg-primary/10 text-primary text-xs">
                            <Home className="h-4 w-4" />
                          </AvatarFallback>
                        </Avatar>
                        <div>
                          <p className="font-mono font-medium">{incident.logementCode}</p>
                          <p className="text-xs text-muted-foreground">{incident.logementAdresse}</p>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge variant="outline" className="gap-1">
                        {typeConfig[incident.type]?.icon}
                        {typeConfig[incident.type]?.label || incident.type}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <Badge className={niveauConfig[incident.niveau]?.color}>
                        {niveauConfig[incident.niveau]?.label || incident.niveau}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <Avatar className="h-6 w-6">
                          <AvatarFallback className="text-[10px] bg-muted">
                            {incident.declarantNom.split(' ').map(n => n[0]).join('')}
                          </AvatarFallback>
                        </Avatar>
                        <span className="text-sm">{incident.declarantNom}</span>
                      </div>
                    </TableCell>
                    <TableCell className="text-muted-foreground text-sm">
                      {formatDateTime(incident.dateDeclaration)}
                    </TableCell>
                    <TableCell>
                      <Badge className={`gap-1 ${statutConfig[incident.statut]?.color}`}>
                        {statutConfig[incident.statut]?.icon}
                        {statutConfig[incident.statut]?.label || incident.statut.replace("_", " ")}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right">
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="sm" className="h-8 w-8 p-0 opacity-0 group-hover:opacity-100 transition-opacity">
                            <MoreHorizontal className="h-4 w-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuLabel>Actions</DropdownMenuLabel>
                          <DropdownMenuSeparator />
                          <DropdownMenuItem onClick={() => {
                            setSelectedIncident(incident);
                            setDetailDialogOpen(true);
                          }}>
                            <Eye className="h-4 w-4 mr-2" />
                            Voir détails
                          </DropdownMenuItem>
                          {incident.statut === "OUVERT" && (
                            <DropdownMenuItem onClick={() => handlePrendre(incident)}>
                              <Clock className="h-4 w-4 mr-2" />
                              Prendre en charge
                            </DropdownMenuItem>
                          )}
                          {incident.statut === "EN_COURS" && (
                            <DropdownMenuItem onClick={() => {
                              setSelectedIncident(incident);
                              setResoudreDialogOpen(true);
                            }}>
                              <CheckCircle2 className="h-4 w-4 mr-2" />
                              Marquer résolu
                            </DropdownMenuItem>
                          )}
                          {incident.statut === "RESOLU" && (
                            <DropdownMenuItem onClick={() => handleFermer(incident)}>
                              <XCircle className="h-4 w-4 mr-2" />
                              Fermer
                            </DropdownMenuItem>
                          )}
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}

          {/* Pagination */}
          <div className="flex items-center justify-between p-4 border-t">
            <p className="text-sm text-muted-foreground">
              Page {page + 1} sur {Math.ceil(totalElements / 10) || 1} • {totalElements} incidents
            </p>
            <div className="flex gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setPage((p) => Math.max(0, p - 1))}
                disabled={page === 0}
                className="gap-1"
              >
                <ChevronLeft className="h-4 w-4" />
                Précédent
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setPage((p) => p + 1)}
                disabled={(page + 1) * 10 >= totalElements}
                className="gap-1"
              >
                Suivant
                <ChevronRight className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Dialog Détails */}
      <Dialog open={detailDialogOpen} onOpenChange={setDetailDialogOpen}>
        <DialogContent className="sm:max-w-2xl">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Eye className="h-5 w-5" />
              Incident {selectedIncident?.reference}
            </DialogTitle>
          </DialogHeader>
          {selectedIncident && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-sm text-muted-foreground">Type</p>
                  <Badge variant="outline" className="mt-1 gap-1">
                    {typeConfig[selectedIncident.type]?.icon}
                    {typeConfig[selectedIncident.type]?.label || selectedIncident.type}
                  </Badge>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Niveau</p>
                  <Badge className={`mt-1 ${niveauConfig[selectedIncident.niveau]?.color}`}>
                    {niveauConfig[selectedIncident.niveau]?.label || selectedIncident.niveau}
                  </Badge>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Statut</p>
                  <Badge className={`mt-1 gap-1 ${statutConfig[selectedIncident.statut]?.color}`}>
                    {statutConfig[selectedIncident.statut]?.icon}
                    {statutConfig[selectedIncident.statut]?.label || selectedIncident.statut}
                  </Badge>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Date déclaration</p>
                  <p className="text-sm font-medium">{formatDateTime(selectedIncident.dateDeclaration)}</p>
                </div>
              </div>
              <div className="border-t pt-4">
                <h4 className="font-medium mb-2">Logement concerné</h4>
                <div className="flex items-center gap-3 p-3 bg-muted rounded-lg">
                  <Avatar className="h-10 w-10">
                    <AvatarFallback className="bg-primary/10 text-primary">
                      <Home className="h-5 w-5" />
                    </AvatarFallback>
                  </Avatar>
                  <div>
                    <p className="font-mono font-medium">{selectedIncident.logementCode}</p>
                    <p className="text-sm text-muted-foreground">{selectedIncident.logementAdresse}</p>
                  </div>
                </div>
              </div>
              <div className="border-t pt-4">
                <h4 className="font-medium mb-2">Déclarant</h4>
                <div className="flex items-center gap-3">
                  <Avatar className="h-8 w-8">
                    <AvatarFallback className="text-xs bg-muted">
                      {selectedIncident.declarantNom.split(' ').map(n => n[0]).join('')}
                    </AvatarFallback>
                  </Avatar>
                  <span>{selectedIncident.declarantNom}</span>
                </div>
              </div>
              <div className="border-t pt-4">
                <h4 className="font-medium mb-2">Description</h4>
                <p className="text-muted-foreground bg-muted p-3 rounded-lg">{selectedIncident.description}</p>
              </div>
              {selectedIncident.dateResolution && (
                <div className="border-t pt-4">
                  <h4 className="font-medium mb-2 flex items-center gap-2">
                    <CheckCircle2 className="h-4 w-4 text-green-500" />
                    Résolution
                  </h4>
                  <p className="text-sm text-muted-foreground">Date: {formatDateTime(selectedIncident.dateResolution)}</p>
                  <p className="mt-1 bg-green-50 dark:bg-green-900/20 p-3 rounded-lg">{selectedIncident.commentaireResolution}</p>
                </div>
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Dialog Résoudre */}
      <Dialog open={resoudreDialogOpen} onOpenChange={setResoudreDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <CheckCircle2 className="h-5 w-5 text-green-500" />
              Résoudre l&apos;incident
            </DialogTitle>
            <DialogDescription>
              Marquez l&apos;incident {selectedIncident?.reference} comme résolu
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="resolution-comment">Commentaire de résolution *</Label>
              <textarea
                id="resolution-comment"
                value={commentaireResolution}
                onChange={(e) => setCommentaireResolution(e.target.value)}
                className="flex w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 min-h-[100px] resize-none"
                placeholder="Décrivez les actions effectuées pour résoudre l'incident..."
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setResoudreDialogOpen(false)}>
              Annuler
            </Button>
            <Button onClick={handleResoudre} disabled={submitting || !commentaireResolution} className="gap-2">
              {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
              <Check className="h-4 w-4" />
              Résoudre
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
