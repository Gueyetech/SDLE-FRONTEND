"use client";

import { useEffect, useState, useCallback } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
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
import { attributionService } from "@/lib/admin-service";
import { formatCurrency, formatDate } from "@/lib/utils";
import type { AttributionResponse, StatutAttribution } from "@/types/admin";
import {
  ClipboardList,
  Search,
  MoreHorizontal,
  Check,
  X,
  Loader2,
  RefreshCw,
  Eye,
  Calendar,
  AlertCircle,
  ChevronLeft,
  ChevronRight,
  Home,
  User,
  Ban,
  Clock,
  CheckCircle2,
} from "lucide-react";

const statutConfig: Record<StatutAttribution, { color: string; icon: React.ElementType; label: string }> = {
  EN_ATTENTE: { color: "bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400", icon: Clock, label: "En attente" },
  ACTIVE: { color: "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400", icon: CheckCircle2, label: "Active" },
  TERMINEE: { color: "bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-400", icon: Check, label: "Terminée" },
  REVOQUEE: { color: "bg-rose-100 text-rose-700 dark:bg-rose-900/30 dark:text-rose-400", icon: Ban, label: "Révoquée" },
  ANNULEE: { color: "bg-rose-100 text-rose-700 dark:bg-rose-900/30 dark:text-rose-400", icon: X, label: "Annulée" },
};

function LoadingSkeleton() {
  return (
    <div className="space-y-3 p-6">
      {[...Array(5)].map((_, i) => (
        <div key={i} className="flex items-center gap-4">
          <Skeleton className="h-10 w-28" />
          <Skeleton className="h-10 flex-1" />
          <Skeleton className="h-10 flex-1" />
          <Skeleton className="h-10 w-24" />
          <Skeleton className="h-10 w-24" />
          <Skeleton className="h-10 w-24" />
          <Skeleton className="h-10 w-10" />
        </div>
      ))}
    </div>
  );
}

