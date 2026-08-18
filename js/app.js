// ================================
// Travel Website - Main App
// Data Recording & Interactive Features
// ================================

// OpenWeatherMap API Configuration
const WEATHER_API_KEY = 'demo'; // Free public access - works without signup for demo
const WEATHER_API_URL = 'https://api.open-meteo.com/v1/forecast'; // Open-Meteo (no key required!)

class TravelApp {
    constructor() {
        this.bookings = this.loadBookings();
        this.wishlist = this.loadWishlist();
        this.interactions = this.loadInteractions();
        this.weatherCache = new Map(); // Cache weather data
        this.allPackages = []; // Initialize packages array
        this.init();
    }

    // Initialize the app
    init() {
        this.setupEventListeners();
        this.setupThemeToggle();
        this.setupMobileMenu();
        this.renderDestinations();
        this.populateDestinationDropdown();
        this.renderPackages();
        this.renderDashboard();
        this.trackPageView();
    }

    // ================================
    // Data Storage Methods
    // ================================

    loadBookings() {
        const saved = localStorage.getItem('travelBookings');
        return saved ? JSON.parse(saved) : [];
    }

    loadWishlist() {
        const saved = localStorage.getItem('travelWishlist');
        return saved ? JSON.parse(saved) : [];
    }

    loadInteractions() {
        const saved = localStorage.getItem('travelInteractions');
        return saved ? JSON.parse(saved) : [];
    }

    saveBookings() {
        localStorage.setItem('travelBookings', JSON.stringify(this.bookings));
        this.recordInteraction('booking_saved', `Booking saved for ${this.bookings[this.bookings.length - 1].destination}`);
    }

    saveWishlist() {
        localStorage.setItem('travelWishlist', JSON.stringify(this.wishlist));
    }

    saveInteractions() {
        localStorage.setItem('travelInteractions', JSON.stringify(this.interactions));
    }

    // ================================
    // Interaction Tracking
    // ================================

    recordInteraction(action, details) {
        const interaction = {
            action,
            details,
            timestamp: new Date().toLocaleString(),
            timeOnly: new Date().toLocaleTimeString()
        };
        this.interactions.push(interaction);
        this.saveInteractions();
    }

    trackPageView() {
        this.recordInteraction('page_view', `Page loaded - ${document.title}`);
    }

    // ================================
    // Weather API Methods
    // ================================

    async fetchWeather(destination) {
        // Check cache first
        if (this.weatherCache.has(destination)) {
            const cached = this.weatherCache.get(destination);
            if (Date.now() - cached.timestamp < 30 * 60 * 1000) { // 30 min cache
                return cached.data;
            }
        }

        try {
            // Destination coordinates (major travel destinations)
            const coordinates = {
                'Goa': { lat: 15.2993, lon: 73.8243 },
                'Manali': { lat: 32.2396, lon: 77.1887 },
                'Paris': { lat: 48.8566, lon: 2.3522 },
                'Dubai': { lat: 25.2048, lon: 55.2708 },
                'Bali': { lat: -8.6500, lon: 115.2167 },
                'Tokyo': { lat: 35.6762, lon: 139.6503 },
                'Shimla': { lat: 31.7725, lon: 77.1623 },
                'Ooty': { lat: 11.4102, lon: 76.6950 },
                'Darjeeling': { lat: 27.0360, lon: 88.2648 },
                'Munnar': { lat: 10.5869, lon: 77.0595 },
                'Nainital': { lat: 29.3919, lon: 79.4504 },
                'Mussoorie': { lat: 30.4608, lon: 78.4653 },
                'Coorg': { lat: 12.3381, lon: 75.7522 },
                'Mahabaleshwar': { lat: 17.9161, lon: 73.6472 },
                'Jaipur': { lat: 26.8124, lon: 75.8262 },
                'Udaipur': { lat: 24.5854, lon: 73.7125 },
                'Jodhpur': { lat: 26.2389, lon: 73.0243 },
                'Agra': { lat: 27.1767, lon: 78.0081 },
                'Hampi': { lat: 15.3350, lon: 76.4636 },
                'Varanasi': { lat: 25.3176, lon: 82.9739 },
                'Khajuraho': { lat: 24.8316, lon: 79.9864 },
                'Mumbai': { lat: 19.0760, lon: 72.8777 },
                'Delhi': { lat: 28.7041, lon: 77.1025 },
                'Bangalore': { lat: 12.9716, lon: 77.5946 },
                'Hyderabad': { lat: 17.3850, lon: 78.4867 },
                'Chennai': { lat: 13.0827, lon: 80.2707 },
                'Kolkata': { lat: 22.5726, lon: 88.3639 },
                'Ladakh': { lat: 34.1526, lon: 77.5771 },
                'Alleppey': { lat: 9.4981, lon: 76.3388 }
            };

            const coords = coordinates[destination] || { lat: 20, lon: 77 }; // Default to India center

            // Using Open-Meteo API (free, no authentication needed)
            const response = await fetch(
                `${WEATHER_API_URL}?latitude=${coords.lat}&longitude=${coords.lon}&current=temperature_2m,relative_humidity_2m,weather_code,wind_speed_10m&temperature_unit=celsius`
            );

            if (!response.ok) throw new Error('Weather API error');

            const data = await response.json();
            const current = data.current;

            const weatherData = {
                temp: Math.round(current.temperature_2m),
                humidity: current.relative_humidity_2m,
                windSpeed: Math.round(current.wind_speed_10m),
                condition: this.getWeatherCondition(current.weather_code),
                icon: this.getWeatherIcon(current.weather_code),
                timestamp: Date.now()
            };

            // Cache the data
            this.weatherCache.set(destination, {
                data: weatherData,
                timestamp: Date.now()
            });

            return weatherData;
        } catch (error) {
            console.error('Weather fetch error:', error);
            return {
                temp: '--',
                humidity: '--',
                windSpeed: '--',
                condition: 'Unable to load',
                icon: '❓'
            };
        }
    }

