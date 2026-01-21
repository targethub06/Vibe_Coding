// Report Management Module
class ReportManager {
    constructor() {
        this.uploadedPhotos = [];
        this.init();
    }

    init() {
        this.setupEventListeners();
        this.loadMyReports();
    }

    setupEventListeners() {
        // Report form submission
        const reportForm = document.getElementById('reportForm');
        if (reportForm) {
            reportForm.addEventListener('submit', (e) => {
                e.preventDefault();
                this.submitReport();
            });
        }

        // Reset form button
        const resetBtn = document.getElementById('resetForm');
        if (resetBtn) {
            resetBtn.addEventListener('click', () => this.resetForm());
        }

        // File upload
        const fileInput = document.getElementById('issuePhoto');
        if (fileInput) {
            fileInput.addEventListener('change', (e) => this.handleFileUpload(e));
        }

        // Drag and drop for file upload
        const uploadArea = document.getElementById('fileUploadArea');
        if (uploadArea) {
            uploadArea.addEventListener('dragover', (e) => {
                e.preventDefault();
                uploadArea.style.borderColor = 'var(--primary-color)';
            });

            uploadArea.addEventListener('dragleave', () => {
                uploadArea.style.borderColor = '';
            });

            uploadArea.addEventListener('drop', (e) => {
                e.preventDefault();
                uploadArea.style.borderColor = '';
                const files = e.dataTransfer.files;
                this.processFiles(files);
            });
        }

        // Status filter
        const statusFilter = document.getElementById('statusFilter');
        if (statusFilter) {
            statusFilter.addEventListener('change', (e) => {
                this.loadMyReports(e.target.value);
            });
        }

        // Track button
        const trackBtn = document.getElementById('trackBtn');
        if (trackBtn) {
            trackBtn.addEventListener('click', () => this.trackReport());
        }

        // Navigation
        const navLinks = document.querySelectorAll('.nav-link');
        navLinks.forEach(link => {
            link.addEventListener('click', (e) => {
                e.preventDefault();
                const target = link.getAttribute('href').substring(1);
                this.showSection(target);

                navLinks.forEach(l => l.classList.remove('active'));
                link.classList.add('active');
            });
        });
    }

    async submitReport() {
        if (!authManager.requireAuth()) {
            return;
        }

        const category = document.getElementById('issueCategory').value;
        const title = document.getElementById('issueTitle').value;
        const description = document.getElementById('issueDescription').value;
        const phone = document.getElementById('contactPhone').value;

        if (!category || !title || !description) {
            showToast('Please fill in all required fields', 'warning');
            return;
        }

        const location = mapManager ? mapManager.getLocation() : null;
        if (!location) {
            showToast('Please select a location', 'warning');
            return;
        }

        try {
            showToast('Submitting report...', 'info');

            // Upload photos if any
            let photoUrls = [];
            if (this.uploadedPhotos.length > 0) {
                const uploadResults = await apiInstance.uploadFiles(this.uploadedPhotos);
                photoUrls = uploadResults.map(result => result.url);
            }

            const reportData = {
                category,
                title,
                description,
                location,
                phone,
                photos: photoUrls,
                userId: authManager.currentUser.id
            };

            const response = await apiInstance.createReport(reportData);

            if (response.success) {
                showToast(`Report submitted successfully! ID: ${response.report.id}`, 'success');
                this.resetForm();

                // Show tracking info
                setTimeout(() => {
                    showToast(`Track your report with ID: ${response.report.id}`, 'info');
                }, 2000);
            }
        } catch (error) {
            console.error('Error submitting report:', error);
            showToast(error.message || 'Failed to submit report', 'error');
        }
    }

    handleFileUpload(event) {
        const files = event.target.files;
        this.processFiles(files);
    }

