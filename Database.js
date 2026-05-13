// =============================================
// DATABASE MANAGEMENT - Local Storage System
// =============================================

const Database = {
    STORAGE_KEY: 'stages_db',
    
    /**
     * Initialise la base de données
     */
    init() {
        console.log('📊 Initialisation de la base de données');
        if (!localStorage.getItem(this.STORAGE_KEY)) {
            const defaultDB = {
                stages: [],
                currentFormData: {}
            };
            localStorage.setItem(this.STORAGE_KEY, JSON.stringify(defaultDB));
            console.log('✅ Base de données créée');
        } else {
            console.log('✅ Base de données trouvée');
        }
    },

    /**
     * Récupère la base de données complet
     */
    getDB() {
        try {
            const data = localStorage.getItem(this.STORAGE_KEY);
            return data ? JSON.parse(data) : { stages: [], currentFormData: {} };
        } catch (error) {
            console.error('❌ Erreur lors de la lecture de la BD:', error);
            return { stages: [], currentFormData: {} };
        }
    },

    /**
     * Sauvegarde la base de données
     */
    saveDB(db) {
        try {
            localStorage.setItem(this.STORAGE_KEY, JSON.stringify(db));
            console.log('✅ Base de données sauvegardée');
            return true;
        } catch (error) {
            console.error('❌ Erreur lors de la sauvegarde:', error);
            return false;
        }
    },

    /**
     * Ajoute ou met à jour les données d'une entreprise
     */
    saveCompanyData(companyData) {
        const db = this.getDB();
        db.currentFormData.company = companyData;
        return this.saveDB(db);
    },

    /**
     * Ajoute un contact au stage en cours
     */
    addContact(contactData) {
        const db = this.getDB();
        if (!db.currentFormData.contacts) {
            db.currentFormData.contacts = [];
        }
        db.currentFormData.contacts.push({
            ...contactData,
            id: Date.now()
        });
        return this.saveDB(db);
    },

    /**
     * Supprime un contact
     */
    deleteContact(contactId) {
        const db = this.getDB();
        if (db.currentFormData.contacts) {
            db.currentFormData.contacts = db.currentFormData.contacts.filter(c => c.id !== contactId);
        }
        return this.saveDB(db);
    },

    /**
     * Sauvegarde les données de convention
     */
    saveConventionData(conventionData) {
        const db = this.getDB();
        db.currentFormData.convention = conventionData;
        return this.saveDB(db);
    },

    /**
     * Sauvegarde un stage complet
     */
    completeStage() {
        const db = this.getDB();
        const currentStage = db.currentFormData;

        console.log('🔍 Vérification avant enregistrement:', currentStage);

        // Vérifier que tous les éléments obligatoires sont présents
        if (!currentStage.company || !currentStage.convention) {
            console.warn('⚠️ Informations incomplètes');
            console.warn('   Company:', currentStage.company);
            console.warn('   Convention:', currentStage.convention);
            return false;
        }

        // Créer un objet stage complet
        const newStage = {
            id: Date.now(),
            company: currentStage.company,
            contacts: currentStage.contacts || [],
            convention: currentStage.convention,
            dateSaved: new Date().toISOString()
        };

        console.log('✅ Nouveau stage créé:', newStage);

        // Ajouter le stage à la liste
        if (!db.stages) {
            db.stages = [];
        }
        db.stages.push(newStage);

        console.log(`📊 Total de stages: ${db.stages.length}`);

        // Réinitialiser le formulaire en cours
        db.currentFormData = {};

        const saved = this.saveDB(db);
        console.log('💾 Sauvegarde résultat:', saved);
        
        return saved;
    },

    /**
     * Récupère les données du formulaire en cours
     */
    getCurrentFormData() {
        const db = this.getDB();
        return db.currentFormData || {};
    },

    /**
     * Récupère tous les stages complets
     */
    getAllStages() {
        const db = this.getDB();
        return db.stages || [];
    },

    /**
     * Supprime un stage
     */
    deleteStage(stageId) {
        const db = this.getDB();
        db.stages = db.stages.filter(stage => stage.id !== stageId);
        return this.saveDB(db);
    },

    /**
     * Supprime tous les stages
     */
    deleteAllStages() {
        const db = this.getDB();
        db.stages = [];
        db.currentFormData = {};
        return this.saveDB(db);
    },

    /**
     * Réinitialise le formulaire en cours
     */
    resetCurrentForm() {
        const db = this.getDB();
        db.currentFormData = {};
        return this.saveDB(db);
    },

    /**
     * Exporte les données en JSON
     */
    exportAsJSON() {
        const db = this.getDB();
        return JSON.stringify(db, null, 2);
    },

    /**
     * Importe des données depuis JSON
     */
    importFromJSON(jsonString) {
        try {
            const data = JSON.parse(jsonString);
            if (data.stages && Array.isArray(data.stages)) {
                return this.saveDB(data);
            }
            console.error('❌ Format JSON invalide');
            return false;
        } catch (error) {
            console.error('❌ Erreur lors de l\'import:', error);
            return false;
        }
    }
};

// Initialiser la BD au chargement
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
        Database.init();
    });
} else {
    Database.init();
}
