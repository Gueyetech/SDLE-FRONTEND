"use client";

import { useEffect, useState, useCallback } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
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
import { utilisateurService } from "@/lib/admin-service";
import { formatDateTime } from "@/lib/utils";
import type { 
  UtilisateurResponse, 
  CreerUtilisateurRequest, 
  RoleUtilisateur 
} from "@/types/admin";
import {
  Users,
  Plus,
  Search,
  MoreHorizontal,
  Pencil,
  Trash2,
  Check,
  X,
  Loader2,
  RefreshCw,
  Shield,
  UserCog,
  GraduationCap,
  UserX,
  ChevronLeft,
  ChevronRight,
  AlertCircle,
  UserPlus,
} from "lucide-react";

const roleConfig: Record<RoleUtilisateur, { color: string; icon: typeof Shield; label: string }> = {
  ADMIN: { 
    color: "bg-violet-500/10 text-violet-600 border-violet-500/20",
    icon: Shield,
    label: "Administrateur"
  },
  GESTIONNAIRE: { 
    color: "bg-sky-500/10 text-sky-600 border-sky-500/20",
    icon: UserCog,
    label: "Gestionnaire"
  },
  ETUDIANT: { 
    color: "bg-emerald-500/10 text-emerald-600 border-emerald-500/20",
    icon: GraduationCap,
    label: "Étudiant"
  },
  INVITE: { 
    color: "bg-slate-500/10 text-slate-600 border-slate-500/20",
    icon: UserX,
    label: "Invité"
  },
};

function LoadingSkeleton() {
  return (
    <div className="space-y-4">
      {[1, 2, 3, 4, 5].map((i) => (
        <div key={i} className="flex items-center gap-4 p-4">
          <Skeleton className="h-10 w-10 rounded-full" />
          <div className="space-y-2 flex-1">
            <Skeleton className="h-4 w-48" />
            <Skeleton className="h-3 w-32" />
          </div>
          <Skeleton className="h-6 w-20" />
        </div>
      ))}
    </div>
  );
}

