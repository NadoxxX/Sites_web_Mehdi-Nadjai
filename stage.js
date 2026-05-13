// ==================== TOAST NOTIFICATIONS ====================
function showToast(message, type = 'success', action = null) {
    let container = document.getElementById('toastContainer');
    if (!container) {
        container = document.createElement('div');
        container.id = 'toastContainer';
        container.className = 'toast-container';
        document.body.appendChild(container);
    }

    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    
    let actionHTML = '';
    if (action) {
        actionHTML = `<div class="toast-link" onclick="${action}">Voir les données →</div>`;
    }
    
    toast.innerHTML = `
        <div class="toast-icon">${type === 'success' ? '✅' : '❌'}</div>
        <div class="toast-content">
            <div class="toast-text">${message}</div>
            ${actionHTML}
        </div>
        <button class="toast-close" onclick="this.parentElement.remove()">✕</button>
    `;
    
    container.appendChild(toast);
    
    setTimeout(() => {
        if (toast.parentElement) {
            toast.remove();
        }
    }, 5000);
}

// ==================== MENU ONGLETS ====================
function initTabs() {
    const tabButtons = document.querySelectorAll('.tab-btn');
    const sections = document.querySelectorAll('section');

    // Afficher la première section par défaut
    if (sections.length > 0) {
        sections.forEach(section => section.classList.remove('active'));
        sections[0].classList.add('active');
        tabButtons.forEach(btn => btn.classList.remove('active'));
        tabButtons[0].classList.add('active');
    }

    // Ajouter les event listeners
    tabButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            const tabName = btn.getAttribute('data-tab');
            const targetSection = document.getElementById(tabName);

            if (targetSection) {
                // Masquer toutes les sections
                sections.forEach(section => {
                    section.classList.remove('active');
                });

                // Supprimer la classe active de tous les boutons
                tabButtons.forEach(button => {
                    button.classList.remove('active');
                });

                // Afficher la section ciblée et mettre le bouton en actif
                targetSection.classList.add('active');
                btn.classList.add('active');
            }
        });
    });
}

// ==================== PROGRESS INDICATOR ====================
function updateProgressIndicator() {
    const formData = Database.getCurrentFormData();
    
    const progressCompany = document.getElementById('progressCompany');
    const progressContact = document.getElementById('progressContact');
    const progressConvention = document.getElementById('progressConvention');

    if (progressCompany) {
        if (formData.company) {
            progressCompany.style.borderLeftColor = '#16a34a';
            progressCompany.style.background = '#d1fae5';
            progressCompany.querySelector('span').textContent = '🏢 Entreprise ✓';
            progressCompany.querySelector('div').textContent = '✅ Complétée';
            progressCompany.querySelector('div').style.color = '#16a34a';
        } else {
            progressCompany.style.borderLeftColor = '#999';
            progressCompany.style.background = '#f5f5f5';
            progressCompany.querySelector('span').textContent = '🏢 Entreprise';
            progressCompany.querySelector('div').textContent = 'En attente';
            progressCompany.querySelector('div').style.color = '#999';
        }
    }

    if (progressContact) {
        if (formData.contacts.length > 0) {
            progressContact.style.borderLeftColor = '#16a34a';
            progressContact.style.background = '#d1fae5';
            progressContact.querySelector('span').textContent = `📞 Contact ✓ (${formData.contacts.length})`;
            progressContact.querySelector('div').textContent = '✅ Complété';
            progressContact.querySelector('div').style.color = '#16a34a';
        } else {
            progressContact.style.borderLeftColor = '#999';
            progressContact.style.background = '#f5f5f5';
            progressContact.querySelector('span').textContent = '📞 Contact';
            progressContact.querySelector('div').textContent = 'En attente';
            progressContact.querySelector('div').style.color = '#999';
        }
    }

    if (progressConvention) {
        if (formData.convention) {
            progressConvention.style.borderLeftColor = '#16a34a';
            progressConvention.style.background = '#d1fae5';
            progressConvention.querySelector('span').textContent = '📄 Convention ✓';
            progressConvention.querySelector('div').textContent = '✅ Complétée';
            progressConvention.querySelector('div').style.color = '#16a34a';
        } else {
            progressConvention.style.borderLeftColor = '#999';
            progressConvention.style.background = '#f5f5f5';
            progressConvention.querySelector('span').textContent = '📄 Convention';
            progressConvention.querySelector('div').textContent = 'En attente';
            progressConvention.querySelector('div').style.color = '#999';
        }
    }
}

