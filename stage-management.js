// =============================================
// STAGE MANAGEMENT - Main Application Logic
// =============================================

class StageManager {
    constructor() {
        this.currentStage = null;
        this.init();
    }

    init() {
        console.log('🚀 Initialisation du gestionnaire de stages');
        this.setupEventListeners();
        this.loadCurrentStageData();
        this.updateProgressIndicator();
        this.displayCompanies();
    }

    setupEventListeners() {
        // Tab switching
        document.querySelectorAll('.tab-btn').forEach(btn => {
            btn.addEventListener('click', (e) => this.switchTab(e.target));
        });

        // Form submissions
        document.getElementById('companyForm')?.addEventListener('submit', (e) => this.handleCompanySubmit(e));
        document.getElementById('contactForm')?.addEventListener('submit', (e) => this.handleContactSubmit(e));
        document.getElementById('conventionForm')?.addEventListener('submit', (e) => this.handleConventionSubmit(e));

        // Action buttons
        document.getElementById('exportBtn')?.addEventListener('click', () => this.exportPDF());
        document.getElementById('deleteBtn')?.addEventListener('click', () => this.deleteAllStages());
    }

    switchTab(tabBtn) {
        // Remove active class from all tabs
        document.querySelectorAll('.tab-btn').forEach(btn => btn.classList.remove('active'));
        document.querySelectorAll('.tab-content').forEach(content => content.classList.remove('active'));

        // Add active class to clicked tab
        tabBtn.classList.add('active');
        const tabId = tabBtn.id || tabBtn.getAttribute('data-tab');
        const contentId = `${tabBtn.getAttribute('data-tab')}-content`;
        const content = document.getElementById(contentId);
        
        if (content) {
            content.classList.add('active');
            console.log(`✅ Onglet activé: ${contentId}`);
        }
    }

    handleCompanySubmit(e) {
        e.preventDefault();
        const form = e.target;
        
        const companyData = {
            nom: form.nom.value,
            adresse: form.adresse.value,
            coordonnees: form.coordonnees.value
        };

        if (Database.saveCompanyData(companyData)) {
            this.showToast('✅ Entreprise enregistrée avec succès', 'success');
            form.reset();
            this.loadCurrentStageData();
            this.updateProgressIndicator();
            this.displayCompanies();
            console.log('✅ Données entreprise sauvegardées:', companyData);
        } else {
            this.showToast('❌ Erreur lors de l\'enregistrement', 'error');
        }
    }

    handleContactSubmit(e) {
        e.preventDefault();
        const form = e.target;

        const contactData = {
            dateContact: form.dateContact.value,
            modeContact: form.modeContact.value,
            reponse: form.reponse.value,
            dateRelance: form.dateRelance.value || null,
            modeRelance: form.modeRelance.value || null
        };

        if (Database.addContact(contactData)) {
            this.showToast('📞 Contact ajouté avec succès', 'success');
            form.reset();
            this.loadCurrentStageData();
            this.updateProgressIndicator();
            console.log('✅ Contact enregistré:', contactData);
        } else {
            this.showToast('❌ Erreur lors de l\'ajout du contact', 'error');
        }
    }

    handleConventionSubmit(e) {
        e.preventDefault();
        const form = e.target;

        const conventionData = {
            dateEnvoyee: form.dateEnvoyee.value,
            dateSignee: form.dateSignee.value || null,
            statut: form.statut.value
        };

        if (Database.saveConventionData(conventionData)) {
            this.showToast('📄 Convention enregistrée avec succès', 'success');
            form.reset();
            this.loadCurrentStageData();
            this.updateProgressIndicator();
            console.log('✅ Convention enregistrée:', conventionData);

            // Afficher le bouton d'enregistrement du stage
            this.showCompleteStageButton();
        } else {
            this.showToast('❌ Erreur lors de l\'enregistrement', 'error');
        }
    }