    getWeatherCondition(code) {
        // WMO Weather interpretation codes
        const conditions = {
            0: 'Clear sky',
            1: 'Mainly clear',
            2: 'Partly cloudy',
            3: 'Overcast',
            45: 'Foggy',
            48: 'Depositing rime fog',
            51: 'Light drizzle',
            53: 'Moderate drizzle',
            55: 'Dense drizzle',
            61: 'Slight rain',
            63: 'Moderate rain',
            65: 'Heavy rain',
            71: 'Slight snow',
            73: 'Moderate snow',
            75: 'Heavy snow',
            77: 'Snow grains',
            80: 'Slight rain showers',
            81: 'Moderate rain showers',
            82: 'Violent rain showers',
            85: 'Slight snow showers',
            86: 'Heavy snow showers',
            95: 'Thunderstorm',
            96: 'Thunderstorm with slight hail',
            99: 'Thunderstorm with heavy hail'
        };
        return conditions[code] || 'Unknown';
    }

    getWeatherIcon(code) {
        if (code === 0) return '☀️';
        if (code === 1 || code === 2) return '⛅';
        if (code === 3) return '☁️';
        if ([45, 48].includes(code)) return '🌫️';
        if ([51, 53, 55, 61, 63, 65, 80, 81, 82].includes(code)) return '🌧️';
        if ([71, 73, 75, 77, 85, 86].includes(code)) return '❄️';
        if ([95, 96, 99].includes(code)) return '⛈️';
        return '🌤️';
    }

    // ================================
    // Render Destinations
    // ================================

    renderDestinations() {
        // Use DESTINATIONS_DATABASE from destinations-data.js
        if (typeof DESTINATIONS_DATABASE === 'undefined') {
            console.error('DESTINATIONS_DATABASE not loaded');
            return;
        }

        const destinationsGrid = document.getElementById('destinationsGrid');
        if (!destinationsGrid) return;

        destinationsGrid.innerHTML = DESTINATIONS_DATABASE.map(dest => `
            <div class="destination-card" data-destination="${dest.name}">
                <img src="${dest.image}" alt="${dest.name}" loading="lazy">
                <div class="destination-info">
                    <h3>${dest.name}</h3>
                    <p class="category-tag">${dest.category}</p>
                    <div class="weather-widget" data-dest="${dest.name}">
                        <div class="weather-loading">
                            <span class="spinner-mini"></span> Loading weather...
                        </div>
                    </div>
                    <p>${dest.description}</p>
                    <button class="wishlist-btn" onclick="event.stopPropagation();">
                        <i class="fas fa-heart"></i> Add to Wishlist
                    </button>
                </div>
            </div>
        `).join('');

        // Add click event listeners to destination cards
        document.querySelectorAll('.destination-card').forEach(card => {
            card.addEventListener('click', () => {
                const destination = card.querySelector('.destination-info h3')?.textContent;
                if (destination) {
                    this.trackDestinationView(destination);
                }
            });
        });

        // Render specialized sections
        this.renderTrendingDestinations();
        this.renderBudgetFriendlyDestinations();
        this.renderHoneymoonDestinations();
        this.renderFamilyDestinations();

        // Load weather data
        this.loadWeatherForAllDestinations();
    }

    loadWeatherForAllDestinations() {
        const weatherWidgets = document.querySelectorAll('.weather-widget');
        weatherWidgets.forEach(widget => {
            const destination = widget.dataset.dest;
            if (destination) {
                this.fetchWeather(destination).then(weather => {
                    widget.innerHTML = `
                        <div class="weather-display">
                            <div class="weather-icon">${weather.icon}</div>
                            <div class="weather-info">
                                <div class="weather-temp">${weather.temp}°C</div>
                                <div class="weather-condition">${weather.condition}</div>
                            </div>
                        </div>
                    `;
                });
            }
        });
    }

    trackDestinationView(destination) {
        this.recordInteraction('destination_viewed', `Viewed: ${destination}`);
    }

    populateDestinationDropdown() {
        const destinationSelect = document.getElementById('destination');
        if (!destinationSelect || typeof DESTINATIONS_DATABASE === 'undefined') return;

        // Get all unique destination names sorted alphabetically
        const allDestinations = DESTINATIONS_DATABASE.map(d => d.name).sort();

        // Build options for the select
        const optionsHtml = allDestinations.map(name => 
            `<option value="${name}">${name}</option>`
        ).join('');

        // Preserve the placeholder option
        destinationSelect.innerHTML = `<option value="">Choose a destination...</option>${optionsHtml}`;
    }