    processFiles(files) {
        const fileArray = Array.from(files);

        // Validate file count
        if (this.uploadedPhotos.length + fileArray.length > API_CONFIG.UPLOAD.MAX_FILES) {
            showToast(`Maximum ${API_CONFIG.UPLOAD.MAX_FILES} photos allowed`, 'warning');
            return;
        }

        fileArray.forEach(file => {
            // Validate file type
            if (!API_CONFIG.UPLOAD.ALLOWED_TYPES.includes(file.type)) {
                showToast(`${file.name} is not a valid image format`, 'warning');
                return;
            }

            // Validate file size
            if (file.size > API_CONFIG.UPLOAD.MAX_SIZE) {
                showToast(`${file.name} exceeds maximum size of 5MB`, 'warning');
                return;
            }

            this.uploadedPhotos.push(file);
            this.displayPhotoPreview(file);
        });
    }

    displayPhotoPreview(file) {
        const preview = document.getElementById('photoPreview');
        if (!preview) return;

        const reader = new FileReader();
        reader.onload = (e) => {
            const previewItem = document.createElement('div');
            previewItem.className = 'preview-item';

            const img = document.createElement('img');
            img.src = e.target.result;

            const removeBtn = document.createElement('button');
            removeBtn.className = 'preview-remove';
            removeBtn.textContent = '✕';
            removeBtn.onclick = () => {
                const index = this.uploadedPhotos.indexOf(file);
                if (index > -1) {
                    this.uploadedPhotos.splice(index, 1);
                }
                previewItem.remove();
            };

            previewItem.appendChild(img);
            previewItem.appendChild(removeBtn);
            preview.appendChild(previewItem);
        };

        reader.readAsDataURL(file);
    }

    resetForm() {
        const reportForm = document.getElementById('reportForm');
        if (reportForm) {
            reportForm.reset();
        }

        this.uploadedPhotos = [];
        const preview = document.getElementById('photoPreview');
        if (preview) {
            preview.innerHTML = '';
        }

        if (mapManager) {
            mapManager.clearLocation();
        }

        showToast('Form reset', 'info');
    }

    async loadMyReports(status = 'all') {
        if (!authManager.isAuthenticated()) {
            return;
        }

        try {
            const response = await apiInstance.getMyReports(status);

            if (response.success) {
                this.displayReports(response.reports);
            }
        } catch (error) {
            console.error('Error loading reports:', error);
        }
    }

    displayReports(reports) {
        const reportsList = document.getElementById('reportsList');
        if (!reportsList) return;

        if (reports.length === 0) {
            reportsList.innerHTML = '<p style="text-align: center; color: var(--text-secondary); padding: 2rem;">No reports found</p>';
            return;
        }

        reportsList.innerHTML = reports.map(report => `
            <div class="report-card" onclick="reportManager.viewReportDetails('${report.id}')">
                <div class="report-header">
                    <span class="report-id">${report.id}</span>
                    <span class="status-badge status-${report.status}">${STATUS_CONFIG[report.status]?.label || report.status}</span>
                </div>
                <h3 class="report-title">${report.title}</h3>
                <p class="report-category">${CATEGORY_CONFIG[report.category]?.icon || ''} ${CATEGORY_CONFIG[report.category]?.label || report.category}</p>
                <p class="report-description">${report.description}</p>
                <div class="report-footer">
                    <span class="report-date">${this.formatDate(report.createdAt)}</span>
                    <span class="report-date">📍 ${report.location?.address || 'Location'}</span>
                </div>
            </div>
        `).join('');
    }

