// =====================================
// GESTION DE L'AUTHENTIFICATION
// =====================================

class AuthManager {
    constructor() {
        this.users = this.loadUsers();
        this.currentUser = this.loadCurrentUser();
        this.init();
    }

    init() {
        this.setupEventListeners();
        this.checkUserSession();
    }

    setupEventListeners() {
        // Toggle entre Login et Signup
        document.querySelectorAll('.toggle-btn').forEach(btn => {
            btn.addEventListener('click', (e) => this.toggleAuthMode(e.target.dataset.mode));
        });

        // Formulaire de Connexion
        document.getElementById('loginForm').addEventListener('submit', (e) => {
            e.preventDefault();
            this.handleLogin();
        });

        // Formulaire d'Inscription
        document.getElementById('signupForm').addEventListener('submit', (e) => {
            e.preventDefault();
            this.handleSignup();
        });

        // Boutons Google
        document.getElementById('googleLoginBtn')?.addEventListener('click', () => {
            this.handleGoogleAuth('login');
        });

        document.getElementById('googleSignupBtn')?.addEventListener('click', () => {
            this.handleGoogleAuth('signup');
        });
    }

    // Toggle entre Connexion et Inscription
    toggleAuthMode(mode) {
        // Mettre à jour les boutons
        document.querySelectorAll('.toggle-btn').forEach(btn => {
            btn.classList.remove('active');
        });
        document.querySelector(`.toggle-btn[data-mode="${mode}"]`).classList.add('active');

        // Mettre à jour les formulaires
        document.querySelectorAll('.auth-form').forEach(form => {
            form.classList.remove('active');
        });
        document.getElementById(`${mode}-form`).classList.add('active');
    }

    // Validation de l'email
    isValidEmail(email) {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return emailRegex.test(email);
    }

    // Validation du nom d'utilisateur
    isValidUsername(username) {
        const usernameRegex = /^[a-zA-Z0-9_]{3,20}$/;
        return usernameRegex.test(username);
    }

    // Validation du mot de passe
    isValidPassword(password) {
        return password.length >= 8 && 
               /[A-Z]/.test(password) && 
               /[a-z]/.test(password) && 
               /[0-9]/.test(password);
    }

    // Gestion de la Connexion
    handleLogin() {
        const email = document.getElementById('loginEmail').value.trim();
        const password = document.getElementById('loginPassword').value;

        // Validation
        if (!email || !password) {
            this.showAlert('Veuillez remplir tous les champs', 'error');
            return;
        }

        if (!this.isValidEmail(email)) {
            this.showAlert('Veuillez entrer une adresse email valide', 'error');
            return;
        }

        // Chercher l'utilisateur
        const user = this.users.find(u => u.email === email);
        
        if (!user) {
            this.showAlert('Cet email n\'existe pas', 'error');
            return;
        }

        // Vérifier le mot de passe
        if (!this.verifyPassword(password, user.password)) {
            this.showAlert('Mot de passe incorrect', 'error');
            return;
        }

        // Connexion réussie
        this.loginUser({
            id: user.id,
            username: user.username,
            firstname: user.firstname,
            lastname: user.lastname,
            email: user.email,
            role: user.role
        });
    }

