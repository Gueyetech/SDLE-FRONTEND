# SDLE Frontend — CI Pipeline

## Description
Frontend de l'application SDLE basé sur **Next.js 16** (React 19) avec TypeScript et Tailwind CSS.

## Technologies
- Next.js 16.1.6
- React 19.2.3
- TypeScript 5
- Tailwind CSS 4
- Radix UI (composants)

## Architecture CI/CD
Ce repository contient le pipeline **CI (Continuous Integration)** :

```
Pipeline Jenkins :
├── Checkout du code
├── Installation des dépendances (npm ci)
├── Lint (ESLint)
├── Build frontend (next build)
├── Scan de sécurité (Trivy - code source)
├── Build image Docker
├── Scan de sécurité (Trivy - image Docker)
└── Push vers Docker Hub
```

## Image Docker
- **Docker Hub** : `yadex34/sdle-frontend`
- **Port exposé** : `3000`

## Variables d'environnement
| Variable | Description |
|----------|-------------|
| `NEXT_PUBLIC_API_URL` | URL de l'API backend |

## Lancer en local
```bash
# Développement
npm install
npm run dev

# Avec Docker
docker build -t sdle-frontend .
docker run -p 3000:3000 sdle-frontend
```

## Prérequis Jenkins
- Node.js installé sur l'agent
- Plugin Docker Pipeline
- Credentials Docker Hub (`dockerhub-credentials`)
- Trivy installé sur l'agent