    loadCurrentStageData() {
        const currentData = Database.getCurrentFormData();
        
        // Load company data
        if (currentData.company) {
            document.getElementById('companyName').value = currentData.company.nom || '';
            document.getElementById('companyAddress').value = currentData.company.adresse || '';
            document.getElementById('companyCoords').value = currentData.company.coordonnees || '';
        }

        // Load contacts
        if (currentData.contacts && currentData.contacts.length > 0) {
            this.updateContactsTable(currentData.contacts);
        }

        // Load convention data
        if (currentData.convention) {
            document.getElementById('dateEnvoyee').value = currentData.convention.dateEnvoyee || '';
            document.getElementById('dateSignee').value = currentData.convention.dateSignee || '';
            document.getElementById('statut').value = currentData.convention.statut || '';
        }
    }

    updateContactsTable(contacts) {
        const tbody = document.getElementById('contactTableBody');
        
        if (!contacts || contacts.length === 0) {
            tbody.innerHTML = '<tr style="text-align: center;"><td colspan="6" style="padding: 2rem; color: var(--text-light);">Aucun contact enregistré</td></tr>';
            return;
        }

        tbody.innerHTML = contacts.map(contact => `
            <tr>
                <td>${contact.dateContact || 'N/A'}</td>
                <td>${contact.modeContact || 'N/A'}</td>
                <td>${contact.reponse || 'N/A'}</td>
                <td>${contact.dateRelance || '-'}</td>
                <td>${contact.modeRelance || '-'}</td>
                <td>
                    <button class="btn btn-sm btn-danger" onclick="stageManager.deleteContact(${contact.id})">Supprimer</button>
                </td>
            </tr>
        `).join('');
    }

    deleteContact(contactId) {
        if (confirm('Êtes-vous sûr ?')) {
            if (Database.deleteContact(contactId)) {
                this.showToast('Contact supprimé', 'success');
                this.loadCurrentStageData();
                this.updateProgressIndicator();
            }
        }
    }

    updateProgressIndicator() {
        const currentData = Database.getCurrentFormData();

        // Company progress
        const companyProgress = document.getElementById('progressCompany');
        if (currentData.company) {
            companyProgress.classList.add('filled');
            companyProgress.querySelector('.progress-status').textContent = '✅ Complété';
        } else {
            companyProgress.classList.remove('filled');
            companyProgress.querySelector('.progress-status').textContent = 'En attente';
        }

        // Contact progress
        const contactProgress = document.getElementById('progressContact');
        if (currentData.contacts && currentData.contacts.length > 0) {
            contactProgress.classList.add('filled');
            contactProgress.querySelector('.progress-status').textContent = `${currentData.contacts.length} contact(s)`;
        } else {
            contactProgress.classList.remove('filled');
            contactProgress.querySelector('.progress-status').textContent = 'En attente';
        }

        // Convention progress
        const conventionProgress = document.getElementById('progressConvention');
        if (currentData.convention) {
            conventionProgress.classList.add('filled');
            conventionProgress.querySelector('.progress-status').textContent = '✅ Complété';
        } else {
            conventionProgress.classList.remove('filled');
            conventionProgress.querySelector('.progress-status').textContent = 'En attente';
        }
    }

    resetForm() {
        Database.resetCurrentForm();
        document.getElementById('companyForm').reset();
        document.getElementById('contactForm').reset();
        document.getElementById('conventionForm').reset();
        this.loadCurrentStageData();
        this.updateProgressIndicator();
        this.hideCompleteStageButton();
        this.showToast('📝 Formulaire réinitialisé pour nouveau stage', 'info');
    }

