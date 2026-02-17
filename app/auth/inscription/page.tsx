'use client';

import { useState, FormEvent } from 'react';
import Link from 'next/link';
import { useAuth } from '@/contexts/AuthContext';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { Alert } from '@/components/ui/Alert';
import { ApiError } from '@/lib/api';

export default function InscriptionPage() {
  const { inscription, isLoading } = useAuth();
  const [formData, setFormData] = useState({
    nom: '',
    prenom: '',
    email: '',
    telephone: '',
    numeroEtudiant: '',
    motDePasse: '',
    confirmMotDePasse: '',
  });
  const [error, setError] = useState<string | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const validateForm = () => {
    const newErrors: Record<string, string> = {};

    if (!formData.nom.trim()) {
      newErrors.nom = 'Le nom est requis';
    }

    if (!formData.prenom.trim()) {
      newErrors.prenom = 'Le prénom est requis';
    }

    if (!formData.email.trim()) {
      newErrors.email = "L'email est requis";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      newErrors.email = "L'email n'est pas valide";
    }

    if (formData.motDePasse.length < 6) {
      newErrors.motDePasse = 'Le mot de passe doit contenir au moins 6 caractères';
    }

    if (formData.motDePasse !== formData.confirmMotDePasse) {
      newErrors.confirmMotDePasse = 'Les mots de passe ne correspondent pas';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleChange = (field: string) => (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData(prev => ({ ...prev, [field]: e.target.value }));
    // Effacer l'erreur du champ modifié
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: '' }));
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!validateForm()) {
      return;
    }

    try {
      await inscription({
        nom: formData.nom,
        prenom: formData.prenom,
        email: formData.email,
        telephone: formData.telephone || undefined,
        numeroEtudiant: formData.numeroEtudiant || undefined,
        motDePasse: formData.motDePasse,
      });
    } catch (err) {
      if (err instanceof ApiError) {
        if (err.status === 409) {
          setError('Cet email est déjà utilisé.');
        } else {
          setError(err.message);
        }
      } else {
        setError('Une erreur est survenue. Veuillez réessayer.');
      }
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-900 px-4 py-8">
      <div className="w-full max-w-md">
        {/* Logo et titre */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-blue-600 mb-4">
            <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
            </svg>
          </div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
            SGLE
          </h1>
          <p className="text-gray-600 dark:text-gray-400 mt-1">
            Créer un compte étudiant
          </p>
        </div>

        {/* Formulaire */}
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-8">
          <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-6">
            Inscription
          </h2>

          {error && (
            <div className="mb-4">
              <Alert type="error" message={error} onClose={() => setError(null)} />
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <Input
                type="text"
                label="Nom"
                placeholder="Diallo"
                value={formData.nom}
                onChange={handleChange('nom')}
                error={errors.nom}
                required
              />

              <Input
                type="text"
                label="Prénom"
                placeholder="Amadou"
                value={formData.prenom}
                onChange={handleChange('prenom')}
                error={errors.prenom}
                required
              />
            </div>

            <Input
              type="email"
              label="Adresse email"
              placeholder="amadou.diallo@email.com"
              value={formData.email}
              onChange={handleChange('email')}
              error={errors.email}
              required
              autoComplete="email"
            />

            <Input
              type="tel"
              label="Téléphone"
              placeholder="+221 77 123 45 67"
              value={formData.telephone}
              onChange={handleChange('telephone')}
              helperText="Optionnel"
            />

            <Input
              type="text"
              label="Numéro étudiant"
              placeholder="ETU-2026-001"
              value={formData.numeroEtudiant}
              onChange={handleChange('numeroEtudiant')}
              helperText="Optionnel - sera vérifié par l'administration"
            />

            <Input
              type="password"
              label="Mot de passe"
              placeholder="••••••••"
              value={formData.motDePasse}
              onChange={handleChange('motDePasse')}
              error={errors.motDePasse}
              helperText="Minimum 6 caractères"
              required
              autoComplete="new-password"
            />

            <Input
              type="password"
              label="Confirmer le mot de passe"
              placeholder="••••••••"
              value={formData.confirmMotDePasse}
              onChange={handleChange('confirmMotDePasse')}
              error={errors.confirmMotDePasse}
              required
              autoComplete="new-password"
            />

            <div className="pt-2">
              <label className="flex items-start">
                <input
                  type="checkbox"
                  className="w-4 h-4 mt-0.5 text-blue-600 rounded border-gray-300 focus:ring-blue-500"
                  required
                />
                <span className="ml-2 text-sm text-gray-600 dark:text-gray-400">
                  J&apos;accepte les{' '}
                  <Link href="/conditions" className="text-blue-600 hover:underline">
                    conditions d&apos;utilisation
                  </Link>{' '}
                  et la{' '}
                  <Link href="/confidentialite" className="text-blue-600 hover:underline">
                    politique de confidentialité
                  </Link>
                </span>
              </label>
            </div>

            <Button
              type="submit"
              fullWidth
              isLoading={isLoading}
              size="lg"
            >
              Créer mon compte
            </Button>
          </form>

          <div className="mt-6 text-center">
            <p className="text-gray-600 dark:text-gray-400">
              Déjà un compte ?{' '}
              <Link
                href="/auth/connexion"
                className="text-blue-600 hover:text-blue-700 dark:text-blue-400 font-medium"
              >
                Se connecter
              </Link>
            </p>
          </div>
        </div>

        {/* Footer */}
        <p className="text-center text-gray-500 dark:text-gray-500 text-sm mt-8">
          © 2026 SGLE - Tous droits réservés
        </p>
      </div>
    </div>
  );
}
