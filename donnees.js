// =============================================
// DONNÉES PAGE - Data Display and Export
// =============================================

class DataManager {
    constructor() {
        this.init();
    }

    init() {
        console.log('📊 Initialisation de la page données');
        this.setupEventListeners();
        this.loadAllStages();
    }

    setupEventListeners() {
        // Tab switching
        document.querySelectorAll('.tab-btn').forEach(btn => {
            btn.addEventListener('click', (e) => this.switchTab(e.target));
        });

        // Action buttons
        document.getElementById('exportBtn')?.addEventListener('click', () => this.exportPDF());
        document.getElementById('deleteBtn')?.addEventListener('click', () => this.deleteAllStages());
    }

    switchTab(tabBtn) {
        // Remove active class from all
        document.querySelectorAll('.tab-btn').forEach(btn => btn.classList.remove('active'));
        document.querySelectorAll('.tab-content').forEach(content => content.classList.remove('active'));

        // Add active class to clicked
        tabBtn.classList.add('active');
        const tabId = `${tabBtn.getAttribute('data-tab')}-content`;
        document.getElementById(tabId)?.classList.add('active');
    }

    loadAllStages() {
        const db = Database.getDB();
        const stages = db.stages || [];

        console.log('📊 Chargement...');
        console.log('Base de données complète:', db);
        console.log(`📊 Nombre de stages: ${stages.length}`);

        if (stages.length === 0) {
            console.warn('⚠️ Aucun stage enregistré');
            document.getElementById('statusIndicator').style.display = 'none';
            this.displayEmpty();
            return;
        }

        // Show status indicator
        const statusIndicator = document.getElementById('statusIndicator');
        const stageCount = document.getElementById('stageCount');
        
        if (statusIndicator && stageCount) {
            statusIndicator.style.display = 'block';
            stageCount.textContent = stages.length;
            console.log(`✅ ${stages.length} stage(s) détecté(s)`);
        }

        // Build HTML for each section
        let htmlCompany = '';
        let htmlContacts = '';
        let htmlConvention = '';

        stages.forEach((stage, index) => {
            const company = stage.company;
            const contacts = stage.contacts || [];
            const convention = stage.convention;

            console.log(`📋 Affichage stage #${index + 1}:`, company.nom);

            // Company card
            htmlCompany += this.buildCompanyCard(company, index);

            // Contacts section
            if (contacts.length > 0) {
                htmlContacts += this.buildContactsCard(company, contacts, index);
            }

            // Convention section
            htmlConvention += this.buildConventionCard(company, convention, index);
        });

        document.getElementById('companyInfo').innerHTML = htmlCompany || '<p class="no-data">❌ Aucune entreprise</p>';
        document.getElementById('contactsInfo').innerHTML = htmlContacts || '<p class="no-data">❌ Aucun contact</p>';
        document.getElementById('conventionInfo').innerHTML = htmlConvention || '<p class="no-data">❌ Aucune convention</p>';
        
        console.log('✅ Données affichées avec succès');
    }

    buildCompanyCard(company, index) {
        return `
            <div style="background: var(--bg-secondary); border: 1px solid var(--border); border-radius: 0.75rem; padding: 1.5rem;">
                <h4 style="color: var(--primary); margin-bottom: 1rem; font-weight: 700;">
                    Stage #${index + 1}: ${company.nom}
                </h4>
                <div style="display: grid; gap: 0.75rem;">
                    <div>
                        <p style="color: var(--text-light); font-size: 0.875rem;">Nom Entreprise</p>
                        <p style="color: var(--text-primary); font-weight: 600;">${company.nom || 'N/A'}</p>
                    </div>
                    <div>
                        <p style="color: var(--text-light); font-size: 0.875rem;">Adresse</p>
                        <p style="color: var(--text-primary); font-weight: 600;">${company.adresse || 'N/A'}</p>
                    </div>
                    <div>
                        <p style="color: var(--text-light); font-size: 0.875rem;">Coordonnées</p>
                        <p style="color: var(--text-primary); font-weight: 600;">${company.coordonnees || 'N/A'}</p>
                    </div>
                </div>
            </div>
        `;
    }

