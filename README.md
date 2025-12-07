# 💕 LoveBank - Application de Défis pour Couples

Une application mobile moderne et sexy pour pimenter votre relation ! Gagnez des LoveCoins en relevant des défis et dépensez-les dans la boutique de récompenses personnalisées.

## 🎯 Fonctionnalités

### MVP V0.1
- ✅ **Authentification** - Inscription et connexion sécurisées
- ✅ **Pairing** - Système de liaison de couple via code d'invitation
- ✅ **Homepage Duale** - Affichage côte à côte des deux partenaires
- ✅ **Balance LoveCoins** - Suivi des points de chaque partenaire
- ✅ **Gamification** - Système d'XP et de niveaux
- ✅ **Feed de Transactions** - Historique avec effet mystère pour les achats hot

### À venir
- 🎯 Système de défis/questions
- 🎁 Boutique de récompenses (Soft, Spicy, Hot)
- 🛠️ Création de récompenses personnalisées
- 🔔 Notifications push
- 📊 Statistiques de couple

## 🛠️ Stack Technique

- **Frontend**: React Native avec Expo (TypeScript)
- **Backend/DB**: Supabase (PostgreSQL + Auth)
- **UI/UX**: Linear Gradients, Animations
- **Navigation**: React Navigation

## 📦 Installation

### Prérequis
- Node.js 18+
- npm ou yarn
- Expo CLI
- Compte Supabase

### 1. Cloner le projet
\`\`\`bash
git clone <votre-repo>
cd lovebank
\`\`\`

### 2. Installer les dépendances
\`\`\`bash
npm install
\`\`\`

### 3. Configuration Supabase

#### A. Créer un projet Supabase
1. Allez sur [supabase.com](https://supabase.com)
2. Créez un nouveau projet
3. Notez votre `URL` et `anon key` (Settings > API)

#### B. Exécuter le script SQL
1. Allez dans l'éditeur SQL de Supabase (SQL Editor)
2. Copiez le contenu de `supabase/schema.sql`
3. Exécutez le script pour créer toutes les tables

#### C. Configurer les variables d'environnement
\`\`\`bash
cp .env.example .env
\`\`\`

Modifiez `.env` avec vos vraies clés :
\`\`\`
EXPO_PUBLIC_SUPABASE_URL=https://votre-projet.supabase.co
EXPO_PUBLIC_SUPABASE_ANON_KEY=votre-cle-anon
\`\`\`

### 4. Lancer l'application
\`\`\`bash
npm start
\`\`\`

Scannez le QR code avec l'app Expo Go (iOS/Android).

## 🗄️ Structure de la Base de Données

### Tables Principales

#### `profiles`
- Extension de `auth.users` avec les données métier
- Contient: username, balance, couple_id, avatar_url

#### `couples`
- Représente un couple lié
- Contient: code_invite (unique), experience, level

#### `transactions`
- Historique de toutes les transactions
- Contient: amount, description, category, is_anonymous

#### `rewards`
- Récompenses personnalisées créées par les utilisateurs
- Contient: title, cost, category (soft/spicy/hot)

### Fonctions SQL Disponibles

#### `create_couple(user_id UUID)`
Crée un nouveau couple et génère un code d'invitation unique.

#### `join_couple(user_id UUID, invite_code TEXT)`
Permet à un utilisateur de rejoindre un couple existant.

#### `add_transaction(...)`
Ajoute une transaction et met à jour automatiquement les balances et l'XP.

## 📱 Navigation des Écrans

1. **AuthScreen** - Login/Signup
2. **PairingScreen** - Création ou liaison de couple
3. **HomeScreen** - Dashboard principal avec dualité des partenaires

## 🎨 Design

L'application utilise un design moderne avec :
- Gradients sexy (roses, violets, oranges)
- Animations fluides
- Layout dual pour représenter les deux partenaires
- Feed de transactions avec effet "mystère"
- Progress bar de gamification

### Palette de Couleurs
- **Primary**: `#FF6B9D` → `#C06C84` → `#6C5B7B`
- **Accent**: `#FF416C` → `#FF4B2B`
- **Success**: `#4ECDC4`
- **Hot**: `#FF416C`

## 🔒 Sécurité

- Row Level Security (RLS) activé sur toutes les tables
- Les utilisateurs ne peuvent voir que leurs propres données et celles de leur couple
- Validation côté serveur pour toutes les opérations critiques
- Tokens JWT gérés automatiquement par Supabase

## 🚀 Déploiement

### Build pour iOS
\`\`\`bash
npm run ios
\`\`\`

### Build pour Android
\`\`\`bash
npm run android
\`\`\`

### Build de production
\`\`\`bash
eas build --platform all
\`\`\`

## 📝 TODO

- [ ] Implémenter le système de défis
- [ ] Créer la boutique de récompenses
- [ ] Ajouter les notifications push
- [ ] Implémenter les avatars personnalisés
- [ ] Ajouter des animations au changement de niveau
- [ ] Créer des récompenses par défaut
- [ ] Ajouter un système de streak (jours consécutifs)

## 🤝 Contribution

Les contributions sont les bienvenues ! N'hésitez pas à ouvrir une issue ou une PR.

## 📄 License

MIT

---

Fait avec ❤️ et 🔥 pour pimenter les relations de couple
