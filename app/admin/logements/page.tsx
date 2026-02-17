"use client";

import { useEffect, useState, useCallback } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Skeleton } from "@/components/ui/skeleton";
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
  DialogHeader,
  DialogTitle,
  DialogDescription,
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
import { Label } from "@/components/ui/label";
import { logementService } from "@/lib/admin-service";
import { formatCurrency, formatDate } from "@/lib/utils";
import type { 
  LogementResponse, 
  CreerLogementRequest, 
  TypeLogement,
  StatutLogement,
  PageResponse 
} from "@/types/admin";
import {
  Building2,
  Plus,
  Search,
  MoreHorizontal,
  Pencil,
  Trash2,
  Wrench,
  Loader2,
  RefreshCw,
  Eye,
  MapPin,
  Users,
  AlertCircle,
  CheckCircle2,
  Clock,
  Ban,
  Archive,
  Home,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";

const statutConfig: Record<StatutLogement, { color: string; icon: React.ElementType; label: string }> = {
  DISPONIBLE: { color: "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400", icon: CheckCircle2, label: "Disponible" },
  OCCUPE: { color: "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400", icon: Users, label: "Occupé" },
  RESERVE: { color: "bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400", icon: Clock, label: "Réservé" },
  EN_MAINTENANCE: { color: "bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-400", icon: Wrench, label: "Maintenance" },
  HORS_SERVICE: { color: "bg-rose-100 text-rose-700 dark:bg-rose-900/30 dark:text-rose-400", icon: Ban, label: "Hors service" },
  ARCHIVE: { color: "bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-400", icon: Archive, label: "Archivé" },
};

const typeConfig: Record<TypeLogement, { icon: React.ElementType; label: string }> = {
  CHAMBRE_UNIVERSITAIRE: { icon: Building2, label: "Chambre U" },
  STUDIO: { icon: Home, label: "Studio" },
  T1: { icon: Home, label: "T1" },
  T2: { icon: Home, label: "T2" },
  T3: { icon: Home, label: "T3" },
  RESIDENCE_ETUDIANTE: { icon: Building2, label: "Résidence" },
  APPARTEMENT_PARTAGE: { icon: Users, label: "Colocation" },
};

function LoadingSkeleton() {
  return (
    <div className="space-y-3 p-6">
      {[...Array(5)].map((_, i) => (
        <div key={i} className="flex items-center gap-4">
          <Skeleton className="h-10 w-20" />
          <Skeleton className="h-10 w-24" />
          <Skeleton className="h-10 flex-1" />
          <Skeleton className="h-10 w-20" />
          <Skeleton className="h-10 w-24" />
          <Skeleton className="h-10 w-24" />
          <Skeleton className="h-10 w-10" />
        </div>
      ))}
    </div>
  );
}

export default function LogementsPage() {
  const [logements, setLogements] = useState<LogementResponse[]>([]);
  const [loading, setLoading] = useState(true);
  const [totalElements, setTotalElements] = useState(0);
  const [page, setPage] = useState(0);
  const [search, setSearch] = useState("");
  const [filterStatut, setFilterStatut] = useState<string>("");
  const [filterType, setFilterType] = useState<string>("");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [detailDialogOpen, setDetailDialogOpen] = useState(false);
  const [maintenanceDialogOpen, setMaintenanceDialogOpen] = useState(false);
  const [selectedLogement, setSelectedLogement] = useState<LogementResponse | null>(null);
  const [formData, setFormData] = useState<CreerLogementRequest>({
    type: "STUDIO",
    capacite: 1,
    superficie: 20,
    prixMensuel: 50000,
    meuble: true,
    adresse: {
      rue: "",
      ville: "Dakar",
      quartier: "",
    },
  });
  const [maintenanceMotif, setMaintenanceMotif] = useState("");
  const [maintenanceDuree, setMaintenanceDuree] = useState(3);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadLogements = useCallback(async () => {
    try {
      setLoading(true);
      const response: PageResponse<LogementResponse> = await logementService.list({ 
        page, 
        size: 10,
        statut: filterStatut || undefined,
        type: filterType || undefined,
      });
      setLogements(response.content || []);
      setTotalElements(response.totalElements || 0);
    } catch (err) {
      console.error("Erreur chargement logements:", err);
      // Données de démo
      setLogements([
        {
          id: "1",
          code: "ST-001",
          type: "STUDIO",
          capacite: 1,
          superficie: 25,
          prixMensuel: 75000,
          statut: "DISPONIBLE",
          meuble: true,
          adresseVille: "Dakar",
          adresseQuartier: "Point E",
          adresseComplete: "Rue 10, Point E, Dakar",
          dateCreation: new Date().toISOString(),
        },
        {
          id: "2",
          code: "CU-012",
          type: "CHAMBRE_UNIVERSITAIRE",
          capacite: 1,
          superficie: 12,
          prixMensuel: 25000,
          statut: "OCCUPE",
          meuble: true,
          adresseVille: "Dakar",
          adresseQuartier: "Campus UCAD",
          adresseComplete: "Pavillon A, Campus UCAD",
          dateCreation: new Date().toISOString(),
        },
        {
          id: "3",
          code: "T2-005",
          type: "T2",
          capacite: 2,
          superficie: 45,
          prixMensuel: 120000,
          statut: "EN_MAINTENANCE",
          meuble: false,
          adresseVille: "Dakar",
          adresseQuartier: "Mermoz",
          adresseComplete: "Rue 15, Mermoz, Dakar",
          dateCreation: new Date().toISOString(),
        },
        {
          id: "4",
          code: "RE-020",
          type: "RESIDENCE_ETUDIANTE",
          capacite: 1,
          superficie: 15,
          prixMensuel: 45000,
          statut: "RESERVE",
          meuble: true,
          adresseVille: "Dakar",
          adresseQuartier: "Sacré-Cœur",
          adresseComplete: "Résidence Étudiante, Sacré-Cœur",
          dateCreation: new Date().toISOString(),
        },
      ]);
      setTotalElements(4);
    } finally {
      setLoading(false);
    }
  }, [page, filterStatut, filterType]);

  useEffect(() => {
    loadLogements();
  }, [loadLogements]);

  const filteredLogements = (logements || []).filter(
    (l) =>
      l.code.toLowerCase().includes(search.toLowerCase()) ||
      l.adresseComplete?.toLowerCase().includes(search.toLowerCase()) ||
      l.adresseQuartier?.toLowerCase().includes(search.toLowerCase())
  );

  const handleCreateLogement = async () => {
    try {
      setSubmitting(true);
      setError(null);
      await logementService.create(formData);
      setDialogOpen(false);
      setFormData({
        type: "STUDIO",
        capacite: 1,
        superficie: 20,
        prixMensuel: 50000,
        meuble: true,
        adresse: { rue: "", ville: "Dakar", quartier: "" },
      });
      loadLogements();
    } catch (err) {
      setError("Erreur lors de la création du logement");
      console.error(err);
    } finally {
      setSubmitting(false);
    }
  };

  const handleArchiver = async (logement: LogementResponse) => {
    try {
      await logementService.archiver(logement.id);
      loadLogements();
    } catch (err) {
      console.error("Erreur archivage:", err);
    }
  };

  const handlePlanifierMaintenance = async () => {
    if (!selectedLogement) return;
    try {
      setSubmitting(true);
      await logementService.planifierMaintenance(selectedLogement.id, {
        motif: maintenanceMotif,
        dureeEstimee: maintenanceDuree,
      });
      setMaintenanceDialogOpen(false);
      setMaintenanceMotif("");
      setMaintenanceDuree(3);
      loadLogements();
    } catch (err) {
      console.error("Erreur maintenance:", err);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <h1 className="text-2xl font-bold tracking-tight flex items-center gap-2">
            <Building2 className="h-6 w-6 text-primary" />
            Gestion des Logements
          </h1>
          <p className="text-muted-foreground">
            Gérez le parc immobilier étudiant • {totalElements} logements
          </p>
        </div>
        <Button onClick={() => setDialogOpen(true)} className="gap-2">
          <Plus className="h-4 w-4" />
          Nouveau logement
        </Button>
      </div>

      {/* Card principale */}
      <Card className="shadow-sm">
        <CardHeader className="border-b bg-muted/30">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div>
              <CardTitle className="text-lg">Liste des logements</CardTitle>
              <CardDescription>Consultez et gérez tous les logements disponibles</CardDescription>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  type="text"
                  placeholder="Rechercher..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="pl-9 w-52"
                />
              </div>
              <Select value={filterStatut} onValueChange={setFilterStatut}>
                <SelectTrigger className="w-40">
                  <SelectValue placeholder="Tous les statuts" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="">Tous les statuts</SelectItem>
                  <SelectItem value="DISPONIBLE">Disponible</SelectItem>
                  <SelectItem value="OCCUPE">Occupé</SelectItem>
                  <SelectItem value="RESERVE">Réservé</SelectItem>
                  <SelectItem value="EN_MAINTENANCE">Maintenance</SelectItem>
                  <SelectItem value="HORS_SERVICE">Hors service</SelectItem>
                </SelectContent>
              </Select>
              <Select value={filterType} onValueChange={setFilterType}>
                <SelectTrigger className="w-40">
                  <SelectValue placeholder="Tous les types" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="">Tous les types</SelectItem>
                  <SelectItem value="CHAMBRE_UNIVERSITAIRE">Chambre U</SelectItem>
                  <SelectItem value="STUDIO">Studio</SelectItem>
                  <SelectItem value="T1">T1</SelectItem>
                  <SelectItem value="T2">T2</SelectItem>
                  <SelectItem value="T3">T3</SelectItem>
                  <SelectItem value="RESIDENCE_ETUDIANTE">Résidence</SelectItem>
                  <SelectItem value="APPARTEMENT_PARTAGE">Colocation</SelectItem>
                </SelectContent>
              </Select>
              <Button variant="outline" size="sm" onClick={loadLogements} className="h-9 w-9 p-0">
                <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent className="p-0">
          {loading ? (
            <LoadingSkeleton />
          ) : error ? (
            <div className="flex flex-col items-center justify-center py-12 text-center">
              <AlertCircle className="h-12 w-12 text-rose-500 mb-4" />
              <p className="text-lg font-medium">{error}</p>
              <Button variant="outline" onClick={loadLogements} className="mt-4">
                Réessayer
              </Button>
            </div>
          ) : filteredLogements.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 text-center">
              <Building2 className="h-12 w-12 text-muted-foreground/50 mb-4" />
              <p className="text-lg font-medium">Aucun logement trouvé</p>
              <p className="text-muted-foreground">Ajoutez un nouveau logement pour commencer</p>
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow className="bg-muted/50">
                  <TableHead className="font-semibold">Code</TableHead>
                  <TableHead className="font-semibold">Type</TableHead>
                  <TableHead className="font-semibold">Adresse</TableHead>
                  <TableHead className="font-semibold">Capacité</TableHead>
                  <TableHead className="font-semibold">Prix/mois</TableHead>
                  <TableHead className="font-semibold">Statut</TableHead>
                  <TableHead className="text-right font-semibold">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredLogements.map((logement) => {
                  const StatutIcon = statutConfig[logement.statut]?.icon || CheckCircle2;
                  const TypeIcon = typeConfig[logement.type]?.icon || Home;
                  return (
                  <TableRow key={logement.id} className="group hover:bg-muted/50">
                    <TableCell>
                      <span className="font-mono font-semibold text-primary">{logement.code}</span>
                    </TableCell>
                    <TableCell>
                      <Badge variant="outline" className="gap-1">
                        <TypeIcon className="h-3 w-3" />
                        {typeConfig[logement.type]?.label || logement.type}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-start gap-2">
                        <MapPin className="h-4 w-4 text-muted-foreground mt-0.5" />
                        <div>
                          <p className="font-medium">{logement.adresseQuartier}</p>
                          <p className="text-sm text-muted-foreground">{logement.adresseVille}</p>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-1 text-sm">
                        <Users className="h-4 w-4 text-muted-foreground" />
                        <span>{logement.capacite}</span>
                        <span className="text-muted-foreground">•</span>
                        <span className="text-muted-foreground">{logement.superficie}m²</span>
                      </div>
                    </TableCell>
                    <TableCell>
                      <span className="font-semibold">{formatCurrency(logement.prixMensuel)}</span>
                    </TableCell>
                    <TableCell>
                      <Badge className={`gap-1 ${statutConfig[logement.statut]?.color || ''}`}>
                        <StatutIcon className="h-3 w-3" />
                        {statutConfig[logement.statut]?.label || logement.statut}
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
                            setSelectedLogement(logement);
                            setDetailDialogOpen(true);
                          }}>
                            <Eye className="h-4 w-4 mr-2" />
                            Voir détails
                          </DropdownMenuItem>
                          <DropdownMenuItem onClick={() => {}}>
                            <Pencil className="h-4 w-4 mr-2" />
                            Modifier
                          </DropdownMenuItem>
                          <DropdownMenuItem onClick={() => {
                            setSelectedLogement(logement);
                            setMaintenanceDialogOpen(true);
                          }}>
                            <Wrench className="h-4 w-4 mr-2" />
                            Planifier maintenance
                          </DropdownMenuItem>
                          <DropdownMenuSeparator />
                          <DropdownMenuItem
                            onClick={() => handleArchiver(logement)}
                            className="text-rose-600"
                          >
                            <Trash2 className="h-4 w-4 mr-2" />
                            Archiver
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </TableCell>
                  </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          )}
        </CardContent>

        {/* Pagination */}
        <div className="flex items-center justify-between p-4 border-t">
          <p className="text-sm text-muted-foreground">
            Page {page + 1} sur {Math.ceil(totalElements / 10) || 1} • {totalElements} logements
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
      </Card>

      {/* Dialog Créer logement */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="sm:max-w-2xl">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Plus className="h-5 w-5" />
              Nouveau logement
            </DialogTitle>
            <DialogDescription>
              Ajoutez un nouveau logement au parc immobilier
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4 max-h-[60vh] overflow-y-auto">
            {error && (
              <div className="flex items-center gap-2 p-3 rounded-lg bg-rose-50 text-rose-600 text-sm dark:bg-rose-900/20 dark:text-rose-400">
                <AlertCircle className="h-4 w-4" />
                {error}
              </div>
            )}
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="type">Type de logement</Label>
                <Select
                  value={formData.type}
                  onValueChange={(value) => setFormData({ ...formData, type: value as TypeLogement })}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Sélectionner un type" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="CHAMBRE_UNIVERSITAIRE">Chambre universitaire</SelectItem>
                    <SelectItem value="STUDIO">Studio</SelectItem>
                    <SelectItem value="T1">T1</SelectItem>
                    <SelectItem value="T2">T2</SelectItem>
                    <SelectItem value="T3">T3</SelectItem>
                    <SelectItem value="RESIDENCE_ETUDIANTE">Résidence étudiante</SelectItem>
                    <SelectItem value="APPARTEMENT_PARTAGE">Appartement partagé</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="prixMensuel">Prix mensuel (FCFA)</Label>
                <Input
                  id="prixMensuel"
                  type="number"
                  value={formData.prixMensuel}
                  onChange={(e) => setFormData({ ...formData, prixMensuel: Number(e.target.value) })}
                />
              </div>
            </div>
            <div className="grid grid-cols-3 gap-4">
              <div className="space-y-2">
                <Label htmlFor="capacite">Capacité</Label>
                <Input
                  id="capacite"
                  type="number"
                  min={1}
                  value={formData.capacite}
                  onChange={(e) => setFormData({ ...formData, capacite: Number(e.target.value) })}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="superficie">Superficie (m²)</Label>
                <Input
                  id="superficie"
                  type="number"
                  value={formData.superficie}
                  onChange={(e) => setFormData({ ...formData, superficie: Number(e.target.value) })}
                />
              </div>
              <div className="space-y-2">
                <Label>Meublé</Label>
                <div className="flex items-center gap-4 pt-2">
                  <label className="flex items-center gap-2">
                    <input
                      type="radio"
                      checked={formData.meuble}
                      onChange={() => setFormData({ ...formData, meuble: true })}
                    />
                    Oui
                  </label>
                  <label className="flex items-center gap-2">
                    <input
                      type="radio"
                      checked={!formData.meuble}
                      onChange={() => setFormData({ ...formData, meuble: false })}
                    />
                    Non
                  </label>
                </div>
              </div>
            </div>
            <div className="border-t pt-4">
              <h4 className="font-medium mb-3">Adresse</h4>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="rue">Rue</Label>
                  <Input
                    id="rue"
                    value={formData.adresse.rue}
                    onChange={(e) => setFormData({ 
                      ...formData, 
                      adresse: { ...formData.adresse, rue: e.target.value } 
                    })}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="quartier">Quartier</Label>
                  <Input
                    id="quartier"
                    value={formData.adresse.quartier}
                    onChange={(e) => setFormData({ 
                      ...formData, 
                      adresse: { ...formData.adresse, quartier: e.target.value } 
                    })}
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4 mt-4">
                <div className="space-y-2">
                  <Label htmlFor="ville">Ville</Label>
                  <Input
                    id="ville"
                    value={formData.adresse.ville}
                    onChange={(e) => setFormData({ 
                      ...formData, 
                      adresse: { ...formData.adresse, ville: e.target.value } 
                    })}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="region">Région</Label>
                  <Input
                    id="region"
                    value={formData.adresse.region || ""}
                    onChange={(e) => setFormData({ 
                      ...formData, 
                      adresse: { ...formData.adresse, region: e.target.value } 
                    })}
                  />
                </div>
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="description">Description</Label>
              <textarea
                id="description"
                value={formData.description || ""}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                className="w-full px-3 py-2 border rounded-lg bg-background focus:outline-none focus:ring-2 focus:ring-primary min-h-[80px]"
                placeholder="Description du logement..."
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDialogOpen(false)}>
              Annuler
            </Button>
            <Button onClick={handleCreateLogement} disabled={submitting} className="gap-2">
              {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
              Créer
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Dialog Détails */}
      <Dialog open={detailDialogOpen} onOpenChange={setDetailDialogOpen}>
        <DialogContent className="sm:max-w-2xl">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Eye className="h-5 w-5" />
              Logement {selectedLogement?.code}
            </DialogTitle>
          </DialogHeader>
          {selectedLogement && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-sm text-muted-foreground">Type</p>
                  <Badge variant="outline" className="mt-1">
                    {typeConfig[selectedLogement.type]?.label || selectedLogement.type}
                  </Badge>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Statut</p>
                  <Badge className={`mt-1 ${statutConfig[selectedLogement.statut]?.color || ''}`}>
                    {statutConfig[selectedLogement.statut]?.label || selectedLogement.statut}
                  </Badge>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Prix mensuel</p>
                  <p className="font-semibold text-lg">{formatCurrency(selectedLogement.prixMensuel)}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Superficie</p>
                  <p className="font-medium">{selectedLogement.superficie} m²</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Capacité</p>
                  <p className="font-medium">{selectedLogement.capacite} personne(s)</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Meublé</p>
                  <p className="font-medium">{selectedLogement.meuble ? "Oui" : "Non"}</p>
                </div>
              </div>
              <div className="border-t pt-4">
                <p className="text-sm text-muted-foreground">Adresse complète</p>
                <p className="font-medium">{selectedLogement.adresseComplete}</p>
              </div>
              {selectedLogement.description && (
                <div className="border-t pt-4">
                  <p className="text-sm text-muted-foreground">Description</p>
                  <p>{selectedLogement.description}</p>
                </div>
              )}
              <div className="border-t pt-4 grid grid-cols-3 gap-4">
                <div>
                  <p className="text-sm text-muted-foreground">Créé le</p>
                  <p>{formatDate(selectedLogement.dateCreation)}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Attributions</p>
                  <p>{selectedLogement.nombreAttributions || 0}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Incidents</p>
                  <p>{selectedLogement.nombreIncidents || 0}</p>
                </div>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Dialog Maintenance */}
      <Dialog open={maintenanceDialogOpen} onOpenChange={setMaintenanceDialogOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Wrench className="h-5 w-5 text-orange-500" />
              Planifier une maintenance
            </DialogTitle>
            <DialogDescription>
              Logement: <strong>{selectedLogement?.code}</strong>
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="motif">Motif de la maintenance</Label>
              <textarea
                id="motif"
                value={maintenanceMotif}
                onChange={(e) => setMaintenanceMotif(e.target.value)}
                className="w-full px-3 py-2 border rounded-lg bg-background focus:outline-none focus:ring-2 focus:ring-primary min-h-[80px]"
                placeholder="Ex: Réparation plomberie..."
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="duree">Durée estimée (jours)</Label>
              <Input
                id="duree"
                type="number"
                min={1}
                value={maintenanceDuree}
                onChange={(e) => setMaintenanceDuree(Number(e.target.value))}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setMaintenanceDialogOpen(false)}>
              Annuler
            </Button>
            <Button onClick={handlePlanifierMaintenance} disabled={submitting || !maintenanceMotif} className="gap-2">
              {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
              <Wrench className="h-4 w-4" />
              Planifier
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
