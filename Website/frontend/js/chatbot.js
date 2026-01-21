// AI Chatbot Module
class Chatbot {
    constructor() {
        this.messages = [];
        this.currentLanguage = SPEECH_CONFIG.DEFAULT_LANGUAGE;
        this.recognition = null;
        this.isListening = false;
        this.selectedCategory = null;
        this.init();
    }

    init() {
        this.setupEventListeners();
        this.initSpeechRecognition();

        // Check if user is logged in
        if (this.isUserLoggedIn()) {
            this.addBotMessage(CHATBOT_CONFIG.WELCOME_MESSAGE);
        } else {
            this.addBotMessage("Hello! I'm Aura, your AI assistant. To use the chatbot and report issues, please login or register first.");
            this.disableChatInput();
        }
    }

    isUserLoggedIn() {
        // Check if user token exists in localStorage
        const token = localStorage.getItem('token');
        const user = localStorage.getItem('user');
        return token && user;
    }

    disableChatInput() {
        const chatInput = document.getElementById('chatInput');
        const sendBtn = document.getElementById('sendChatBtn');
        const voiceBtn = document.getElementById('voiceBtn');
        const quickBtns = document.querySelectorAll('.quick-btn');

        if (chatInput) {
            chatInput.disabled = true;
            chatInput.placeholder = "Please login to use the chatbot";
        }
        if (sendBtn) sendBtn.disabled = true;
        if (voiceBtn) voiceBtn.disabled = true;
        quickBtns.forEach(btn => btn.disabled = true);
    }

    enableChatInput() {
        const chatInput = document.getElementById('chatInput');
        const sendBtn = document.getElementById('sendChatBtn');
        const voiceBtn = document.getElementById('voiceBtn');
        const quickBtns = document.querySelectorAll('.quick-btn');

        if (chatInput) {
            chatInput.disabled = false;
            chatInput.placeholder = "Type your message...";
        }
        if (sendBtn) sendBtn.disabled = false;
        if (voiceBtn) voiceBtn.disabled = false;
        quickBtns.forEach(btn => btn.disabled = false);
    }

    setupEventListeners() {
        // Send message button
        const sendBtn = document.getElementById('sendChatBtn');
        if (sendBtn) {
            sendBtn.addEventListener('click', () => this.sendMessage());
        }

        // Chat input enter key
        const chatInput = document.getElementById('chatInput');
        if (chatInput) {
            chatInput.addEventListener('keypress', (e) => {
                if (e.key === 'Enter') {
                    this.sendMessage();
                }
            });
        }

        // Voice button
        const voiceBtn = document.getElementById('voiceBtn');
        if (voiceBtn) {
            voiceBtn.addEventListener('click', () => this.toggleVoiceInput());
        }

        // Language selector
        const languageSelect = document.getElementById('languageSelect');
        if (languageSelect) {
            languageSelect.addEventListener('change', (e) => {
                this.currentLanguage = e.target.value;
                if (this.recognition) {
                    this.recognition.lang = this.currentLanguage;
                }
            });
        }

        // Quick option buttons
        const quickButtons = document.querySelectorAll('.quick-btn');
        quickButtons.forEach(btn => {
            btn.addEventListener('click', (e) => {
                const category = e.target.dataset.category;
                this.handleCategorySelection(category);
            });
        });

        // Toggle chatbot
        const toggleBtn = document.getElementById('toggleChatbot');
        if (toggleBtn) {
            toggleBtn.addEventListener('click', () => this.toggleChatbot());
        }
    }

