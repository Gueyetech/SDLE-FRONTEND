'use client';

import { useAuth, useRequireAuth } from '@/contexts/AuthContext';
import { RoleEnum } from '@/types/auth';
import { Button } from '@/components/ui/Button';

export default function GestionnaireDashboard() {
  const { isLoading } = useRequireAuth([RoleEnum.GESTIONNAIRE, RoleEnum.ADMIN]);
  const { utilisateur, deconnexion } = useAuth();

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-900">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      {/* Header */}
      <header className="bg-white dark:bg-gray-800 shadow">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-full bg-green-600 flex items-center justify-center">
              <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
              </svg>
            </div>
            <div>
              <h1 className="text-xl font-bold text-gray-900 dark:text-white">SGLE</h1>
              <p className="text-sm text-gray-500 dark:text-gray-400">Espace Gestionnaire</p>
            </div>
          </div>
          
          <div className="flex items-center space-x-4">
            <span className="px-2 py-1 bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400 text-xs rounded-full font-medium">
              GESTIONNAIRE
            </span>
            <span className="text-gray-700 dark:text-gray-300">
              {utilisateur?.email}
            </span>
            <Button variant="outline" size="sm" onClick={deconnexion}>
              Déconnexion
            </Button>
          </div>
        </div>
      </header>

      {/* Contenu */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-6">
          Tableau de bord Gestionnaire
        </h2>
        
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow p-6">
          <p className="text-gray-600 dark:text-gray-400">
            Bienvenue dans l&apos;espace gestionnaire. Les fonctionnalités complètes sont en cours de développement.
          </p>
        </div>
      </main>
    </div>
  );
}
