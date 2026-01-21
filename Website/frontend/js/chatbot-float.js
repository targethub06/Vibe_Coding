// Floating Chatbot Widget
class FloatingChatbot {
    constructor() {
        this.isOpen = false;
        this.messages = [];
        this.currentLanguage = 'en-US';
        this.recognition = null;
        this.isListening = false;
        this.init();
    }

    init() {
        this.createChatbotHTML();
        this.setupEventListeners();
        this.initSpeechRecognition();
        this.addWelcomeMessage();
    }

    createChatbotHTML() {
        const chatbotHTML = `
            <!-- Floating Chatbot Button -->
            <button class="chatbot-float-btn" id="chatbotFloatBtn">
                <img src="images/aura-avatar.png" alt="Aura" id="chatbotBtnImg">
                <span class="chatbot-badge" id="chatbotBadge" style="display: none;">1</span>
            </button>

            <!-- Floating Chatbot Window -->
            <div class="chatbot-float-window" id="chatbotFloatWindow">
                <div class="chatbot-float-header">
                    <div class="chatbot-float-title">
                        <img src="images/aura-avatar.png" alt="Aura">
                        <span>Aura - AI Assistant</span>
                    </div>
                    <button class="chatbot-minimize-btn" id="chatbotMinimizeBtn">✕</button>
                </div>

                <div class="chatbot-float-body">
                    <div class="chatbot-float-messages" id="floatChatMessages">
                        <!-- Messages will be added here -->
                    </div>

                    <div class="chatbot-float-language">
                        <label for="floatLanguageSelect">🌐</label>
                        <select id="floatLanguageSelect" class="language-dropdown">
                            <option value="en-US">English</option>
                            <option value="hi-IN">हिन्दी (Hindi)</option>
                            <option value="ta-IN">தமிழ் (Tamil)</option>
                            <option value="te-IN">తెలుగు (Telugu)</option>
                            <option value="bn-IN">বাংলা (Bengali)</option>
                            <option value="mr-IN">मराठी (Marathi)</option>
                        </select>
                    </div>

                    <div class="chatbot-float-input">
                        <div class="chatbot-input-wrapper">
                            <input type="text" id="floatChatInput" placeholder="Type your message...">
                            <button class="chatbot-voice-btn" id="floatVoiceBtn" title="Voice Input">🎤</button>
                            <button class="chatbot-send-btn" id="floatSendBtn">➤</button>
                        </div>
                    </div>
                </div>
            </div>
        `;

        document.body.insertAdjacentHTML('beforeend', chatbotHTML);
    }

