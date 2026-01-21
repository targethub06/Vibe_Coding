// Enhanced Dashboard with District Analytics
class EnhancedDashboard {
    constructor() {
        this.currentDistrict = 'all';
        this.charts = {};
        this.mapInstance = null;
        this.init();
    }

    init() {
        this.loadDistrictData();
        this.initializeCharts();
        this.initializeMap();
        this.setupEventListeners();
        this.startAutoRefresh();
    }

    setupEventListeners() {
        // District selector
        const districtSelect = document.getElementById('districtSelect');
        if (districtSelect) {
            districtSelect.addEventListener('change', (e) => {
                this.currentDistrict = e.target.value;
                this.loadDistrictData();
                this.updateCharts();
                this.updateMap();
            });
        }

        // Refresh button
        const refreshBtn = document.getElementById('refreshDashboard');
        if (refreshBtn) {
            refreshBtn.addEventListener('click', () => {
                this.loadDistrictData();
                this.updateCharts();
                this.updateMap();
            });
        }
    }

    async loadDistrictData() {
        try {
            const endpoint = this.currentDistrict === 'all'
                ? '/api/statistics/all'
                : `/api/statistics/district/${this.currentDistrict}`;

            const response = await fetch(API_BASE_URL + endpoint, {
                headers: {
                    'Authorization': `Bearer ${localStorage.getItem('officeToken')}`
                }
            });

            if (response.ok) {
                const data = await response.json();
                this.updateDashboardStats(data);
            }
        } catch (error) {
            console.error('Error loading district data:', error);
        }
    }

    updateDashboardStats(data) {
        // Update stat cards
        const stats = {
            total: data.totalReports || 0,
            pending: data.pendingReports || 0,
            inProgress: data.inProgressReports || 0,
            resolved: data.resolvedReports || 0,
            avgResolutionTime: data.avgResolutionTime || 0,
            resolutionRate: data.resolutionRate || 0
        };

        document.getElementById('statTotal').textContent = stats.total;
        document.getElementById('statPending').textContent = stats.pending;
        document.getElementById('statInProgress').textContent = stats.inProgress;
        document.getElementById('statResolved').textContent = stats.resolved;

        if (document.getElementById('statAvgTime')) {
            document.getElementById('statAvgTime').textContent = `${stats.avgResolutionTime} days`;
        }

        if (document.getElementById('statResolutionRate')) {
            document.getElementById('statResolutionRate').textContent = `${stats.resolutionRate}%`;
        }

        // Update frequent problems
        if (data.frequentProblems) {
            this.updateFrequentProblems(data.frequentProblems);
        }
    }

    updateFrequentProblems(problems) {
        const container = document.getElementById('frequentProblems');
        if (!container) return;

        container.innerHTML = problems.map((problem, index) => `
            <div class="problem-item" style="animation: slideIn 0.3s ease ${index * 0.1}s both;">
                <div class="problem-rank">#${index + 1}</div>
                <div class="problem-details">
                    <div class="problem-name">${this.getCategoryLabel(problem.category)}</div>
                    <div class="problem-count">${problem.count} reports</div>
                </div>
                <div class="problem-bar">
                    <div class="problem-bar-fill" style="width: ${(problem.count / problems[0].count) * 100}%"></div>
                </div>
            </div>
        `).join('');
    }

    getCategoryLabel(category) {
        const labels = {
            pothole: '🕳️ Potholes',
            streetlight: '💡 Streetlight Issues',
            water: '💧 Water Leaks',
            garbage: '🗑️ Garbage Collection',
            drainage: '🚰 Drainage Problems',
            road: '🛣️ Road Damage',
            park: '🌳 Park Maintenance',
            other: '📋 Other Issues'
        };
        return labels[category] || category;
    }

    initializeCharts() {
        this.createReportsChart();
        this.createCategoryChart();
        this.createTrendChart();
    }

