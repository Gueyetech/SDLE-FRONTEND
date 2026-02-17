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
import { paiementService } from "@/lib/admin-service";
import { formatCurrency, formatDateTime, formatDate } from "@/lib/utils";
import type { PaiementResponse, StatutPaiement, ModePaiement } from "@/types/admin";
import {
  CreditCard,
  Search,
  MoreHorizontal,
  Check,
  X,
  Loader2,
  RefreshCw,
  Eye,
  Download,
  Clock,
  CheckCircle2,
  XCircle,
  AlertCircle,
  Banknote,
  Smartphone,
  ChevronLeft,
  ChevronRight,
  Ban,
} from "lucide-react";

const statutConfig: Record<StatutPaiement, { color: string; icon: React.ElementType; label: string }> = {
  EN_ATTENTE: { color: "bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400", icon: Clock, label: "En attente" },
  PAYE: { color: "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400", icon: CheckCircle2, label: "Payé" },
  VALIDE: { color: "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400", icon: CheckCircle2, label: "Validé" },
  EN_RETARD: { color: "bg-rose-100 text-rose-700 dark:bg-rose-900/30 dark:text-rose-400", icon: AlertCircle, label: "En retard" },
  ANNULE: { color: "bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-400", icon: XCircle, label: "Annulé" },
  REJETE: { color: "bg-rose-100 text-rose-700 dark:bg-rose-900/30 dark:text-rose-400", icon: XCircle, label: "Rejeté" },
  REMBOURSE: { color: "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400", icon: Banknote, label: "Remboursé" },
};