    initSpeechRecognition() {
        if ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window) {
            const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
            this.recognition = new SpeechRecognition();
            this.recognition.continuous = false;
            this.recognition.interimResults = false;
            this.recognition.lang = this.currentLanguage;

            this.recognition.onresult = (event) => {
                const transcript = event.results[0][0].transcript;
                this.handleVoiceInput(transcript);
            };

            this.recognition.onerror = (event) => {
                console.error('Speech recognition error:', event.error);
                showToast('Voice input error. Please try again.', 'error');
                this.stopVoiceInput();
            };

            this.recognition.onend = () => {
                this.stopVoiceInput();
            };
        }
    }

    toggleVoiceInput() {
        if (this.isListening) {
            this.stopVoiceInput();
        } else {
            this.startVoiceInput();
        }
    }

    startVoiceInput() {
        if (!this.recognition) {
            showToast('Voice input not supported in this browser', 'warning');
            return;
        }

        this.isListening = true;
        const voiceBtn = document.getElementById('voiceBtn');
        if (voiceBtn) {
            voiceBtn.classList.add('recording');
        }

        try {
            this.recognition.start();
            showToast('Listening...', 'info');
        } catch (error) {
            console.error('Error starting recognition:', error);
            this.stopVoiceInput();
        }
    }

    stopVoiceInput() {
        this.isListening = false;
        const voiceBtn = document.getElementById('voiceBtn');
        if (voiceBtn) {
            voiceBtn.classList.remove('recording');
        }

        if (this.recognition) {
            try {
                this.recognition.stop();
            } catch (error) {
                console.error('Error stopping recognition:', error);
            }
        }
    }

    handleVoiceInput(transcript) {
        const chatInput = document.getElementById('chatInput');
        if (chatInput) {
            chatInput.value = transcript;
        }
        this.sendMessage();
    }

    sendMessage() {
        const chatInput = document.getElementById('chatInput');
        if (!chatInput) return;

        const message = chatInput.value.trim();
        if (!message) return;

        this.addUserMessage(message);
        chatInput.value = '';

        // Process message and generate response
        setTimeout(() => {
            const response = this.generateResponse(message);
            this.addBotMessage(response);
        }, 500);
    }

    generateResponse(userMessage) {
        const lowerMessage = userMessage.toLowerCase();

        // Category detection
        if (lowerMessage.includes('pothole') || lowerMessage.includes('hole')) {
            this.selectedCategory = 'pothole';
            this.fillFormCategory('pothole');
            return CHATBOT_CONFIG.CATEGORY_PROMPTS.pothole;
        } else if (lowerMessage.includes('light') || lowerMessage.includes('street light')) {
            this.selectedCategory = 'streetlight';
            this.fillFormCategory('streetlight');
            return CHATBOT_CONFIG.CATEGORY_PROMPTS.streetlight;
        } else if (lowerMessage.includes('water') || lowerMessage.includes('leak')) {
            this.selectedCategory = 'water';
            this.fillFormCategory('water');
            return CHATBOT_CONFIG.CATEGORY_PROMPTS.water;
        } else if (lowerMessage.includes('garbage') || lowerMessage.includes('trash') || lowerMessage.includes('waste')) {
            this.selectedCategory = 'garbage';
            this.fillFormCategory('garbage');
            return CHATBOT_CONFIG.CATEGORY_PROMPTS.garbage;
        }

        // Location detection
        if (lowerMessage.includes('location') || lowerMessage.includes('address') || lowerMessage.includes('where')) {
            return "You can use the 'Use Current Location' button or select the location on the map in the form.";
        }

        // Help with description
        if (this.selectedCategory) {
            const issueDesc = document.getElementById('issueDescription');
            if (issueDesc && issueDesc.value.length < 10) {
                if (issueDesc.value) {
                    issueDesc.value += ' ' + userMessage;
                } else {
                    issueDesc.value = userMessage;
                }
                return "I've added that to your description. Is there anything else you'd like to add?";
            }
        }

        // Generic responses
        const responses = [
            "I understand. Could you provide more details?",
            "Thank you for that information. What else can you tell me about the issue?",
            "Got it. Please fill in the remaining details in the form to submit your report.",
            "That's helpful. Make sure to add photos if possible for faster resolution."
        ];

        return responses[Math.floor(Math.random() * responses.length)];
    }

    handleCategorySelection(category) {
        this.selectedCategory = category;
        this.fillFormCategory(category);

        const prompt = CHATBOT_CONFIG.CATEGORY_PROMPTS[category] || CHATBOT_CONFIG.CATEGORY_PROMPTS.other;
        this.addBotMessage(prompt);
    }

    fillFormCategory(category) {
        const categorySelect = document.getElementById('issueCategory');
        if (categorySelect) {
            categorySelect.value = category;

            // Auto-fill title if empty
            const titleInput = document.getElementById('issueTitle');
            if (titleInput && !titleInput.value) {
                const categoryLabel = CATEGORY_CONFIG[category]?.label || category;
                titleInput.value = `${categoryLabel} Issue`;
            }
        }
    }

    addUserMessage(message) {
        this.messages.push({ type: 'user', content: message });
        this.renderMessage({ type: 'user', content: message });
    }

    addBotMessage(message) {
        this.messages.push({ type: 'bot', content: message });
        this.renderMessage({ type: 'bot', content: message });
    }

    renderMessage(message) {
        const chatMessages = document.getElementById('chatMessages');
        if (!chatMessages) return;

        const messageDiv = document.createElement('div');
        messageDiv.className = message.type === 'bot' ? 'bot-message' : 'user-message';

        const avatar = document.createElement('div');
        avatar.className = 'message-avatar';

        if (message.type === 'bot') {
            // Use Aura avatar image for bot messages
            const avatarImg = document.createElement('img');
            avatarImg.src = 'images/aura-avatar.png';
            avatarImg.alt = 'Aura Assistant';
            avatarImg.style.width = '100%';
            avatarImg.style.height = '100%';
            avatarImg.style.borderRadius = '50%';
            avatarImg.style.objectFit = 'cover';
            avatar.appendChild(avatarImg);
        } else {
            avatar.textContent = '👤';
        }

        const content = document.createElement('div');
        content.className = 'message-content';

        const text = document.createElement('p');
        text.textContent = message.content;
        content.appendChild(text);

        messageDiv.appendChild(avatar);
        messageDiv.appendChild(content);

        chatMessages.appendChild(messageDiv);
        chatMessages.scrollTop = chatMessages.scrollHeight;
    }

    toggleChatbot() {
        const chatbotBody = document.getElementById('chatbotBody');
        const toggleBtn = document.getElementById('toggleChatbot');

        if (chatbotBody && toggleBtn) {
            if (chatbotBody.style.display === 'none') {
                chatbotBody.style.display = 'flex';
                toggleBtn.textContent = '−';
            } else {
                chatbotBody.style.display = 'none';
                toggleBtn.textContent = '+';
            }
        }
    }
}

