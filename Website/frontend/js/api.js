// API Helper Functions
class API {
    constructor() {
        this.baseURL = API_CONFIG.BASE_URL;
        this.timeout = API_CONFIG.TIMEOUT;
    }

    // Get auth token from localStorage
    getToken() {
        return localStorage.getItem('authToken');
    }

    // Get office auth token
    getOfficeToken() {
        return localStorage.getItem('officeToken');
    }

    // Build headers
    buildHeaders(includeAuth = true, isFormData = false) {
        const headers = {};

        if (!isFormData) {
            headers['Content-Type'] = 'application/json';
        }

        if (includeAuth) {
            const token = this.getToken() || this.getOfficeToken();
            if (token) {
                headers['Authorization'] = `Bearer ${token}`;
            }
        }

        return headers;
    }

    // Make HTTP request
    async request(endpoint, options = {}) {
        const url = `${this.baseURL}${endpoint}`;
        const config = {
            ...options,
            headers: this.buildHeaders(
                options.includeAuth !== false,
                options.body instanceof FormData
            )
        };

        try {
            const controller = new AbortController();
            const timeoutId = setTimeout(() => controller.abort(), this.timeout);

            const response = await fetch(url, {
                ...config,
                signal: controller.signal
            });

            clearTimeout(timeoutId);

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || 'Request failed');
            }

            return data;
        } catch (error) {
            if (error.name === 'AbortError') {
                throw new Error('Request timeout');
            }
            throw error;
        }
    }

    // GET request
    async get(endpoint, options = {}) {
        return this.request(endpoint, {
            method: 'GET',
            ...options
        });
    }

    // POST request
    async post(endpoint, data, options = {}) {
        return this.request(endpoint, {
            method: 'POST',
            body: data instanceof FormData ? data : JSON.stringify(data),
            ...options
        });
    }

    // PUT request
    async put(endpoint, data, options = {}) {
        return this.request(endpoint, {
            method: 'PUT',
            body: data instanceof FormData ? data : JSON.stringify(data),
            ...options
        });
    }

    // DELETE request
    async delete(endpoint, options = {}) {
        return this.request(endpoint, {
            method: 'DELETE',
            ...options
        });
    }

    // Upload file
    async uploadFile(file) {
        const formData = new FormData();
        formData.append('file', file);

        return this.post(API_CONFIG.ENDPOINTS.UPLOAD, formData);
    }

    // Upload multiple files
    async uploadFiles(files) {
        const uploadPromises = Array.from(files).map(file => this.uploadFile(file));
        return Promise.all(uploadPromises);
    }

    // Auth APIs
    async register(userData) {
        return this.post(API_CONFIG.ENDPOINTS.REGISTER, userData, { includeAuth: false });
    }

    async login(credentials) {
        return this.post(API_CONFIG.ENDPOINTS.LOGIN, credentials, { includeAuth: false });
    }

    async officeLogin(credentials) {
        return this.post(API_CONFIG.ENDPOINTS.OFFICE_LOGIN, credentials, { includeAuth: false });
    }

    async logout() {
        return this.post(API_CONFIG.ENDPOINTS.LOGOUT);
    }

    // Report APIs
    async createReport(reportData) {
        return this.post(API_CONFIG.ENDPOINTS.CREATE_REPORT, reportData);
    }

    async getReports(filters = {}) {
        const queryString = new URLSearchParams(filters).toString();
        return this.get(`${API_CONFIG.ENDPOINTS.GET_REPORTS}?${queryString}`);
    }

    async getReport(id) {
        return this.get(API_CONFIG.ENDPOINTS.GET_REPORT.replace(':id', id));
    }

    async updateReport(id, data) {
        return this.put(API_CONFIG.ENDPOINTS.UPDATE_REPORT.replace(':id', id), data);
    }

    async deleteReport(id) {
        return this.delete(API_CONFIG.ENDPOINTS.DELETE_REPORT.replace(':id', id));
    }

    async getMyReports(status = 'all') {
        return this.get(`${API_CONFIG.ENDPOINTS.MY_REPORTS}?status=${status}`);
    }

    async trackReport(id) {
        return this.get(API_CONFIG.ENDPOINTS.TRACK_REPORT.replace(':id', id));
    }

    // Department APIs
    async getDepartmentReports(filters = {}) {
        const queryString = new URLSearchParams(filters).toString();
        return this.get(`${API_CONFIG.ENDPOINTS.DEPARTMENT_REPORTS}?${queryString}`);
    }

    async updateReportStatus(id, status, notes = '') {
        return this.post(API_CONFIG.ENDPOINTS.UPDATE_STATUS, {
            reportId: id,
            status,
            notes
        });
    }

    async resolveReport(id, resolutionData) {
        return this.post(API_CONFIG.ENDPOINTS.RESOLVE_REPORT, {
            reportId: id,
            ...resolutionData
        });
    }

    // Stats API
    async getStats() {
        return this.get(API_CONFIG.ENDPOINTS.STATS);
    }
}