    showCompleteStageButton() {
        const currentData = Database.getCurrentFormData();
        
        // Vérifier que tous les éléments sont complétés
        if (!currentData.company || !currentData.convention) {
            console.warn('⚠️ Éléments insuffisants');
            return;
        }

        // Créer ou récupérer la boîte d'action
        let actionBox = document.getElementById('completeStageBox');
        if (!actionBox) {
            actionBox = document.createElement('div');
            actionBox.id = 'completeStageBox';
            actionBox.style.cssText = `
                position: fixed;
                top: 80px;
                right: 20px;
                background: linear-gradient(135deg, var(--success) 0%, #059669 100%);
                color: white;
                padding: 1.5rem;
                border-radius: 0.75rem;
                box-shadow: 0 10px 30px rgba(16, 185, 129, 0.3);
                z-index: 2000;
                max-width: 350px;
                animation: slideInRight 0.4s cubic-bezier(0.34, 1.56, 0.64, 1);
            `;
            
            actionBox.innerHTML = `
                <div style="margin-bottom: 1rem;">
                    <p style="font-weight: 700; margin-bottom: 0.5rem; font-size: 1.1rem;">
                        ✓ Stage Prêt à Enregistrer!
                    </p>
                    <p style="font-size: 0.9rem; opacity: 0.95; margin: 0;">
                        Tous les éléments sont complétés
                    </p>
                </div>
                <button id="finalSaveBtn" style="
                    width: 100%;
                    padding: 0.75rem;
                    background: rgba(255, 255, 255, 0.2);
                    color: white;
                    border: 2px solid white;
                    border-radius: 0.5rem;
                    font-weight: 700;
                    cursor: pointer;
                    transition: all 0.3s ease;
                    font-size: 0.95rem;
                ">
                    💾 Enregistrer le Stage
                </button>
                <button id="cancelSaveBtn" style="
                    width: 100%;
                    padding: 0.5rem;
                    background: none;
                    color: white;
                    border: none;
                    border-radius: 0.5rem;
                    font-weight: 600;
                    cursor: pointer;
                    font-size: 0.85rem;
                    margin-top: 0.5rem;
                    opacity: 0.8;
                ">
                    Annuler
                </button>
            `;
            
            document.body.appendChild(actionBox);

            // Event listeners
            document.getElementById('finalSaveBtn').addEventListener('click', () => {
                this.completeCurrentStage(actionBox);
            });

            document.getElementById('cancelSaveBtn').addEventListener('click', () => {
                this.hideCompleteStageButton();
            });
        }
    }

    hideCompleteStageButton() {
        const actionBox = document.getElementById('completeStageBox');
        if (actionBox) {
            actionBox.style.animation = 'slideInRight 0.4s cubic-bezier(0.34, 1.56, 0.64, 1) reverse';
            setTimeout(() => {
                actionBox.remove();
            }, 400);
        }
    }

    completeCurrentStage(actionBox) {
        console.log('🎯 Tentative d\'enregistrement du stage...');
        
        if (Database.completeStage()) {
            console.log('✅ Stage enregistré avec succès dans la BD');
            
            // Vérifier que les données sont bien sauvegardées
            const db = Database.getDB();
            console.log('📊 BD après enregistrement:', db);
            console.log('📊 Nombre total de stages:', db.stages.length);
            
            this.showToast('🎉 Stage enregistré avec succès! Il apparaîtra dans "Données des Stages".', 'success');
            
            // Masquer la boîte d'action
            if (actionBox) {
                actionBox.style.animation = 'slideInRight 0.4s cubic-bezier(0.34, 1.56, 0.64, 1) reverse';
                setTimeout(() => {
                    actionBox.remove();
                }, 400);
            }

            // Réinitialiser après un délai
            setTimeout(() => {
                this.resetForm();
                
                // Afficher un lien vers la page données
                this.showToast('📊 Aller à "Données des Stages" pour voir votre stage', 'info');
            }, 1000);
        } else {
            console.error('❌ Erreur lors de l\'enregistrement du stage');
            const db = Database.getDB();
            const currentData = Database.getCurrentFormData();
            console.error('Données actuelles:', currentData);
            
            this.showToast('❌ Erreur: Assurez-vous d\'avoir rempli Entreprise ET Convention', 'error');
        }
    }