// ==================== VALIDATION ERROR POPUP ====================
function showValidationError(missingElements) {
    let errorModal = document.getElementById('validationErrorModal');
    
    if (!errorModal) {
        errorModal = document.createElement('div');
        errorModal.id = 'validationErrorModal';
        errorModal.style.cssText = `
            position: fixed;
            top: 0;
            left: 0;
            width: 100%;
            height: 100%;
            background: rgba(0, 0, 0, 0.7);
            display: flex;
            justify-content: center;
            align-items: center;
            z-index: 2000;
            animation: fadeIn 0.3s ease-out;
        `;
        document.body.appendChild(errorModal);
    }

    // Séparer les titre x des éléments manquants
    const title = missingElements.find(el => el.includes('TOUS') || el.includes('Champs'));
    const items = missingElements.filter(el => !el.includes('TOUS') && !el.includes('Champs'));

    const itemsList = items.map(item => `
        <li style="color: #991b1b; padding: 8px 0; font-weight: 600; display: flex; align-items: center; gap: 10px;">
            <span style="color: #dc2626; font-size: 1.2em;">●</span>
            ${item}
        </li>
    `).join('');

    errorModal.innerHTML = `
        <div style="
            background: white;
            border-radius: 8px;
            padding: 40px;
            max-width: 500px;
            width: 90%;
            text-align: center;
            box-shadow: 0 10px 40px rgba(0, 0, 0, 0.3);
            animation: slideUp 0.4s ease-out;
            border-top: 5px solid #dc2626;
        ">
            <div style="font-size: 3em; margin-bottom: 20px;">❌</div>
            <h1 style="color: #dc2626; font-size: 1.8em; margin-bottom: 15px; font-weight: 800;">Champs Manquants</h1>
            <p style="color: #333; font-size: 1.1em; margin-bottom: 25px; line-height: 1.6; font-weight: 500;">
                Veuillez remplir complètement tous les éléments:
            </p>
            <div style="background: #fee2e2; border-left: 4px solid #dc2626; border-radius: 6px; padding: 20px; text-align: left; margin-bottom: 25px;">
                <ul style="list-style: none; padding: 0; margin: 0;">
                    ${itemsList}
                </ul>
            </div>
            <button onclick="document.getElementById('validationErrorModal').style.display='none';" style="
                background: #dc2626;
                color: white;
                border: none;
                padding: 12px 40px;
                border-radius: 6px;
                font-size: 1em;
                font-weight: 700;
                cursor: pointer;
                transition: all 0.3s ease;
                box-shadow: 0 4px 12px rgba(220, 38, 38, 0.3);
            " onmouseover="this.style.background='#991b1b'; this.style.transform='translateY(-2px)'; this.style.boxShadow='0 6px 20px rgba(220, 38, 38, 0.4)';" onmouseout="this.style.background='#dc2626'; this.style.transform='translateY(0)';">
                D'accord
            </button>
        </div>
    `;
    
    errorModal.style.display = 'flex';
}

// ==================== DATABASE FUNCTIONS ====================

const Database = {
    // Initialize storage - NEW STRUCTURE: stages avec tous les éléments liés
    init() {
        if (!localStorage.getItem('stages_db')) {
            localStorage.setItem('stages_db', JSON.stringify({
                stages: [],
                currentFormData: {
                    company: null,
                    contacts: [],
                    convention: null
                }
            }));
        }
    },

    // Get database
    getDB() {
        return JSON.parse(localStorage.getItem('stages_db')) || { 
            stages: [], 
            currentFormData: { company: null, contacts: [], convention: null } 
        };
    },

    // Save database
    saveDB(db) {
        localStorage.setItem('stages_db', JSON.stringify(db));
    },

    // Get current form data being filled
    getCurrentFormData() {
        const db = this.getDB();
        return db.currentFormData;
    },

    // Save company to current form
    saveCompanyToForm(company) {
        const db = this.getDB();
        company.id = company.id || Date.now();
        company.dateAdded = new Date().toISOString();
        db.currentFormData.company = company;
        this.saveDB(db);
        return company;
    },

    // Add contact to current form
    addContactToForm(contact) {
        const db = this.getDB();
        contact.id = contact.id || Date.now();
        db.currentFormData.contacts.push(contact);
        this.saveDB(db);
        return contact;
    },

    // Save convention to current form
    saveConventionToForm(convention) {
        const db = this.getDB();
        convention.id = convention.id || Date.now();
        convention.dateAdded = new Date().toISOString();
        db.currentFormData.convention = convention;
        this.saveDB(db);
        return convention;
    },

    // Check if form is complete (all elements filled)
    isFormComplete() {
        const formData = this.getCurrentFormData();
        return formData.company && 
               formData.contacts.length > 0 && 
               formData.convention;
    },

    // Get validation errors
    getValidationErrors() {
        const formData = this.getCurrentFormData();
        const errors = [];
        
        if (!formData.company) errors.push('❌ Entreprise non enregistrée');
        if (formData.contacts.length === 0) errors.push('❌ Au moins un contact doit être ajouté');
        if (!formData.convention) errors.push('❌ Convention non enregistrée');
        
        return errors;
    },

    // Save complete stage (when all elements are filled)
    saveCompleteStage() {
        const db = this.getDB();
        const formData = db.currentFormData;

        if (!this.isFormComplete()) {
            return { success: false, errors: this.getValidationErrors() };
        }

        const stage = {
            id: Date.now(),
            company: formData.company,
            contacts: formData.contacts,
            convention: formData.convention,
            dateSaved: new Date().toISOString()
        };

        db.stages.push(stage);
        // Réinitialiser le formulaire en cours
        db.currentFormData = {
            company: null,
            contacts: [],
            convention: null
        };
        this.saveDB(db);
        return { success: true, stage };
    },

    // Get all completed stages
    getAllStages() {
        return this.getDB().stages;
    },

    // Delete stage
    deleteStage(id) {
        const db = this.getDB();
        db.stages = db.stages.filter(s => s.id !== id);
        this.saveDB(db);
    },

    // Clear all data
    clearAll() {
        localStorage.removeItem('stages_db');
        this.init();
    }
};