    renderTrendingDestinations() {
        const trending = [
            { 
                name: 'Dubai - Skyline 🌆', 
                description: 'Modern metropolis with world-class luxury',
                image: 'images/dubai.jpg', 
                rank: 1,
                rating: 4.9,
                reviews: 4521,
                visits: '2.4M',
                highlights: ['Burj Khalifa', 'Desert Safari', 'Shopping'],
                trending_score: 98
            },
            { 
                name: 'Paris - City View 🗼', 
                description: 'Timeless romance in the City of Light',
                image: 'images/paris.jpg', 
                rank: 2,
                rating: 4.8,
                reviews: 5234,
                visits: '3.1M',
                highlights: ['Eiffel Tower', 'Museums', 'Cafes'],
                trending_score: 96
            },
            { 
                name: 'Bali - Tropical Paradise 🌴', 
                description: 'Exotic beaches and ancient temples',
                image: 'images/bali.jpg', 
                rank: 3,
                rating: 4.7,
                reviews: 3456,
                visits: '1.8M',
                highlights: ['Temples', 'Beaches', 'Rice Terraces'],
                trending_score: 94
            },
            { 
                name: 'Tokyo - Japan 🇯🇵', 
                description: 'Innovation meets tradition',
                image: 'images/tokyo.jpg', 
                rank: 4,
                rating: 4.8,
                reviews: 2987,
                visits: '2.5M',
                highlights: ['Tech', 'Culture', 'Food'],
                trending_score: 92
            },
            { 
                name: 'Manali - Mountains 🏔', 
                description: 'Adventure in the Himalayan foothills',
                image: 'images/manali.jpg', 
                rank: 5,
                rating: 4.6,
                reviews: 1892,
                visits: '892K',
                highlights: ['Trekking', 'Skiing', 'Adventure'],
                trending_score: 88
            }
        ];

        const trendingGrid = document.getElementById('trendingGrid');
        if (!trendingGrid) return;

        trendingGrid.innerHTML = trending.map(dest => `
            <div class="trending-card rank-${dest.rank}">
                <div class="ranking-badge">
                    <div class="rank-number">${dest.rank}</div>
                    <div class="rank-label">Top</div>
                </div>

                <div class="trending-image-wrapper">
                    <img src="${dest.image}" alt="${dest.name}" loading="lazy" class="trending-image">
                    <div class="trending-overlay">
                        <button class="trending-explore-btn" onclick="app.recordInteraction('trending_clicked', '${dest.name}')">
                            <i class="fas fa-arrow-right"></i> Explore
                        </button>
                    </div>
                    <div class="trending-score">
                        <span class="score-label">Trending</span>
                        <span class="score-value">${dest.trending_score}%</span>
                    </div>
                </div>

                <div class="trending-content">
                    <h3 class="trending-title">${dest.name}</h3>
                    <p class="trending-description">${dest.description}</p>

                    <div class="trending-stats">
                        <div class="stat-item">
                            <i class="fas fa-star"></i>
                            <span class="stat-value">${dest.rating}</span>
                            <span class="stat-label">(${dest.reviews.toLocaleString()})</span>
                        </div>
                        <div class="stat-item">
                            <i class="fas fa-users"></i>
                            <span class="stat-value">${dest.visits}</span>
                            <span class="stat-label">visits/yr</span>
                        </div>
                    </div>

                    <div class="trending-highlights">
                        ${dest.highlights.map(h => `<span class="highlight-tag">${h}</span>`).join('')}
                    </div>

                    <button class="btn btn-primary trending-btn" onclick="app.recordInteraction('trending_booked', '${dest.name}')">
                        Book Now
                    </button>
                </div>
            </div>
        `).join('');
    }

    renderBudgetFriendlyDestinations() {
        const budget = [
            { name: 'Goa - Beaches 🌊', description: 'Affordable beach', image: 'images/goa.jpg', price: 'From ₹25,000' },
            { name: 'Manali - Mountains 🏔', description: 'Budget trekking', image: 'images/manali.jpg', price: 'From ₹20,000' },
            { name: 'Agra - Taj Mahal 🕌', description: 'Iconic monument', image: 'images/agra.jpg', price: 'From ₹18,000' },
            { name: 'Jaipur - Pink City 🏛️', description: 'Heritage tours', image: 'images/jaipur.jpg', price: 'From ₹22,000' },
            { name: 'Varanasi - Spiritual City 🕉️', description: 'Spiritual journey', image: 'images/varanasi.jpg', price: 'From ₹15,000' }
        ];

        const budgetGrid = document.getElementById('budgetGrid');
        if (!budgetGrid) return;

        budgetGrid.innerHTML = budget.map(dest => `
            <div class="budget-card">
                <img src="${dest.image}" alt="${dest.name}" loading="lazy">
                <span class="price-tag">${dest.price}</span>
                <div class="card-info">
                    <h3>${dest.name}</h3>
                    <p>${dest.description}</p>
                    <button class="btn btn-small">Book Now</button>
                </div>
            </div>
        `).join('');
    }