export default function AttributionsPage() {
  const [attributions, setAttributions] = useState<AttributionResponse[]>([]);
  const [loading, setLoading] = useState(true);
  const [totalElements, setTotalElements] = useState(0);
  const [page, setPage] = useState(0);
  const [search, setSearch] = useState("");
  const [filterStatut, setFilterStatut] = useState<string>("");
  const [detailDialogOpen, setDetailDialogOpen] = useState(false);
  const [revoquerDialogOpen, setRevoquerDialogOpen] = useState(false);
  const [selectedAttribution, setSelectedAttribution] = useState<AttributionResponse | null>(null);
  const [revoquerMotif, setRevoquerMotif] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const loadAttributions = useCallback(async () => {
    try {
      setLoading(true);
      const response = await attributionService.list({ 
        page, 
        size: 10,
        statut: filterStatut || undefined,
      });
      setAttributions(response.content || []);
      setTotalElements(response.totalElements || 0);
    } catch (err) {
      console.error("Erreur chargement attributions:", err);
      // Données de démo
      setAttributions([
        {
          id: "1",
          numeroContrat: "ATTR-2026-001",
          etudiantId: "e1",
          etudiantNom: "Fatou Ndiaye",
          etudiantEmail: "fatou.ndiaye@ucad.sn",
          logementId: "l1",
          logementCode: "ST-001",
          logementAdresse: "Point E, Dakar",
          dateDebut: "2026-01-01",
          dateFin: "2026-06-30",
          statut: "ACTIVE",
          montantMensuel: 75000,
          cautionPayee: true,
          montantCaution: 150000,
          dateCreation: new Date().toISOString(),
        },
        {
          id: "2",
          numeroContrat: "ATTR-2026-002",
          etudiantId: "e2",
          etudiantNom: "Ibrahima Sow",
          etudiantEmail: "ibrahima.sow@ucad.sn",
          logementId: "l2",
          logementCode: "CU-012",
          logementAdresse: "Campus UCAD",
          dateDebut: "2026-02-01",
          dateFin: "2026-07-31",
          statut: "EN_ATTENTE",
          montantMensuel: 25000,
          cautionPayee: false,
          montantCaution: 50000,
          dateCreation: new Date().toISOString(),
        },
        {
          id: "3",
          numeroContrat: "ATTR-2025-045",
          etudiantId: "e3",
          etudiantNom: "Aminata Diop",
          etudiantEmail: "aminata.diop@ucad.sn",
          logementId: "l3",
          logementCode: "T2-005",
          logementAdresse: "Mermoz, Dakar",
          dateDebut: "2025-09-01",
          dateFin: "2026-01-31",
          statut: "TERMINEE",
          montantMensuel: 120000,
          cautionPayee: true,
          montantCaution: 240000,
          dateCreation: new Date().toISOString(),
        },
      ]);
      setTotalElements(3);
    } finally {
      setLoading(false);
    }
  }, [page, filterStatut]);

  useEffect(() => {
    loadAttributions();
  }, [loadAttributions]);

  const filteredAttributions = (attributions || []).filter(
    (a) =>
      a.numeroContrat.toLowerCase().includes(search.toLowerCase()) ||
      a.etudiantNom.toLowerCase().includes(search.toLowerCase()) ||
      a.logementCode.toLowerCase().includes(search.toLowerCase())
  );

  const handleTerminer = async (attribution: AttributionResponse) => {
    try {
      await attributionService.terminer(attribution.id);
      loadAttributions();
    } catch (err) {
      console.error("Erreur:", err);
    }
  };

  const handleRevoquer = async () => {
    if (!selectedAttribution || !revoquerMotif) return;
    try {
      setSubmitting(true);
      await attributionService.revoquer(selectedAttribution.id, revoquerMotif);
      setRevoquerDialogOpen(false);
      setRevoquerMotif("");
      loadAttributions();
    } catch (err) {
      console.error("Erreur:", err);
    } finally {
      setSubmitting(false);
    }
  };

  const handleCheckin = async (attribution: AttributionResponse) => {
    try {
      await attributionService.checkin(attribution.id);
      loadAttributions();
    } catch (err) {
      console.error("Erreur:", err);
    }
  };

  const handleCheckout = async (attribution: AttributionResponse) => {
    try {
      await attributionService.checkout(attribution.id);
      loadAttributions();
    } catch (err) {
      console.error("Erreur:", err);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <h1 className="text-2xl font-bold tracking-tight flex items-center gap-2">
            <ClipboardList className="h-6 w-6 text-primary" />
            Attributions
          </h1>
          <p className="text-muted-foreground">
            Gestion des contrats de location • {totalElements} attributions
          </p>
        </div>
      </div>

      {/* Card principale */}
      <Card className="shadow-sm">
        <CardHeader className="border-b bg-muted/30">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div>
              <CardTitle className="text-lg">Liste des attributions</CardTitle>
              <CardDescription>Consultez et gérez les contrats de location</CardDescription>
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
                  <SelectItem value="EN_ATTENTE">En attente</SelectItem>
                  <SelectItem value="ACTIVE">Active</SelectItem>
                  <SelectItem value="TERMINEE">Terminée</SelectItem>
                  <SelectItem value="REVOQUEE">Révoquée</SelectItem>
                </SelectContent>
              </Select>
              <Button variant="outline" size="sm" onClick={loadAttributions} className="h-9 w-9 p-0">
                <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent className="p-0">
          {loading ? (
            <LoadingSkeleton />
          ) : filteredAttributions.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 text-center">
              <ClipboardList className="h-12 w-12 text-muted-foreground/50 mb-4" />
              <p className="text-lg font-medium">Aucune attribution trouvée</p>
              <p className="text-muted-foreground">Les attributions apparaîtront ici</p>
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow className="bg-muted/50">
                  <TableHead className="font-semibold">N° Contrat</TableHead>
                  <TableHead className="font-semibold">Étudiant</TableHead>
                  <TableHead className="font-semibold">Logement</TableHead>
                  <TableHead className="font-semibold">Période</TableHead>
                  <TableHead className="font-semibold">Montant</TableHead>
                  <TableHead className="font-semibold">Statut</TableHead>
                  <TableHead className="text-right font-semibold">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredAttributions.map((attribution) => {
                  const StatutIcon = statutConfig[attribution.statut]?.icon || Check;
                  return (
                  <TableRow key={attribution.id} className="group hover:bg-muted/50">
                    <TableCell>
                      <span className="font-mono font-semibold text-primary">{attribution.numeroContrat}</span>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-3">
                        <Avatar className="h-8 w-8">
                          <AvatarFallback className="bg-primary/10 text-primary text-xs">
                            {attribution.etudiantNom?.split(' ').map(n => n[0]).join('').toUpperCase() || '?'}
                          </AvatarFallback>
                        </Avatar>
                        <div>
                          <p className="font-medium">{attribution.etudiantNom}</p>
                          <p className="text-sm text-muted-foreground">{attribution.etudiantEmail}</p>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-start gap-2">
                        <Home className="h-4 w-4 text-muted-foreground mt-0.5" />
                        <div>
                          <p className="font-mono text-sm">{attribution.logementCode}</p>
                          <p className="text-sm text-muted-foreground">{attribution.logementAdresse}</p>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2 text-sm">
                        <Calendar className="h-4 w-4 text-muted-foreground" />
                        <span>{formatDate(attribution.dateDebut)}</span>
                        <span className="text-muted-foreground">→</span>
                        <span>{formatDate(attribution.dateFin)}</span>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div>
                        <p className="font-semibold">{formatCurrency(attribution.montantMensuel)}/mois</p>
                        <p className="text-xs text-muted-foreground">
                          Caution: {attribution.cautionPayee ? 
                            <span className="text-emerald-600">Payée</span> : 
                            <span className="text-amber-600">Non payée</span>}
                        </p>
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge className={`gap-1 ${statutConfig[attribution.statut]?.color || ''}`}>
                        <StatutIcon className="h-3 w-3" />
                        {statutConfig[attribution.statut]?.label || attribution.statut}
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
                            setSelectedAttribution(attribution);
                            setDetailDialogOpen(true);
                          }}>
                            <Eye className="h-4 w-4 mr-2" />
                            Voir détails
                          </DropdownMenuItem>
                          {attribution.statut === "ACTIVE" && (
                            <>
                              <DropdownMenuItem onClick={() => handleCheckin(attribution)}>
                                <Check className="h-4 w-4 mr-2" />
                                Check-in
                              </DropdownMenuItem>
                              <DropdownMenuItem onClick={() => handleCheckout(attribution)}>
                                <Check className="h-4 w-4 mr-2" />
                                Check-out
                              </DropdownMenuItem>
                              <DropdownMenuSeparator />
                              <DropdownMenuItem onClick={() => handleTerminer(attribution)}>
                                <CheckCircle2 className="h-4 w-4 mr-2" />
                                Terminer
                              </DropdownMenuItem>
                              <DropdownMenuItem
                                onClick={() => {
                                  setSelectedAttribution(attribution);
                                  setRevoquerDialogOpen(true);
                                }}
                                className="text-rose-600"
                              >
                                <X className="h-4 w-4 mr-2" />
                                Révoquer
                              </DropdownMenuItem>
                            </>
                          )}
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </TableCell>
                  </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          )}

          {/* Pagination */}
          <div className="flex items-center justify-between mt-4">
            <p className="text-sm text-muted-foreground">
              Page {page + 1} sur {Math.ceil(totalElements / 10) || 1}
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
              Détails de l&apos;attribution
            </DialogTitle>
          </DialogHeader>
          {selectedAttribution && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-sm text-muted-foreground">N° Contrat</p>
                  <p className="font-mono font-semibold text-lg">{selectedAttribution.numeroContrat}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Statut</p>
                  <Badge className={`mt-1 ${statutConfig[selectedAttribution.statut]?.color || ''}`}>
                    {statutConfig[selectedAttribution.statut]?.label || selectedAttribution.statut}
                  </Badge>
                </div>
              </div>
              <div className="border-t pt-4">
                <h4 className="font-medium mb-2 flex items-center gap-2">
                  <User className="h-4 w-4" />
                  Étudiant
                </h4>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-sm text-muted-foreground">Nom</p>
                    <p className="font-medium">{selectedAttribution.etudiantNom}</p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Email</p>
                    <p>{selectedAttribution.etudiantEmail}</p>
                  </div>
                </div>
              </div>
              <div className="border-t pt-4">
                <h4 className="font-medium mb-2 flex items-center gap-2">
                  <Home className="h-4 w-4" />
                  Logement
                </h4>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-sm text-muted-foreground">Code</p>
                    <p className="font-mono">{selectedAttribution.logementCode}</p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Adresse</p>
                    <p>{selectedAttribution.logementAdresse}</p>
                  </div>
                </div>
              </div>
              <div className="border-t pt-4">
                <h4 className="font-medium mb-2">Détails financiers</h4>
                <div className="grid grid-cols-3 gap-4">
                  <div>
                    <p className="text-sm text-muted-foreground">Loyer mensuel</p>
                    <p className="font-semibold text-lg">{formatCurrency(selectedAttribution.montantMensuel)}</p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Caution</p>
                    <p className="font-semibold">{formatCurrency(selectedAttribution.montantCaution)}</p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Caution payée</p>
                    <Badge className={selectedAttribution.cautionPayee ? "bg-emerald-100 text-emerald-700" : "bg-amber-100 text-amber-700"}>
                      {selectedAttribution.cautionPayee ? "Oui" : "Non"}
                    </Badge>
                  </div>
                </div>
              </div>
              <div className="border-t pt-4 grid grid-cols-2 gap-4">
                <div>
                  <p className="text-sm text-muted-foreground">Date début</p>
                  <p>{formatDate(selectedAttribution.dateDebut)}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Date fin</p>
                  <p>{formatDate(selectedAttribution.dateFin)}</p>
                </div>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Dialog Révoquer */}
      <Dialog open={revoquerDialogOpen} onOpenChange={setRevoquerDialogOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-rose-600">
              <AlertCircle className="h-5 w-5" />
              Révoquer l&apos;attribution
            </DialogTitle>
            <DialogDescription>
              Cette action mettra fin immédiatement au contrat <strong>{selectedAttribution?.numeroContrat}</strong>
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label>Motif de révocation *</Label>
              <textarea
                value={revoquerMotif}
                onChange={(e) => setRevoquerMotif(e.target.value)}
                className="w-full px-3 py-2 border rounded-lg bg-background focus:outline-none focus:ring-2 focus:ring-primary min-h-20"
                placeholder="Indiquez le motif de la révocation..."
              />
            </div>
          </div>
          <DialogFooter className="gap-2 sm:gap-0">
            <Button variant="outline" onClick={() => setRevoquerDialogOpen(false)}>
              Annuler
            </Button>
            <Button variant="destructive" onClick={handleRevoquer} disabled={submitting || !revoquerMotif} className="gap-2">
              {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
              <Ban className="h-4 w-4" />
              Révoquer
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