    exportPDF() {
        const stages = Database.getAllStages();
        
        if (stages.length === 0) {
            this.showToast('❌ Aucun stage à exporter', 'error');
            return;
        }

        console.log(`📥 Export de ${stages.length} stage(s) en PDF`);

        // Create HTML for PDF
        let htmlContent = `
            <div style="font-family: Arial, sans-serif; color: #333; padding: 20px;">
                <h1 style="text-align: center; color: #2563eb; border-bottom: 3px solid #2563eb; padding-bottom: 10px;">
                    📋 Rapport Complet des Stages
                </h1>
                <p style="text-align: center; color: #666; margin-bottom: 30px;">
                    Exporté le: ${new Date().toLocaleDateString('fr-FR')} à ${new Date().toLocaleTimeString('fr-FR')}
                </p>
        `;

        // Add each stage
        stages.forEach((stage, index) => {
            htmlContent += `
                <div style="page-break-after: always; margin-bottom: 30px; border: 1px solid #ddd; padding: 20px; border-radius: 8px;">
                    <h2 style="color: #2563eb; border-bottom: 2px solid #2563eb; padding-bottom: 10px;">
                        Stage #${index + 1}: ${stage.company.nom}
                    </h2>

                    <h3 style="color: #1e293b; margin-top: 20px; margin-bottom: 10px;">🏢 Information Entreprise</h3>
                    <table style="width: 100%; border-collapse: collapse; margin-bottom: 20px;">
                        <tr style="background: #f8fafc;">
                            <td style="padding: 8px; border: 1px solid #e2e8f0; font-weight: bold;">Nom:</td>
                            <td style="padding: 8px; border: 1px solid #e2e8f0;">${stage.company.nom}</td>
                        </tr>
                        <tr>
                            <td style="padding: 8px; border: 1px solid #e2e8f0; font-weight: bold;">Adresse:</td>
                            <td style="padding: 8px; border: 1px solid #e2e8f0;">${stage.company.adresse}</td>
                        </tr>
                        <tr style="background: #f8fafc;">
                            <td style="padding: 8px; border: 1px solid #e2e8f0; font-weight: bold;">Coordonnées:</td>
                            <td style="padding: 8px; border: 1px solid #e2e8f0;">${stage.company.coordonnees}</td>
                        </tr>
                    </table>

                    ${stage.contacts && stage.contacts.length > 0 ? `
                        <h3 style="color: #1e293b; margin-top: 20px; margin-bottom: 10px;">📞 Historique Contact</h3>
                        <table style="width: 100%; border-collapse: collapse; margin-bottom: 20px;">
                            <thead style="background: #2563eb; color: white;">
                                <tr>
                                    <th style="padding: 8px; border: 1px solid #e2e8f0;">Date Contact</th>
                                    <th style="padding: 8px; border: 1px solid #e2e8f0;">Mode</th>
                                    <th style="padding: 8px; border: 1px solid #e2e8f0;">Réponse</th>
                                    <th style="padding: 8px; border: 1px solid #e2e8f0;">Date Relance</th>
                                    <th style="padding: 8px; border: 1px solid #e2e8f0;">Mode Relance</th>
                                </tr>
                            </thead>
                            <tbody>
                                ${stage.contacts.map((c, i) => `
                                    <tr style="background: ${i % 2 === 0 ? '#fff' : '#f8fafc'};">
                                        <td style="padding: 8px; border: 1px solid #e2e8f0;">${c.dateContact}</td>
                                        <td style="padding: 8px; border: 1px solid #e2e8f0;">${c.modeContact}</td>
                                        <td style="padding: 8px; border: 1px solid #e2e8f0;">${c.reponse}</td>
                                        <td style="padding: 8px; border: 1px solid #e2e8f0;">${c.dateRelance || '-'}</td>
                                        <td style="padding: 8px; border: 1px solid #e2e8f0;">${c.modeRelance || '-'}</td>
                                    </tr>
                                `).join('')}
                            </tbody>
                        </table>
                    ` : ''}

                    <h3 style="color: #1e293b; margin-top: 20px; margin-bottom: 10px;">📄 Convention</h3>
                    <table style="width: 100%; border-collapse: collapse;">
                        <tr style="background: #f8fafc;">
                            <td style="padding: 8px; border: 1px solid #e2e8f0; font-weight: bold;">Date Envoyée:</td>
                            <td style="padding: 8px; border: 1px solid #e2e8f0;">${stage.convention.dateEnvoyee}</td>
                        </tr>
                        <tr>
                            <td style="padding: 8px; border: 1px solid #e2e8f0; font-weight: bold;">Date Signée:</td>
                            <td style="padding: 8px; border: 1px solid #e2e8f0;">${stage.convention.dateSignee || '-'}</td>
                        </tr>
                        <tr style="background: #f8fafc;">
                            <td style="padding: 8px; border: 1px solid #e2e8f0; font-weight: bold;">Statut:</td>
                            <td style="padding: 8px; border: 1px solid #e2e8f0; font-weight: bold; color: ${
                                stage.convention.statut === 'Signée' || stage.convention.statut === 'Validée' ? '#10b981' : '#f59e0b'
                            };">${stage.convention.statut}</td>
                        </tr>
                    </table>
                </div>
            `;
        });

        htmlContent += '</div>';

        // Create element for html2pdf
        const element = document.createElement('div');
        element.innerHTML = htmlContent;

        // Use html2pdf if available, otherwise show alert
        if (typeof html2pdf !== 'undefined') {
            const opt = {
                margin: 10,
                filename: `rapport_stages_${new Date().toISOString().split('T')[0]}.pdf`,
                image: { type: 'jpeg', quality: 0.98 },
                html2canvas: { scale: 2 },
                jsPDF: { orientation: 'portrait', unit: 'mm', format: 'a4' }
            };

            html2pdf().set(opt).from(element).save().then(() => {
                this.showToast('✅ PDF exporté avec succès', 'success');
                console.log('✅ PDF généré');
            }).catch(err => {
                console.error('❌ Erreur PDF:', err);
                this.showToast('❌ Erreur lors de l\'export PDF', 'error');
            });
        } else {
            this.showToast('⚠️ Bibliothèque PDF non disponible', 'info');
            console.log('Contenu PDF prêt (utilisez html2pdf pour générer le PDF)');
        }
    }