    renderHoneymoonDestinations() {
        const honeymoon = [
            { name: 'Paris - City View 🗼', description: 'Romantic city', image: 'images/paris.jpg', vibe: '💕' },
            { name: 'Udaipur - City of Lakes 🏰', description: 'Romantic palaces', image: 'images/udaipur.jpg', vibe: '💕' },
            { name: 'Bali - Tropical Paradise 🌴', description: 'Beach resorts', image: 'images/bali.jpg', vibe: '💕' },
            { name: 'Dubai - Skyline 🌆', description: 'Luxury experience', image: 'images/dubai.jpg', vibe: '💎' },
            { name: 'Goa - Beaches 🌊', description: 'Moonlit beaches', image: 'images/goa.jpg', vibe: '💕' }
        ];

        const honeymoonGrid = document.getElementById('honeymoonGrid');
        if (!honeymoonGrid) return;

        honeymoonGrid.innerHTML = honeymoon.map(dest => `
            <div class="honeymoon-card">
                <img src="${dest.image}" alt="${dest.name}" loading="lazy">
                <span class="heart-badge">${dest.vibe}</span>
                <div class="card-info">
                    <h3>${dest.name}</h3>
                    <p>${dest.description}</p>
                    <button class="btn btn-small">Book</button>
                </div>
            </div>
        `).join('');
    }

    renderFamilyDestinations() {
        const family = [
            { name: 'Manali - Mountains 🏔', description: 'Adventure activities', image: 'images/manali.jpg', type: '👨‍👩‍👧‍👦' },
            { name: 'Goa - Beaches 🌊', description: 'Beach fun', image: 'images/goa.jpg', type: '👨‍👩‍👧‍👦' },
            { name: 'Delhi - Capital City 🏛️', description: 'Museums', image: 'images/delhi.jpg', type: '🏛️' },
            { name: 'Jaipur - Pink City 🏛️', description: 'Kid-friendly', image: 'images/jaipur.jpg', type: '🎡' },
            { name: 'Mumbai - Bollywood City 🎬', description: 'Entertainment', image: 'images/mumbai.jpg', type: '🎪' }
        ];

        const familyGrid = document.getElementById('familyGrid');
        if (!familyGrid) return;

        familyGrid.innerHTML = family.map(dest => `
            <div class="family-card">
                <img src="${dest.image}" alt="${dest.name}" loading="lazy">
                <span class="family-badge">${dest.type}</span>
                <div class="card-info">
                    <h3>${dest.name}</h3>
                    <p>${dest.description}</p>
                    <button class="btn btn-small">Plan Trip</button>
                </div>
            </div>
        `).join('');
    }

    // ================================
    // Render Packages
    // ================================

    renderPackages() {
        const packages = [
            {
                id: 1, name: 'Goa Beach Escape', destination: 'Goa',
                days: 3, price: 25000, originalPrice: 30000,
                image: 'images/goa.jpg', rating: 4.8, reviews: 234,
                type: 'Beach Relax', difficulty: 'Easy',
                includes: ['Hotel (3 nights)', 'Airport Transfer', 'Daily Breakfast', 'Beach Activities'],
                activities: ['Snorkeling', 'Water Sports', 'Beach Volleyball', 'Spa & Wellness'],
                best_time: 'Oct - Mar',
                featured: true
            },
            {
                id: 2, name: 'Manali Adventure', destination: 'Manali',
                days: 5, price: 35000, originalPrice: 42000,
                image: 'images/manali.jpg', rating: 4.9, reviews: 512,
                type: 'Adventure Trek', difficulty: 'Medium',
                includes: ['Resort Stay', 'All Meals', 'Guide Service', 'Equipment Rental'],
                activities: ['Trekking', 'Hiking', 'Rock Climbing', 'Paragliding'],
                best_time: 'Jun - Aug',
                featured: true
            },
            {
                id: 3, name: 'Rajasthan Royal', destination: 'Jaipur & Udaipur',
                days: 7, price: 42000, originalPrice: 55000,
                image: 'images/jaipur.jpg', rating: 4.7, reviews: 389,
                type: 'Heritage Tour', difficulty: 'Easy',
                includes: ['Palace Hotels', 'All Meals', 'Heritage Tours', 'Local Guide'],
                activities: ['Palace Tours', 'Camel Ride', 'Cultural Shows', 'Shopping'],
                best_time: 'Oct - Mar',
                featured: false
            },
            {
                id: 4, name: 'Paris Romantic', destination: 'Paris',
                days: 4, price: 85000, originalPrice: 110000,
                image: 'images/paris.jpg', rating: 5.0, reviews: 678,
                type: 'Romantic Escape', difficulty: 'Easy',
                includes: ['Luxury Hotel', '4-Star Dining', 'Seine Cruise', 'Museum Passes'],
                activities: ['Eiffel Tower', 'Louvre Visit', 'Cafe Culture', 'Night Tours'],
                best_time: 'Apr - Oct',
                featured: true
            },
            {
                id: 5, name: 'Agra Taj Mahal', destination: 'Agra & Delhi',
                days: 4, price: 28000, originalPrice: 35000,
                image: 'images/agra.jpg', rating: 4.9, reviews: 445,
                type: 'Heritage Monument', difficulty: 'Easy',
                includes: ['Hotel Stay', 'Breakfast & Dinner', 'Tour Guide', 'Monument Entry'],
                activities: ['Taj Mahal Sunrise', 'Red Fort', 'Local Markets', 'Heritage Walks'],
                best_time: 'Oct - Mar',
                featured: false
            },
            {
                id: 6, name: 'Dubai Luxury', destination: 'Dubai',
                days: 5, price: 75000, originalPrice: 95000,
                image: 'images/dubai.jpg', rating: 4.8, reviews: 623,
                type: 'Luxury Shopping', difficulty: 'Easy',
                includes: ['5-Star Hotel', 'Premium Dining', 'Desert Safari', 'Shopping Tour'],
                activities: ['Shopping Mall', 'Burj Khalifa', 'Desert Safari', 'Spa'],
                best_time: 'Nov - Feb',
                featured: false
            }
        ];

        this.allPackages = packages;
        
        // Add filter/sort section
        this.renderPackageControls();
        this.displayPackages(packages);
    }

