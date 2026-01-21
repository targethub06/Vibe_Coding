// Dashboard Module for Department Officers
class Dashboard {
    constructor() {
        this.currentSection = 'overview';
        this.currentOfficer = null;
        this.reports = [];
        this.filters = {
            category: 'all',
            priority: 'all',
            status: 'all'
        };
        this.init();
    }

    init() {
        // Check authentication
        if (!this.checkAuth()) {
            window.location.href = 'office-login.html';
            return;
        }

        this.loadOfficerData();
        this.setupEventListeners();
        this.loadDashboardData();
    }

    checkAuth() {
        const token = localStorage.getItem('officeToken');
        return !!token;
    }

    loadOfficerData() {
        const officerData = localStorage.getItem('officerData');
        if (officerData) {
            this.currentOfficer = JSON.parse(officerData);
            this.updateOfficerUI();
        }
    }

    updateOfficerUI() {
        const officerName = document.getElementById('officerName');
        const officerDept = document.getElementById('officerDept');

        if (officerName && this.currentOfficer) {
            officerName.textContent = this.currentOfficer.name || 'Officer';
        }

        if (officerDept && this.currentOfficer) {
            officerDept.textContent = this.currentOfficer.department || 'Department';
        }
    }

    setupEventListeners() {
        // Navigation
        const navItems = document.querySelectorAll('.nav-item');
        navItems.forEach(item => {
            item.addEventListener('click', (e) => {
                e.preventDefault();
                const section = item.dataset.section;
                this.switchSection(section);
            });
        });

        // Logout
        const logoutBtn = document.getElementById('officeLogout');
        if (logoutBtn) {
            logoutBtn.addEventListener('click', () => this.logout());
        }

        // Refresh button
        const refreshBtn = document.getElementById('refreshBtn');
        if (refreshBtn) {
            refreshBtn.addEventListener('click', () => this.loadDashboardData());
        }

        // Search
        const searchInput = document.getElementById('searchReports');
        if (searchInput) {
            searchInput.addEventListener('input', (e) => this.searchReports(e.target.value));
        }

        // Filters
        const categoryFilter = document.getElementById('categoryFilter');
        if (categoryFilter) {
            categoryFilter.addEventListener('change', (e) => {
                this.filters.category = e.target.value;
                this.applyFilters();
            });
        }

        const priorityFilter = document.getElementById('priorityFilter');
        if (priorityFilter) {
            priorityFilter.addEventListener('change', (e) => {
                this.filters.priority = e.target.value;
                this.applyFilters();
            });
        }
    }

    switchSection(section) {
        // Update navigation
        document.querySelectorAll('.nav-item').forEach(item => {
            item.classList.remove('active');
        });
        document.querySelector(`[data-section="${section}"]`)?.classList.add('active');

        // Update sections
        document.querySelectorAll('.content-section').forEach(sec => {
            sec.classList.add('hidden');
        });
        document.getElementById(`${section}-section`)?.classList.remove('hidden');

        // Update title
        const titles = {
            'overview': 'Dashboard Overview',
            'reports': 'All Reports',
            'pending': 'Pending Reports',
            'in-progress': 'In Progress Reports',
            'resolved': 'Resolved Reports'
        };
        const sectionTitle = document.getElementById('sectionTitle');
        if (sectionTitle) {
            sectionTitle.textContent = titles[section] || 'Dashboard';
        }

        this.currentSection = section;
        this.loadSectionData(section);
    }

    async loadDashboardData() {
        try {
            const response = await apiInstance.getDepartmentReports();

            if (response.success) {
                this.reports = response.reports;
                this.updateStats();
                this.loadSectionData(this.currentSection);
            }
        } catch (error) {
            console.error('Error loading dashboard data:', error);
            showToast('Failed to load dashboard data', 'error');
        }
    }

    updateStats() {
        const pending = this.reports.filter(r => r.status === 'pending').length;
        const inProgress = this.reports.filter(r => r.status === 'in-progress').length;
        const resolved = this.reports.filter(r => r.status === 'resolved').length;
        const total = this.reports.length;

        document.getElementById('statPending').textContent = pending;
        document.getElementById('statInProgress').textContent = inProgress;
        document.getElementById('statResolved').textContent = resolved;
        document.getElementById('statTotal').textContent = total;
        document.getElementById('pendingBadge').textContent = pending;
    }

    loadSectionData(section) {
        let filteredReports = [...this.reports];

        switch (section) {
            case 'pending':
                filteredReports = filteredReports.filter(r => r.status === 'pending');
                this.renderReportsTable(filteredReports, 'pendingReportsList');
                break;
            case 'in-progress':
                filteredReports = filteredReports.filter(r => r.status === 'in-progress');
                this.renderReportsTable(filteredReports, 'inProgressReportsList');
                break;
            case 'resolved':
                filteredReports = filteredReports.filter(r => r.status === 'resolved');
                this.renderReportsTable(filteredReports, 'resolvedReportsList');
                break;
            case 'reports':
                this.renderReportsTable(filteredReports, 'allReportsList');
                break;
            case 'overview':
            default:
                const recentReports = filteredReports.slice(0, 10);
                this.renderReportsTable(recentReports, 'recentReportsList');
                break;
        }
    }

