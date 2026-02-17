"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import { useAuth } from "@/contexts/AuthContext";
import {
  HomeIcon,
  UsersIcon,
  BuildingIcon,
  FileTextIcon,
  CreditCardIcon,
  AlertTriangleIcon,
  BarChartIcon,
  SettingsIcon,
  LogOutIcon,
  MenuIcon,
  XIcon,
  BellIcon,
  ClipboardListIcon,
} from "@/components/icons";
import { useState } from "react";

const navigation = [
  { name: "Dashboard", href: "/admin/dashboard", icon: HomeIcon },
  { name: "Utilisateurs", href: "/admin/utilisateurs", icon: UsersIcon },
  { name: "Logements", href: "/admin/logements", icon: BuildingIcon },
  { name: "Attributions", href: "/admin/attributions", icon: ClipboardListIcon },
  { name: "Demandes", href: "/admin/demandes", icon: FileTextIcon },
  { name: "Paiements", href: "/admin/paiements", icon: CreditCardIcon },
  { name: "Incidents", href: "/admin/incidents", icon: AlertTriangleIcon },
  { name: "Rapports", href: "/admin/rapports", icon: BarChartIcon },
];

export function AdminSidebar() {
  const pathname = usePathname();
  const { utilisateur, deconnexion } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <>
      {/* Mobile menu button */}
      <div className="md:hidden fixed top-0 left-0 right-0 z-50 flex items-center justify-between px-4 h-16 bg-background border-b">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center">
            <BuildingIcon size={18} className="text-primary-foreground" />
          </div>
          <span className="font-bold text-lg">SGLE</span>
        </div>
        <button
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          className="p-2 rounded-md hover:bg-accent"
        >
          {mobileMenuOpen ? <XIcon size={24} /> : <MenuIcon size={24} />}
        </button>
      </div>

      {/* Mobile menu overlay */}
      {mobileMenuOpen && (
        <div
          className="md:hidden fixed inset-0 z-40 bg-black/50"
          onClick={() => setMobileMenuOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={cn(
          "fixed inset-y-0 left-0 z-50 w-64 bg-background border-r transform transition-transform duration-200 ease-in-out md:translate-x-0",
          mobileMenuOpen ? "translate-x-0" : "-translate-x-full"
        )}
      >
        <div className="flex flex-col h-full">
          {/* Logo */}
          <div className="flex items-center gap-3 px-6 h-16 border-b">
            <div className="w-10 h-10 rounded-xl bg-primary flex items-center justify-center">
              <BuildingIcon size={22} className="text-primary-foreground" />
            </div>
            <div>
              <h1 className="font-bold text-lg">SGLE</h1>
              <p className="text-xs text-muted-foreground">Administration</p>
            </div>
          </div>

          {/* Navigation */}
          <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
            {navigation.map((item) => {
              const isActive = pathname === item.href || pathname.startsWith(item.href + "/");
              return (
                <Link
                  key={item.name}
                  href={item.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className={cn(
                    "flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors",
                    isActive
                      ? "bg-primary text-primary-foreground"
                      : "text-muted-foreground hover:bg-accent hover:text-accent-foreground"
                  )}
                >
                  <item.icon size={20} />
                  {item.name}
                </Link>
              );
            })}
          </nav>

          {/* User section */}
          <div className="border-t p-4">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
                <span className="text-sm font-semibold text-primary">
                  {utilisateur?.email?.charAt(0).toUpperCase() || "A"}
                </span>
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium truncate">
                  {utilisateur?.nom || utilisateur?.email || "Admin"}
                </p>
                <p className="text-xs text-muted-foreground">{utilisateur?.role}</p>
              </div>
            </div>
            <div className="space-y-1">
              <Link
                href="/admin/parametres"
                className="flex items-center gap-3 px-3 py-2 rounded-lg text-sm text-muted-foreground hover:bg-accent hover:text-accent-foreground transition-colors"
              >
                <SettingsIcon size={18} />
                Paramètres
              </Link>
              <button
                onClick={deconnexion}
                className="w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm text-red-600 hover:bg-red-50 dark:hover:bg-red-950 transition-colors"
              >
                <LogOutIcon size={18} />
                Déconnexion
              </button>
            </div>
          </div>
        </div>
      </aside>
    </>
  );
}

export function AdminHeader() {
  const { utilisateur } = useAuth();

  return (
    <header className="sticky top-0 z-30 h-16 border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 md:ml-64">
      <div className="flex items-center justify-between h-full px-4 md:px-6">
        <div className="hidden md:block">
          <h2 className="text-lg font-semibold">Bienvenue, {utilisateur?.nom || "Admin"}</h2>
        </div>
        <div className="md:hidden" />
        <div className="flex items-center gap-4">
          <button className="relative p-2 rounded-full hover:bg-accent transition-colors">
            <BellIcon size={20} />
            <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full" />
          </button>
        </div>
      </div>
    </header>
  );
}