const modeConfig: Record<ModePaiement, { icon: React.ElementType; label: string }> = {
  ESPECES: { icon: Banknote, label: "Espèces" },
  CARTE_BANCAIRE: { icon: CreditCard, label: "Carte bancaire" },
  VIREMENT: { icon: Banknote, label: "Virement" },
  MOBILE_MONEY: { icon: Smartphone, label: "Mobile Money" },
  CHEQUE: { icon: Banknote, label: "Chèque" },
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

export default function PaiementsPage() {
  const [paiements, setPaiements] = useState<PaiementResponse[]>([]);
  const [loading, setLoading] = useState(true);
  const [totalElements, setTotalElements] = useState(0);
  const [page, setPage] = useState(0);
  const [search, setSearch] = useState("");
  const [filterStatut, setFilterStatut] = useState<string>("");
  const [filterMode, setFilterMode] = useState<string>("");
  const [detailDialogOpen, setDetailDialogOpen] = useState(false);
  const [rejeterDialogOpen, setRejeterDialogOpen] = useState(false);
  const [selectedPaiement, setSelectedPaiement] = useState<PaiementResponse | null>(null);
  const [motifRejet, setMotifRejet] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const loadPaiements = useCallback(async () => {
    try {
      setLoading(true);
      const response = await paiementService.list({ 
        page, 
        size: 10,
        statut: filterStatut || undefined,
        mode: filterMode || undefined,
      });
      setPaiements(response.content || []);
      setTotalElements(response.totalElements || 0);
    } catch (err) {
      console.error("Erreur chargement paiements:", err);
      // Données de démo
      setPaiements([
        {
          id: "1",
          reference: "PAY-2026-001",
          attributionId: "a1",
          numeroContrat: "ATTR-2026-001",
          etudiantId: "e1",
          etudiantNom: "Fatou Ndiaye",
          logementCode: "ST-001",
          type: "LOYER",
          montant: 75000,
          mode: "MOBILE_MONEY",
          statut: "EN_ATTENTE",
          moisConcerne: "2026-01",
          dateEcheance: "2026-01-31",
          datePaiement: new Date().toISOString(),
          referenceExterne: "OM1234567890",
        },
        {
          id: "2",
          reference: "PAY-2026-002",
          attributionId: "a2",
          numeroContrat: "ATTR-2026-002",
          etudiantId: "e2",
          etudiantNom: "Ibrahima Sow",
          logementCode: "CU-012",
          type: "LOYER",
          montant: 25000,
          mode: "CARTE_BANCAIRE",
          statut: "VALIDE",
          moisConcerne: "2026-01",
          dateEcheance: "2026-01-31",
          datePaiement: new Date(Date.now() - 86400000).toISOString(),
          dateValidation: new Date().toISOString(),
          referenceExterne: "CB9876543210",
        },
        {
          id: "3",
          reference: "PAY-2025-089",
          attributionId: "a3",
          numeroContrat: "ATTR-2025-045",
          etudiantId: "e3",
          etudiantNom: "Aminata Diop",
          logementCode: "T2-005",
          type: "LOYER",
          montant: 120000,
          mode: "VIREMENT",
          statut: "REJETE",
          moisConcerne: "2025-12",
          dateEcheance: "2025-12-31",
          datePaiement: new Date(Date.now() - 172800000).toISOString(),
          motifRejet: "Montant insuffisant",
        },
      ]);
      setTotalElements(3);
    } finally {
      setLoading(false);
    }
  }, [page, filterStatut, filterMode]);

  useEffect(() => {
    loadPaiements();
  }, [loadPaiements]);

  const filteredPaiements = (paiements || []).filter(
    (p) =>
      p.reference.toLowerCase().includes(search.toLowerCase()) ||
      (p.numeroContrat?.toLowerCase().includes(search.toLowerCase()) ?? false) ||
      p.etudiantNom.toLowerCase().includes(search.toLowerCase())
  );

  const handleValider = async (paiement: PaiementResponse) => {
    try {
      await paiementService.valider(paiement.id);
      loadPaiements();
    } catch (err) {
      console.error("Erreur:", err);
    }
  };

  const handleRejeter = async () => {
    if (!selectedPaiement || !motifRejet) return;
    try {
      setSubmitting(true);
      await paiementService.rejeter(selectedPaiement.id, motifRejet);
      setRejeterDialogOpen(false);
      setMotifRejet("");
      loadPaiements();
    } catch (err) {
      console.error("Erreur:", err);
    } finally {
      setSubmitting(false);
    }
  };

  const handleDownloadRecu = async (paiement: PaiementResponse) => {
    try {
      const blob = await paiementService.downloadRecu(paiement.id);
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `recu-${paiement.reference}.pdf`;
      link.click();
      window.URL.revokeObjectURL(url);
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
            <CreditCard className="h-6 w-6 text-primary" />
            Paiements
          </h1>
          <p className="text-muted-foreground">
            Suivi et validation des paiements • {totalElements} paiements
          </p>
        </div>
      </div>

      {/* Card principale */}
      <Card className="shadow-sm">
        <CardHeader className="border-b bg-muted/30">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div>
              <CardTitle className="text-lg">Liste des paiements</CardTitle>
              <CardDescription>Consultez et validez les paiements</CardDescription>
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
                  <SelectItem value="VALIDE">Validé</SelectItem>
                  <SelectItem value="REJETE">Rejeté</SelectItem>
                  <SelectItem value="REMBOURSE">Remboursé</SelectItem>
                </SelectContent>
              </Select>
              <Select value={filterMode} onValueChange={setFilterMode}>
                <SelectTrigger className="w-36">
                  <SelectValue placeholder="Tous les modes" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="">Tous les modes</SelectItem>
                  <SelectItem value="ESPECES">Espèces</SelectItem>
                  <SelectItem value="CARTE_BANCAIRE">Carte bancaire</SelectItem>
                  <SelectItem value="VIREMENT">Virement</SelectItem>
                  <SelectItem value="MOBILE_MONEY">Mobile Money</SelectItem>
                  <SelectItem value="CHEQUE">Chèque</SelectItem>
                </SelectContent>
              </Select>
              <Button variant="outline" size="sm" onClick={loadPaiements} className="h-9 w-9 p-0">
                <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent className="p-0">
          {loading ? (
            <LoadingSkeleton />
          ) : filteredPaiements.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 text-center">
              <CreditCard className="h-12 w-12 text-muted-foreground/50 mb-4" />
              <p className="text-lg font-medium">Aucun paiement trouvé</p>
              <p className="text-muted-foreground">Les paiements apparaîtront ici</p>
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow className="bg-muted/50">
                  <TableHead className="font-semibold">Référence</TableHead>
                  <TableHead className="font-semibold">Étudiant</TableHead>
                  <TableHead className="font-semibold">N° Contrat</TableHead>
                  <TableHead className="font-semibold">Mois</TableHead>
                  <TableHead className="font-semibold">Montant</TableHead>
                  <TableHead className="font-semibold">Mode</TableHead>
                  <TableHead className="font-semibold">Statut</TableHead>
                  <TableHead className="text-right font-semibold">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredPaiements.map((paiement) => {
                  const StatutIcon = statutConfig[paiement.statut]?.icon || Check;
                  const ModeIcon = paiement.mode ? modeConfig[paiement.mode]?.icon || Banknote : Banknote;
                  return (
                  <TableRow key={paiement.id} className="group hover:bg-muted/50">
                    <TableCell>
                      <span className="font-mono font-semibold text-primary">{paiement.reference}</span>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-3">
                        <Avatar className="h-8 w-8">
                          <AvatarFallback className="bg-primary/10 text-primary text-xs">
                            {paiement.etudiantNom?.split(' ').map(n => n[0]).join('').toUpperCase() || '?'}
                          </AvatarFallback>
                        </Avatar>
                        <span className="font-medium">{paiement.etudiantNom}</span>
                      </div>
                    </TableCell>
                    <TableCell>
                      <span className="font-mono text-sm">{paiement.numeroContrat}</span>
                    </TableCell>
                    <TableCell>
                      {new Date(paiement.moisConcerne + "-01").toLocaleDateString("fr-FR", { 
                        year: "numeric", 
                        month: "long" 
                      })}
                    </TableCell>
                    <TableCell>
                      <span className="font-semibold text-lg">{formatCurrency(paiement.montant)}</span>
                    </TableCell>
                    <TableCell>
                      {paiement.mode && (
                        <Badge variant="outline" className="gap-1">
                          <ModeIcon className="h-3 w-3" />
                          {modeConfig[paiement.mode]?.label || paiement.mode}
                        </Badge>
                      )}
                    </TableCell>
                    <TableCell>
                      <Badge className={`gap-1 ${statutConfig[paiement.statut]?.color || ''}`}>
                        <StatutIcon className="h-3 w-3" />
                        {statutConfig[paiement.statut]?.label || paiement.statut}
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
                            setSelectedPaiement(paiement);
                            setDetailDialogOpen(true);
                          }}>
                            <Eye className="h-4 w-4 mr-2" />
                            Voir détails
                          </DropdownMenuItem>
                          {paiement.statut === "EN_ATTENTE" && (
                            <>
                              <DropdownMenuItem onClick={() => handleValider(paiement)}>
                                <Check className="h-4 w-4 mr-2" />
                                Valider
                              </DropdownMenuItem>
                              <DropdownMenuItem
                                onClick={() => {
                                  setSelectedPaiement(paiement);
                                  setRejeterDialogOpen(true);
                                }}
                                className="text-rose-600"
                              >
                                <X className="h-4 w-4 mr-2" />
                                Rejeter
                              </DropdownMenuItem>
                            </>
                          )}
                          {paiement.statut === "VALIDE" && (
                            <DropdownMenuItem onClick={() => handleDownloadRecu(paiement)}>
                              <Download className="h-4 w-4 mr-2" />
                              Télécharger reçu
                            </DropdownMenuItem>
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
            Page {page + 1} sur {Math.ceil(totalElements / 10) || 1} • {totalElements} paiements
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
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Eye className="h-5 w-5" />
              Détails du paiement
            </DialogTitle>
          </DialogHeader>
          {selectedPaiement && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-sm text-muted-foreground">Référence</p>
                  <p className="font-mono font-semibold text-lg">{selectedPaiement.reference}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Statut</p>
                  <Badge className={`mt-1 ${statutConfig[selectedPaiement.statut]?.color || ''}`}>
                    {statutConfig[selectedPaiement.statut]?.label || selectedPaiement.statut}
                  </Badge>
                </div>
              </div>
              <div className="border-t pt-4 grid grid-cols-2 gap-4">
                <div>
                  <p className="text-sm text-muted-foreground">Étudiant</p>
                  <p className="font-medium">{selectedPaiement.etudiantNom}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">N° Contrat</p>
                  <p className="font-mono">{selectedPaiement.numeroContrat}</p>
                </div>
              </div>
              <div className="border-t pt-4 grid grid-cols-2 gap-4">
                <div>
                  <p className="text-sm text-muted-foreground">Montant</p>
                  <p className="text-xl font-semibold">{formatCurrency(selectedPaiement.montant)}</p>
                </div>
                {selectedPaiement.mode && (
                  <div>
                    <p className="text-sm text-muted-foreground">Mode de paiement</p>
                    <Badge variant="outline" className="mt-1 gap-1">
                      {modeConfig[selectedPaiement.mode]?.label || selectedPaiement.mode}
                    </Badge>
                  </div>
                )}
              </div>
              <div className="border-t pt-4 grid grid-cols-2 gap-4">
                {selectedPaiement.moisConcerne && (
                  <div>
                    <p className="text-sm text-muted-foreground">Mois concerné</p>
                    <p>
                      {new Date(selectedPaiement.moisConcerne + "-01").toLocaleDateString("fr-FR", { 
                        year: "numeric", 
                        month: "long" 
                      })}
                    </p>
                  </div>
                )}
                {selectedPaiement.datePaiement && (
                  <div>
                    <p className="text-sm text-muted-foreground">Date du paiement</p>
                    <p>{formatDateTime(selectedPaiement.datePaiement)}</p>
                  </div>
                )}
              </div>
              {selectedPaiement.referenceExterne && (
                <div className="border-t pt-4">
                  <p className="text-sm text-muted-foreground">Référence externe</p>
                  <p className="font-mono">{selectedPaiement.referenceExterne}</p>
                </div>
              )}
              {selectedPaiement.dateValidation && (
                <div className="border-t pt-4">
                  <p className="text-sm text-muted-foreground">Date de validation</p>
                  <p>{formatDateTime(selectedPaiement.dateValidation)}</p>
                </div>
              )}
              {selectedPaiement.motifRejet && (
                <div className="border-t pt-4">
                  <p className="text-sm text-muted-foreground">Motif du rejet</p>
                  <p className="text-rose-600">{selectedPaiement.motifRejet}</p>
                </div>
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Dialog Rejeter */}
      <Dialog open={rejeterDialogOpen} onOpenChange={setRejeterDialogOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-rose-600">
              <AlertCircle className="h-5 w-5" />
              Rejeter le paiement
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="p-3 bg-muted rounded-lg">
              <p className="text-sm">
                <span className="text-muted-foreground">Paiement:</span>{" "}
                <span className="font-mono font-medium">{selectedPaiement?.reference}</span>
              </p>
              <p className="text-sm">
                <span className="text-muted-foreground">Montant:</span>{" "}
                <span className="font-semibold">{selectedPaiement && formatCurrency(selectedPaiement.montant)}</span>
              </p>
            </div>
            <div className="space-y-2">
              <Label>Motif du rejet *</Label>
              <textarea
                value={motifRejet}
                onChange={(e) => setMotifRejet(e.target.value)}
                className="w-full px-3 py-2 border rounded-lg bg-background focus:outline-none focus:ring-2 focus:ring-primary min-h-20"
                placeholder="Indiquez le motif du rejet..."
              />
            </div>
          </div>
          <DialogFooter className="gap-2 sm:gap-0">
            <Button variant="outline" onClick={() => setRejeterDialogOpen(false)}>
              Annuler
            </Button>
            <Button variant="destructive" onClick={handleRejeter} disabled={submitting || !motifRejet} className="gap-2">
              {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
              <Ban className="h-4 w-4" />
              Rejeter
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