    renderReportsTable(reports, containerId) {
        const container = document.getElementById(containerId);
        if (!container) return;

        if (reports.length === 0) {
            container.innerHTML = '<p style="text-align: center; padding: 2rem; color: var(--text-secondary);">No reports found</p>';
            return;
        }

        const tableHTML = `
            <table class="reports-table">
                <thead>
                    <tr>
                        <th>ID</th>
                        <th>Category</th>
                        <th>Title</th>
                        <th>Priority</th>
                        <th>Status</th>
                        <th>Date</th>
                        <th>Actions</th>
                    </tr>
                </thead>
                <tbody>
                    ${reports.map(report => `
                        <tr>
                            <td>${report.id}</td>
                            <td>${CATEGORY_CONFIG[report.category]?.icon || ''} ${CATEGORY_CONFIG[report.category]?.label || report.category}</td>
                            <td>${report.title}</td>
                            <td><span class="priority-badge priority-${report.priority}">${report.priority}</span></td>
                            <td><span class="status-badge status-${report.status}">${STATUS_CONFIG[report.status]?.label || report.status}</span></td>
                            <td>${this.formatDate(report.createdAt)}</td>
                            <td>
                                <button class="action-btn btn-view" onclick="dashboard.viewReport('${report.id}')">View</button>
                                ${report.status === 'pending' ? `
                                    <button class="action-btn btn-update" onclick="dashboard.updateStatus('${report.id}', 'in-progress')">Start</button>
                                ` : ''}
                                ${report.status === 'in-progress' ? `
                                    <button class="action-btn btn-resolve" onclick="dashboard.openResolutionModal('${report.id}')">Resolve</button>
                                ` : ''}
                            </td>
                        </tr>
                    `).join('')}
                </tbody>
            </table>
        `;

        container.innerHTML = tableHTML;
    }

    async viewReport(reportId) {
        try {
            const response = await apiInstance.getReport(reportId);

            if (response.success) {
                this.showReportDetailModal(response.report);
            }
        } catch (error) {
            console.error('Error loading report:', error);
            showToast('Failed to load report details', 'error');
        }
    }

    showReportDetailModal(report) {
        const modal = document.getElementById('reportDetailModal');
        const modalBody = document.getElementById('reportDetailBody');

        if (!modal || !modalBody) return;

        modalBody.innerHTML = `
            <div class="report-detail">
                <div class="detail-header">
                    <h3>${report.title}</h3>
                    <span class="status-badge status-${report.status}">${STATUS_CONFIG[report.status]?.label || report.status}</span>
                </div>
                <div class="detail-info">
                    <p><strong>Report ID:</strong> ${report.id}</p>
                    <p><strong>Category:</strong> ${CATEGORY_CONFIG[report.category]?.icon || ''} ${CATEGORY_CONFIG[report.category]?.label || report.category}</p>
                    <p><strong>Priority:</strong> <span class="priority-badge priority-${report.priority}">${report.priority}</span></p>
                    <p><strong>Department:</strong> ${report.department}</p>
                    <p><strong>Submitted:</strong> ${this.formatDate(report.createdAt)}</p>
                    <p><strong>Location:</strong> ${report.location?.address || 'N/A'}</p>
                    ${report.phone ? `<p><strong>Contact:</strong> ${report.phone}</p>` : ''}
                </div>
                <div class="detail-description">
                    <h4>Description</h4>
                    <p>${report.description}</p>
                </div>
                ${report.photos && report.photos.length > 0 ? `
                    <div class="detail-photos">
                        <h4>Photos</h4>
                        <div class="photo-grid">
                            ${report.photos.map(photo => `<img src="${photo}" alt="Report photo" style="max-width: 200px; border-radius: var(--radius-md);">`).join('')}
                        </div>
                    </div>
                ` : ''}
                ${report.timeline ? `
                    <div class="detail-timeline">
                        <h4>Timeline</h4>
                        <div class="timeline">
                            ${report.timeline.map(item => `
                                <div class="timeline-item ${item.status === report.status ? 'active' : ''}">
                                    <div class="timeline-date">${this.formatDate(item.timestamp)}</div>
                                    <div class="timeline-title">${STATUS_CONFIG[item.status]?.label || item.status}</div>
                                    <div class="timeline-description">${item.note || ''}</div>
                                </div>
                            `).join('')}
                        </div>
                    </div>
                ` : ''}
            </div>
        `;

        openModal('reportDetailModal');
    }