    renderPackageControls() {
        const packagesSection = document.querySelector('.packages');
        let controlsContainer = packagesSection.querySelector('.package-controls');
        
        if (!controlsContainer) {
            controlsContainer = document.createElement('div');
            controlsContainer.className = 'package-controls';
            packagesSection.querySelector('.container').appendChild(controlsContainer);
        }

        controlsContainer.innerHTML = `
            <div class="control-item">
                <label>Sort By:</label>
                <select onchange="app.sortPackages(this.value);" class="package-filter">
                    <option value="featured">Featured Deals</option>
                    <option value="price-low">Price (Low to High)</option>
                    <option value="price-high">Price (High to Low)</option>
                    <option value="rating">Highest Rated</option>
                    <option value="duration">Duration (Short to Long)</option>
                </select>
            </div>
            <div class="control-item">
                <label>Difficulty:</label>
                <select onchange="app.filterPackages('difficulty', this.value);" class="package-filter">
                    <option value="">All Levels</option>
                    <option value="Easy">Easy</option>
                    <option value="Medium">Medium</option>
                    <option value="Hard">Hard</option>
                </select>
            </div>
            <div class="control-item">
                <label>Type:</label>
                <select onchange="app.filterPackages('type', this.value);" class="package-filter">
                    <option value="">All Types</option>
                    <option value="Beach Relax">Beach Relax</option>
                    <option value="Adventure Trek">Adventure Trek</option>
                    <option value="Heritage Tour">Heritage Tour</option>
                    <option value="Romantic Escape">Romantic Escape</option>
                </select>
            </div>
        `;
    }

    sortPackages(sortBy) {
        let sorted = [...this.allPackages];

        switch(sortBy) {
            case 'price-low':
                sorted.sort((a, b) => a.price - b.price);
                break;
            case 'price-high':
                sorted.sort((a, b) => b.price - a.price);
                break;
            case 'rating':
                sorted.sort((a, b) => b.rating - a.rating);
                break;
            case 'duration':
                sorted.sort((a, b) => a.days - b.days);
                break;
            case 'featured':
            default:
                sorted.sort((a, b) => b.featured - a.featured);
        }

        this.displayPackages(sorted);
        this.recordInteraction('packages_sorted', `Sorted by: ${sortBy}`);
    }

    filterPackages(filterType, value) {
        if (!value) {
            this.displayPackages(this.allPackages);
            return;
        }

        const filtered = this.allPackages.filter(pkg => pkg[filterType] === value);
        this.displayPackages(filtered);
        this.recordInteraction('packages_filtered', `${filterType}: ${value}`);
    }

    displayPackages(packages) {
        const packagesGrid = document.querySelector('.packages-grid');
        if (!packagesGrid) return;

        packagesGrid.innerHTML = packages.map(pkg => {
            const savings = pkg.originalPrice - pkg.price;
            const discountPercent = Math.round((savings / pkg.originalPrice) * 100);

            return `
                <div class="package-card ${pkg.featured ? 'featured' : ''}">
                    ${pkg.featured ? '<div class="featured-badge">⭐ Featured Deal</div>' : ''}
                    
                    <div class="package-image-container">
                        <img src="${pkg.image}" alt="${pkg.name}" class="package-image">
                        <div class="package-overlay">
                            <button class="quick-view-btn" onclick="app.showPackageDetails(${pkg.id})">
                                <i class="fas fa-eye"></i> Details
                            </button>
                        </div>
                        <div class="discount-badge">${discountPercent}% OFF</div>
                    </div>

                    <div class="package-content">
                        <div class="package-header-info">
                            <h3>${pkg.name}</h3>
                            <p class="destination"><i class="fas fa-map-marker-alt"></i> ${pkg.destination}</p>
                        </div>

                        <div class="package-type-badge">
                            <span class="type-tag">${pkg.type}</span>
                            <span class="difficulty-tag ${pkg.difficulty.toLowerCase()}">${pkg.difficulty}</span>
                        </div>

                        <div class="package-stats">
                            <div class="stat">
                                <i class="fas fa-calendar"></i>
                                <span>${pkg.days} Days</span>
                            </div>
                            <div class="stat">
                                <i class="fas fa-star"></i>
                                <span>${pkg.rating} (${pkg.reviews})</span>
                            </div>
                            <div class="stat">
                                <i class="fas fa-snowflake"></i>
                                <span>${pkg.best_time}</span>
                            </div>
                        </div>

                        <div class="package-highlights">
                            <h4>Activities ✨</h4>
                            <div class="activities-list">
                                ${pkg.activities.slice(0, 3).map(a => `<span class="activity-tag">${a}</span>`).join('')}
                            </div>
                        </div>

                        <div class="package-pricing-section">
                            <div class="price-display">
                                <span class="original-price">₹${pkg.originalPrice.toLocaleString()}</span>
                                <span class="current-price">₹${pkg.price.toLocaleString()}</span>
                            </div>
                            <div class="price-info">Save ₹${savings.toLocaleString()}</div>
                        </div>

                        <button class="btn btn-primary btn-book" onclick="app.handlePackageBooking(${pkg.id}, '${pkg.name}')">
                            <i class="fas fa-shopping-cart"></i> Book Now
                        </button>
                    </div>
                </div>
            `;
        }).join('');
    }

