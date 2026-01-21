// Map Module
class MapManager {
    constructor() {
        this.map = null;
        this.marker = null;
        this.selectedLocation = null;
        this.isMapVisible = false;
        this.init();
    }

    init() {
        this.setupEventListeners();
    }

    setupEventListeners() {
        // Get current location button
        const getCurrentLocationBtn = document.getElementById('getCurrentLocation');
        if (getCurrentLocationBtn) {
            getCurrentLocationBtn.addEventListener('click', () => this.getCurrentLocation());
        }

        // Select on map button
        const selectOnMapBtn = document.getElementById('selectOnMap');
        if (selectOnMapBtn) {
            selectOnMapBtn.addEventListener('click', () => this.toggleMap());
        }

        // Clear location button
        const clearLocationBtn = document.getElementById('clearLocation');
        if (clearLocationBtn) {
            clearLocationBtn.addEventListener('click', () => this.clearLocation());
        }
    }

    getCurrentLocation() {
        if (!navigator.geolocation) {
            showToast('Geolocation is not supported by your browser', 'error');
            return;
        }

        showToast('Getting your location...', 'info');

        navigator.geolocation.getCurrentPosition(
            (position) => {
                const lat = position.coords.latitude;
                const lng = position.coords.longitude;
                this.setLocation(lat, lng);
                this.reverseGeocode(lat, lng);
            },
            (error) => {
                console.error('Geolocation error:', error);
                showToast('Unable to get your location. Please select on map.', 'error');
            },
            {
                enableHighAccuracy: true,
                timeout: 10000,
                maximumAge: 0
            }
        );
    }

    async reverseGeocode(lat, lng) {
        try {
            const response = await fetch(
                `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}`
            );
            const data = await response.json();

            if (data.display_name) {
                this.updateLocationDisplay(lat, lng, data.display_name);
            } else {
                this.updateLocationDisplay(lat, lng, `${lat.toFixed(6)}, ${lng.toFixed(6)}`);
            }
        } catch (error) {
            console.error('Reverse geocoding error:', error);
            this.updateLocationDisplay(lat, lng, `${lat.toFixed(6)}, ${lng.toFixed(6)}`);
        }
    }

    setLocation(lat, lng) {
        this.selectedLocation = { lat, lng };

        if (this.map) {
            if (this.marker) {
                this.map.removeLayer(this.marker);
            }

            this.marker = L.marker([lat, lng], {
                draggable: true
            }).addTo(this.map);

            this.marker.on('dragend', (e) => {
                const position = e.target.getLatLng();
                this.setLocation(position.lat, position.lng);
                this.reverseGeocode(position.lat, position.lng);
            });

            this.map.setView([lat, lng], 15);
        }
    }

    updateLocationDisplay(lat, lng, address) {
        this.selectedLocation = { lat, lng, address };

        const selectedLocationDiv = document.getElementById('selectedLocation');
        const locationText = document.getElementById('locationText');

        if (selectedLocationDiv && locationText) {
            locationText.textContent = address;
            selectedLocationDiv.classList.remove('hidden');
        }

        showToast('Location selected successfully', 'success');
    }

    toggleMap() {
        const mapContainer = document.getElementById('map');
        if (!mapContainer) return;

        if (this.isMapVisible) {
            mapContainer.classList.add('hidden');
            this.isMapVisible = false;
        } else {
            mapContainer.classList.remove('hidden');
            this.isMapVisible = true;

            if (!this.map) {
                this.initMap();
            }
        }
    }

    initMap() {
        const mapContainer = document.getElementById('map');
        if (!mapContainer) return;

        // Initialize map
        this.map = L.map('map').setView(MAP_CONFIG.DEFAULT_CENTER, MAP_CONFIG.DEFAULT_ZOOM);

        // Add tile layer
        L.tileLayer(MAP_CONFIG.TILE_LAYER, {
            attribution: MAP_CONFIG.ATTRIBUTION,
            maxZoom: 19
        }).addTo(this.map);

        // Add click event to map
        this.map.on('click', (e) => {
            const lat = e.latlng.lat;
            const lng = e.latlng.lng;
            this.setLocation(lat, lng);
            this.reverseGeocode(lat, lng);
        });

        // Try to get user's location and center map
        if (navigator.geolocation) {
            navigator.geolocation.getCurrentPosition(
                (position) => {
                    const lat = position.coords.latitude;
                    const lng = position.coords.longitude;
                    this.map.setView([lat, lng], 13);
                },
                (error) => {
                    console.log('Could not get location for map center:', error);
                }
            );
        }
    }

    clearLocation() {
        this.selectedLocation = null;

        if (this.marker && this.map) {
            this.map.removeLayer(this.marker);
            this.marker = null;
        }

        const selectedLocationDiv = document.getElementById('selectedLocation');
        if (selectedLocationDiv) {
            selectedLocationDiv.classList.add('hidden');
        }

        showToast('Location cleared', 'info');
    }

    getLocation() {
        return this.selectedLocation;
    }
}

// Initialize map manager
let mapManager;

document.addEventListener('DOMContentLoaded', () => {
    if (document.getElementById('map')) {
        mapManager = new MapManager();
    }
});
