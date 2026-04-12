# VA Frontend

Interface web du système de pilotage stratégique VA, construite avec **Vue 3** et **Vite**.

---

## Prerequis

- Node.js >= 18
- npm >= 9

---

## Demarrage

```bash
# Installer les dependances
npm install

# Lancer le serveur de developpement (http://127.0.0.1:5170)
npm run dev

# Compiler pour la production
npm run build

# Previsualiser le build de production
npm run preview
```

---

## Structure du projet

```
va-front/
├── public/               # Fichiers statiques servis tels quels
├── src/
│   ├── api/              # Appels HTTP (axios) et definition des endpoints
│   ├── assets/           # CSS global et images
│   ├── components/       # Composants reutilisables
│   │   ├── common/       # Composants generiques (boutons, modales, tableaux...)
│   │   ├── layout/       # Structure de la page (sidebar, header, footer)
│   │   └── ui/           # Elements d'interface atomiques
│   ├── composables/      # Logique metier reutilisable (Composition API)
│   ├── constants/        # Valeurs constantes de l'application
│   ├── i18n/             # Internationalisation (locales fr/en)
│   ├── router/           # Configuration Vue Router, routes par domaine
│   ├── store/            # Gestion d'etat Pinia
│   ├── utils/            # Fonctions utilitaires
│   ├── views/            # Pages de l'application (une par module metier)
│   ├── App.vue           # Composant racine
│   └── main.js           # Point d'entree de l'application
├── index.html
├── vite.config.js
├── eslint.config.js
└── package.json
```

## Stack technique

| Categorie | Librairie |
|---|---|
| Framework | Vue 3 (`<script setup>`) |
| Build | Vite 6 |
| Routage | Vue Router 4 |
| Etat global | Pinia 3 |
| UI | Headless UI, Tailwind CSS 4 |
| Requetes HTTP | Axios |
| Tableaux | TanStack Vue Table |
| i18n | Vue I18n 11 |
| Alertes | SweetAlert2 |
| Qualite code | ESLint, Prettier |

---

## Variables d'environnement

Creer un fichier `.env` a la racine du projet :

```env
VITE_API_BASE_URL=http://localhost:8000/api
```

## Développé par

**LEADERTECH-SOLUTIONS**