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
import { formatDateTime, formatCurrency } from "@/lib/utils";
import type { DemandeLogementResponse, StatutDemande } from "@/types/admin";
import {
  FileText,
  Search,
  MoreHorizontal,
  Check,
  X,
  Loader2,
  RefreshCw,
  Eye,
  Clock,
  CheckCircle2,
  XCircle,
  AlertCircle,
  ChevronLeft,
  ChevronRight,
  Calendar,
  Ban,
  HelpCircle,
} from "lucide-react";

// Service API pour les demandes
const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8081/api";

const demandeService = {
  async list(params?: { page?: number; size?: number; statut?: string }) {
    const searchParams = new URLSearchParams();
    if (params?.page !== undefined) searchParams.append("page", params.page.toString());
    if (params?.size !== undefined) searchParams.append("size", params.size.toString());
    if (params?.statut) searchParams.append("statut", params.statut);
    
    const res = await fetch(`${API_URL}/admin/demandes?${searchParams}`, {
      credentials: "include",
    });
    if (!res.ok) throw new Error("Erreur lors du chargement");
    return res.json();
  },
  
  async accepter(id: string, logementId: string) {
    const res = await fetch(`${API_URL}/admin/demandes/${id}/accepter`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify({ logementId }),
    });
    if (!res.ok) throw new Error("Erreur lors de l'acceptation");
    return res.json();
  },
  
  async rejeter(id: string, motif: string) {
    const res = await fetch(`${API_URL}/admin/demandes/${id}/rejeter`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify({ motif }),
    });
    if (!res.ok) throw new Error("Erreur lors du rejet");
    return res.json();
  },
};

const statutConfig: Record<StatutDemande, { color: string; icon: React.ElementType; label: string }> = {
  EN_ATTENTE: { color: "bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400", icon: Clock, label: "En attente" },
  EN_COURS_TRAITEMENT: { color: "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400", icon: Loader2, label: "En cours" },
  ACCEPTEE: { color: "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400", icon: CheckCircle2, label: "Acceptée" },
  REJETEE: { color: "bg-rose-100 text-rose-700 dark:bg-rose-900/30 dark:text-rose-400", icon: XCircle, label: "Rejetée" },
  ANNULEE: { color: "bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-400", icon: XCircle, label: "Annulée" },
};