    async updateStatus(reportId, newStatus) {
        try {
            const response = await apiInstance.updateReportStatus(reportId, newStatus, `Status updated to ${newStatus}`);

            if (response.success) {
                showToast('Status updated successfully', 'success');
                this.loadDashboardData();
            }
        } catch (error) {
            console.error('Error updating status:', error);
            showToast('Failed to update status', 'error');
        }
    }

    openResolutionModal(reportId) {
        document.getElementById('resolutionReportId').value = reportId;
        openModal('resolutionModal');
    }

    applyFilters() {
        let filtered = [...this.reports];

        if (this.filters.category !== 'all') {
            filtered = filtered.filter(r => r.category === this.filters.category);
        }

        if (this.filters.priority !== 'all') {
            filtered = filtered.filter(r => r.priority === this.filters.priority);
        }

        this.renderReportsTable(filtered, 'allReportsList');
    }

    searchReports(query) {
        if (!query) {
            this.loadSectionData(this.currentSection);
            return;
        }

        const filtered = this.reports.filter(r =>
            r.id.toLowerCase().includes(query.toLowerCase()) ||
            r.title.toLowerCase().includes(query.toLowerCase()) ||
            r.description.toLowerCase().includes(query.toLowerCase())
        );

        const containerId = this.currentSection === 'overview' ? 'recentReportsList' :
            this.currentSection === 'reports' ? 'allReportsList' :
                `${this.currentSection}ReportsList`;

        this.renderReportsTable(filtered, containerId);
    }

    formatDate(dateString) {
        const date = new Date(dateString);
        return date.toLocaleDateString() + ' ' + date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    }

    logout() {
        localStorage.removeItem('officeToken');
        localStorage.removeItem('officerData');
        showToast('Logged out successfully', 'info');
        setTimeout(() => {
            window.location.href = 'office-login.html';
        }, 1000);
    }
}

// Resolution form handler
document.addEventListener('DOMContentLoaded', () => {
    const dashboard = new Dashboard();
    window.dashboard = dashboard;

    // Resolution form
    const resolutionForm = document.getElementById('resolutionForm');
    if (resolutionForm) {
        resolutionForm.addEventListener('submit', async (e) => {
            e.preventDefault();

            const reportId = document.getElementById('resolutionReportId').value;
            const notes = document.getElementById('resolutionNotes').value;
            const afterPhoto = document.getElementById('afterPhoto').files[0];

            if (!afterPhoto) {
                showToast('Please upload an after photo', 'warning');
                return;
            }

            try {
                showToast('Submitting resolution...', 'info');

                // Upload photo
                const uploadResponse = await apiInstance.uploadFile(afterPhoto);

                const resolutionData = {
                    notes,
                    afterPhoto: uploadResponse.url
                };

                const response = await apiInstance.resolveReport(reportId, resolutionData);

                if (response.success) {
                    showToast('Report marked as resolved!', 'success');
                    closeModal('resolutionModal');
                    resolutionForm.reset();
                    dashboard.loadDashboardData();
                }
            } catch (error) {
                console.error('Error resolving report:', error);
                showToast('Failed to resolve report', 'error');
            }
        });
    }

    // After photo preview
    const afterPhotoInput = document.getElementById('afterPhoto');
    if (afterPhotoInput) {
        afterPhotoInput.addEventListener('change', (e) => {
            const file = e.target.files[0];
            if (file) {
                const reader = new FileReader();
                reader.onload = (e) => {
                    const preview = document.getElementById('afterPhotoPreview');
                    if (preview) {
                        preview.innerHTML = `<img src="${e.target.result}" style="max-width: 100%; border-radius: var(--radius-md);">`;
                    }
                };
                reader.readAsDataURL(file);
            }
        });
    }
});

// Modal functions
function openModal(modalId) {
    const modal = document.getElementById(modalId);
    if (modal) {
        modal.classList.remove('hidden');
        document.body.style.overflow = 'hidden';
    }
}

function closeModal(modalId) {
    const modal = document.getElementById(modalId);
    if (modal) {
        modal.classList.add('hidden');
        document.body.style.overflow = 'auto';
    }
}

// Toast notification
function showToast(message, type = 'info') {
    const toast = document.getElementById('toast');
    if (!toast) return;

    toast.textContent = message;
    toast.className = `toast ${type}`;
    toast.classList.remove('hidden');

    setTimeout(() => {
        toast.classList.add('hidden');
    }, 3000);
}

// Modal close buttons
document.addEventListener('DOMContentLoaded', () => {
    const closeButtons = document.querySelectorAll('.modal-close');
    closeButtons.forEach(btn => {
        btn.addEventListener('click', (e) => {
            const modalId = e.target.dataset.modal;
            closeModal(modalId);
        });
    });
});