export default function UtilisateursPage() {
  const [utilisateurs, setUtilisateurs] = useState<UtilisateurResponse[]>([]);
  const [loading, setLoading] = useState(true);
  const [totalElements, setTotalElements] = useState(0);
  const [page, setPage] = useState(0);
  const [search, setSearch] = useState("");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [selectedUser, setSelectedUser] = useState<UtilisateurResponse | null>(null);
  const [formData, setFormData] = useState<CreerUtilisateurRequest>({
    email: "",
    motDePasse: "",
    role: "ETUDIANT",
    nom: "",
    prenom: "",
    telephone: "",
  });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadUtilisateurs = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await utilisateurService.list();
      setUtilisateurs(data || []);
      setTotalElements(data?.length || 0);
    } catch (err) {
      console.error("Erreur chargement utilisateurs:", err);
      setError("Erreur lors du chargement des utilisateurs");
      setUtilisateurs([]);
      setTotalElements(0);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadUtilisateurs();
  }, [loadUtilisateurs]);

  const filteredUsers = (utilisateurs || []).filter(
    (u) =>
      u.email.toLowerCase().includes(search.toLowerCase()) ||
      u.nomComplet?.toLowerCase().includes(search.toLowerCase()) ||
      u.nom?.toLowerCase().includes(search.toLowerCase()) ||
      u.prenom?.toLowerCase().includes(search.toLowerCase())
  );

  const handleCreateUser = async () => {
    try {
      setSubmitting(true);
      setError(null);
      await utilisateurService.create(formData);
      setDialogOpen(false);
      setFormData({ email: "", motDePasse: "", role: "ETUDIANT", nom: "", prenom: "", telephone: "" });
      loadUtilisateurs();
    } catch (err) {
      setError("Erreur lors de la création de l'utilisateur");
      console.error(err);
    } finally {
      setSubmitting(false);
    }
  };

  const handleToggleActive = async (user: UtilisateurResponse) => {
    try {
      if (user.actif) {
        await utilisateurService.desactiver(user.id);
      } else {
        await utilisateurService.activer(user.id);
      }
      loadUtilisateurs();
    } catch (err) {
      console.error("Erreur:", err);
    }
  };

  const handleDeleteUser = async () => {
    if (!selectedUser) return;
    try {
      setSubmitting(true);
      await utilisateurService.delete(selectedUser.id);
      setDeleteDialogOpen(false);
      setSelectedUser(null);
      loadUtilisateurs();
    } catch (err) {
      console.error("Erreur suppression:", err);
    } finally {
      setSubmitting(false);
    }
  };

  const handleChangeRole = async (user: UtilisateurResponse, newRole: RoleUtilisateur) => {
    try {
      await utilisateurService.changeRole(user.id, newRole);
      loadUtilisateurs();
    } catch (err) {
      console.error("Erreur changement rôle:", err);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Utilisateurs</h1>
          <p className="text-muted-foreground">Gestion des comptes utilisateurs du système</p>
        </div>
        <Button onClick={() => setDialogOpen(true)} className="gap-2">
          <UserPlus className="h-4 w-4" />
          Nouvel utilisateur
        </Button>
      </div>

      <Card>
        <CardHeader className="border-b">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <CardTitle className="flex items-center gap-2">
                <Users className="h-5 w-5" />
                Liste des utilisateurs
              </CardTitle>
              <CardDescription>{totalElements} utilisateur(s) au total</CardDescription>
            </div>
            <div className="flex items-center gap-3">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  type="text"
                  placeholder="Rechercher un utilisateur..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="pl-9 w-64"
                />
              </div>
              <Button variant="outline" size="sm" onClick={loadUtilisateurs} className="h-9 w-9 p-0">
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
              <Button variant="outline" onClick={loadUtilisateurs} className="mt-4">
                <RefreshCw className="h-4 w-4 mr-2" />
                Réessayer
              </Button>
            </div>
          ) : filteredUsers.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 text-center">
              <Users className="h-12 w-12 text-muted-foreground mb-4" />
              <p className="text-lg font-medium">Aucun utilisateur trouvé</p>
              <p className="text-sm text-muted-foreground">
                {search ? "Essayez une autre recherche" : "Commencez par créer un utilisateur"}
              </p>
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Utilisateur</TableHead>
                  <TableHead>Rôle</TableHead>
                  <TableHead>Statut</TableHead>
                  <TableHead className="hidden md:table-cell">Date création</TableHead>
                  <TableHead className="hidden lg:table-cell">Dernière connexion</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredUsers.map((user) => {
                  const role = roleConfig[user.role] || roleConfig.INVITE;
                  const RoleIcon = role.icon;
                  return (
                    <TableRow key={user.id} className="group">
                      <TableCell>
                        <div className="flex items-center gap-3">
                          <Avatar className="h-10 w-10">
                            <AvatarFallback className="bg-primary/10 text-primary font-semibold">
                              {user.prenom?.charAt(0) || user.email.charAt(0).toUpperCase()}
                            </AvatarFallback>
                          </Avatar>
                          <div>
                            <p className="font-medium">{user.nomComplet || user.email}</p>
                            {user.nomComplet && <p className="text-sm text-muted-foreground">{user.email}</p>}
                          </div>
                        </div>
                      </TableCell>
                    <TableCell>
                      <div className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium border ${role.color}`}>
                        <RoleIcon className="h-3 w-3" />
                        {role.label}
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge variant={user.actif ? "success" : "secondary"} className="gap-1">
                        {user.actif ? <Check className="h-3 w-3" /> : <X className="h-3 w-3" />}
                        {user.actif ? "Actif" : "Inactif"}
                      </Badge>
                    </TableCell>
                    <TableCell className="hidden md:table-cell text-muted-foreground text-sm">
                      {formatDateTime(user.dateCreation)}
                    </TableCell>
                    <TableCell className="hidden lg:table-cell text-muted-foreground text-sm">
                      {user.derniereConnexion ? formatDateTime(user.derniereConnexion) : "—"}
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
                          <DropdownMenuItem onClick={() => {}}>
                            <Pencil className="h-4 w-4 mr-2" />
                            Modifier
                          </DropdownMenuItem>
                          <DropdownMenuItem onClick={() => handleToggleActive(user)}>
                            {user.actif ? (
                              <>
                                <X className="h-4 w-4 mr-2" />
                                Désactiver
                              </>
                            ) : (
                              <>
                                <Check className="h-4 w-4 mr-2" />
                                Activer
                              </>
                            )}
                          </DropdownMenuItem>
                          <DropdownMenuSeparator />
                          <DropdownMenuLabel>Changer le rôle</DropdownMenuLabel>
                          {(["ADMIN", "GESTIONNAIRE", "ETUDIANT"] as RoleUtilisateur[]).map((r) => {
                            const cfg = roleConfig[r];
                            const RIcon = cfg.icon;
                            return (
                              <DropdownMenuItem
                                key={r}
                                onClick={() => handleChangeRole(user, r)}
                                className={user.role === r ? "bg-accent" : ""}
                              >
                                <RIcon className="h-4 w-4 mr-2" />
                                {cfg.label}
                              </DropdownMenuItem>
                            );
                          })}
                          <DropdownMenuSeparator />
                          <DropdownMenuItem
                            onClick={() => {
                              setSelectedUser(user);
                              setDeleteDialogOpen(true);
                            }}
                            className="text-rose-600"
                          >
                            <Trash2 className="h-4 w-4 mr-2" />
                            Supprimer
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
        {filteredUsers.length > 0 && (
          <div className="flex items-center justify-between p-4 border-t">
            <p className="text-sm text-muted-foreground">
              Affichage de {filteredUsers.length} sur {totalElements} utilisateur(s)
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
        )}
      </Card>

      {/* Dialog Créer utilisateur */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <UserPlus className="h-5 w-5" />
              Nouvel utilisateur
            </DialogTitle>
            <DialogDescription>
              Créez un nouveau compte utilisateur dans le système
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            {error && (
              <div className="flex items-center gap-2 p-3 rounded-lg bg-rose-50 dark:bg-rose-900/20 text-rose-600 dark:text-rose-400 text-sm">
                <AlertCircle className="h-4 w-4" />
                {error}
              </div>
            )}
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="prenom">Prénom</Label>
                <Input
                  id="prenom"
                  placeholder="Jean"
                  value={formData.prenom}
                  onChange={(e) => setFormData({ ...formData, prenom: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="nom">Nom</Label>
                <Input
                  id="nom"
                  placeholder="Dupont"
                  value={formData.nom}
                  onChange={(e) => setFormData({ ...formData, nom: e.target.value })}
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="email">Email *</Label>
              <Input
                id="email"
                type="email"
                placeholder="jean.dupont@example.com"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="motDePasse">Mot de passe *</Label>
              <Input
                id="motDePasse"
                type="password"
                placeholder="••••••••"
                value={formData.motDePasse}
                onChange={(e) => setFormData({ ...formData, motDePasse: e.target.value })}
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="telephone">Téléphone</Label>
              <Input
                id="telephone"
                placeholder="+221 77 123 45 67"
                value={formData.telephone}
                onChange={(e) => setFormData({ ...formData, telephone: e.target.value })}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="role">Rôle *</Label>
              <Select
                value={formData.role}
                onValueChange={(value) => setFormData({ ...formData, role: value as RoleUtilisateur })}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Sélectionner un rôle" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="ETUDIANT">
                    <div className="flex items-center gap-2">
                      <GraduationCap className="h-4 w-4" />
                      Étudiant
                    </div>
                  </SelectItem>
                  <SelectItem value="GESTIONNAIRE">
                    <div className="flex items-center gap-2">
                      <UserCog className="h-4 w-4" />
                      Gestionnaire
                    </div>
                  </SelectItem>
                  <SelectItem value="ADMIN">
                    <div className="flex items-center gap-2">
                      <Shield className="h-4 w-4" />
                      Administrateur
                    </div>
                  </SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDialogOpen(false)}>
              Annuler
            </Button>
            <Button onClick={handleCreateUser} disabled={submitting || !formData.email || !formData.motDePasse} className="gap-2">
              {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
              Créer
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Dialog Supprimer */}
      <Dialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-rose-600">
              <AlertCircle className="h-5 w-5" />
              Confirmer la suppression
            </DialogTitle>
            <DialogDescription>
              Êtes-vous sûr de vouloir supprimer l&apos;utilisateur <strong>{selectedUser?.email}</strong> ? Cette action est irréversible.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="gap-2 sm:gap-0">
            <Button variant="outline" onClick={() => setDeleteDialogOpen(false)}>
              Annuler
            </Button>
            <Button variant="destructive" onClick={handleDeleteUser} disabled={submitting} className="gap-2">
              {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
              <Trash2 className="h-4 w-4" />
              Supprimer
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