    setupEventListeners() {
        // Toggle chatbot window
        document.getElementById('chatbotFloatBtn').addEventListener('click', () => {
            this.toggleChatbot();
        });

        document.getElementById('chatbotMinimizeBtn').addEventListener('click', () => {
            this.toggleChatbot();
        });

        // Send message
        document.getElementById('floatSendBtn').addEventListener('click', () => {
            this.sendMessage();
        });

        document.getElementById('floatChatInput').addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                this.sendMessage();
            }
        });

        // Voice input
        document.getElementById('floatVoiceBtn').addEventListener('click', () => {
            this.toggleVoiceInput();
        });

        // Language selector
        document.getElementById('floatLanguageSelect').addEventListener('change', (e) => {
            this.currentLanguage = e.target.value;
            if (this.recognition) {
                this.recognition.lang = this.currentLanguage;
            }
        });
    }

    toggleChatbot() {
        this.isOpen = !this.isOpen;
        const window = document.getElementById('chatbotFloatWindow');
        const btn = document.getElementById('chatbotFloatBtn');
        const badge = document.getElementById('chatbotBadge');

        if (this.isOpen) {
            window.classList.add('show');
            btn.style.transform = 'scale(0.9)';
            badge.style.display = 'none';
        } else {
            window.classList.remove('show');
            btn.style.transform = 'scale(1)';
        }
    }

    addWelcomeMessage() {
        const isLoggedIn = localStorage.getItem('token') && localStorage.getItem('user');

        if (isLoggedIn) {
            this.addBotMessage("Hello! I'm Aura, your AI assistant. How can I help you today?");
        } else {
            this.addBotMessage("Hello! I'm Aura. I can help you with information and reporting. Please login for full features.");
        }
        this.showMainMenu();
    }

    showMainMenu() {
        const menuHTML = `
            <div class="menu-options" style="display: grid; grid-template-columns: repeat(2, 1fr); gap: 0.75rem; margin-top: 1rem;">
                <button class="menu-btn" data-action="report-issue" style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; border: none; padding: 1rem; border-radius: 12px; cursor: pointer; font-weight: 600; transition: all 0.3s; box-shadow: 0 2px 8px rgba(102, 126, 234, 0.3);">
                    📋 Report Issue
                </button>
                <button class="menu-btn" data-action="about-app" style="background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%); color: white; border: none; padding: 1rem; border-radius: 12px; cursor: pointer; font-weight: 600; transition: all 0.3s; box-shadow: 0 2px 8px rgba(240, 147, 251, 0.3);">
                    ℹ️ About App
                </button>
                <button class="menu-btn" data-action="worker-contacts" style="background: linear-gradient(135deg, #4facfe 0%, #00f2fe 100%); color: white; border: none; padding: 1rem; border-radius: 12px; cursor: pointer; font-weight: 600; transition: all 0.3s; box-shadow: 0 2px 8px rgba(79, 172, 254, 0.3);">
                    📞 Worker Contacts
                </button>
                <button class="menu-btn" data-action="upload-image" style="background: linear-gradient(135deg, #fa709a 0%, #fee140 100%); color: white; border: none; padding: 1rem; border-radius: 12px; cursor: pointer; font-weight: 600; transition: all 0.3s; box-shadow: 0 2px 8px rgba(250, 112, 154, 0.3);">
                    📷 Upload Image
                </button>
                <button class="menu-btn" data-action="how-to-use" style="background: linear-gradient(135deg, #a8edea 0%, #fed6e3 100%); color: #333; border: none; padding: 1rem; border-radius: 12px; cursor: pointer; font-weight: 600; transition: all 0.3s; box-shadow: 0 2px 8px rgba(168, 237, 234, 0.3);">
                    📖 How to Use
                </button>
                <button class="menu-btn" data-action="track-report" style="background: linear-gradient(135deg, #ffecd2 0%, #fcb69f 100%); color: #333; border: none; padding: 1rem; border-radius: 12px; cursor: pointer; font-weight: 600; transition: all 0.3s; box-shadow: 0 2px 8px rgba(255, 236, 210, 0.3);">
                    🔍 Track Report
                </button>
            </div>
        `;

        const lastMessage = document.querySelector('#floatChatMessages .bot-message:last-child .message-content');
        if (lastMessage) {
            lastMessage.insertAdjacentHTML('beforeend', menuHTML);

            // Add click handlers to menu buttons
            document.querySelectorAll('.menu-btn').forEach(btn => {
                btn.addEventListener('click', (e) => {
                    const action = e.target.dataset.action;
                    this.handleMenuAction(action);
                });

                // Add hover effect
                btn.addEventListener('mouseenter', (e) => {
                    e.target.style.transform = 'translateY(-3px)';
                    e.target.style.boxShadow = '0 4px 12px rgba(0,0,0,0.2)';
                });
                btn.addEventListener('mouseleave', (e) => {
                    e.target.style.transform = 'translateY(0)';
                    e.target.style.boxShadow = '0 2px 8px rgba(0,0,0,0.15)';
                });
            });
        }
    }

    handleMenuAction(action) {
        // Check login for restricted actions
        const isLoggedIn = localStorage.getItem('token') && localStorage.getItem('user');
        const restrictedActions = ['report-issue', 'upload-image', 'track-report'];

        if (restrictedActions.includes(action) && !isLoggedIn) {
            this.addBotMessage("Please **login** to use this feature. You can login using the tabs at the top of the page.");

            // Specific guidance
            if (action === 'report-issue') {
                this.addBotMessage("Once logged in, come back here and click 'Report Issue' again!");
            }
            return;
        }

        // Add user message showing what they selected
        const actionLabels = {
            'report-issue': '📋 Report Issue',
            'about-app': 'ℹ️ About App',
            'worker-contacts': '📞 Worker Contacts',
            'upload-image': '📷 Upload Image',
            'how-to-use': '📖 How to Use',
            'track-report': '🔍 Track Report'
        };

        this.addUserMessage(actionLabels[action]);

        setTimeout(() => {
            this.showTypingIndicator();
            setTimeout(() => {
                this.hideTypingIndicator();

                switch (action) {
                    case 'report-issue':
                        this.showReportOptions();
                        break;
                    case 'about-app':
                        this.showAboutApp();
                        break;
                    case 'worker-contacts':
                        this.showDistrictOptions();
                        break;
                    case 'upload-image':
                        this.showUploadOptions();
                        break;
                    case 'how-to-use':
                        this.showHowToUse();
                        break;
                    case 'track-report':
                        this.showTrackReport();
                        break;
                }
            }, 800);
        }, 300);
    }

    showReportOptions() {
        this.addBotMessage("What type of issue would you like to report?");
        this.addQuickOptions();
    }

    showAboutApp() {
        const response = `**CivicConnect** is a comprehensive civic infrastructure reporting platform.

**Key Features:**
• 🤖 AI-Powered Assistant (me!)
• 📍 Location Mapping
• 📊 Real-time Tracking
• 🌐 6 Indian languages
• 🎤 Voice Input
• 📷 Photo Upload
• 📈 Analytics Dashboard

**How it works:**
1. Report an issue
2. Add location, photos
3. Track in real-time
4. Get notified!`;

        this.addBotMessage(response);
        setTimeout(() => this.showBackToMenu(), 500);
    }

    showDistrictOptions() {
        this.addBotMessage("Select a district to get worker contact details:");

        const districtHTML = `
            <div class="district-options" style="display: grid; grid-template-columns: repeat(2, 1fr); gap: 0.5rem; margin-top: 1rem;">
                <button class="district-btn" data-district="North" style="background: var(--bg-card); border: 1px solid var(--border-color); color: var(--text-primary); padding: 0.75rem; border-radius: 10px; cursor: pointer; font-weight: 500;">🏢 North</button>
                <button class="district-btn" data-district="South" style="background: var(--bg-card); border: 1px solid var(--border-color); color: var(--text-primary); padding: 0.75rem; border-radius: 10px; cursor: pointer; font-weight: 500;">🏢 South</button>
                <button class="district-btn" data-district="East" style="background: var(--bg-card); border: 1px solid var(--border-color); color: var(--text-primary); padding: 0.75rem; border-radius: 10px; cursor: pointer; font-weight: 500;">🏢 East</button>
                <button class="district-btn" data-district="West" style="background: var(--bg-card); border: 1px solid var(--border-color); color: var(--text-primary); padding: 0.75rem; border-radius: 10px; cursor: pointer; font-weight: 500;">🏢 West</button>
                <button class="district-btn" data-district="Central" style="background: var(--bg-card); border: 1px solid var(--border-color); color: var(--text-primary); padding: 0.75rem; border-radius: 10px; cursor: pointer; font-weight: 500;">🏢 Central</button>
                <button class="district-btn" data-district="General" style="background: var(--bg-card); border: 1px solid var(--border-color); color: var(--text-primary); padding: 0.75rem; border-radius: 10px; cursor: pointer; font-weight: 500;">📞 Helpline</button>
            </div>
        `;

        const lastMessage = document.querySelector('#floatChatMessages .bot-message:last-child .message-content');
        if (lastMessage) {
            lastMessage.insertAdjacentHTML('beforeend', districtHTML);

            document.querySelectorAll('.district-btn').forEach(btn => {
                btn.addEventListener('click', (e) => {
                    const district = e.target.dataset.district;
                    this.addUserMessage(`${district} District`);
                    setTimeout(() => {
                        this.showTypingIndicator();
                        setTimeout(() => {
                            this.hideTypingIndicator();
                            this.addBotMessage(this.getWorkerContacts(district));
                            setTimeout(() => this.showBackToMenu(), 500);
                        }, 800);
                    }, 300);
                });
            });
        }
    }

    showUploadOptions() {
        const response = `**Upload an Image:**

Upload a photo of the infrastructure issue.

**Supported:** JPG, PNG, WEBP (Max 5MB)

Click below to select an image:`;

        this.addBotMessage(response);
        setTimeout(() => {
            this.addImageUploadButton();
            setTimeout(() => this.showBackToMenu(), 500);
        }, 500);
    }

    showHowToUse() {
        const response = `**How to Report:**

1️⃣ Login/Register
2️⃣ Choose Category
3️⃣ Add Details
4️⃣ Upload Photo
5️⃣ Mark Location
6️⃣ Submit!

**Tips:**
✓ Add clear photos
✓ Exact location
✓ Describe severity`;

        this.addBotMessage(response);
        setTimeout(() => this.showBackToMenu(), 500);
    }

    showTrackReport() {
        const response = `**Track Your Report:**

Go to "My Reports" or enter Report ID.

**Status Types:**
• ⏳ Pending
• 🔧 In Progress
• ✅ Resolved
• ❌ Rejected

Enter Report ID (e.g., RPT-2026-001):`;

        this.addBotMessage(response);
        setTimeout(() => this.showBackToMenu(), 500);
    }

    showBackToMenu() {
        const backHTML = `
            <div style="margin-top: 1rem; text-align: center;">
                <button class="back-menu-btn" style="background: var(--bg-card); border: 2px solid var(--primary-color); color: var(--primary-color); padding: 0.75rem 1.5rem; border-radius: 25px; cursor: pointer; font-weight: 600;">
                    ⬅️ Back to Menu
                </button>
            </div>
        `;

        const lastMessage = document.querySelector('#floatChatMessages .bot-message:last-child .message-content');
        if (lastMessage) {
            lastMessage.insertAdjacentHTML('beforeend', backHTML);

            document.querySelector('.back-menu-btn').addEventListener('click', () => {
                this.addUserMessage('⬅️ Back to Menu');
                setTimeout(() => {
                    this.showTypingIndicator();
                    setTimeout(() => {
                        this.hideTypingIndicator();
                        this.addBotMessage("Here's the main menu:");
                        this.showMainMenu();
                    }, 500);
                }, 300);
            });
        }
    }

    addQuickOptions() {
        const optionsHTML = `
            <div class="quick-options" style="display: flex; flex-wrap: wrap; gap: 0.5rem; margin-top: 0.5rem;">
                <button class="quick-btn" data-category="pothole" style="background: var(--bg-card); border: 1px solid var(--border-color); color: var(--text-primary); padding: 0.5rem 1rem; border-radius: 20px; cursor: pointer; font-size: 0.9rem; transition: all 0.2s;">🕳️ Pothole</button>
                <button class="quick-btn" data-category="streetlight" style="background: var(--bg-card); border: 1px solid var(--border-color); color: var(--text-primary); padding: 0.5rem 1rem; border-radius: 20px; cursor: pointer; font-size: 0.9rem;">💡 Streetlight</button>
                <button class="quick-btn" data-category="water" style="background: var(--bg-card); border: 1px solid var(--border-color); color: var(--text-primary); padding: 0.5rem 1rem; border-radius: 20px; cursor: pointer; font-size: 0.9rem;">💧 Water</button>
                <button class="quick-btn" data-category="garbage" style="background: var(--bg-card); border: 1px solid var(--border-color); color: var(--text-primary); padding: 0.5rem 1rem; border-radius: 20px; cursor: pointer; font-size: 0.9rem;">🗑️ Garbage</button>
            </div>
        `;

        const lastMessage = document.querySelector('#floatChatMessages .bot-message:last-child .message-content');
        if (lastMessage) {
            lastMessage.insertAdjacentHTML('beforeend', optionsHTML);

            // Add click handlers to quick buttons
            document.querySelectorAll('.quick-btn').forEach(btn => {
                btn.addEventListener('click', (e) => {
                    const category = e.target.dataset.category;
                    this.handleCategorySelection(category);
                });
            });
        }
    }

    handleCategorySelection(category) {
        const responses = {
            pothole: "I'll help you report a pothole. Can you describe its location and size?",
            streetlight: "I'll help you report a streetlight fault. Which area is affected?",
            water: "I'll help you report a water leak. Where is the leak occurring?",
            garbage: "I'll help you report a garbage collection issue. What's the problem?"
        };

        this.addBotMessage(responses[category] || "Please describe the issue you'd like to report.");
    }

    sendMessage() {
        const input = document.getElementById('floatChatInput');
        const message = input.value.trim();

        if (!message) return;

        this.addUserMessage(message);
        input.value = '';

        // Simulate bot response
        setTimeout(() => {
            this.showTypingIndicator();
            setTimeout(() => {
                this.hideTypingIndicator();
                this.generateResponse(message);
            }, 1000);
        }, 300);
    }

    generateResponse(userMessage) {
        const message = userMessage.toLowerCase();
        let response = '';

        // Application Information
        if (message.includes('application') || message.includes('app') || message.includes('civicconnect') || message.includes('about') || message.includes('what is this')) {
            response = `**CivicConnect** is a comprehensive civic infrastructure reporting platform that empowers citizens to report and track infrastructure issues in their communities.

**Key Features:**
• 🤖 **AI-Powered Assistant** - That's me, Aura! I help you report issues quickly
• 📍 **Location Mapping** - Pinpoint exact locations of problems
• 📊 **Real-time Tracking** - Monitor your report status
• 🌐 **Multi-language Support** - Available in 6 Indian languages
• 🎤 **Voice Input** - Report issues by speaking
• 📷 **Photo Upload** - Add visual evidence
• 📈 **Analytics Dashboard** - For government officials to track and resolve issues

**How it works:**
1. Report an issue (pothole, streetlight, water leak, etc.)
2. Add location, photos, and description
3. Track your report in real-time
4. Get notified when it's resolved!

Would you like to report an issue or need help with something specific?`;
        }

        // Worker Contact Details
        else if (message.includes('worker') || message.includes('contact') || message.includes('phone') || message.includes('number') || message.includes('officer')) {
            const area = this.extractArea(message);
            response = this.getWorkerContacts(area);
        }

        // How to report
        else if (message.includes('how to') || message.includes('report') || message.includes('submit')) {
            response = `**How to Report an Issue:**

1. **Login/Register** - Create an account or sign in
2. **Choose Category** - Select issue type (pothole, streetlight, water, etc.)
3. **Add Details** - Describe the problem
4. **Upload Photo** - Click the 📷 button to add images
5. **Mark Location** - Use GPS or select on map
6. **Submit** - Your report is sent to the relevant department!

**You can also:**
• Use voice input (🎤) to describe the issue
• Track your report status anytime
• Get notifications on progress

Want to start reporting now? Click one of the quick buttons above!`;
        }

        // Features
        else if (message.includes('feature') || message.includes('can you') || message.includes('what can')) {
            response = `**What I can help you with:**

📋 **Report Issues:**
• Potholes & road damage
• Streetlight faults
• Water leaks & drainage
• Garbage collection
• Park maintenance
• Any civic infrastructure problem

🔍 **Track Reports:**
• Check status of your reports
• View resolution timeline
• Get updates

📞 **Get Help:**
• Worker contact details by area
• Department information
• Reporting guidelines

📷 **Upload Images:**
• Add photos to reports
• Visual evidence for faster resolution

🗣️ **Voice Commands:**
• Speak your report
• Multi-language support

How can I assist you today?`;
        }

        // Upload image
        else if (message.includes('upload') || message.includes('image') || message.includes('photo') || message.includes('picture')) {
            response = `**To Upload Images:**

📷 **Option 1: In Chat**
Click the 📷 button below to upload an image directly here, and I'll help you analyze it!

📱 **Option 2: In Report Form**
1. Go to the Citizen Portal
2. Fill out the report form
3. Click "Upload Photo" section
4. Select up to 5 images (Max 5MB each)
5. Submit your report

**Supported formats:** JPG, PNG, WEBP

Would you like to upload an image now?`;

            // Add image upload button
            setTimeout(() => {
                this.addImageUploadButton();
            }, 500);
        }

        // Greetings
        else if (message.includes('hello') || message.includes('hi') || message.includes('hey')) {
            response = `Hello! 👋 I'm Aura, your AI assistant for CivicConnect. I'm here to help you report and track civic infrastructure issues.

**I can help you with:**
• Reporting issues (potholes, streetlights, water leaks, etc.)
• Uploading photos of problems
• Getting worker contact details
• Tracking your reports
• Answering questions about the app

What would you like to do today?`;
        }

        // Thank you
        else if (message.includes('thank') || message.includes('thanks')) {
            response = `You're welcome! 😊 I'm always here to help make your community better. If you need anything else, just ask!`;
        }

        // Help
        else if (message.includes('help')) {
            response = `**I'm here to help!** 🤝

**Quick Actions:**
• Click the buttons above to report common issues
• Ask me "how to report" for step-by-step guide
• Ask for "worker contacts" to get department phone numbers
• Say "upload image" to add photos
• Ask "about application" to learn more

**Example questions:**
• "Tell me about this application"
• "How do I report a pothole?"
• "Worker contact for North District"
• "Upload photo of streetlight"
• "What features do you have?"

What would you like to know?`;
        }

        // Default intelligent response
        else {
            response = this.getContextualResponse(message);
        }

        this.addBotMessage(response);
    }

    extractArea(message) {
        const areas = ['north', 'south', 'east', 'west', 'central'];
        for (const area of areas) {
            if (message.includes(area)) {
                return area.charAt(0).toUpperCase() + area.slice(1);
            }
        }
        return 'General';
    }

    getWorkerContacts(area) {
        const contacts = {
            'North': {
                department: 'Roads & Infrastructure',
                officer: 'Rajesh Kumar',
                phone: '+91 98765 43210',
                email: 'rajesh.kumar@civic.gov.in',
                address: 'North District Office, Sector 15'
            },
            'South': {
                department: 'Water & Sanitation',
                officer: 'Priya Sharma',
                phone: '+91 98765 43211',
                email: 'priya.sharma@civic.gov.in',
                address: 'South District Office, Sector 22'
            },
            'East': {
                department: 'Electricity & Lighting',
                officer: 'Amit Patel',
                phone: '+91 98765 43212',
                email: 'amit.patel@civic.gov.in',
                address: 'East District Office, Sector 8'
            },
            'West': {
                department: 'Parks & Maintenance',
                officer: 'Sunita Reddy',
                phone: '+91 98765 43213',
                email: 'sunita.reddy@civic.gov.in',
                address: 'West District Office, Sector 30'
            },
            'Central': {
                department: 'General Administration',
                officer: 'Vikram Singh',
                phone: '+91 98765 43214',
                email: 'vikram.singh@civic.gov.in',
                address: 'Central District Office, Main Block'
            },
            'General': {
                department: 'Civic Helpline',
                officer: 'Customer Support',
                phone: '+91 1800-XXX-XXXX',
                email: 'support@civicconnect.gov.in',
                address: 'CivicConnect Headquarters'
            }
        };

        const contact = contacts[area] || contacts['General'];

        return `**${area} District Contact Details:**

👤 **Officer:** ${contact.officer}
🏢 **Department:** ${contact.department}
📞 **Phone:** ${contact.phone}
📧 **Email:** ${contact.email}
📍 **Address:** ${contact.address}

**Office Hours:** Monday - Friday, 9:00 AM - 5:00 PM
**Emergency Helpline:** 1800-XXX-XXXX (24/7)

You can call them directly or submit a report through our portal for faster processing!`;
    }

    getContextualResponse(message) {
        // Intelligent contextual responses
        if (message.includes('pothole') || message.includes('road') || message.includes('damage')) {
            return `I can help you report road damage! 🛣️

**For potholes/road issues:**
1. Click the "🕳️ Pothole" button above
2. Or describe the location and I'll guide you
3. Upload a photo for faster resolution

Where is the pothole located?`;
        }

        if (message.includes('light') || message.includes('street') || message.includes('lamp')) {
            return `Let me help you report a streetlight issue! 💡

**For streetlight problems:**
1. Click the "💡 Streetlight" button
2. Tell me the exact location
3. Describe the issue (not working, flickering, broken, etc.)

Which area's streetlight needs attention?`;
        }

        if (message.includes('water') || message.includes('leak') || message.includes('pipe')) {
            return `I'll help you report a water issue! 💧

**For water leaks/problems:**
1. Click the "💧 Water" button
2. Describe the severity
3. Add photos if possible

Where is the water leak?`;
        }

        if (message.includes('garbage') || message.includes('trash') || message.includes('waste')) {
            return `Let me assist with garbage collection issues! 🗑️

**For garbage problems:**
1. Click the "🗑️ Garbage" button
2. Describe the issue
3. Mention your area

What's the garbage-related problem?`;
        }

        // Default helpful response
        return `I understand you're asking about: "${message}"

I can help you with:
• **Reporting issues** - Potholes, streetlights, water leaks, garbage
• **Application info** - Ask "about application"
• **Worker contacts** - Ask "worker contact for [area]"
• **Upload images** - Say "upload photo"
• **How to use** - Ask "how to report"

Could you please be more specific about what you need help with?`;
    }

    addImageUploadButton() {
        const uploadHTML = `
            <div class="image-upload-section" style="margin-top: 1rem; padding: 1rem; background: var(--bg-card); border-radius: 10px; border: 2px dashed var(--border-color);">
                <input type="file" id="chatImageUpload" accept="image/*" style="display: none;">
                <button onclick="document.getElementById('chatImageUpload').click()" style="width: 100%; padding: 0.75rem; background: var(--primary-gradient); color: white; border: none; border-radius: 8px; cursor: pointer; font-weight: 600;">
                    📷 Upload Image
                </button>
                <p style="margin: 0.5rem 0 0 0; font-size: 0.85rem; color: var(--text-secondary); text-align: center;">JPG, PNG, WEBP (Max 5MB)</p>
            </div>
        `;

        const lastMessage = document.querySelector('#floatChatMessages .bot-message:last-child .message-content');
        if (lastMessage) {
            lastMessage.insertAdjacentHTML('beforeend', uploadHTML);

            // Handle image upload
            document.getElementById('chatImageUpload').addEventListener('change', (e) => {
                this.handleImageUpload(e.target.files[0]);
            });
        }
    }

    handleImageUpload(file) {
        if (!file) return;

        if (file.size > 5 * 1024 * 1024) {
            this.addBotMessage('❌ Image too large! Please upload an image smaller than 5MB.');
            return;
        }

        const reader = new FileReader();
        reader.onload = (e) => {
            const imageHTML = `
                <div class="uploaded-image" style="margin-top: 1rem;">
                    <img src="${e.target.result}" style="max-width: 100%; border-radius: 10px; border: 2px solid var(--border-color);">
                </div>
            `;

            const lastUserMessage = document.querySelector('#floatChatMessages .user-message:last-child .message-content');
            if (lastUserMessage) {
                lastUserMessage.insertAdjacentHTML('beforeend', imageHTML);
            }

            setTimeout(() => {
                this.showTypingIndicator();
                setTimeout(() => {
                    this.hideTypingIndicator();
                    this.addBotMessage(`✅ **Image received!**

I can see the image you uploaded. This appears to be a civic infrastructure issue.

**Next steps:**
1. Go to the Citizen Portal
2. Fill out the report form
3. This image will be automatically attached
4. Submit your report

Or tell me more about what you see in the image, and I'll help you categorize it!`);
                }, 1500);
            }, 500);
        };

        reader.readAsDataURL(file);
    }

    addUserMessage(message) {
        const messageHTML = `
            <div class="user-message" style="display: flex; flex-direction: row-reverse; gap: 0.75rem; animation: slideIn 0.3s ease;">
                <div class="message-avatar" style="width: 36px; height: 36px; border-radius: 50%; background: var(--primary-gradient); display: flex; align-items: center; justify-content: center; flex-shrink: 0; font-size: 1.2rem;">👤</div>
                <div class="message-content" style="background: var(--primary-gradient); padding: 1rem; border-radius: 15px; max-width: 70%; color: white;">
                    <p style="margin: 0;">${message}</p>
                </div>
            </div>
        `;

        document.getElementById('floatChatMessages').insertAdjacentHTML('beforeend', messageHTML);
        this.scrollToBottom();
    }

    addBotMessage(message) {
        const messageHTML = `
            <div class="bot-message" style="display: flex; gap: 0.75rem; animation: slideIn 0.3s ease;">
                <div class="message-avatar" style="width: 36px; height: 36px; border-radius: 50%; display: flex; align-items: center; justify-content: center; flex-shrink: 0;">
                    <img src="images/aura-avatar.png" alt="Aura" style="width: 100%; height: 100%; border-radius: 50%; object-fit: cover;">
                </div>
                <div class="message-content" style="background: var(--bg-tertiary); padding: 1rem; border-radius: 15px; max-width: 70%; border: 1px solid var(--border-color);">
                    <p style="margin: 0; color: var(--text-primary);">${message}</p>
                </div>
            </div>
        `;

        document.getElementById('floatChatMessages').insertAdjacentHTML('beforeend', messageHTML);
        this.scrollToBottom();
    }

    showTypingIndicator() {
        const typingHTML = `
            <div class="typing-indicator" id="typingIndicator">
                <div class="typing-dot"></div>
                <div class="typing-dot"></div>
                <div class="typing-dot"></div>
            </div>
        `;

        document.getElementById('floatChatMessages').insertAdjacentHTML('beforeend', typingHTML);
        this.scrollToBottom();
    }

    hideTypingIndicator() {
        const indicator = document.getElementById('typingIndicator');
        if (indicator) {
            indicator.remove();
        }
    }

    scrollToBottom() {
        const messages = document.getElementById('floatChatMessages');
        messages.scrollTop = messages.scrollHeight;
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
                document.getElementById('floatChatInput').value = transcript;
                this.sendMessage();
            };

            this.recognition.onerror = (event) => {
                console.error('Speech recognition error:', event.error);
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
            alert('Voice input not supported in this browser');
            return;
        }

        this.isListening = true;
        const voiceBtn = document.getElementById('floatVoiceBtn');
        voiceBtn.style.background = 'var(--error-color)';
        voiceBtn.style.animation = 'pulse 1s infinite';

        try {
            this.recognition.start();
        } catch (error) {
            console.error('Error starting recognition:', error);
            this.stopVoiceInput();
        }
    }

    stopVoiceInput() {
        this.isListening = false;
        const voiceBtn = document.getElementById('floatVoiceBtn');
        voiceBtn.style.background = '';
        voiceBtn.style.animation = '';

        if (this.recognition) {
            try {
                this.recognition.stop();
            } catch (error) {
                console.error('Error stopping recognition:', error);
            }
        }
    }
}

// Initialize floating chatbot when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    // Only initialize if not on citizen-portal page (which has its own chatbot)
    if (!document.getElementById('chatbotPanel')) {
        window.floatingChatbot = new FloatingChatbot();
    }
});
