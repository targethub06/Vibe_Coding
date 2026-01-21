// API Configuration
const API_CONFIG = {
    // Base URL for API endpoints
    BASE_URL: 'http://localhost:3000/api',

    // API Endpoints
    ENDPOINTS: {
        // Auth endpoints
        REGISTER: '/auth/register',
        LOGIN: '/auth/login',
        LOGOUT: '/auth/logout',
        OFFICE_LOGIN: '/auth/office-login',

        // Report endpoints
        CREATE_REPORT: '/reports/create',
        GET_REPORTS: '/reports',
        GET_REPORT: '/reports/:id',
        UPDATE_REPORT: '/reports/:id',
        DELETE_REPORT: '/reports/:id',
        MY_REPORTS: '/reports/my-reports',
        TRACK_REPORT: '/reports/track/:id',

        // Department endpoints
        DEPARTMENT_REPORTS: '/departments/reports',
        UPDATE_STATUS: '/departments/update-status',
        RESOLVE_REPORT: '/departments/resolve',

        // Upload endpoint
        UPLOAD: '/upload',

        // Stats endpoint
        STATS: '/stats'
    },

    // Request timeout
    TIMEOUT: 30000,

    // File upload settings
    UPLOAD: {
        MAX_SIZE: 5 * 1024 * 1024, // 5MB
        ALLOWED_TYPES: ['image/jpeg', 'image/png', 'image/jpg', 'image/webp'],
        MAX_FILES: 5
    }
};

// Department routing configuration
const DEPARTMENT_ROUTING = {
    'pothole': 'roads',
    'road': 'roads',
    'streetlight': 'electricity',
    'water': 'water',
    'drainage': 'water',
    'garbage': 'sanitation',
    'park': 'parks',
    'other': 'admin'
};

// Category icons and labels
const CATEGORY_CONFIG = {
    'pothole': { icon: '🕳️', label: 'Pothole', priority: 'high' },
    'streetlight': { icon: '💡', label: 'Streetlight Fault', priority: 'medium' },
    'water': { icon: '💧', label: 'Water Leak', priority: 'high' },
    'garbage': { icon: '🗑️', label: 'Garbage Collection', priority: 'medium' },
    'drainage': { icon: '🚰', label: 'Drainage Issue', priority: 'high' },
    'road': { icon: '🛣️', label: 'Road Damage', priority: 'high' },
    'park': { icon: '🌳', label: 'Park Maintenance', priority: 'low' },
    'other': { icon: '📋', label: 'Other', priority: 'medium' }
};

// Status configuration
const STATUS_CONFIG = {
    'pending': { label: 'Pending', color: '#f59e0b', icon: '⏳' },
    'in-progress': { label: 'In Progress', color: '#3b82f6', icon: '🔧' },
    'resolved': { label: 'Resolved', color: '#10b981', icon: '✅' },
    'rejected': { label: 'Rejected', color: '#ef4444', icon: '❌' }
};

// Map configuration
const MAP_CONFIG = {
    DEFAULT_CENTER: [20.5937, 78.9629], // India center
    DEFAULT_ZOOM: 5,
    TILE_LAYER: 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',
    ATTRIBUTION: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
};

// Speech recognition configuration
const SPEECH_CONFIG = {
    LANGUAGES: {
        'en-US': 'English',
        'hi-IN': 'हिन्दी (Hindi)',
        'ta-IN': 'தமிழ் (Tamil)',
        'te-IN': 'తెలుగు (Telugu)',
        'bn-IN': 'বাংলা (Bengali)',
        'mr-IN': 'मराठी (Marathi)'
    },
    DEFAULT_LANGUAGE: 'en-US'
};

// AI Chatbot configuration
const CHATBOT_CONFIG = {
    WELCOME_MESSAGE: "Hello! I'm Aura, your AI assistant. I'm here to help you report infrastructure issues. What problem would you like to report?",

    CATEGORY_PROMPTS: {
        'pothole': "I'll help you report a pothole. Can you describe its location and size?",
        'streetlight': "I'll help you report a streetlight fault. Which area is the streetlight located in?",
        'water': "I'll help you report a water leak. Can you describe where the leak is occurring?",
        'garbage': "I'll help you report a garbage collection issue. What's the problem?",
        'other': "Please describe the issue you'd like to report."
    },

    FOLLOW_UP_QUESTIONS: [
        "Can you provide more details about the location?",
        "How severe is the issue?",
        "When did you first notice this problem?",
        "Is this affecting many people in your area?"
    ]
};

// Export configuration
if (typeof module !== 'undefined' && module.exports) {
    module.exports = {
        API_CONFIG,
        DEPARTMENT_ROUTING,
        CATEGORY_CONFIG,
        STATUS_CONFIG,
        MAP_CONFIG,
        SPEECH_CONFIG,
        CHATBOT_CONFIG
    };
}