    async viewReportDetails(reportId) {
        try {
            const response = await apiInstance.getReport(reportId);

            if (response.success) {
                this.showReportDetailModal(response.report);
            }
        } catch (error) {
            console.error('Error loading report details:', error);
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
                    <p><strong>Priority:</strong> ${report.priority}</p>
                    <p><strong>Department:</strong> ${report.department}</p>
                    <p><strong>Submitted:</strong> ${this.formatDate(report.createdAt)}</p>
                    <p><strong>Location:</strong> ${report.location?.address || 'N/A'}</p>
                </div>
                <div class="detail-description">
                    <h4>Description</h4>
                    <p>${report.description}</p>
                </div>
                ${report.photos && report.photos.length > 0 ? `
                    <div class="detail-photos">
                        <h4>Photos</h4>
                        <div class="photo-grid">
                            ${report.photos.map(photo => `<img src="${photo}" alt="Report photo">`).join('')}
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
                ${report.resolution ? `
                    <div class="detail-resolution">
                        <h4>Resolution</h4>
                        <p>${report.resolution.notes}</p>
                        ${report.resolution.afterPhoto ? `
                            <img src="${report.resolution.afterPhoto}" alt="After resolution" style="max-width: 100%; border-radius: var(--radius-md); margin-top: 1rem;">
                        ` : ''}
                    </div>
                ` : ''}
            </div>
        `;

        openModal('reportDetailModal');
    }

    async trackReport() {
        const trackingId = document.getElementById('trackingId').value.trim();

        if (!trackingId) {
            showToast('Please enter a report ID', 'warning');
            return;
        }

        try {
            const response = await apiInstance.trackReport(trackingId);

            if (response.success) {
                this.displayTrackingResult(response.report);
            }
        } catch (error) {
            console.error('Error tracking report:', error);
            showToast('Report not found', 'error');
        }
    }

    displayTrackingResult(report) {
        const resultDiv = document.getElementById('trackingResult');
        if (!resultDiv) return;

        resultDiv.innerHTML = `
            <div class="tracking-detail">
                <h3>${report.title}</h3>
                <div class="tracking-info">
                    <p><strong>Status:</strong> <span class="status-badge status-${report.status}">${STATUS_CONFIG[report.status]?.label || report.status}</span></p>
                    <p><strong>Category:</strong> ${CATEGORY_CONFIG[report.category]?.label || report.category}</p>
                    <p><strong>Department:</strong> ${report.department}</p>
                    <p><strong>Submitted:</strong> ${this.formatDate(report.createdAt)}</p>
                </div>
                ${report.timeline ? `
                    <div class="timeline">
                        ${report.timeline.map(item => `
                            <div class="timeline-item ${item.status === report.status ? 'active' : ''}">
                                <div class="timeline-date">${this.formatDate(item.timestamp)}</div>
                                <div class="timeline-title">${STATUS_CONFIG[item.status]?.label || item.status}</div>
                                <div class="timeline-description">${item.note || ''}</div>
                            </div>
                        `).join('')}
                    </div>
                ` : ''}
            </div>
        `;

        resultDiv.classList.remove('hidden');
    }

    showSection(sectionId) {
        const sections = document.querySelectorAll('.hero-section, .report-section, .my-reports-section, .track-section');
        sections.forEach(section => {
            section.classList.add('hidden');
        });

        const targetSection = document.getElementById(sectionId);
        if (targetSection) {
            targetSection.classList.remove('hidden');
        }

        // Load data for specific sections
        if (sectionId === 'my-reports') {
            this.loadMyReports();
        }
    }

    formatDate(dateString) {
        const date = new Date(dateString);
        const now = new Date();
        const diff = now - date;
        const days = Math.floor(diff / (1000 * 60 * 60 * 24));

        if (days === 0) {
            const hours = Math.floor(diff / (1000 * 60 * 60));
            if (hours === 0) {
                const minutes = Math.floor(diff / (1000 * 60));
                return `${minutes} minute${minutes !== 1 ? 's' : ''} ago`;
            }
            return `${hours} hour${hours !== 1 ? 's' : ''} ago`;
        } else if (days === 1) {
            return 'Yesterday';
        } else if (days < 7) {
            return `${days} days ago`;
        } else {
            return date.toLocaleDateString();
        }
    }
}

// Initialize report manager
let reportManager;

document.addEventListener('DOMContentLoaded', () => {
    reportManager = new ReportManager();
});