    createReportsChart() {
        const canvas = document.getElementById('reportsChart');
        if (!canvas) return;

        const ctx = canvas.getContext('2d');

        // Simple bar chart for reports by status
        this.charts.reports = {
            canvas: canvas,
            data: {
                pending: 45,
                inProgress: 32,
                resolved: 123
            }
        };

        this.drawBarChart(ctx, this.charts.reports.data);
    }

    createCategoryChart() {
        const canvas = document.getElementById('categoryChart');
        if (!canvas) return;

        const ctx = canvas.getContext('2d');

        // Pie chart for categories
        this.charts.category = {
            canvas: canvas,
            data: {
                'Potholes': 45,
                'Streetlights': 32,
                'Water': 28,
                'Garbage': 25,
                'Other': 20
            }
        };

        this.drawPieChart(ctx, this.charts.category.data);
    }

    createTrendChart() {
        const canvas = document.getElementById('trendChart');
        if (!canvas) return;

        const ctx = canvas.getContext('2d');

        // Line chart for trends
        this.charts.trend = {
            canvas: canvas,
            data: [12, 19, 15, 25, 22, 30, 28]
        };

        this.drawLineChart(ctx, this.charts.trend.data);
    }

    drawBarChart(ctx, data) {
        const canvas = ctx.canvas;
        const width = canvas.width;
        const height = canvas.height;
        const padding = 40;

        ctx.clearRect(0, 0, width, height);

        const values = Object.values(data);
        const labels = Object.keys(data);
        const maxValue = Math.max(...values);
        const barWidth = (width - padding * 2) / values.length - 20;

        // Draw bars
        values.forEach((value, index) => {
            const barHeight = (value / maxValue) * (height - padding * 2);
            const x = padding + index * (barWidth + 20);
            const y = height - padding - barHeight;

            // Gradient
            const gradient = ctx.createLinearGradient(0, y, 0, height - padding);
            gradient.addColorStop(0, '#667eea');
            gradient.addColorStop(1, '#764ba2');

            ctx.fillStyle = gradient;
            ctx.fillRect(x, y, barWidth, barHeight);

            // Label
            ctx.fillStyle = '#4a5568';
            ctx.font = '12px Inter';
            ctx.textAlign = 'center';
            ctx.fillText(labels[index], x + barWidth / 2, height - padding + 20);
            ctx.fillText(value, x + barWidth / 2, y - 10);
        });
    }

    drawPieChart(ctx, data) {
        const canvas = ctx.canvas;
        const centerX = canvas.width / 2;
        const centerY = canvas.height / 2;
        const radius = Math.min(centerX, centerY) - 40;

        ctx.clearRect(0, 0, canvas.width, canvas.height);

        const total = Object.values(data).reduce((a, b) => a + b, 0);
        const colors = ['#667eea', '#764ba2', '#f093fb', '#4facfe', '#43e97b'];

        let currentAngle = -Math.PI / 2;

        Object.entries(data).forEach(([label, value], index) => {
            const sliceAngle = (value / total) * 2 * Math.PI;

            // Draw slice
            ctx.beginPath();
            ctx.moveTo(centerX, centerY);
            ctx.arc(centerX, centerY, radius, currentAngle, currentAngle + sliceAngle);
            ctx.closePath();
            ctx.fillStyle = colors[index % colors.length];
            ctx.fill();

            // Draw label
            const labelAngle = currentAngle + sliceAngle / 2;
            const labelX = centerX + Math.cos(labelAngle) * (radius + 30);
            const labelY = centerY + Math.sin(labelAngle) * (radius + 30);

            ctx.fillStyle = '#2d3748';
            ctx.font = '11px Inter';
            ctx.textAlign = 'center';
            ctx.fillText(label, labelX, labelY);
            ctx.fillText(value, labelX, labelY + 15);

            currentAngle += sliceAngle;
        });
    }

