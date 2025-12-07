# 🚀 Guide de Configuration - LoveBank

## Configuration Supabase (Étape par Étape)

### 1. Créer un Projet Supabase

1. Allez sur [supabase.com](https://supabase.com)
2. Cliquez sur "Start your project" ou "New Project"
3. Choisissez votre organisation (ou créez-en une)
4. Remplissez les informations du projet :
   - **Name**: `lovebank` (ou ce que vous voulez)
   - **Database Password**: Choisissez un mot de passe fort (notez-le !)
   - **Region**: Choisissez la région la plus proche de vos utilisateurs
5. Cliquez sur "Create new project"
6. Attendez 1-2 minutes que le projet soit créé

### 2. Récupérer les Clés API

1. Dans le dashboard Supabase, allez dans **Settings** (⚙️) → **API**
2. Vous verrez deux sections importantes :
   - **Project URL**: C'est votre `EXPO_PUBLIC_SUPABASE_URL`
   - **API Keys** → **anon public**: C'est votre `EXPO_PUBLIC_SUPABASE_ANON_KEY`
3. Copiez ces deux valeurs

### 3. Configurer les Variables d'Environnement

1. Ouvrez le fichier `.env` à la racine du projet
2. Remplacez les valeurs vides par vos vraies clés :

\`\`\`env
EXPO_PUBLIC_SUPABASE_URL=https://xxxxxxxxxx.supabase.co
EXPO_PUBLIC_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
\`\`\`

### 4. Créer la Base de Données

1. Dans le dashboard Supabase, allez dans **SQL Editor**
2. Cliquez sur "New query"
3. Ouvrez le fichier `supabase/schema.sql` de ce projet
4. **Copiez TOUT le contenu** du fichier
5. **Collez-le** dans l'éditeur SQL de Supabase
6. Cliquez sur "Run" (en bas à droite)
7. Vous devriez voir : "Success. No rows returned"

### 5. Vérifier l'Installation

1. Allez dans **Table Editor** dans Supabase
2. Vous devriez voir les tables suivantes :
   - ✅ `profiles`
   - ✅ `couples`
   - ✅ `transactions`
   - ✅ `rewards`
3. Allez dans **Database** → **Functions**
4. Vous devriez voir les fonctions :
   - ✅ `create_couple`
   - ✅ `join_couple`
   - ✅ `add_transaction`

### 6. Activer l'Authentification Email

1. Dans le dashboard Supabase, allez dans **Authentication** → **Providers**
2. Assurez-vous que **Email** est activé
3. **Important** : Pour le développement, désactivez "Confirm email" :
   - Allez dans **Authentication** → **Settings**
   - Décochez "Enable email confirmations"
   - (Vous pourrez le réactiver en production)

### 7. Configurer les RLS Policies (Déjà fait par le script)

Le script SQL a déjà créé toutes les Row Level Security policies nécessaires. Vous pouvez les vérifier dans **Authentication** → **Policies**.

## Tester l'Application

### Installation des Dépendances

\`\`\`bash
npm install
\`\`\`

### Lancer l'App

\`\`\`bash
npm start
\`\`\`

### Tester le Flow Complet

1. **Créer le premier utilisateur** :
   - Ouvrez l'app dans Expo Go
   - Cliquez sur "Créer mon compte"
   - Remplissez : email, mot de passe, username
   - Vous serez redirigé vers l'écran de Pairing

2. **Créer un couple** :
   - Cliquez sur "Créer un couple"
   - Un code à 6 caractères sera généré (ex: "AB12CD")
   - Partagez ce code avec votre partenaire

3. **Rejoindre avec le second utilisateur** :
   - Sur un autre appareil (ou en se déconnectant)
   - Créez un second compte
   - Cliquez sur "Rejoindre un couple"
   - Entrez le code partagé
   - Vous êtes maintenant connectés ! 💕

4. **Vérifier la Homepage** :
   - Vous devriez voir les deux partenaires côte à côte
   - Les balances de LoveCoins (initialement à 0)
   - Le niveau du couple (niveau 1, 0 XP)
   - Le feed vide (pour l'instant)

## Troubleshooting

### Erreur "Invalid API key"
- Vérifiez que vous avez bien copié la clé `anon` (pas la clé `service_role`)
- Vérifiez qu'il n'y a pas d'espaces avant/après les valeurs dans `.env`

### Erreur "relation does not exist"
- Le script SQL n'a pas été exécuté correctement
- Réexécutez le script `supabase/schema.sql` dans l'éditeur SQL

### L'app ne se connecte pas
- Vérifiez que les variables d'environnement sont bien définies
- Redémarrez Expo : `Ctrl+C` puis `npm start`
- Clear cache : `expo start --clear`

### "User already in a couple"
- Un utilisateur ne peut être que dans un seul couple à la fois
- Pour tester, créez de nouveaux comptes ou supprimez les données dans Supabase

### Le partenaire ne s'affiche pas
- Vérifiez que les deux utilisateurs ont bien le même `couple_id` dans la table `profiles`
- Essayez de rafraîchir en tirant vers le bas sur la homepage

## Données de Test (Optionnel)

Si vous voulez tester rapidement avec des données factices, vous pouvez exécuter ce SQL :

\`\`\`sql
-- Créer un couple de test
INSERT INTO couples (code_invite, experience, level)
VALUES ('TEST01', 500, 3)
RETURNING id;

-- Note: Pour créer des profiles de test, vous devez d'abord créer
-- les utilisateurs via l'authentification Supabase, car les profiles
-- référencent auth.users
\`\`\`

## Prochaines Étapes

Une fois que tout fonctionne :

1. 🎯 Implémenter le système de défis
2. 🎁 Créer la boutique de récompenses
3. 🔔 Ajouter les notifications push
4. 🎨 Personnaliser les avatars
5. 📊 Ajouter des statistiques avancées

Bon développement ! 🚀💕
