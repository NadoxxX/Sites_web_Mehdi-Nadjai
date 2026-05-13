// =====================================
// SYSTÈME DE CHAT POUR LES STAGES
// =====================================

class ChatManager {
    constructor() {
        this.currentUser = getCurrentUser();
        this.selectedStageId = null;
        this.messages = this.loadMessages();
        this.init();
    }

    init() {
        if (!this.currentUser) {
            window.location.href = 'auth.html';
            return;
        }

        this.loadStages();
        this.setupEventListeners();
    }

    setupEventListeners() {
        document.getElementById('messageForm').addEventListener('submit', (e) => {
            e.preventDefault();
            this.sendMessage();
        });

        // Boutons de navigation
        document.getElementById('scrollUpBtn').addEventListener('click', () => {
            const container = document.getElementById('messagesContainer');
            container.scrollTop = 0;
        });

        document.getElementById('scrollDownBtn').addEventListener('click', () => {
            const container = document.getElementById('messagesContainer');
            container.scrollTop = container.scrollHeight;
        });
    }

    // Charger les stages depuis la base de données
    loadStages() {
        try {
            Database.init();
            const db = Database.getDB();
            const stages = db.stages || [];

            if (stages.length === 0) {
                this.showNoStages();
                return;
            }

            this.renderStagesList(stages);
        } catch (e) {
            console.log('Erreur lors du chargement des stages');
            this.showNoStages();
        }
    }

    // Afficher la liste des stages
    renderStagesList(stages) {
        const stagesList = document.getElementById('stagesList');
        stagesList.innerHTML = '';

        stages.forEach(stage => {
            const stageEl = document.createElement('div');
            stageEl.className = 'stage-item';
            stageEl.innerHTML = `
                <h4>${stage.nom || 'Stage sans nom'}</h4>
                <p>${stage.coordonnees || 'Pas de coordonnées'}</p>
            `;

            stageEl.addEventListener('click', () => {
                this.selectStage(stage.id, stage);
            });

            stagesList.appendChild(stageEl);
        });
    }

    // Sélectionner un stage
    selectStage(stageId, stageData) {
        this.selectedStageId = stageId;

        // Mettre à jour l'interface
        document.querySelectorAll('.stage-item').forEach(el => {
            el.classList.remove('active');
        });
        event.currentTarget.classList.add('active');

        // Afficher le header du chat
        this.renderChatHeader(stageData);

        // Charger les messages
        this.loadMessagesForStage(stageId);

        // Afficher le formulaire d'input
        document.getElementById('chatInputWrapper').style.display = 'flex';
    }

    // Afficher l'header du chat
    renderChatHeader(stageData) {
        const header = document.getElementById('chatHeader');
        header.innerHTML = `
            <div>
                <h2>${stageData.nom || 'Stage'}</h2>
                <div class="stage-info">
                    <p>📍 ${stageData.coordonnees || 'Coordonnées non disponibles'}</p>
                </div>
            </div>
        `;
    }

    // Charger les messages pour un stage
    loadMessagesForStage(stageId) {
        const stageMessages = this.messages.filter(m => m.stageId === stageId);

        if (stageMessages.length === 0) {
            this.renderNoMessages();
            return;
        }

        this.renderMessages(stageMessages);
    }

    // Afficher les messages
    renderMessages(messages) {
        const container = document.getElementById('messagesContainer');
        container.innerHTML = '';

        messages.forEach(msg => {
            const messageEl = this.createMessageElement(msg);
            container.appendChild(messageEl);
        });

        // Scroller en bas automatiquement
        container.scrollTop = container.scrollHeight;
    }

    // Créer un élément message
    createMessageElement(msg) {
        const div = document.createElement('div');
        div.className = `message ${msg.userId === this.currentUser.id ? 'own' : ''}`;

        const initials = msg.authorName.split(' ').map(n => n[0]).join('').toUpperCase();
        const roleLabel = msg.role === 'professor' ? '👨‍🏫 Professeur' : '👨‍🎓 Étudiant';

        div.innerHTML = `
            <div class="message-avatar ${msg.role}">
                ${initials}
            </div>
            <div class="message-content">
                <div class="message-header">
                    <span class="message-author">${msg.authorName}</span>
                    <span class="message-role ${msg.role}">${roleLabel}</span>
                    <span class="message-time">${this.formatTime(msg.timestamp)}</span>
                </div>
                <div class="message-bubble">
                    ${this.escapeHtml(msg.content)}
                </div>
            </div>
        `;

        return div;
    }

    // Envoyer un message
    sendMessage() {
        const input = document.getElementById('messageInput');
        const content = input.value.trim();

        if (!content) {
            return;
        }

        if (!this.selectedStageId) {
            alert('Veuillez sélectionner un stage');
            return;
        }

        const newMessage = {
            id: Date.now(),
            stageId: this.selectedStageId,
            userId: this.currentUser.id,
            authorName: `${this.currentUser.firstname} ${this.currentUser.lastname}`,
            role: this.currentUser.role,
            content: content,
            timestamp: new Date().toISOString()
        };

        this.messages.push(newMessage);
        this.saveMessages();

        // Charger et afficher les messages
        this.loadMessagesForStage(this.selectedStageId);

        // Nettoyer l'input
        input.value = '';
        input.focus();
    }

    // Afficher "Aucun stage"
    showNoStages() {
        const stagesList = document.getElementById('stagesList');
        stagesList.innerHTML = '<div class="no-stages"><p>Aucun stage disponible</p></div>';

        const header = document.getElementById('chatHeader');
        header.innerHTML = '<div class="chat-header-empty"><p>Créez d\'abord des stages dans la gestion</p></div>';

        document.getElementById('chatInputWrapper').style.display = 'none';
    }

    // Afficher "Aucun message"
    renderNoMessages() {
        const container = document.getElementById('messagesContainer');
        container.innerHTML = '<div class="messages-empty"><p>Aucun message pour ce stage</p></div>';
    }

    // Formater l'heure
    formatTime(timestamp) {
        const date = new Date(timestamp);
        return date.toLocaleTimeString('fr-FR', {
            hour: '2-digit',
            minute: '2-digit'
        });
    }

    // Échapper les caractères HTML
    escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }

    // Sauvegarder les messages
    saveMessages() {
        localStorage.setItem('gerestages_messages', JSON.stringify(this.messages));
    }

    // Charger les messages
    loadMessages() {
        const messages = localStorage.getItem('gerestages_messages');
        return messages ? JSON.parse(messages) : [];
    }
}

// Initialiser le ChatManager au chargement
let chatManager;
document.addEventListener('DOMContentLoaded', () => {
    chatManager = new ChatManager();
});