    displayCompanies() {
        const db = Database.getDB();
        const stages = db.stages || [];
        const companiesList = document.getElementById('companiesList');
        
        if (!companiesList) return;
        
        if (stages.length === 0) {
            companiesList.innerHTML = '<p style="color: var(--text-secondary); text-align: center;">Aucune entreprise enregistrée</p>';
            return;
        }
        
        let html = '';
        stages.forEach((stage, index) => {
            const company = stage.company;
            html += `
                <div style="border-left: 4px solid var(--primary); padding: 1.5rem; background: var(--bg-light); border-radius: 0.5rem;">
                    <div style="display: grid; gap: 1rem;">
                        <div>
                            <p style="font-size: 0.875rem; color: var(--text-secondary); font-weight: 600; text-transform: uppercase; margin-bottom: 0.25rem;">Entreprise ${index + 1}</p>
                            <p style="font-weight: 700; font-size: 1.1rem; color: var(--text-primary);">${company.nom}</p>
                        </div>
                        <div>
                            <p style="font-size: 0.875rem; color: var(--text-secondary);">📍 ${company.adresse}</p>
                        </div>
                        <div>
                            <p style="font-size: 0.875rem; color: var(--text-secondary);">📞 ${company.coordonnees}</p>
                        </div>
                    </div>
                </div>
            `;
        });
        
        companiesList.innerHTML = html;
        console.log(`✅ ${stages.length} entreprise(s) affichée(s)`);
    }

    deleteAllStages() {
        if (confirm('⚠️ Êtes-vous sûr ? Cela supprimera TOUS les stages. Cette action est irréversible !')) {
            if (Database.deleteAllStages()) {
                this.showToast('🗑️ Tous les stages supprimés', 'success');
                this.resetForm();
                this.displayCompanies();
                setTimeout(() => location.reload(), 1000);
            }
        }
    }

    showToast(message, type = 'info') {
        const container = document.getElementById('toastContainer');
        const toast = document.createElement('div');
        toast.className = `toast ${type}`;
        
        // Créer le contenu du toast avec structure
        const content = document.createElement('div');
        content.className = 'toast-content';
        const text = document.createElement('p');
        text.className = 'toast-text';
        text.textContent = message;
        content.appendChild(text);
        
        toast.appendChild(content);
        container.appendChild(toast);
        
        // Supprimer automatiquement après 4 secondes
        setTimeout(() => {
            toast.style.animation = 'slideInRight 0.4s cubic-bezier(0.34, 1.56, 0.64, 1) reverse';
            setTimeout(() => {
                toast.remove();
            }, 400);
        }, 4000);
    }
}

// Initialize on page load
let stageManager;
document.addEventListener('DOMContentLoaded', () => {
    console.log('🎯 Page Stage.html chargée');
    Database.init();
    stageManager = new StageManager();
});