// ==================== MAIN APPLICATION ====================
document.addEventListener('DOMContentLoaded', function() {
    console.log('🚀 DOMContentLoaded - Application starting');
    
    // Initialize database
    Database.init();
    initTabs();
    updateProgressIndicator();

    const searchForm = document.getElementById('searchForm');
    const companyForm = document.getElementById('companyForm');
    const contactForm = document.getElementById('contactForm');
    const conventionForm = document.getElementById('conventionForm');

    console.log('📋 Formulaires trouvés:', {
        searchForm: !!searchForm,
        companyForm: !!companyForm,
        contactForm: !!contactForm,
        conventionForm: !!conventionForm
    });

    // Mock database of internships
    const internships = [
        { id: 1, domain: 'Informatique', company: 'TechCorp', city: 'Paris' },
        { id: 2, domain: 'Marketing', company: 'MarketingPro', city: 'Lyon' },
        { id: 3, domain: 'Finance', company: 'FinanceBank', city: 'Toulouse' },
        { id: 4, domain: 'RH', company: 'HRConsult', city: 'Bordeaux' }
    ];

    // Load saved data on page load
    loadAllData();

    // Search Form Handler
    if (searchForm) {
        searchForm.addEventListener('submit', function(e) {
            e.preventDefault();
            const searchInput = this.querySelector('input[type="text"]').value.toLowerCase();
            
            const results = internships.filter(stage => 
                stage.domain.toLowerCase().includes(searchInput) ||
                stage.company.toLowerCase().includes(searchInput)
            );

            if (results.length === 0) {
                showErrorPage(searchInput);
            } else {
                hideErrorPage();
                console.log('Résultats trouvés:', results);
            }
            
            this.querySelector('input[type="text"]').value = '';
        });
    }

    // Company Form Handler
    if (companyForm) {
        companyForm.addEventListener('submit', function(e) {
            e.preventDefault();
            
            const formData = new FormData(this);
            const company = {
                nom: formData.get('nom'),
                adresse: formData.get('adresse'),
                coordonnees: formData.get('coordonnees')
            };

            // Vérifier que tous les champs sont remplis
            const missing = [];
            if (!company.nom) missing.push('Nom Entreprise');
            if (!company.adresse) missing.push('Adresse');
            if (!company.coordonnees) missing.push('Coordonnées');

            if (missing.length > 0) {
                showValidationError(missing);
                return;
            }

            console.log('Entreprise à enregistrer:', company);
            Database.saveCompanyToForm(company);
            showToast('✅ Entreprise enregistrée avec succès!', 'success');
            this.reset();
            loadAllData();
        });
    }

    // Contact Form Handler
    if (contactForm) {
        contactForm.addEventListener('submit', function(e) {
            e.preventDefault();
            
            const formData = new FormData(this);
            const contact = {
                dateContact: formData.get('dateContact'),
                modeContact: formData.get('modeContact'),
                reponse: formData.get('reponse'),
                dateRelance: formData.get('dateRelance') || '',
                modeRelance: formData.get('modeRelance') || ''
            };

            // Vérifier que tous les champs REQUIS sont remplis
            const missing = [];
            if (!contact.dateContact) missing.push('Date Contact');
            if (!contact.modeContact) missing.push('Mode Contact');
            if (!contact.reponse) missing.push('Réponse');

            if (missing.length > 0) {
                showValidationError(missing);
                return;
            }

            console.log('Contact à enregistrer:', contact);
            Database.addContactToForm(contact);
            showToast('✅ Contact ajouté avec succès!', 'success');
            this.reset();
            loadAllData();
        });
    }

    // Convention Form Handler
    if (conventionForm) {
        conventionForm.addEventListener('submit', function(e) {
            e.preventDefault();
            
            const currentData = Database.getCurrentFormData();
            const formData = new FormData(this);
            
            const convention = {
                dateEnvoyee: formData.get('dateEnvoyee'),
                dateSignee: formData.get('dateSignee') || '',
                statut: formData.get('statut')
            };

            // Vérifier TOUS les éléments requis
            const missing = [];
            
            if (!currentData.company) {
                missing.push('🏢 Entreprise');
            }
            
            if (currentData.contacts.length === 0) {
                missing.push('📞 Au moins un contact');
            }
            
            if (!convention.dateEnvoyee) {
                missing.push('📄 Date Convention Envoyée');
            }
            
            if (!convention.statut) {
                missing.push('📄 Statut Convention');
            }

            // Si quelque chose manque, afficher l'erreur
            if (missing.length > 0) {
                showValidationError(missing);
                return;
            }

            // Tous les éléments sont remplis, enregistrer
            console.log('Convention à enregistrer:', convention);
            Database.saveConventionToForm(convention);
            
            // Validate and save complete stage
            const result = Database.saveCompleteStage();
            
            if (result.success) {
                showToast('✅ Stage complètement enregistré! Tous les éléments sont liés.', 'success', "window.location.href='donnees.html'");
                this.reset();
                // Reset other forms
                if (companyForm) companyForm.reset();
                if (contactForm) contactForm.reset();
                loadAllData();
            } else {
                showValidationError(result.errors || ['Erreur lors de l\'enregistrement']);
            }
        });
    }

    // Load all saved data
    function loadAllData() {
        updateProgressIndicator();
        loadContacts();
    }

    // DEBUG: Fonction pour vérifier les données sauvegardées
    function debugShowDB() {
        const db = Database.getDB();
        console.log('========== DEBUG BASE DE DONNÉES ==========');
        console.log('Stages complètement enregistrés:', db.stages || []);
        console.log('Données actuelles du formulaire:', db.currentFormData);
        console.log('localStorage brut:', localStorage.getItem('stages_db'));
        console.log('==========================================');
        return db;
    }

    // Rendre la fonction de debug accessible globalement
    window.debugShowDB = debugShowDB;

    // Load contacts from database
    function loadContacts() {
        const tableBody = document.getElementById('contactTable');
        if (!tableBody) return; // Sortir si la table n'existe pas (page donnees.html)
        
        tableBody.innerHTML = '';
        
        const contacts = Database.getCurrentFormData().contacts;
        contacts.forEach(contact => {
            const newRow = tableBody.insertRow();
            newRow.innerHTML = `
                <td>${contact.dateContact}</td>
                <td>${contact.modeContact}</td>
                <td>${contact.reponse}</td>
                <td>${contact.dateRelance || '-'}</td>
                <td>${contact.modeRelance || '-'}</td>
            `;
        });
    }

    function showErrorPage(searchTerm) {
        let errorPage = document.getElementById('errorPage');
        
        if (!errorPage) {
            errorPage = document.createElement('div');
            errorPage.id = 'errorPage';
            errorPage.className = 'error-page';
            document.body.appendChild(errorPage);
        }

        errorPage.innerHTML = `
            <div class="error-container">
                <div class="error-content">
                    <div class="error-icon">❌</div>
                    <h1>Aucun résultat trouvé</h1>
                    <p>Désolé, aucun stage ne correspond à votre recherche: "<strong>${searchTerm}</strong>"</p>
                    <div class="error-suggestions">
                        <h3>Suggestions:</h3>
                        <ul>
                            <li>Vérifiez l'orthographe de votre recherche</li>
                            <li>Essayez avec des mots-clés différents</li>
                            <li>Consultez la liste complète des stages disponibles</li>
                        </ul>
                    </div>
                    <button class="error-close-btn" onclick="document.getElementById('errorPage').style.display='none'">Retour à la recherche</button>
                </div>
            </div>
        `;
        errorPage.style.display = 'flex';
    }

    function hideErrorPage() {
        const errorPage = document.getElementById('errorPage');
        if (errorPage) {
            errorPage.style.display = 'none';
        }
    }

    // Console commands for database management
    console.log('%c=== COMMANDS DISPONIBLES ===', 'color: blue; font-weight: bold; font-size: 14px;');
    console.log('%cDatabase.getCompanies() - Voir toutes les entreprises', 'color: green;');
    console.log('%cDatabase.getContacts() - Voir tous les contacts', 'color: green;');
    console.log('%cDatabase.getConventions() - Voir toutes les conventions', 'color: green;');
    console.log('%cDatabase.clearAll() - Effacer toutes les données', 'color: red; font-weight: bold;');
    console.log('%cOuvrez la console pour gérer les données (F12 ou Ctrl+Shift+I)', 'color: orange;');
});
