"use client";

import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { rapportService } from "@/lib/admin-service";
import {
  BarChart3,
  Download,
  Loader2,
  Calendar,
  Users,
  Building2,
  CreditCard,
  AlertTriangle,
  ClipboardList,
  FileText,
  FileSpreadsheet,
  Clock,
} from "lucide-react";

interface RapportConfig {
  id: string;
  title: string;
  description: string;
  icon: React.ReactNode;
  endpoint: string;
  params?: { name: string; label: string; type: "date" | "select"; options?: { value: string; label: string }[] }[];
}

const rapports: RapportConfig[] = [
  {
    id: "occupation",
    title: "Taux d'occupation",
    description: "Rapport sur le taux d'occupation des logements par type et période",
    icon: <Building2 className="h-6 w-6 text-blue-500" />,
    endpoint: "occupation",
    params: [
      { name: "dateDebut", label: "Date début", type: "date" },
      { name: "dateFin", label: "Date fin", type: "date" },
    ],
  },
  {
    id: "paiements",
    title: "Synthèse des paiements",
    description: "Rapport financier des paiements reçus, en attente et rejets",
    icon: <CreditCard className="h-6 w-6 text-green-500" />,
    endpoint: "paiements",
    params: [
      { name: "mois", label: "Mois", type: "date" },
    ],
  },
  {
    id: "incidents",
    title: "Bilan des incidents",
    description: "Statistiques sur les incidents par type, niveau et temps de résolution",
    icon: <AlertTriangle className="h-6 w-6 text-orange-500" />,
    endpoint: "incidents",
    params: [
      { name: "dateDebut", label: "Date début", type: "date" },
      { name: "dateFin", label: "Date fin", type: "date" },
    ],
  },
  {
    id: "attributions",
    title: "Suivi des attributions",
    description: "Rapport sur les attributions actives, terminées et révoquées",
    icon: <ClipboardList className="h-6 w-6 text-purple-500" />,
    endpoint: "attributions",
    params: [
      { name: "annee", label: "Année", type: "select", options: [
        { value: "2024", label: "2024" },
        { value: "2025", label: "2025" },
        { value: "2026", label: "2026" },
      ]},
    ],
  },
  {
    id: "etudiants",
    title: "Population étudiante",
    description: "Statistiques sur les étudiants logés par établissement et niveau",
    icon: <Users className="h-6 w-6 text-cyan-500" />,
    endpoint: "etudiants",
  },
  {
    id: "global",
    title: "Rapport global",
    description: "Synthèse complète de toutes les activités de la plateforme",
    icon: <BarChart3 className="h-6 w-6 text-primary" />,
    endpoint: "global",
    params: [
      { name: "dateDebut", label: "Date début", type: "date" },
      { name: "dateFin", label: "Date fin", type: "date" },
    ],
  },
];