// Voice input for description field
class VoiceDescriptionInput {
    constructor() {
        this.recognition = null;
        this.isListening = false;
        this.init();
    }

    init() {
        if ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window) {
            const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
            this.recognition = new SpeechRecognition();
            this.recognition.continuous = false;
            this.recognition.interimResults = false;

            const languageSelect = document.getElementById('languageSelect');
            if (languageSelect) {
                this.recognition.lang = languageSelect.value;

                languageSelect.addEventListener('change', (e) => {
                    this.recognition.lang = e.target.value;
                });
            }

            this.recognition.onresult = (event) => {
                const transcript = event.results[0][0].transcript;
                const descField = document.getElementById('issueDescription');
                if (descField) {
                    if (descField.value) {
                        descField.value += ' ' + transcript;
                    } else {
                        descField.value = transcript;
                    }
                }
            };

            this.recognition.onerror = (event) => {
                console.error('Speech recognition error:', event.error);
                showToast('Voice input error. Please try again.', 'error');
                this.stopListening();
            };

            this.recognition.onend = () => {
                this.stopListening();
            };
        }

        const voiceDescBtn = document.getElementById('voiceDescBtn');
        if (voiceDescBtn) {
            voiceDescBtn.addEventListener('click', () => this.toggleListening());
        }
    }

    toggleListening() {
        if (this.isListening) {
            this.stopListening();
        } else {
            this.startListening();
        }
    }

    startListening() {
        if (!this.recognition) {
            showToast('Voice input not supported in this browser', 'warning');
            return;
        }

        this.isListening = true;
        const voiceDescBtn = document.getElementById('voiceDescBtn');
        if (voiceDescBtn) {
            voiceDescBtn.style.background = 'var(--error-color)';
            voiceDescBtn.textContent = '⏹️ Stop Recording';
        }

        try {
            this.recognition.start();
            showToast('Listening...', 'info');
        } catch (error) {
            console.error('Error starting recognition:', error);
            this.stopListening();
        }
    }

    stopListening() {
        this.isListening = false;
        const voiceDescBtn = document.getElementById('voiceDescBtn');
        if (voiceDescBtn) {
            voiceDescBtn.style.background = '';
            voiceDescBtn.textContent = '🎤 Voice Input';
        }

        if (this.recognition) {
            try {
                this.recognition.stop();
            } catch (error) {
                console.error('Error stopping recognition:', error);
            }
        }
    }
}

// Initialize chatbot when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    if (document.getElementById('chatbotPanel')) {
        window.chatbotInstance = new Chatbot();
        new VoiceDescriptionInput();
    }
});