    showPackageDetails(packageId) {
        const pkg = this.allPackages.find(p => p.id === packageId);
        if (!pkg) return;

        const modal = document.createElement('div');
        modal.className = 'package-modal';
        modal.innerHTML = `
            <div class="modal-content">
                <button class="modal-close" onclick="this.closest('.package-modal').remove();">
                    <i class="fas fa-times"></i>
                </button>
                
                <div class="modal-header">
                    <img src="${pkg.image}" alt="${pkg.name}" class="modal-image">
                </div>

                <div class="modal-body">
                    <h2>${pkg.name}</h2>
                    <p class="modal-destination"><i class="fas fa-map-marker-alt"></i> ${pkg.destination}</p>

                    <div class="modal-info-grid">
                        <div class="info-box">
                            <h4>📅 Duration</h4>
                            <p>${pkg.days} Days</p>
                        </div>
                        <div class="info-box">
                            <h4>⭐ Rating</h4>
                            <p>${pkg.rating}/5.0 (${pkg.reviews} reviews)</p>
                        </div>
                        <div class="info-box">
                            <h4>🎯 Difficulty</h4>
                            <p>${pkg.difficulty}</p>
                        </div>
                        <div class="info-box">
                            <h4>🌡 Best Time</h4>
                            <p>${pkg.best_time}</p>
                        </div>
                    </div>

                    <div class="modal-section">
                        <h3>📋 What's Included</h3>
                        <ul class="includes-list">
                            ${pkg.includes.map(item => `
                                <li>
                                    <i class="fas fa-check-circle"></i>
                                    <span>${item}</span>
                                </li>
                            `).join('')}
                        </ul>
                    </div>

                    <div class="modal-section">
                        <h3>🎉 Activities</h3>
                        <div class="activities-detail">
                            ${pkg.activities.map(activity => `
                                <div class="activity-item">
                                    <i class="fas fa-check"></i> ${activity}
                                </div>
                            `).join('')}
                        </div>
                    </div>

                    <div class="modal-pricing">
                        <div class="price-breakdown">
                            <div class="price-row original">
                                <span>Original Price:</span>
                                <strong>₹${pkg.originalPrice.toLocaleString()}</strong>
                            </div>
                            <div class="price-row discount">
                                <span>Special Discount:</span>
                                <strong>-₹${(pkg.originalPrice - pkg.price).toLocaleString()}</strong>
                            </div>
                            <div class="price-row final">
                                <span>Final Price:</span>
                                <strong>₹${pkg.price.toLocaleString()}</strong>
                            </div>
                        </div>
                        <p class="price-note">💰 Limited time offer - Book now to save!</p>
                    </div>

                    <button class="btn btn-primary btn-large" onclick="app.handlePackageBooking(${pkg.id}, '${pkg.name}'); this.closest('.package-modal').remove();">
                        <i class="fas fa-shopping-cart"></i> Book This Package
                    </button>
                </div>
            </div>
        `;

        document.body.appendChild(modal);
        modal.style.display = 'flex';
        
        this.recordInteraction('package_details_viewed', pkg.name);
    }

    handlePackageBooking(packageId, packageName) {
        const pkg = this.allPackages.find(p => p.id === packageId);
        if (pkg) {
            this.recordInteraction('package_booked', `${packageName}`);
            this.showNotification('success', `✓ ${packageName} added to cart! 🎉`);
        }
    }

    // ================================
    // Event Listeners Setup
    // ================================

    setupEventListeners() {
        // Booking form submission
        const bookingForm = document.getElementById('bookingForm');
        if (bookingForm) {
            bookingForm.addEventListener('submit', (e) => this.handleBookingSubmit(e));
        }

        // Search functionality
        const searchBar = document.getElementById('searchBar');
        if (searchBar) {
            searchBar.addEventListener('input', (e) => this.handleSearch(e));
        }

        // Wishlist buttons
        document.addEventListener('click', (e) => {
            if (e.target.closest('.wishlist-btn')) {
                this.handleWishlistClick(e);
            }
        });
    }

    // ================================
    // Form Handling
    // ================================

    handleBookingSubmit(e) {
        e.preventDefault();

        // Validate form
        if (!this.validateBookingForm()) {
            return;
        }

        // Collect form data
        const formData = {
            id: Date.now(),
            name: document.getElementById('name').value,
            email: document.getElementById('email').value,
            phone: document.getElementById('phone').value,
            destination: document.getElementById('destination').value,
            date: document.getElementById('date').value,
            persons: document.getElementById('persons').value,
            bookingDate: new Date().toLocaleString(),
            status: 'confirmed'
        };

        // Save booking
        this.bookings.push(formData);
        this.saveBookings();

        // Record interaction
        this.recordInteraction('booking_completed', 
            `Booking completed: ${formData.destination} for ${formData.name}`);

        // Show success message
        this.showNotification('success', 
            `✓ Booking confirmed! Check your email at ${formData.email}`);

        // Reset form
        document.getElementById('bookingForm').reset();

        // Update dashboard
        this.renderDashboard();

        // Log booking data
        console.log('Booking saved:', formData);
    }