function LoadingSkeleton() {
  return (
    <div className="space-y-3 p-6">
      {[...Array(5)].map((_, i) => (
        <div key={i} className="flex items-center gap-4">
          <Skeleton className="h-10 w-28" />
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

export default function DemandesPage() {
  const [demandes, setDemandes] = useState<DemandeLogementResponse[]>([]);
  const [loading, setLoading] = useState(true);
  const [totalElements, setTotalElements] = useState(0);
  const [page, setPage] = useState(0);
  const [search, setSearch] = useState("");
  const [filterStatut, setFilterStatut] = useState<string>("");
  const [detailDialogOpen, setDetailDialogOpen] = useState(false);
  const [accepterDialogOpen, setAccepterDialogOpen] = useState(false);
  const [rejeterDialogOpen, setRejeterDialogOpen] = useState(false);
  const [selectedDemande, setSelectedDemande] = useState<DemandeLogementResponse | null>(null);
  const [logementId, setLogementId] = useState("");
  const [motifRejet, setMotifRejet] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const loadDemandes = useCallback(async () => {
    try {
      setLoading(true);
      const response = await demandeService.list({ 
        page, 
        size: 10,
        statut: filterStatut || undefined,
      });
      setDemandes(response.content || []);
      setTotalElements(response.totalElements || 0);
    } catch (err) {
      console.error("Erreur chargement demandes:", err);
      // Données de démo
      setDemandes([
        {
          id: "1",
          numeroDemande: "DEM-2026-001",
          etudiantId: "e1",
          etudiantNom: "Mamadou Ba",
          etudiantEmail: "mamadou.ba@ucad.sn",
          typeLogementSouhaite: "CHAMBRE_UNIVERSITAIRE",
          budgetMax: 35000,
          dateDebutSouhaitee: "2026-02-01",
          statut: "EN_ATTENTE",
          priorite: 3,
          commentaire: "Besoin urgent de logement pour le second semestre",
          dateCreation: new Date().toISOString(),
        },
        {
          id: "2",
          numeroDemande: "DEM-2026-002",
          etudiantId: "e2",
          etudiantNom: "Aissatou Fall",
          etudiantEmail: "aissatou.fall@ucad.sn",
          typeLogementSouhaite: "STUDIO",
          budgetMax: 90000,
          dateDebutSouhaitee: "2026-03-01",
          statut: "EN_COURS_TRAITEMENT",
          priorite: 2,
          dateCreation: new Date(Date.now() - 86400000).toISOString(),
        },
        {
          id: "3",
          numeroDemande: "DEM-2025-045",
          etudiantId: "e3",
          etudiantNom: "Ousmane Diallo",
          etudiantEmail: "ousmane.diallo@ucad.sn",
          typeLogementSouhaite: "APPARTEMENT_T2",
          budgetMax: 150000,
          dateDebutSouhaitee: "2026-01-01",
          statut: "ACCEPTEE",
          priorite: 1,
          dateCreation: new Date(Date.now() - 172800000).toISOString(),
        },
      ]);
      setTotalElements(3);
    } finally {
      setLoading(false);
    }
  }, [page, filterStatut]);

  useEffect(() => {
    loadDemandes();
  }, [loadDemandes]);

  const filteredDemandes = (demandes || []).filter(
    (d) =>
      d.numeroDemande.toLowerCase().includes(search.toLowerCase()) ||
      d.etudiantNom.toLowerCase().includes(search.toLowerCase()) ||
      d.etudiantEmail.toLowerCase().includes(search.toLowerCase())
  );

  const handleAccepter = async () => {
    if (!selectedDemande || !logementId) return;
    try {
      setSubmitting(true);
      await demandeService.accepter(selectedDemande.id, logementId);
      setAccepterDialogOpen(false);
      setLogementId("");
      loadDemandes();
    } catch (err) {
      console.error("Erreur:", err);
    } finally {
      setSubmitting(false);
    }
  };

  const handleRejeter = async () => {
    if (!selectedDemande || !motifRejet) return;
    try {
      setSubmitting(true);
      await demandeService.rejeter(selectedDemande.id, motifRejet);
      setRejeterDialogOpen(false);
      setMotifRejet("");
      loadDemandes();
    } catch (err) {
      console.error("Erreur:", err);
    } finally {
      setSubmitting(false);
    }
  };

  const getPrioriteLabel = (priorite: number) => {
    switch (priorite) {
      case 1: return { label: "Haute", className: "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300" };
      case 2: return { label: "Moyenne", className: "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-300" };
      case 3: return { label: "Normale", className: "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300" };
      default: return { label: "Normale", className: "bg-gray-100 text-gray-800 dark:bg-gray-900/30 dark:text-gray-300" };
    }
  };

  const getTypeLabel = (type: string) => {
    return type.replace(/_/g, " ").toLowerCase().replace(/^\w/, c => c.toUpperCase());
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <h1 className="text-2xl font-bold tracking-tight flex items-center gap-2">
            <FileText className="h-6 w-6 text-primary" />
            Demandes de logement
          </h1>
          <p className="text-muted-foreground">
            Traitement des demandes des étudiants • {totalElements} demandes
          </p>
        </div>
      </div>

      {/* Card principale */}
      <Card className="shadow-sm">
        <CardHeader className="border-b bg-muted/30">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div>
              <CardTitle className="text-lg">Liste des demandes</CardTitle>
              <CardDescription>Consultez et traitez les demandes de logement</CardDescription>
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
                <SelectTrigger className="w-36">
                  <SelectValue placeholder="Tous les statuts" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="">Tous les statuts</SelectItem>
                  <SelectItem value="EN_ATTENTE">En attente</SelectItem>
                  <SelectItem value="EN_COURS_TRAITEMENT">En cours</SelectItem>
                  <SelectItem value="ACCEPTEE">Acceptée</SelectItem>
                  <SelectItem value="REJETEE">Rejetée</SelectItem>
                  <SelectItem value="ANNULEE">Annulée</SelectItem>
                </SelectContent>
              </Select>
              <Button variant="outline" size="sm" onClick={loadDemandes} className="h-9 w-9 p-0">
                <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent className="p-0">
          {loading ? (
            <LoadingSkeleton />
          ) : filteredDemandes.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 text-center">
              <FileText className="h-12 w-12 text-muted-foreground/50 mb-4" />
              <p className="text-lg font-medium">Aucune demande trouvée</p>
              <p className="text-muted-foreground">Les demandes apparaîtront ici</p>
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow className="bg-muted/50">
                  <TableHead className="font-semibold">N° Demande</TableHead>
                  <TableHead className="font-semibold">Étudiant</TableHead>
                  <TableHead className="font-semibold">Type souhaité</TableHead>
                  <TableHead className="font-semibold">Budget max</TableHead>
                  <TableHead className="font-semibold">Priorité</TableHead>
                  <TableHead className="font-semibold">Date</TableHead>
                  <TableHead className="font-semibold">Statut</TableHead>
                  <TableHead className="text-right font-semibold">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredDemandes.map((demande) => {
                  const prioriteInfo = getPrioriteLabel(demande.priorite);
                  const StatutIcon = statutConfig[demande.statut]?.icon || HelpCircle;
                  return (
                    <TableRow key={demande.id} className="group hover:bg-muted/50">
                      <TableCell>
                        <span className="font-mono font-semibold text-primary">{demande.numeroDemande}</span>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-3">
                          <Avatar className="h-8 w-8">
                            <AvatarFallback className="bg-primary/10 text-primary text-xs">
                              {demande.etudiantNom?.split(' ').map(n => n[0]).join('').toUpperCase() || '?'}
                            </AvatarFallback>
                          </Avatar>
                          <div>
                            <p className="font-medium">{demande.etudiantNom}</p>
                            <p className="text-sm text-muted-foreground">{demande.etudiantEmail}</p>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge variant="outline">{getTypeLabel(demande.typeLogementSouhaite)}</Badge>
                      </TableCell>
                      <TableCell>
                        <span className="font-semibold">{formatCurrency(demande.budgetMax)}</span>
                      </TableCell>
                      <TableCell>
                        <Badge className={prioriteInfo.className}>
                          {prioriteInfo.label}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2 text-muted-foreground text-sm">
                          <Calendar className="h-4 w-4" />
                          {formatDateTime(demande.dateCreation)}
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge className={`gap-1 ${statutConfig[demande.statut]?.color || ''}`}>
                          <StatutIcon className="h-3 w-3" />
                          {statutConfig[demande.statut]?.label || demande.statut}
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
                              setSelectedDemande(demande);
                              setDetailDialogOpen(true);
                            }}>
                              <Eye className="h-4 w-4 mr-2" />
                              Voir détails
                            </DropdownMenuItem>
                            {(demande.statut === "EN_ATTENTE" || demande.statut === "EN_COURS_TRAITEMENT") && (
                              <>
                                <DropdownMenuItem onClick={() => {
                                  setSelectedDemande(demande);
                                  setAccepterDialogOpen(true);
                                }}>
                                  <Check className="h-4 w-4 mr-2" />
                                  Accepter
                                </DropdownMenuItem>
                                <DropdownMenuItem
                                  onClick={() => {
                                    setSelectedDemande(demande);
                                    setRejeterDialogOpen(true);
                                  }}
                                  className="text-rose-600"
                                >
                                  <X className="h-4 w-4 mr-2" />
                                  Rejeter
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
        </CardContent>

        {/* Pagination */}
        <div className="flex items-center justify-between p-4 border-t">
          <p className="text-sm text-muted-foreground">
            Page {page + 1} sur {Math.ceil(totalElements / 10) || 1} • {totalElements} demandes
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

      {/* Dialog Détails */}
      <Dialog open={detailDialogOpen} onOpenChange={setDetailDialogOpen}>
        <DialogContent className="sm:max-w-2xl">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Eye className="h-5 w-5" />
              Demande {selectedDemande?.numeroDemande}
            </DialogTitle>
          </DialogHeader>
          {selectedDemande && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-sm text-muted-foreground">Statut</p>
                  <Badge className={`mt-1 ${statutConfig[selectedDemande.statut]?.color || ''}`}>
                    {statutConfig[selectedDemande.statut]?.label || selectedDemande.statut}
                  </Badge>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Priorité</p>
                  <Badge className={`mt-1 ${getPrioriteLabel(selectedDemande.priorite).className}`}>
                    {getPrioriteLabel(selectedDemande.priorite).label}
                  </Badge>
                </div>
              </div>
              <div className="border-t pt-4">
                <h4 className="font-medium mb-2">Étudiant</h4>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-sm text-muted-foreground">Nom</p>
                    <p className="font-medium">{selectedDemande.etudiantNom}</p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Email</p>
                    <p>{selectedDemande.etudiantEmail}</p>
                  </div>
                </div>
              </div>
              <div className="border-t pt-4">
                <h4 className="font-medium mb-2">Préférences</h4>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-sm text-muted-foreground">Type de logement</p>
                    <Badge variant="outline" className="mt-1">{getTypeLabel(selectedDemande.typeLogementSouhaite)}</Badge>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Budget maximum</p>
                    <p className="font-semibold text-lg">{formatCurrency(selectedDemande.budgetMax)}</p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Date de début souhaitée</p>
                    <p>{new Date(selectedDemande.dateDebutSouhaitee).toLocaleDateString("fr-FR")}</p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Date de création</p>
                    <p>{formatDateTime(selectedDemande.dateCreation)}</p>
                  </div>
                </div>
              </div>
              {selectedDemande.commentaire && (
                <div className="border-t pt-4">
                  <h4 className="font-medium mb-2">Commentaire</h4>
                  <p className="text-muted-foreground">{selectedDemande.commentaire}</p>
                </div>
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Dialog Accepter */}
      <Dialog open={accepterDialogOpen} onOpenChange={setAccepterDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <CheckCircle2 className="h-5 w-5 text-green-500" />
              Accepter la demande
            </DialogTitle>
            <DialogDescription>
              Attribuez un logement à l&apos;étudiant {selectedDemande?.etudiantNom}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="p-4 bg-muted rounded-lg border">
              <div className="flex items-center gap-4">
                <div>
                  <p className="text-sm text-muted-foreground">Type souhaité</p>
                  <p className="font-medium">{selectedDemande && getTypeLabel(selectedDemande.typeLogementSouhaite)}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Budget max</p>
                  <p className="font-semibold text-primary">{selectedDemande && formatCurrency(selectedDemande.budgetMax)}</p>
                </div>
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="logement-id">ID du logement à attribuer *</Label>
              <Input
                id="logement-id"
                value={logementId}
                onChange={(e) => setLogementId(e.target.value)}
                placeholder="Ex: LOG-001"
              />
              <p className="text-xs text-muted-foreground">
                Entrez l&apos;identifiant du logement disponible
              </p>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setAccepterDialogOpen(false)}>
              Annuler
            </Button>
            <Button onClick={handleAccepter} disabled={submitting || !logementId} className="gap-2">
              {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
              <Check className="h-4 w-4" />
              Accepter et attribuer
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Dialog Rejeter */}
      <Dialog open={rejeterDialogOpen} onOpenChange={setRejeterDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <XCircle className="h-5 w-5 text-red-500" />
              Rejeter la demande
            </DialogTitle>
            <DialogDescription>
              La demande {selectedDemande?.numeroDemande} sera rejetée
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="motif-rejet">Motif du rejet *</Label>
              <textarea
                id="motif-rejet"
                value={motifRejet}
                onChange={(e) => setMotifRejet(e.target.value)}
                className="flex w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 min-h-[100px] resize-none"
                placeholder="Indiquez le motif du rejet..."
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setRejeterDialogOpen(false)}>
              Annuler
            </Button>
            <Button variant="destructive" onClick={handleRejeter} disabled={submitting || !motifRejet} className="gap-2">
              {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
              <X className="h-4 w-4" />
              Rejeter
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
