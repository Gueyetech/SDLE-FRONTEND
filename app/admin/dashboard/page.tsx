"use client";

import { useEffect, useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Skeleton } from "@/components/ui/skeleton";
import { dashboardService } from "@/lib/admin-service";
import { formatCurrency, formatPercent } from "@/lib/utils";
import type { StatistiquesGlobales, Alerte } from "@/types/admin";
import {
  Building2,
  Users,
  CreditCard,
  AlertTriangle,
  TrendingUp,
  TrendingDown,
  ClipboardList,
  Wrench,
  Activity,
  DollarSign,
  Home,
  UserCheck,
  Clock,
  CheckCircle,
  XCircle,
  AlertCircle,
  Calendar,
} from "lucide-react";

interface StatCardProps {
  title: string;
  value: string | number;
  description?: string;
  icon: React.ReactNode;
  trend?: number;
  trendLabel?: string;
  className?: string;
}

function StatCard({ title, value, description, icon, trend, trendLabel, className }: StatCardProps) {
  return (
    <Card className={className}>
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-sm font-medium text-muted-foreground">{title}</CardTitle>
        <div className="h-10 w-10 rounded-xl bg-primary/10 flex items-center justify-center text-primary">
          {icon}
        </div>
      </CardHeader>
      <CardContent>
        <div className="text-3xl font-bold tracking-tight">{value}</div>
        {description && (
          <p className="text-xs text-muted-foreground mt-1">{description}</p>
        )}
        {trend !== undefined && (
          <div className={`flex items-center gap-1 text-xs mt-2 ${trend >= 0 ? 'text-emerald-600' : 'text-rose-600'}`}>
            {trend >= 0 ? <TrendingUp className="h-3 w-3" /> : <TrendingDown className="h-3 w-3" />}
            <span className="font-medium">{trend >= 0 ? '+' : ''}{trend}%</span>
            {trendLabel && <span className="text-muted-foreground ml-1">{trendLabel}</span>}
          </div>
        )}
      </CardContent>
    </Card>
  );
}

function AlerteItem({ alerte }: { alerte: Alerte }) {
  const config = {
    CRITIQUE: { icon: XCircle, color: "text-rose-500", bg: "bg-rose-500/10", badge: "destructive" as const },
    HAUTE: { icon: AlertCircle, color: "text-orange-500", bg: "bg-orange-500/10", badge: "destructive" as const },
    MOYENNE: { icon: AlertTriangle, color: "text-amber-500", bg: "bg-amber-500/10", badge: "warning" as const },
    BASSE: { icon: Activity, color: "text-sky-500", bg: "bg-sky-500/10", badge: "default" as const },
  };

  const { icon: Icon, color, bg, badge } = config[alerte.priorite] || config.BASSE;

  return (
    <div className={`flex items-start gap-4 p-4 rounded-xl border transition-colors hover:bg-accent/50 ${bg}`}>
      <div className={`mt-0.5 ${color}`}>
        <Icon className="h-5 w-5" />
      </div>
      <div className="flex-1 min-w-0 space-y-1">
        <div className="flex items-center justify-between gap-2">
          <p className="text-sm font-semibold truncate">{alerte.titre}</p>
          <Badge variant={badge} className="shrink-0">
            {alerte.priorite}
          </Badge>
        </div>
        <p className="text-sm text-muted-foreground line-clamp-2">{alerte.message}</p>
        {alerte.actionRecommandee && (
          <p className="text-xs text-primary font-medium">{alerte.actionRecommandee}</p>
        )}
        <div className="flex items-center gap-2 text-xs text-muted-foreground">
          <Calendar className="h-3 w-3" />
          {new Date(alerte.dateCreation).toLocaleDateString('fr-FR', { 
            day: 'numeric', 
            month: 'short',
            hour: '2-digit',
            minute: '2-digit'
          })}
        </div>
      </div>
    </div>
  );
}

function StatItem({ label, value, color }: { label: string; value: string | number; color?: string }) {
  return (
    <div className="flex items-center justify-between py-3 border-b last:border-0">
      <span className="text-sm text-muted-foreground">{label}</span>
      <span className={`text-sm font-semibold ${color || ''}`}>{value}</span>
    </div>
  );
}

