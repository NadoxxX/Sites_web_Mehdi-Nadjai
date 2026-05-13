# 🔐 Système d'Authentification GéréStages

## Vue d'ensemble
Un système complet d'authentification a été intégré au site GéréStages permettant aux utilisateurs de:
- ✅ S'inscrire avec un nom d'utilisateur, email et mot de passe
- ✅ Se connecter avec leurs identifiants
- ✅ Se connecter avec Google (simulation)
- ✅ Voir leur profil utilisateur dans la navigation

## 📂 Fichiers Créés

### 1. **auth.html** - Page d'Authentification
Page principale avec deux modes:
- **Connexion**: Formulaire pour se connecter avec email/mot de passe
- **Inscription**: Formulaire pour créer un nouveau compte avec nom et prénom

**Champs d'inscription:**
- Prénom (obligatoire)
- Nom (obligatoire)
- Email (obligatoire)
- Mot de passe (obligatoire)
- Confirmation mot de passe (obligatoire)

### 2. **auth.css** - Styles d'Authentification
Styles modernes avec:
- Gradient de fond animé (violet/bleu)
- Animations fluides
- Design responsive (mobile-friendly)
- Effets hover sophistiqués

### 3. **auth.js** - Logique d'Authentification
Classe `AuthManager` complète avec:
- Validation des données (email, nom d'utilisateur, mot de passe)
- Gestion des utilisateurs (création, connexion)
- Stockage en localStorage (frontend)
- Génération d'alertes
- Fonctions utilitaires globales

## 🚀 Comment Utiliser

### Pour les Utilisateurs

#### **Se Connecter**
1. Cliquez sur le lien "Se Connecter" en haut à droite
2. Entrez votre email et mot de passe
3. Cliquez sur "Se Connecter"

**Utilisateur de Démo:**
- Email: `demo@example.com`
- Mot de passe: `Demo@123`

#### **S'Inscrire**
1. Cliquez sur "Inscription" dans la page d'authentification
2. Remplissez le formulaire:
   - **Prénom**: Votre prénom (lettres uniquement)
   - **Nom**: Votre nom (lettres uniquement)
   - **Email**: Adresse valide
   - **Mot de passe**: Min 8 caractères (majuscules, minuscules, chiffres)
3. Acceptez les conditions d'utilisation
4. Cliquez sur "Créer mon compte"

**⚡️ Génération automatique du nom d'utilisateur:**
Le nom d'utilisateur est généré automatiquement à partir de votre prénom et nom avec le format: `prenom_nom`
- Exemple: Prénom "Jean" + Nom "Dupont" = nom d'utilisateur "jean_dupont"
- Si le nom d'utilisateur existe déjà, un chiffre est ajouté: "jean_dupont1", "jean_dupont2", etc.

#### **Se Déconnecter**
- Cliquez sur le bouton "Déconnexion" en haut à droite

### Pour les Développeurs

#### Intégration dans une Page

1. **Ajouter le script auth.js:**
```html
<script src="auth.js"></script>
```

2. **Ajouter le profil utilisateur dans la navbar:**
```html
<li class="user-profile-container">
    <div class="user-profile" id="userProfile">
        <a href="auth.html">Se Connecter</a>
    </div>
</li>
```

3. **Mettre à jour le profil au chargement:**
```javascript
function updateUserProfile() {
    const user = getCurrentUser();
    const profileContainer = document.getElementById('userProfile');
    
    if (user) {
        profileContainer.innerHTML = `
            <div class="user-menu">
                <span class="user-greeting">👤 ${user.username}</span>
                <button class="logout-btn" onclick="logout()">Déconnexion</button>
            </div>
        `;
    } else {
        profileContainer.innerHTML = '<a href="auth.html">Se Connecter</a>';
    }
}

document.addEventListener('DOMContentLoaded', updateUserProfile);
```

## 📋 Fonctions Disponibles

```javascript
// Vérifier si l'utilisateur est connecté
isUserLoggedIn()

// Obtenir l'utilisateur connecté
getCurrentUser()

// Déconnecter l'utilisateur
logout()

// Rediriger vers la page de connexion si nécessaire
requireLogin()
```

## 🚀 Génération du Nom d'Utilisateur

Le système génère automatiquement un nom d'utilisateur unique à partir du prénom et du nom:

### Processus:
1. Le prénom et le nom sont convertis en minuscules
2. Ils sont séparés par un underscore `_`
3. Si le nom d'utilisateur existe déjà, un chiffre est ajouté

### Exemples:
| Prénom | Nom | Nom d'utilisateur |
|--------|-----|------------------|
| Jean | Dupont | jean_dupont |
| Marie | Martin | marie_martin |
| Pierre | Lefevre | pierre_lefevre |
| Sophie | Garcia | sophie_garcia |

### Cas de doublon:
Si "jean_dupont" existe déjà:
- Premier doublon: `jean_dupont1`
- Deuxième doublon: `jean_dupont2`
- Et ainsi de suite...

### Validation:
- Le prénom doit contenir uniquement des lettres (accents autorisés)
- Le nom doit contenir uniquement des lettres (accents autorisés)
- Les espaces et traits d'union sont autorisés mais supprimés pour le nom d'utilisateur

## 💾 Stockage des Données

Les données sont stockées en **localStorage** (frontend uniquement):
- `gerestages_users`: Liste de tous les utilisateurs
- `gerestages_current_user`: Utilisateur connecté actuellement

**Important**: Pour une utilisation en production, intégrez Firebase ou un backend sécurisé.

## 🔐 Sécurité

### Validation Côté Client
✅ Email valide  
✅ Nom d'utilisateur (3-20 caractères)  
✅ Mot de passe fort (8+ caractères, majuscules, minuscules, chiffres)  
✅ Confirmation du mot de passe  

### ⚠️ À Améliorer pour Production
- Implémenter un backend sécurisé (Firebase, Node.js + MongoDB, etc.)
- Utiliser HTTPS
- hasher les mots de passe avec bcrypt
- Implémenter la vérification d'email
- Ajouter la récupération de mot de passe
- Implémenter une véritable connexion Google

## 🎨 Personnalisation

### Modifier les Couleurs
Éditer dans `auth.css`:
```css
--primary-color: #663399;      /* Couleur primaire */
--secondary-color: #3399cc;    /* Couleur secondaire */
--success-color: #10b981;      /* Succès */
--danger-color: #dc2626;       /* Erreur */
```

### Modifier le Logo/Titre
Éditer dans `auth.html`:
```html
<div class="auth-header">
    <h1>📋 GéréStages</h1>
    <p>Gestion Intelligente des Stages</p>
</div>
```

## 📱 Responsive Design

Le système fonctionne sur:
- 📱 Mobile (< 480px)
- 💻 Tablette (480px - 768px)
- 🖥️ Desktop (> 768px)

## 🤝 Pages Mises à Jour

Les pages suivantes ont été modifiées pour intégrer l'authentification:
- ✅ `index.html`
- ✅ `Stage.html`
- ✅ `donnees.html`

## 📞 Support

Pour toute question ou pour améliorer le système, consultez les fichiers:
- `auth.html` - Structure HTML
- `auth.css` - Styles
- `auth.js` - Logique JavaScript

---

**Dernière mise à jour**: Mars 2026  
**Version**: 1.0.0