export default function RapportsPage() {
  const [generating, setGenerating] = useState<string | null>(null);
  const [params, setParams] = useState<Record<string, Record<string, string>>>({});

  const handleParamChange = (rapportId: string, paramName: string, value: string) => {
    setParams(prev => ({
      ...prev,
      [rapportId]: {
        ...prev[rapportId],
        [paramName]: value,
      },
    }));
  };

  const handleGenerate = async (rapport: RapportConfig, format: "pdf" | "excel") => {
    try {
      setGenerating(`${rapport.id}-${format}`);
      
      const rapportParams = params[rapport.id] || {};
      let blob: Blob;
      
      if (format === "pdf") {
        blob = await rapportService.genererPDF(rapport.endpoint, rapportParams);
      } else {
        blob = await rapportService.genererExcel(rapport.endpoint, rapportParams);
      }
      
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `rapport-${rapport.id}-${new Date().toISOString().split("T")[0]}.${format === "pdf" ? "pdf" : "xlsx"}`;
      link.click();
      window.URL.revokeObjectURL(url);
    } catch (err) {
      console.error("Erreur génération rapport:", err);
      // Pour la démo, on simule un téléchargement
      alert("Service de rapport non disponible. Connectez-vous au backend.");
    } finally {
      setGenerating(null);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight flex items-center gap-2">
            <BarChart3 className="h-6 w-6" />
            Rapports
          </h1>
          <p className="text-muted-foreground">Générez des rapports et statistiques</p>
        </div>
      </div>

      {/* Grille de rapports */}
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {rapports.map((rapport) => (
          <Card key={rapport.id} className="flex flex-col hover:shadow-md transition-shadow">
            <CardHeader>
              <div className="flex items-start gap-4">
                <div className="p-2 rounded-lg bg-muted">
                  {rapport.icon}
                </div>
                <div className="flex-1">
                  <CardTitle className="text-lg">{rapport.title}</CardTitle>
                  <CardDescription className="mt-1">{rapport.description}</CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent className="flex-1 flex flex-col">
              {/* Paramètres */}
              {rapport.params && rapport.params.length > 0 && (
                <div className="space-y-3 mb-4">
                  {rapport.params.map((param) => (
                    <div key={param.name} className="space-y-1">
                      <Label className="text-muted-foreground">
                        {param.label}
                      </Label>
                      {param.type === "date" ? (
                        <div className="relative">
                          <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                          <Input
                            type="date"
                            value={params[rapport.id]?.[param.name] || ""}
                            onChange={(e) => handleParamChange(rapport.id, param.name, e.target.value)}
                            className="pl-10"
                          />
                        </div>
                      ) : (
                        <Select
                          value={params[rapport.id]?.[param.name] || ""}
                          onValueChange={(value) => handleParamChange(rapport.id, param.name, value)}
                        >
                          <SelectTrigger>
                            <SelectValue placeholder="Sélectionner..." />
                          </SelectTrigger>
                          <SelectContent>
                            {param.options?.map((opt) => (
                              <SelectItem key={opt.value} value={opt.value}>{opt.label}</SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      )}
                    </div>
                  ))}
                </div>
              )}
              
              {/* Actions de téléchargement */}
              <div className="mt-auto flex gap-2">
                <Button
                  variant="outline"
                  className="flex-1 gap-2"
                  onClick={() => handleGenerate(rapport, "pdf")}
                  disabled={generating !== null}
                >
                  {generating === `${rapport.id}-pdf` ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <FileText className="h-4 w-4 text-red-500" />
                  )}
                  PDF
                </Button>
                <Button
                  variant="outline"
                  className="flex-1 gap-2"
                  onClick={() => handleGenerate(rapport, "excel")}
                  disabled={generating !== null}
                >
                  {generating === `${rapport.id}-excel` ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <FileSpreadsheet className="h-4 w-4 text-green-600" />
                  )}
                  Excel
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Section rapports récents */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Clock className="h-5 w-5" />
            Rapports récents
          </CardTitle>
          <CardDescription>Historique des derniers rapports générés</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="divide-y">
            {[
              { name: "rapport-occupation-2026-01-15.pdf", type: "PDF", date: "15/01/2026 14:30", size: "245 Ko" },
              { name: "rapport-paiements-2026-01-10.xlsx", type: "Excel", date: "10/01/2026 09:15", size: "128 Ko" },
              { name: "rapport-global-2025-12-31.pdf", type: "PDF", date: "31/12/2025 23:59", size: "1.2 Mo" },
            ].map((rapport, index) => (
              <div key={index} className="flex items-center justify-between py-3 group hover:bg-muted/50 -mx-2 px-2 rounded-lg transition-colors">
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-lg bg-muted">
                    {rapport.type === "PDF" ? (
                      <FileText className="h-4 w-4 text-red-500" />
                    ) : (
                      <FileSpreadsheet className="h-4 w-4 text-green-600" />
                    )}
                  </div>
                  <div>
                    <p className="font-medium text-sm">{rapport.name}</p>
                    <p className="text-xs text-muted-foreground flex items-center gap-1">
                      <Clock className="h-3 w-3" />
                      {rapport.date}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <Badge variant="outline" className={rapport.type === "PDF" ? "text-red-500 border-red-200" : "text-green-600 border-green-200"}>
                    {rapport.type}
                  </Badge>
                  <span className="text-sm text-muted-foreground">{rapport.size}</span>
                  <Button variant="ghost" size="sm" className="h-8 w-8 p-0 opacity-0 group-hover:opacity-100 transition-opacity">
                    <Download className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