    // Gestion de l'Inscription
    handleSignup() {
        const role = document.getElementById('signupRole').value.trim();
        const firstname = document.getElementById('signupFirstname').value.trim();
        const lastname = document.getElementById('signupLastname').value.trim();
        const email = document.getElementById('signupEmail').value.trim();
        const password = document.getElementById('signupPassword').value;
        const confirmPassword = document.getElementById('signupPasswordConfirm').value;
        const acceptTerms = document.getElementById('acceptTerms').checked;

        // Validation
        if (!role) {
            this.showAlert('Veuillez sélectionner votre rôle', 'error');
            return;
        }

        if (!firstname || !lastname || !email || !password || !confirmPassword) {
            this.showAlert('Veuillez remplir tous les champs', 'error');
            return;
        }

        // Valider le prénom et le nom (lettres et espaces uniquement)
        if (!/^[a-zA-ZÀ-ÿ\s'-]+$/.test(firstname)) {
            this.showAlert('Le prénom doit contenir uniquement des lettres', 'error');
            return;
        }

        if (!/^[a-zA-ZÀ-ÿ\s'-]+$/.test(lastname)) {
            this.showAlert('Le nom doit contenir uniquement des lettres', 'error');
            return;
        }

        if (!this.isValidEmail(email)) {
            this.showAlert('Veuillez entrer une adresse email valide', 'error');
            return;
        }

        if (!this.isValidPassword(password)) {
            this.showAlert('Le mot de passe doit contenir au moins 8 caractères (majuscules, minuscules, chiffres)', 'error');
            return;
        }

        if (password !== confirmPassword) {
            this.showAlert('Les mots de passe ne correspondent pas', 'error');
            return;
        }

        if (!acceptTerms) {
            this.showAlert('Vous devez accepter les conditions d\'utilisation', 'error');
            return;
        }

        // Vérifier si l'email existe déjà
        if (this.users.find(u => u.email === email)) {
            this.showAlert('Cet email est déjà utilisé', 'error');
            return;
        }

        // Générer le nom d'utilisateur automatiquement à partir du prénom et nom
        const username = this.generateUsername(firstname, lastname);

        // Créer le nouvel utilisateur
        const newUser = {
            id: Date.now(),
            username: username,
            firstname: firstname,
            lastname: lastname,
            email: email,
            role: role,
            password: this.hashPassword(password),
            createdAt: new Date().toISOString(),
            provider: 'local'
        };

        this.users.push(newUser);
        this.saveUsers();

        // Connexion automatique
        this.loginUser({
            id: newUser.id,
            username: newUser.username,
            firstname: newUser.firstname,
            lastname: newUser.lastname,
            email: newUser.email,
            role: newUser.role
        });

        this.showAlert('Compte créé avec succès! Vous êtes connecté.', 'success');
    }

    // Générer le nom d'utilisateur à partir du prénom et du nom
    generateUsername(firstname, lastname) {
        let baseUsername = (firstname.toLowerCase() + '_' + lastname.toLowerCase())
            .replace(/\s+/g, '_')
            .replace(/[^\w_]/g, '');
        
        let username = baseUsername;
        let counter = 1;

        // Vérifier si ce nom d'utilisateur existe déjà et ajouter un numéro si nécessaire
        while (this.users.find(u => u.username === username)) {
            username = baseUsername + counter;
            counter++;
        }

        return username;
    }

    // Gestion de l'authentification Google
    handleGoogleAuth(mode) {
        // Simulation de la connexion Google
        // Dans un vrai projet, vous utiliseriez Google Sign-In SDK
        const firstnames = ['Jean', 'Marie', 'Pierre', 'Sophie', 'Luc', 'Anne', 'Paul', 'Isabelle'];
        const lastnames = ['Martin', 'Bernard', 'Dupont', 'Dubois', 'Lefevre', 'Michel', 'Garcia', 'David'];
        
        const firstname = firstnames[Math.floor(Math.random() * firstnames.length)];
        const lastname = lastnames[Math.floor(Math.random() * lastnames.length)];
        const role = mode === 'signup' ? (Math.random() > 0.5 ? 'student' : 'professor') : 'student';
        
        const mockGoogleUser = {
            id: 'google_' + Date.now(),
            username: this.generateUsername(firstname, lastname),
            firstname: firstname,
            lastname: lastname,
            email: 'user' + Math.random().toString(36).substr(2, 5) + '@gmail.com',
            role: role,
            provider: 'google'
        };

        // Vérifier si l'utilisateur existe déjà
        let existingUser = this.users.find(u => u.email === mockGoogleUser.email);
        
        if (!existingUser) {
            this.users.push({
                ...mockGoogleUser,
                createdAt: new Date().toISOString()
            });
            this.saveUsers();
        }

        this.loginUser(mockGoogleUser);
        this.showAlert(`Bienvenue ${mockGoogleUser.firstname} ${mockGoogleUser.lastname}!`, 'success');
    }

    // Hash simple du mot de passe (NE PAS UTILISER EN PRODUCTION)
    hashPassword(password) {
        let hash = 0;
        for (let i = 0; i < password.length; i++) {
            const char = password.charCodeAt(i);
            hash = ((hash << 5) - hash) + char;
            hash = hash & hash;
        }
        return hash.toString();
    }

    // Vérifier le mot de passe
    verifyPassword(password, hash) {
        return this.hashPassword(password) === hash;
    }

    // Connecter l'utilisateur
    loginUser(userInfo) {
        this.currentUser = userInfo;
        this.saveCurrentUser();
        
        // Redirection après 1.5 secondes
        setTimeout(() => {
            window.location.href = 'index.html';
        }, 1500);
    }

    // Afficher les alertes
    showAlert(message, type = 'info') {
        const alertEl = document.getElementById('alertMessage');
        alertEl.textContent = message;
        alertEl.className = `alert ${type}`;
        alertEl.style.display = 'flex';

        setTimeout(() => {
            alertEl.style.display = 'none';
        }, 5000);
    }

    // Sauvegarder les utilisateurs dans localStorage
    saveUsers() {
        localStorage.setItem('gerestages_users', JSON.stringify(this.users));
    }

    // Charger les utilisateurs depuis localStorage
    loadUsers() {
        const users = localStorage.getItem('gerestages_users');
        return users ? JSON.parse(users) : this.getDefaultUsers();
    }

    // Utilisateurs par défaut pour démonstration
    getDefaultUsers() {
        return [
            {
                id: 1,
                username: 'demo_dupont',
                firstname: 'Demo',
                lastname: 'Dupont',
                email: 'demo@example.com',
                role: 'student',
                password: this.hashPassword('Demo@123'),
                createdAt: new Date().toISOString(),
                provider: 'local'
            },
            {
                id: 2,
                username: 'prof_martin',
                firstname: 'Prof',
                lastname: 'Martin',
                email: 'prof@example.com',
                role: 'professor',
                password: this.hashPassword('Prof@123'),
                createdAt: new Date().toISOString(),
                provider: 'local'
            }
        ];
    }

    // Sauvegarder l'utilisateur connecté
    saveCurrentUser() {
        localStorage.setItem('gerestages_current_user', JSON.stringify(this.currentUser));
    }

    // Charger l'utilisateur connecté
    loadCurrentUser() {
        const user = localStorage.getItem('gerestages_current_user');
        return user ? JSON.parse(user) : null;
    }

    // Vérifier si un utilisateur est connecté
    checkUserSession() {
        if (this.currentUser) {
            // Rediriger vers la page d'accueil si déjà connecté
            window.location.href = 'index.html';
        }
    }
}

// Initialiser le gestionnaire d'authentification
const auth = new AuthManager();

// =====================================
// FONCTIONS UTILITAIRES GLOBALES
// =====================================

// Vérifier si l'utilisateur est connecté (pour les autres pages)
function isUserLoggedIn() {
    return localStorage.getItem('gerestages_current_user') !== null;
}

// Obtenir l'utilisateur connecté
function getCurrentUser() {
    const user = localStorage.getItem('gerestages_current_user');
    return user ? JSON.parse(user) : null;
}

// Déconnexion
function logout() {
    localStorage.removeItem('gerestages_current_user');
    window.location.href = 'auth.html';
}

// Rediriger vers la page de connexion si pas connecté
function requireLogin() {
    if (!isUserLoggedIn()) {
        window.location.href = 'auth.html';
    }
}
