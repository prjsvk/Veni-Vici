class VeniViciApp {
    constructor() {
        this.baseUrl = 'https://collectionapi.metmuseum.org/public/collection/v1';
        this.currentItem = null;
        this.banList = new Set();
        this.history = [];
        this.seenObjectIds = new Set();
        this.allObjectIds = [];
        this.isInitialized = false;
        
        this.initializeApp();
    }

    async initializeApp() {
        try {
            // Get all object IDs on startup
            await this.loadAllObjectIds();
            
            this.discoverBtn = document.getElementById('discover-btn');
            this.banListElement = document.getElementById('ban-list');
            this.historyElement = document.getElementById('history');
            this.banCountElement = document.getElementById('ban-count');
            this.historyCountElement = document.getElementById('history-count');
            this.itemImage = document.getElementById('item-image');
            this.loadingSpinner = document.getElementById('loading-spinner');
            
            this.discoverBtn.addEventListener('click', () => this.fetchRandomArtwork());
            
            // Add initial click listeners for attributes
            this.setupAttributeListeners();

            this.isInitialized = true;
            this.discoverBtn.textContent = 'Start Discovering!';
            
        } catch (error) {
            console.error('Failed to initialize app:', error);
            this.displayError('Failed to initialize. Please refresh the page.');
        }
    }

    async loadAllObjectIds() {
        try {
            const response = await fetch(`${this.baseUrl}/objects`);
            if (!response.ok) throw new Error('Failed to fetch object list');
            
            const data = await response.json();
            this.allObjectIds = data.objectIDs || [];
            console.log(`Loaded ${this.allObjectIds.length} object IDs`);
        } catch (error) {
            console.error('Error loading object IDs:', error);
            throw error;
        }
    }

    setupAttributeListeners() {
        // Remove existing listeners and add new ones
        document.querySelectorAll('.clickable-attribute').forEach(attr => {
            attr.replaceWith(attr.cloneNode(true));
        });

        // Add new listeners
        document.querySelectorAll('.clickable-attribute').forEach(attr => {
            attr.addEventListener('click', (e) => {
                e.stopPropagation();
                this.toggleBanList(e.target);
            });
        });
    }

    async fetchRandomArtwork() {
        if (!this.isInitialized) return;

        try {
            this.setLoadingState(true);
            
            let artwork = null;
            let attempts = 0;
            const maxAttempts = 20;

            while (attempts < maxAttempts && !artwork) {
                const randomObjectId = this.getRandomObjectId();
                
                if (!randomObjectId || this.seenObjectIds.has(randomObjectId)) {
                    attempts++;
                    continue;
                }

                artwork = await this.fetchArtworkData(randomObjectId);
                
                if (artwork && this.isArtworkValid(artwork) && this.isArtworkAllowed(artwork)) {
                    break;
                } else {
                    artwork = null;
                    attempts++;
                }
            }

            if (artwork) {
                await this.displayArtwork(artwork);
                this.addToHistory(artwork);
                this.seenObjectIds.add(artwork.objectID);
            } else {
                this.displayError('No suitable artwork found. Try removing items from your ban list or refresh the page.');
            }

        } catch (error) {
            console.error('Error fetching artwork:', error);
            this.displayError('Failed to fetch artwork. Please try again.');
        } finally {
            this.setLoadingState(false);
        }
    }

    getRandomObjectId() {
        if (this.allObjectIds.length === 0) return null;
        
        const availableIds = this.allObjectIds.filter(id => !this.seenObjectIds.has(id));
        if (availableIds.length === 0) {
            // Reset seen objects if we've seen them all
            this.seenObjectIds.clear();
            return this.allObjectIds[Math.floor(Math.random() * this.allObjectIds.length)];
        }
        
        return availableIds[Math.floor(Math.random() * availableIds.length)];
    }

    async fetchArtworkData(objectId) {
        try {
            const response = await fetch(`${this.baseUrl}/objects/${objectId}`);
            if (!response.ok) return null;
            
            const artwork = await response.json();
            return artwork;
        } catch (error) {
            console.error('Error fetching artwork data:', error);
            return null;
        }
    }

    isArtworkValid(artwork) {
        return artwork && 
               artwork.primaryImage && 
               artwork.title && 
               artwork.objectID &&
               !artwork.message; // Filter out error messages
    }

    isArtworkAllowed(artwork) {
        if (this.banList.size === 0) return true;

        for (const bannedItem of this.banList) {
            const [type, value] = bannedItem.split(':|:');
            
            switch (type) {
                case 'artist':
                    if (artwork.artistDisplayName && artwork.artistDisplayName.toLowerCase().includes(value.toLowerCase())) {
                        return false;
                    }
                    break;
                case 'culture':
                    if (artwork.culture && artwork.culture.toLowerCase().includes(value.toLowerCase())) {
                        return false;
                    }
                    break;
                case 'department':
                    if (artwork.department && artwork.department.toLowerCase().includes(value.toLowerCase())) {
                        return false;
                    }
                    break;
                case 'period':
                    if (artwork.period && artwork.period.toLowerCase().includes(value.toLowerCase())) {
                        return false;
                    }
                    break;
            }
        }
        return true;
    }

    async displayArtwork(artwork) {
        this.currentItem = artwork;
        
        // Preload image
        await this.preloadImage(artwork.primaryImage);
        
        // Update UI
        this.itemImage.src = artwork.primaryImage;
        this.itemImage.alt = artwork.title;
        this.itemImage.style.display = 'block';
        this.itemImage.classList.add('loaded');

        document.getElementById('item-title').textContent = artwork.title || 'Untitled';
        
        // Update attributes
        this.updateAttribute('artist', artwork.artistDisplayName || 'Unknown', 'artist');
        this.updateAttribute('date', artwork.objectDate || 'Unknown date', 'period');
        this.updateAttribute('culture', artwork.culture || 'Unknown culture', 'culture');
        this.updateAttribute('department', artwork.department || 'Unknown department', 'department');

        // Update attribute styles based on ban list
        this.updateAttributeStyles();
    }

    updateAttribute(elementId, value, type) {
        const element = document.getElementById(elementId);
        element.textContent = value;
        element.setAttribute('data-type', type);
        element.setAttribute('data-value', value);
    }

    updateAttributeStyles() {
        document.querySelectorAll('.clickable-attribute').forEach(attr => {
            const type = attr.getAttribute('data-type');
            const value = attr.getAttribute('data-value');
            const banKey = `${type}:|:${value}`;
            
            if (this.banList.has(banKey)) {
                attr.classList.add('banned');
            } else {
                attr.classList.remove('banned');
            }
        });
    }

    async preloadImage(src) {
        return new Promise((resolve, reject) => {
            const img = new Image();
            img.onload = resolve;
            img.onerror = reject;
            img.src = src;
        });
    }

    toggleBanList(element) {
        const type = element.getAttribute('data-type');
        const value = element.getAttribute('data-value');
        
        if (!type || !value || value === 'Unknown' || value === 'Unknown date' || value === 'Unknown culture' || value === 'Unknown department') {
            return;
        }

        const banKey = `${type}:|:${value}`;

        if (this.banList.has(banKey)) {
            this.banList.delete(banKey);
        } else {
            this.banList.add(banKey);
        }

        this.updateBanListDisplay();
        this.updateAttributeStyles();
    }

    updateBanListDisplay() {
        this.banListElement.innerHTML = '';
        this.banCountElement.textContent = `(${this.banList.size})`;

        if (this.banList.size === 0) {
            this.banListElement.innerHTML = '<p class="empty-message">No banned attributes yet</p>';
            return;
        }

        Array.from(this.banList).forEach(banKey => {
            const [type, value] = banKey.split(':|:');
            const banItem = document.createElement('div');
            banItem.className = 'ban-item';
            banItem.innerHTML = `
                <span>${this.truncateText(value, 20)}</span>
                <span class="ban-type">${type}</span>
            `;
            banItem.addEventListener('click', () => {
                this.banList.delete(banKey);
                this.updateBanListDisplay();
                this.updateAttributeStyles();
            });
            this.banListElement.appendChild(banItem);
        });
    }

    addToHistory(artwork) {
        this.history.unshift({
            ...artwork,
            timestamp: new Date().toLocaleTimeString()
        });
        
        // Keep only last 8 items
        if (this.history.length > 8) {
            this.history.pop();
        }
        
        this.updateHistoryDisplay();
    }

    updateHistoryDisplay() {
        this.historyElement.innerHTML = '';
        this.historyCountElement.textContent = `(${this.history.length})`;

        if (this.history.length === 0) {
            this.historyElement.innerHTML = '<p class="empty-message">No history yet</p>';
            return;
        }

        this.history.forEach(artwork => {
            const historyItem = document.createElement('div');
            historyItem.className = 'history-item';
            historyItem.addEventListener('click', () => this.displayArtwork(artwork));
            
            const imageUrl = artwork.primaryImage || '';
            const title = artwork.title || 'Untitled';
            const artist = artwork.artistDisplayName || 'Unknown Artist';
            
            historyItem.innerHTML = `
                ${imageUrl ? `<img src="${imageUrl}" alt="${title}" class="history-image" onerror="this.style.display='none'">` : ''}
                <div class="history-title">${this.truncateText(title, 25)}</div>
                <div class="history-artist">${this.truncateText(artist, 20)}</div>
            `;
            
            this.historyElement.appendChild(historyItem);
        });
    }

    setLoadingState(isLoading) {
        if (isLoading) {
            this.discoverBtn.disabled = true;
            this.discoverBtn.textContent = 'Discovering...';
            this.loadingSpinner.style.display = 'block';
            this.itemImage.style.display = 'none';
        } else {
            this.discoverBtn.disabled = false;
            this.discoverBtn.textContent = 'Discover New Art';
            this.loadingSpinner.style.display = 'none';
        }
    }

    displayError(message) {
        const itemCard = document.getElementById('current-item');
        
        // Remove existing error message
        const existingError = itemCard.querySelector('.error-message');
        if (existingError) {
            existingError.remove();
        }
        
        const errorElement = document.createElement('div');
        errorElement.className = 'error-message';
        errorElement.textContent = message;
        
        itemCard.querySelector('.item-details').prepend(errorElement);
        
        this.itemImage.style.display = 'none';
        this.loadingSpinner.style.display = 'none';
    }

    truncateText(text, maxLength) {
        if (!text) return '';
        return text.length > maxLength ? text.substring(0, maxLength) + '...' : text;
    }
}

// Initialize the app when the page loads
document.addEventListener('DOMContentLoaded', () => {
    new VeniViciApp();
});

// Add error handling for images
document.addEventListener('error', (e) => {
    if (e.target.tagName === 'IMG') {
        e.target.style.display = 'none';
    }
}, true);