function LoadingSkeleton() {
  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <Skeleton className="h-8 w-48" />
        <Skeleton className="h-4 w-96" />
      </div>
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {[1, 2, 3, 4].map((i) => (
          <Card key={i}>
            <CardHeader className="pb-2">
              <Skeleton className="h-4 w-24" />
            </CardHeader>
            <CardContent>
              <Skeleton className="h-8 w-16" />
              <Skeleton className="h-3 w-32 mt-2" />
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}

export default function AdminDashboardPage() {
  const [stats, setStats] = useState<StatistiquesGlobales | null>(null);
  const [alertes, setAlertes] = useState<Alerte[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const loadDashboard = async () => {
      try {
        setLoading(true);
        setError(null);
        const [statsData, alertesData] = await Promise.all([
          dashboardService.getStatistiques(),
          dashboardService.getAlertes(),
        ]);
        setStats(statsData);
        setAlertes(alertesData || []);
      } catch (err) {
        console.error("Erreur chargement dashboard:", err);
        setError("Erreur lors du chargement des données");
      } finally {
        setLoading(false);
      }
    };

    loadDashboard();
  }, []);

  if (loading) {
    return <LoadingSkeleton />;
  }

  const tauxOccupation = stats?.tauxOccupation || 0;
  const tauxRecouvrement = stats?.tauxRecouvrement || 0;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-1">
        <h1 className="text-3xl font-bold tracking-tight">Dashboard</h1>
        <p className="text-muted-foreground">
          Vue d&apos;ensemble du système de gestion des logements étudiants
        </p>
      </div>

      {error && (
        <div className="flex items-center gap-3 p-4 rounded-xl bg-rose-50 dark:bg-rose-900/20 border border-rose-200 dark:border-rose-800">
          <AlertCircle className="h-5 w-5 text-rose-600" />
          <p className="text-sm text-rose-800 dark:text-rose-200">{error}</p>
        </div>
      )}

      {/* Stats principales */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <StatCard
          title="Total Logements"
          value={stats?.totalLogements || 0}
          description={`${stats?.logementsDisponibles || 0} disponibles`}
          icon={<Building2 className="h-5 w-5" />}
        />
        <StatCard
          title="Taux d'Occupation"
          value={formatPercent(tauxOccupation)}
          description={`${stats?.logementsOccupes || 0} logements occupés`}
          icon={<Home className="h-5 w-5" />}
        />
        <StatCard
          title="Étudiants Actifs"
          value={stats?.etudiantsActifs || 0}
          description={`${stats?.nouveauxEtudiantsMois || 0} nouveaux ce mois`}
          icon={<UserCheck className="h-5 w-5" />}
        />
        <StatCard
          title="Revenus du Mois"
          value={formatCurrency(stats?.totalRevenusMois || 0)}
          description={`${formatPercent(tauxRecouvrement)} de recouvrement`}
          icon={<DollarSign className="h-5 w-5" />}
        />
      </div>

      {/* Progress Cards */}
      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-base">Taux d&apos;Occupation</CardTitle>
            <CardDescription>Pourcentage de logements occupés</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-4">
              <Progress value={tauxOccupation} className="flex-1" />
              <span className="text-2xl font-bold w-20 text-right">{formatPercent(tauxOccupation)}</span>
            </div>
            <div className="flex justify-between mt-3 text-xs text-muted-foreground">
              <span>{stats?.logementsOccupes || 0} occupés</span>
              <span>{stats?.logementsDisponibles || 0} disponibles</span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-base">Taux de Recouvrement</CardTitle>
            <CardDescription>Pourcentage des paiements encaissés</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-4">
              <Progress value={tauxRecouvrement} className="flex-1" />
              <span className="text-2xl font-bold w-20 text-right">{formatPercent(tauxRecouvrement)}</span>
            </div>
            <div className="flex justify-between mt-3 text-xs text-muted-foreground">
              <span>{formatCurrency(stats?.totalRevenusAnnee || 0)} encaissés</span>
              <span className="text-rose-600">{formatCurrency(stats?.montantImpayeTotal || 0)} impayés</span>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Tabs Section */}
      <Tabs defaultValue="overview" className="space-y-4">
        <TabsList className="grid w-full grid-cols-3 lg:w-auto lg:inline-grid">
          <TabsTrigger value="overview">Vue d&apos;ensemble</TabsTrigger>
          <TabsTrigger value="alerts">Alertes ({alertes.length})</TabsTrigger>
          <TabsTrigger value="finance">Finance</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">Demandes</CardTitle>
                <ClipboardList className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{stats?.demandesEnAttente || 0}</div>
                <p className="text-xs text-muted-foreground">en attente de traitement</p>
                <div className="flex gap-2 mt-3">
                  <Badge variant="success" className="text-xs">
                    <CheckCircle className="h-3 w-3 mr-1" />
                    {stats?.demandesApprouvees || 0}
                  </Badge>
                  <Badge variant="destructive" className="text-xs">
                    <XCircle className="h-3 w-3 mr-1" />
                    {stats?.demandesRejetees || 0}
                  </Badge>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">Attributions</CardTitle>
                <Users className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{stats?.attributionsActives || 0}</div>
                <p className="text-xs text-muted-foreground">attributions actives</p>
                <div className="flex items-center gap-2 mt-3 text-xs">
                  <Clock className="h-3 w-3 text-amber-500" />
                  <span className="text-muted-foreground">
                    {stats?.attributionsExpirantBientot || 0} expirant bientôt
                  </span>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">Incidents</CardTitle>
                <AlertTriangle className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{stats?.incidentsOuverts || 0}</div>
                <p className="text-xs text-muted-foreground">incidents ouverts</p>
                {(stats?.incidentsCritiques || 0) > 0 && (
                  <div className="flex items-center gap-2 mt-3">
                    <Badge variant="destructive" className="text-xs">
                      {stats?.incidentsCritiques} critique{(stats?.incidentsCritiques || 0) > 1 ? 's' : ''}
                    </Badge>
                  </div>
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">Maintenances</CardTitle>
                <Wrench className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{stats?.maintenancesEnCours || 0}</div>
                <p className="text-xs text-muted-foreground">en cours</p>
                <div className="flex items-center gap-2 mt-3 text-xs">
                  <Calendar className="h-3 w-3 text-sky-500" />
                  <span className="text-muted-foreground">
                    {stats?.maintenancesPlanifiees || 0} planifiées
                  </span>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Répartition des logements */}
          <Card>
            <CardHeader>
              <CardTitle>Répartition des Logements</CardTitle>
              <CardDescription>État actuel du parc immobilier</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
                <div className="flex flex-col items-center justify-center p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/20">
                  <p className="text-3xl font-bold text-emerald-600">{stats?.logementsDisponibles || 0}</p>
                  <p className="text-sm text-muted-foreground">Disponibles</p>
                </div>
                <div className="flex flex-col items-center justify-center p-4 rounded-xl bg-sky-500/10 border border-sky-500/20">
                  <p className="text-3xl font-bold text-sky-600">{stats?.logementsOccupes || 0}</p>
                  <p className="text-sm text-muted-foreground">Occupés</p>
                </div>
                <div className="flex flex-col items-center justify-center p-4 rounded-xl bg-amber-500/10 border border-amber-500/20">
                  <p className="text-3xl font-bold text-amber-600">{stats?.logementsEnMaintenance || 0}</p>
                  <p className="text-sm text-muted-foreground">En maintenance</p>
                </div>
                <div className="flex flex-col items-center justify-center p-4 rounded-xl bg-slate-500/10 border border-slate-500/20">
                  <p className="text-3xl font-bold text-slate-600">{stats?.logementsArchives || 0}</p>
                  <p className="text-sm text-muted-foreground">Archivés</p>
                </div>
                <div className="flex flex-col items-center justify-center p-4 rounded-xl bg-primary/10 border border-primary/20">
                  <p className="text-3xl font-bold text-primary">{stats?.totalLogements || 0}</p>
                  <p className="text-sm text-muted-foreground">Total</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="alerts" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <AlertTriangle className="h-5 w-5" />
                Alertes Actives
              </CardTitle>
              <CardDescription>
                {alertes.length} alerte{alertes.length !== 1 ? 's' : ''} nécessitant votre attention
              </CardDescription>
            </CardHeader>
            <CardContent>
              <ScrollArea className="h-[400px] pr-4">
                <div className="space-y-3">
                  {alertes.length > 0 ? (
                    alertes.map((alerte, index) => (
                      <AlerteItem key={alerte.id || `${alerte.type}-${index}`} alerte={alerte} />
                    ))
                  ) : (
                    <div className="flex flex-col items-center justify-center py-12 text-center">
                      <CheckCircle className="h-12 w-12 text-emerald-500 mb-4" />
                      <p className="text-lg font-medium">Aucune alerte active</p>
                      <p className="text-sm text-muted-foreground">
                        Tout fonctionne correctement !
                      </p>
                    </div>
                  )}
                </div>
              </ScrollArea>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="finance" className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle>Statistiques Financières</CardTitle>
                <CardDescription>Aperçu des revenus et paiements</CardDescription>
              </CardHeader>
              <CardContent>
                <StatItem 
                  label="Revenus annuels" 
                  value={formatCurrency(stats?.totalRevenusAnnee || 0)} 
                />
                <StatItem 
                  label="Revenus mensuels" 
                  value={formatCurrency(stats?.totalRevenusMois || 0)} 
                />
                <StatItem 
                  label="Impayés total" 
                  value={formatCurrency(stats?.montantImpayeTotal || 0)}
                  color="text-rose-600"
                />
                <StatItem 
                  label="Paiements en retard" 
                  value={stats?.paiementsEnRetard || 0}
                  color="text-amber-600"
                />
                <StatItem 
                  label="Taux de recouvrement" 
                  value={formatPercent(stats?.tauxRecouvrement || 0)}
                  color="text-emerald-600"
                />
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Utilisateurs</CardTitle>
                <CardDescription>Statistiques des utilisateurs du système</CardDescription>
              </CardHeader>
              <CardContent>
                <StatItem 
                  label="Total utilisateurs" 
                  value={stats?.totalUtilisateurs || 0} 
                />
                <StatItem 
                  label="Utilisateurs actifs" 
                  value={stats?.utilisateursActifs || 0} 
                />
                <StatItem 
                  label="Nouveaux ce mois" 
                  value={stats?.nouveauxUtilisateursMois || 0}
                  color="text-emerald-600"
                />
                <StatItem 
                  label="Étudiants en attente" 
                  value={stats?.etudiantsEnAttente || 0}
                  color="text-amber-600"
                />
                <StatItem 
                  label="Étudiants rejetés" 
                  value={stats?.etudiantsRejetes || 0}
                  color="text-rose-600"
                />
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