    validateBookingForm() {
        const name = document.getElementById('name').value.trim();
        const email = document.getElementById('email').value.trim();
        const phone = document.getElementById('phone').value.trim();
        const destination = document.getElementById('destination').value;
        const date = document.getElementById('date').value;
        const persons = document.getElementById('persons').value;

        let isValid = true;

        // Clear previous errors
        document.querySelectorAll('.error-message').forEach(el => el.classList.remove('show'));
        document.querySelectorAll('.form-group input, .form-group select').forEach(el => el.classList.remove('error'));

        // Validate name
        if (name.length < 3) {
            this.showError('nameError', 'Name must be at least 3 characters');
            isValid = false;
        }

        // Validate email
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(email)) {
            this.showError('emailError', 'Please enter a valid email address');
            isValid = false;
        }

        // Validate phone
        const phoneRegex = /^[0-9\-\+\(\)\s]{10,}$/;
        if (!phoneRegex.test(phone)) {
            this.showError('phoneError', 'Please enter a valid phone number');
            isValid = false;
        }

        // Validate destination
        if (!destination) {
            this.showError('destinationError', 'Please select a destination');
            isValid = false;
        }

        // Validate date
        const selectedDate = new Date(date);
        const today = new Date();
        if (selectedDate < today) {
            this.showError('dateError', 'Please select a future date');
            isValid = false;
        }

        // Validate persons
        if (persons < 1 || persons > 10) {
            this.showError('personsError', 'Please enter between 1 and 10 persons');
            isValid = false;
        }