    buildContactsCard(company, contacts, index) {
        const rows = contacts.map(contact => `
            <tr>
                <td style="padding: 0.75rem; border-bottom: 1px solid var(--border);">${contact.dateContact || 'N/A'}</td>
                <td style="padding: 0.75rem; border-bottom: 1px solid var(--border);">${contact.modeContact || 'N/A'}</td>
                <td style="padding: 0.75rem; border-bottom: 1px solid var(--border);">${contact.reponse || 'N/A'}</td>
                <td style="padding: 0.75rem; border-bottom: 1px solid var(--border);">${contact.dateRelance || '-'}</td>
                <td style="padding: 0.75rem; border-bottom: 1px solid var(--border);">${contact.modeRelance || '-'}</td>
            </tr>
        `).join('');

        return `
            <div style="background: var(--bg-secondary); border: 1px solid var(--border); border-radius: 0.75rem; padding: 1.5rem;">
                <h4 style="color: var(--primary); margin-bottom: 1rem; font-weight: 700;">
                    Stage #${index + 1}: ${company.nom} - Contacts
                </h4>
                <div style="overflow-x: auto;">
                    <table style="width: 100%; border-collapse: collapse; font-size: 0.9rem;">
                        <thead style="background: var(--bg-tertiary); border-bottom: 2px solid var(--border);">
                            <tr>
                                <th style="padding: 0.75rem; text-align: left; font-weight: 600;">Date Contact</th>
                                <th style="padding: 0.75rem; text-align: left; font-weight: 600;">Mode</th>
                                <th style="padding: 0.75rem; text-align: left; font-weight: 600;">Réponse</th>
                                <th style="padding: 0.75rem; text-align: left; font-weight: 600;">Date Relance</th>
                                <th style="padding: 0.75rem; text-align: left; font-weight: 600;">Mode Relance</th>
                            </tr>
                        </thead>
                        <tbody>
                            ${rows}
                        </tbody>
                    </table>
                </div>
            </div>
        `;
    }

    buildConventionCard(company, convention, index) {
        const statusColor = 
            convention.statut === 'Signée' || convention.statut === 'Validée' 
                ? 'var(--success)' 
                : 'var(--warning)';

        return `
            <div style="background: var(--bg-secondary); border: 1px solid var(--border); border-radius: 0.75rem; padding: 1.5rem;">
                <h4 style="color: var(--primary); margin-bottom: 1rem; font-weight: 700;">
                    Stage #${index + 1}: ${company.nom} - Convention
                </h4>
                <div style="display: grid; gap: 0.75rem;">
                    <div>
                        <p style="color: var(--text-light); font-size: 0.875rem;">Convention Initiale Envoyée</p>
                        <p style="color: var(--text-primary); font-weight: 600;">${convention.dateEnvoyee || 'N/A'}</p>
                    </div>
                    <div>
                        <p style="color: var(--text-light); font-size: 0.875rem;">Convention Signée Reçue</p>
                        <p style="color: var(--text-primary); font-weight: 600;">${convention.dateSignee || 'N/A'}</p>
                    </div>
                    <div>
                        <p style="color: var(--text-light); font-size: 0.875rem;">Statut</p>
                        <p style="color: ${statusColor}; font-weight: 700; font-size: 1.05rem;">${convention.statut || 'N/A'}</p>
                    </div>
                </div>
            </div>
        `;
    }

    displayEmpty() {
        document.getElementById('companyInfo').innerHTML = '<p class="no-data">❌ Aucune entreprise enregistrée</p>';
        document.getElementById('contactsInfo').innerHTML = '<p class="no-data">❌ Aucun contact enregistré</p>';
        document.getElementById('conventionInfo').innerHTML = '<p class="no-data">❌ Aucune convention enregistrée</p>';
    }

    exportPDF() {
        const stages = Database.getAllStages();

        if (stages.length === 0) {
            this.showToast('❌ Aucun stage à exporter', 'error');
            return;
        }

        console.log(`📥 Export de ${stages.length} stage(s) en PDF`);

        let htmlContent = `
            <div style="font-family: Arial, sans-serif; color: #333; padding: 20px;">
                <h1 style="text-align: center; color: #2563eb; border-bottom: 3px solid #2563eb; padding-bottom: 10px;">
                    📋 Rapport Complet des Stages
                </h1>
                <p style="text-align: center; color: #666; margin-bottom: 30px;">
                    Exporté le: ${new Date().toLocaleDateString('fr-FR')} à ${new Date().toLocaleTimeString('fr-FR')}
                </p>
        `;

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

        const element = document.createElement('div');
        element.innerHTML = htmlContent;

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
        }
    }

    deleteAllStages() {
        if (confirm('⚠️ Êtes-vous sûr ? Cela supprimera TOUS les stages. Cette action est irréversible !')) {
            if (Database.deleteAllStages()) {
                this.showToast('🗑️ Tous les stages supprimés', 'success');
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
        
        // Supprimer automatiquement après 4 secondes avec animation de sortie
        setTimeout(() => {
            toast.style.animation = 'slideInRight 0.4s cubic-bezier(0.34, 1.56, 0.64, 1) reverse';
            setTimeout(() => {
                toast.remove();
            }, 400);
        }, 4000);
    }
}

// Initialize on page load
let dataManager;
document.addEventListener('DOMContentLoaded', () => {
    console.log('🎯 Page donnees.html chargée');
    Database.init();
    dataManager = new DataManager();
});