// Create global API instance
const api = new API();

// Mock API for development (when backend is not available)
class MockAPI extends API {
    constructor() {
        super();
        this.mockData = {
            reports: [],
            users: [],
            nextReportId: 1
        };
        this.initMockData();
    }

    initMockData() {
        // Initialize with some sample data
        this.mockData.reports = [
            {
                id: 'RPT-2026-001',
                category: 'pothole',
                title: 'Large pothole on Main Street',
                description: 'There is a large pothole causing traffic issues',
                location: { lat: 28.6139, lng: 77.2090, address: 'Main Street, Delhi' },
                status: 'pending',
                priority: 'high',
                photos: [],
                createdAt: new Date().toISOString(),
                userId: 'user1',
                department: 'roads'
            }
        ];
    }

    async register(userData) {
        await this.delay(500);
        const user = {
            id: `user${this.mockData.users.length + 1}`,
            ...userData,
            createdAt: new Date().toISOString()
        };
        this.mockData.users.push(user);
        const token = btoa(JSON.stringify({ userId: user.id, email: user.email }));
        return { success: true, token, user };
    }

    async login(credentials) {
        await this.delay(500);
        const user = this.mockData.users.find(u => u.email === credentials.email);
        if (!user) {
            throw new Error('Invalid credentials');
        }
        const token = btoa(JSON.stringify({ userId: user.id, email: user.email }));
        return { success: true, token, user };
    }

    async officeLogin(credentials) {
        await this.delay(500);
        const token = btoa(JSON.stringify({
            department: credentials.department,
            employeeId: credentials.employeeId
        }));
        return {
            success: true,
            token,
            officer: {
                name: 'Officer Name',
                department: credentials.department,
                employeeId: credentials.employeeId
            }
        };
    }

    async createReport(reportData) {
        await this.delay(800);
        const report = {
            id: `RPT-2026-${String(this.mockData.nextReportId++).padStart(3, '0')}`,
            ...reportData,
            status: 'pending',
            department: DEPARTMENT_ROUTING[reportData.category] || 'admin',
            priority: CATEGORY_CONFIG[reportData.category]?.priority || 'medium',
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
            timeline: [
                {
                    status: 'pending',
                    timestamp: new Date().toISOString(),
                    note: 'Report submitted'
                }
            ]
        };
        this.mockData.reports.push(report);
        return { success: true, report };
    }

    async getReports(filters = {}) {
        await this.delay(300);
        let reports = [...this.mockData.reports];

        if (filters.status && filters.status !== 'all') {
            reports = reports.filter(r => r.status === filters.status);
        }
        if (filters.category && filters.category !== 'all') {
            reports = reports.filter(r => r.category === filters.category);
        }

        return { success: true, reports };
    }

    async getReport(id) {
        await this.delay(300);
        const report = this.mockData.reports.find(r => r.id === id);
        if (!report) {
            throw new Error('Report not found');
        }
        return { success: true, report };
    }

    async getMyReports(status = 'all') {
        return this.getReports({ status });
    }

    async trackReport(id) {
        return this.getReport(id);
    }

    async getDepartmentReports(filters = {}) {
        return this.getReports(filters);
    }

    async updateReportStatus(id, status, notes = '') {
        await this.delay(500);
        const report = this.mockData.reports.find(r => r.id === id);
        if (!report) {
            throw new Error('Report not found');
        }
        report.status = status;
        report.updatedAt = new Date().toISOString();
        report.timeline.push({
            status,
            timestamp: new Date().toISOString(),
            note: notes || `Status updated to ${status}`
        });
        return { success: true, report };
    }

    async resolveReport(id, resolutionData) {
        await this.delay(500);
        const report = this.mockData.reports.find(r => r.id === id);
        if (!report) {
            throw new Error('Report not found');
        }
        report.status = 'resolved';
        report.resolution = resolutionData;
        report.resolvedAt = new Date().toISOString();
        report.timeline.push({
            status: 'resolved',
            timestamp: new Date().toISOString(),
            note: resolutionData.notes || 'Issue resolved'
        });
        return { success: true, report };
    }

    async getStats() {
        await this.delay(300);
        const stats = {
            total: this.mockData.reports.length,
            pending: this.mockData.reports.filter(r => r.status === 'pending').length,
            inProgress: this.mockData.reports.filter(r => r.status === 'in-progress').length,
            resolved: this.mockData.reports.filter(r => r.status === 'resolved').length
        };
        return { success: true, stats };
    }

    delay(ms) {
        return new Promise(resolve => setTimeout(resolve, ms));
    }
}

// Use MockAPI for development
const apiInstance = new MockAPI();