        return isValid;
    }

    showError(elementId, message) {
        const errorEl = document.getElementById(elementId);
        if (errorEl) {
            errorEl.textContent = message;
            errorEl.classList.add('show');
            const inputEl = errorEl.previousElementSibling;
            if (inputEl) {
                inputEl.classList.add('error');
            }
        }
    }

    // ================================
    // Search Functionality
    // ================================

    handleSearch(e) {
        const query = e.target.value.toLowerCase();
        const cards = document.querySelectorAll('.destination-card');

        cards.forEach(card => {
            const destination = card.querySelector('.destination-info h3')?.textContent.toLowerCase();
            const description = card.querySelector('.destination-info p')?.textContent.toLowerCase();

            if (destination?.includes(query) || description?.includes(query)) {
                card.style.display = '';
                card.style.animation = 'slideInUp 0.3s ease-out';
            } else {
                card.style.display = 'none';
            }
        });

        if (query) {
            this.recordInteraction('search_performed', `Searched for: "${query}"`);
        }
    }

    // ================================
    // Wishlist Management
    // ================================

    handleWishlistClick(e) {
        const btn = e.target.closest('.wishlist-btn');
        const card = btn.closest('.destination-card');
        const destination = card.querySelector('.destination-info h3')?.textContent;

        if (btn.classList.contains('added')) {
            this.removeFromWishlist(destination);
            btn.classList.remove('added');
            btn.innerHTML = '<i class="fas fa-heart"></i> Add to Wishlist';
            this.showNotification('info', `Removed ${destination} from wishlist`);
        } else {
            this.addToWishlist(destination);
            btn.classList.add('added');
            btn.innerHTML = '<i class="fas fa-heart"></i> Added';
            this.showNotification('success', `✓ ${destination} added to wishlist!`);
        }
    }

    addToWishlist(destination) {
        if (!this.wishlist.includes(destination)) {
            this.wishlist.push({
                destination,
                addedDate: new Date().toLocaleString()
            });
            this.saveWishlist();
            this.recordInteraction('wishlist_added', `Added ${destination} to wishlist`);
        }
    }

    removeFromWishlist(destination) {
        this.wishlist = this.wishlist.filter(item => 
            (typeof item === 'string' ? item : item.destination) !== destination
        );
        this.saveWishlist();
        this.recordInteraction('wishlist_removed', `Removed ${destination} from wishlist`);
    }

    // ================================
    // Notifications
    // ================================

    showNotification(type, message) {
        const notification = document.createElement('div');
        notification.className = `notification ${type}`;
        notification.innerHTML = `
            <span>${message}</span>
            <span class="notification-close" onclick="this.parentElement.remove();">&times;</span>
        `;

        document.body.appendChild(notification);

        setTimeout(() => {
            notification.remove();
        }, 5000);
    }

    // ================================
    // Data Dashboard
    // ================================

    renderDashboard() {
        // Remove existing dashboard
        const existing = document.getElementById('dataDashboard');
        if (existing) existing.remove();

        // Create new dashboard
        const dashboard = document.createElement('div');
        dashboard.id = 'dataDashboard';
        dashboard.className = 'data-dashboard';

        const bookingCount = this.bookings.length;
        const wishlistCount = this.wishlist.length;
        const interactionCount = this.interactions.length;

        let bookingHTML = '<div class="booking-list">';
        
        if (this.bookings.length === 0) {
            bookingHTML += '<p style="text-align: center; color: var(--text-light);">No bookings yet</p>';
        } else {
            this.bookings.slice(-5).reverse().forEach(booking => {
                bookingHTML += `
                    <div class="booking-item">
                        <strong>${booking.destination}</strong>
                        <small>${booking.name}</small>
                        <small>${booking.bookingDate}</small>
                    </div>
                `;
            });
        }

        bookingHTML += '</div>';

        dashboard.innerHTML = `
            <div class="dashboard-header">
                <span>📊 Your Data</span>
                <button class="dashboard-toggle" onclick="app.toggleDashboard();">−</button>
            </div>
            <div class="dashboard-content">
                <div style="margin-bottom: 15px; font-size: 13px;">
                    <div style="margin-bottom: 10px;">
                        <span style="color: var(--primary-color); font-weight: 600;">✓ Bookings:</span>
                        <span style="float: right; font-weight: 700; color: var(--secondary-color);">${bookingCount}</span>
                    </div>
                    <div style="margin-bottom: 10px;">
                        <span style="color: var(--primary-color); font-weight: 600;">❤ Wishlist:</span>
                        <span style="float: right; font-weight: 700; color: var(--secondary-color);">${wishlistCount}</span>
                    </div>
                    <div>
                        <span style="color: var(--primary-color); font-weight: 600;">👁 Interactions:</span>
                        <span style="float: right; font-weight: 700; color: var(--secondary-color);">${interactionCount}</span>
                    </div>
                </div>
                <hr style="border: none; border-top: 1px solid var(--border-color); margin: 15px 0;">
                <div style="font-size: 12px; font-weight: 600; color: var(--primary-color); margin-bottom: 10px;">Recent Bookings:</div>
                ${bookingHTML}
                <button class="clear-data-btn" onclick="app.clearAllData();">🗑️ Clear All Data</button>
                <button class="clear-data-btn" style="background: var(--primary-color); margin-top: 8px;" onclick="app.exportData();">📥 Export Data</button>
            </div>
        `;

        document.body.appendChild(dashboard);
    }

    toggleDashboard() {
        const dashboard = document.getElementById('dataDashboard');
        const content = dashboard.querySelector('.dashboard-content');
        
        if (content.style.display === 'none') {
            content.style.display = '';
            dashboard.classList.remove('collapsed');
        } else {
            content.style.display = 'none';
            dashboard.classList.add('collapsed');
        }
    }

    clearAllData() {
        if (confirm('Are you sure you want to delete all your data? This cannot be undone.')) {
            localStorage.removeItem('travelBookings');
            localStorage.removeItem('travelWishlist');
            localStorage.removeItem('travelInteractions');
            
            this.bookings = [];
            this.wishlist = [];
            this.interactions = [];
            
            this.showNotification('info', '🗑️ All data cleared');
            this.renderDashboard();
        }
    }

    exportData() {
        const data = {
            bookings: this.bookings,
            wishlist: this.wishlist,
            interactions: this.interactions,
            exportDate: new Date().toLocaleString()
        };

        const dataStr = JSON.stringify(data, null, 2);
        const dataBlob = new Blob([dataStr], { type: 'application/json' });
        const url = URL.createObjectURL(dataBlob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `travel-data-${Date.now()}.json`;
        link.click();

        this.showNotification('success', '✓ Data exported successfully!');
        this.recordInteraction('data_exported', 'User exported their travel data');
    }

    // ================================
    // Theme Toggle
    // ================================

    setupThemeToggle() {
        const themeToggle = document.getElementById('themeToggle');
        if (!themeToggle) return;

        const savedTheme = localStorage.getItem('theme');
        if (savedTheme === 'dark') {
            document.body.classList.add('dark-mode');
        }

        themeToggle.addEventListener('click', () => {
            document.body.classList.toggle('dark-mode');
            const isDark = document.body.classList.contains('dark-mode');
            localStorage.setItem('theme', isDark ? 'dark' : 'light');
            this.recordInteraction('theme_toggled', isDark ? 'Switched to dark mode' : 'Switched to light mode');
        });
    }

    // ================================
    // Mobile Menu
    // ================================

    setupMobileMenu() {
        const hamburger = document.getElementById('hamburger');
        const navMenu = document.getElementById('navMenu');

        if (!hamburger || !navMenu) return;

        hamburger.addEventListener('click', () => {
            hamburger.classList.toggle('active');
            navMenu.classList.toggle('active');
        });

        navMenu.addEventListener('click', () => {
            hamburger.classList.remove('active');
            navMenu.classList.remove('active');
        });
    }
}

// ================================
// Initialize App
// ================================

let app;
document.addEventListener('DOMContentLoaded', () => {
    app = new TravelApp();
    console.log('🌍 TravelBug App initialized - Data recording enabled');
});

// Smooth scroll function
function smoothScroll(selector) {
    const element = document.querySelector(selector);
    if (element) {
        element.scrollIntoView({ behavior: 'smooth' });
        app.recordInteraction('smooth_scroll', `Scrolled to ${selector}`);
    }
}

// ================================
// Print Data Summary on Console
// ================================

window.printDataSummary = function() {
    if (app) {
        console.group('📊 Travel Data Summary');
        console.log('Total Bookings:', app.bookings.length);
        console.log('Wishlist Items:', app.wishlist.length);
        console.log('Total Interactions:', app.interactions.length);
        console.log('Bookings:', app.bookings);
        console.log('Wishlist:', app.wishlist);
        console.log('Interactions:', app.interactions);
        console.groupEnd();
    }
};

// Make it available globally
window.app = app;