    drawLineChart(ctx, data) {
        const canvas = ctx.canvas;
        const width = canvas.width;
        const height = canvas.height;
        const padding = 40;

        ctx.clearRect(0, 0, width, height);

        const maxValue = Math.max(...data);
        const stepX = (width - padding * 2) / (data.length - 1);
        const stepY = (height - padding * 2) / maxValue;

        // Draw grid
        ctx.strokeStyle = '#e2e8f0';
        ctx.lineWidth = 1;
        for (let i = 0; i <= 5; i++) {
            const y = padding + (height - padding * 2) * (i / 5);
            ctx.beginPath();
            ctx.moveTo(padding, y);
            ctx.lineTo(width - padding, y);
            ctx.stroke();
        }

        // Draw line
        ctx.beginPath();
        ctx.strokeStyle = '#667eea';
        ctx.lineWidth = 3;
        ctx.lineJoin = 'round';

        data.forEach((value, index) => {
            const x = padding + index * stepX;
            const y = height - padding - value * stepY;

            if (index === 0) {
                ctx.moveTo(x, y);
            } else {
                ctx.lineTo(x, y);
            }
        });

        ctx.stroke();

        // Draw points
        data.forEach((value, index) => {
            const x = padding + index * stepX;
            const y = height - padding - value * stepY;

            ctx.beginPath();
            ctx.arc(x, y, 5, 0, 2 * Math.PI);
            ctx.fillStyle = '#667eea';
            ctx.fill();
            ctx.strokeStyle = '#fff';
            ctx.lineWidth = 2;
            ctx.stroke();
        });
    }

    updateCharts() {
        if (this.charts.reports) {
            const ctx = this.charts.reports.canvas.getContext('2d');
            this.drawBarChart(ctx, this.charts.reports.data);
        }
        if (this.charts.category) {
            const ctx = this.charts.category.canvas.getContext('2d');
            this.drawPieChart(ctx, this.charts.category.data);
        }
        if (this.charts.trend) {
            const ctx = this.charts.trend.canvas.getContext('2d');
            this.drawLineChart(ctx, this.charts.trend.data);
        }
    }

    initializeMap() {
        const mapContainer = document.getElementById('dashboardMap');
        if (!mapContainer || typeof L === 'undefined') return;

        // Initialize Leaflet map
        this.mapInstance = L.map('dashboardMap').setView([20.5937, 78.9629], 5); // India center

        L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
            attribution: '© OpenStreetMap contributors'
        }).addTo(this.mapInstance);

        // Add sample markers for districts
        this.addDistrictMarkers();
    }

    addDistrictMarkers() {
        if (!this.mapInstance) return;

        // Sample district data with coordinates
        const districts = [
            { name: 'North District', lat: 28.7041, lng: 77.1025, reports: 45 },
            { name: 'South District', lat: 28.5355, lng: 77.3910, reports: 32 },
            { name: 'East District', lat: 28.6692, lng: 77.4538, reports: 28 },
            { name: 'West District', lat: 28.6358, lng: 77.0222, reports: 25 }
        ];

        districts.forEach(district => {
            const marker = L.circleMarker([district.lat, district.lng], {
                radius: Math.sqrt(district.reports) * 2,
                fillColor: '#667eea',
                color: '#fff',
                weight: 2,
                opacity: 1,
                fillOpacity: 0.6
            }).addTo(this.mapInstance);

            marker.bindPopup(`
                <strong>${district.name}</strong><br>
                Reports: ${district.reports}
            `);
        });
    }

    updateMap() {
        // Refresh map markers based on current district
        if (this.mapInstance) {
            this.mapInstance.eachLayer((layer) => {
                if (layer instanceof L.CircleMarker) {
                    this.mapInstance.removeLayer(layer);
                }
            });
            this.addDistrictMarkers();
        }
    }

    startAutoRefresh() {
        // Refresh data every 5 minutes
        setInterval(() => {
            this.loadDistrictData();
        }, 5 * 60 * 1000);
    }
}

// Initialize enhanced dashboard
document.addEventListener('DOMContentLoaded', () => {
    if (document.getElementById('dashboardMap')) {
        new EnhancedDashboard();
    }
});
