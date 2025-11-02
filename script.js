// ===================================
// GLOBAL VARIABLES & CONFIGURATION
// ===================================

const CONFIG = {
    NASA_API_KEY: '0GgrHaioMRnNH6jLznCypGuCgOKHkeBn0XfbBFvT', // Replace with your NASA API key from https://api.nasa.gov
    APOD_API: 'https://api.nasa.gov/planetary/apod',
    MARS_API: 'https://api.nasa.gov/mars-photos/api/v1/rovers',
    NEO_API: 'https://api.nasa.gov/neo/rest/v1/feed',
    ISS_API: 'http://api.open-notify.org/iss-now.json',
    ISS_CREW_API: 'http://api.open-notify.org/astros.json',
    NASA_IMAGE_API: 'https://images-api.nasa.gov/search'
};

let currentAPODDate = new Date();
let neoData = [];
let currentFilter = 'all';

// ===================================
// INITIALIZATION
// ===================================

document.addEventListener('DOMContentLoaded', () => {
    initializeApp();
});

async function initializeApp() {
    // Simulate loading
    simulateLoading();
    
    // Initialize components
    initializeNavigation();
    initializeStarsBackground();
    initializeCounters();
    initializeDateInputs();
    
    // Load initial data
    await loadInitialData();
    
    // Setup event listeners
    setupEventListeners();
    
    // Hide loading screen
    setTimeout(() => {
        document.getElementById('loadingScreen').classList.add('hidden');
    }, 2000);
}

function simulateLoading() {
    const progressFill = document.getElementById('progressFill');
    let progress = 0;
    
    const interval = setInterval(() => {
        progress += Math.random() * 15;
        if (progress >= 100) {
            progress = 100;
            clearInterval(interval);
        }
        progressFill.style.width = progress + '%';
    }, 200);
}

// ===================================
// NAVIGATION
// ===================================

function initializeNavigation() {
    const navLinks = document.querySelectorAll('.nav-link');
    const sections = document.querySelectorAll('.section');
    const hamburger = document.getElementById('hamburger');
    const navMenu = document.getElementById('navMenu');
    
    // Navigation click handlers
    navLinks.forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            const targetSection = link.getAttribute('data-section');
            
            // Update active states
            navLinks.forEach(l => l.classList.remove('active'));
            link.classList.add('active');
            
            // Show target section
            sections.forEach(section => {
                section.classList.remove('active');
                if (section.id === targetSection) {
                    section.classList.add('active');
                }
            });
            
            // Close mobile menu
            navMenu.classList.remove('active');
            hamburger.classList.remove('active');
            
            // Scroll to top
            window.scrollTo({ top: 0, behavior: 'smooth' });
        });
    });
    
    // Hamburger menu
    hamburger.addEventListener('click', () => {
        navMenu.classList.toggle('active');
        hamburger.classList.toggle('active');
    });
    
    // Navbar scroll effect
    window.addEventListener('scroll', () => {
        const navbar = document.querySelector('.navbar');
        if (window.scrollY > 100) {
            navbar.classList.add('scrolled');
        } else {
            navbar.classList.remove('scrolled');
        }
    });
}

function scrollToSection(sectionId) {
    const section = document.getElementById(sectionId);
    const navLink = document.querySelector(`[data-section="${sectionId}"]`);
    
    if (navLink) {
        navLink.click();
    }
}

// ===================================
// STARS BACKGROUND
// ===================================

function initializeStarsBackground() {
    const starsBackground = document.getElementById('starsBackground');
    const starCount = 200;
    
    for (let i = 0; i < starCount; i++) {
        const star = document.createElement('div');
        star.className = 'star';
        
        const size = Math.random() * 3;
        const x = Math.random() * 100;
        const y = Math.random() * 100;
        const delay = Math.random() * 3;
        
        star.style.width = size + 'px';
        star.style.height = size + 'px';
        star.style.left = x + '%';
        star.style.top = y + '%';
        star.style.animationDelay = delay + 's';
        
        starsBackground.appendChild(star);
    }
}

// ===================================
// ANIMATED COUNTERS
// ===================================

function initializeCounters() {
    animateCounter('asteroidCount', 25000, 2000);
    animateCounter('marsPhotos', 500000, 2000);
    animateCounter('daysInSpace', 9000, 2000);
}

function animateCounter(elementId, targetValue, duration) {
    const element = document.getElementById(elementId);
    const startValue = 0;
    const increment = targetValue / (duration / 16);
    let currentValue = startValue;
    
    const counter = setInterval(() => {
        currentValue += increment;
        if (currentValue >= targetValue) {
            currentValue = targetValue;
            clearInterval(counter);
        }
        element.textContent = Math.floor(currentValue).toLocaleString();
    }, 16);
}

// ===================================
// DATE INPUTS
// ===================================

function initializeDateInputs() {
    const today = new Date();
    const weekAgo = new Date(today.getTime() - 7 * 24 * 60 * 60 * 1000);
    
    document.getElementById('startDate').valueAsDate = weekAgo;
    document.getElementById('endDate').valueAsDate = today;
}

// ===================================
// LOAD INITIAL DATA
// ===================================

async function loadInitialData() {
    try {
        await Promise.all([
            fetchAPOD(),
            fetchISSPosition(),
            fetchLaunches()
        ]);
    } catch (error) {
        console.error('Error loading initial data:', error);
    }
}

// ===================================
// EVENT LISTENERS
// ===================================

function setupEventListeners() {
    // APOD Controls
    document.getElementById('prevDayBtn').addEventListener('click', () => {
        currentAPODDate.setDate(currentAPODDate.getDate() - 1);
        fetchAPOD(currentAPODDate);
    });
    
    document.getElementById('nextDayBtn').addEventListener('click', () => {
        const today = new Date();
        if (currentAPODDate < today) {
            currentAPODDate.setDate(currentAPODDate.getDate() + 1);
            fetchAPOD(currentAPODDate);
        }
    });
    
    // Mars Rover Controls
    document.getElementById('fetchMarsPhotos').addEventListener('click', fetchMarsPhotos);
    
    // NEO Controls
    document.getElementById('fetchNEOs').addEventListener('click', fetchNEOs);
    
    // NEO Filters
    document.querySelectorAll('.filter-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
            e.target.classList.add('active');
            currentFilter = e.target.getAttribute('data-filter');
            filterNEOs();
        });
    });
    
    // Gallery Search
    document.getElementById('searchImages').addEventListener('click', searchNASAImages);
    document.getElementById('searchQuery').addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            searchNASAImages();
        }
    });
    
    // Modal Close
    document.querySelector('.modal-close').addEventListener('click', closeModal);
    document.getElementById('imageModal').addEventListener('click', (e) => {
        if (e.target.id === 'imageModal') {
            closeModal();
        }
    });
}

// ===================================
// APOD (Astronomy Picture of the Day)
// ===================================

async function fetchAPOD(date = new Date()) {
    const apodLoading = document.getElementById('apodLoading');
    const apodContent = document.getElementById('apodContent');
    
    apodLoading.style.display = 'block';
    apodContent.style.display = 'none';
    
    try {
        const dateStr = date.toISOString().split('T')[0];
        const response = await fetch(`${CONFIG.APOD_API}?api_key=${CONFIG.NASA_API_KEY}&date=${dateStr}`);
        const data = await response.json();
        
        displayAPOD(data);
        currentAPODDate = date;
    } catch (error) {
        console.error('Error fetching APOD:', error);
        showError('Failed to load Astronomy Picture of the Day');
    } finally {
        apodLoading.style.display = 'none';
        apodContent.style.display = 'grid';
    }
}

function displayAPOD(data) {
    document.getElementById('apodTitle').textContent = data.title;
    document.getElementById('apodDate').textContent = data.date;
    document.getElementById('apodExplanation').textContent = data.explanation;
    
    const apodImage = document.getElementById('apodImage');
    const apodVideo = document.getElementById('apodVideo');
    
    if (data.media_type === 'image') {
        apodImage.src = data.url;
        apodImage.style.display = 'block';
        apodVideo.style.display = 'none';
    } else if (data.media_type === 'video') {
        apodVideo.src = data.url;
        apodVideo.style.display = 'block';
        apodImage.style.display = 'none';
    }
}

// ===================================
// MARS ROVER PHOTOS
// ===================================

async function fetchMarsPhotos() {
    const rover = document.getElementById('roverSelect').value;
    const sol = document.getElementById('solInput').value;
    const camera = document.getElementById('cameraSelect').value;
    
    const marsLoading = document.getElementById('marsLoading');
    const marsGallery = document.getElementById('marsGallery');
    
    marsLoading.style.display = 'block';
    marsGallery.innerHTML = '';
    
    try {
        let url = `${CONFIG.MARS_API}/${rover}/photos?sol=${sol}&api_key=${CONFIG.NASA_API_KEY}`;
        if (camera !== 'all') {
            url += `&camera=${camera}`;
        }
        
        const response = await fetch(url);
        const data = await response.json();
        
        if (data.photos && data.photos.length > 0) {
            displayMarsPhotos(data.photos.slice(0, 24)); // Limit to 24 photos
        } else {
            marsGallery.innerHTML = '<p style="text-align:center; grid-column: 1/-1; color: var(--text-secondary);">No photos found for this Sol and camera combination. Try a different Sol or camera.</p>';
        }
    } catch (error) {
        console.error('Error fetching Mars photos:', error);
        showError('Failed to load Mars rover photos');
    } finally {
        marsLoading.style.display = 'none';
    }
}

function displayMarsPhotos(photos) {
    const marsGallery = document.getElementById('marsGallery');
    
    photos.forEach(photo => {
        const card = document.createElement('div');
        card.className = 'mars-photo-card';
        card.innerHTML = `
            <img src="${photo.img_src}" alt="Mars Photo" loading="lazy">
            <div class="mars-photo-info">
                <h4>${photo.camera.full_name}</h4>
                <p>Sol: ${photo.sol} | Earth Date: ${photo.earth_date}</p>
                <p>Rover: ${photo.rover.name}</p>
            </div>
        `;
        
        card.addEventListener('click', () => {
            openModal(photo.img_src, `${photo.camera.full_name} - Sol ${photo.sol}`);
        });
        
        marsGallery.appendChild(card);
    });
}

// ===================================
// NEAR EARTH OBJECTS (NEO)
// ===================================

async function fetchNEOs() {
    const startDate = document.getElementById('startDate').value;
    const endDate = document.getElementById('endDate').value;
    
    if (!startDate || !endDate) {
        alert('Please select both start and end dates');
        return;
    }
    
    const neoLoading = document.getElementById('neoLoading');
    const neoList = document.getElementById('neoList');
    
    neoLoading.style.display = 'block';
    neoList.innerHTML = '';
    
    try {
        const response = await fetch(
            `${CONFIG.NEO_API}?start_date=${startDate}&end_date=${endDate}&api_key=${CONFIG.NASA_API_KEY}`
        );
        const data = await response.json();
        
        // Process NEO data
        neoData = [];
        Object.keys(data.near_earth_objects).forEach(date => {
            neoData = [...neoData, ...data.near_earth_objects[date]];
        });
        
        displayNEOStats();
        filterNEOs();
    } catch (error) {
        console.error('Error fetching NEOs:', error);
        showError('Failed to load Near Earth Objects');
    } finally {
        neoLoading.style.display = 'none';
    }
}

function displayNEOStats() {
    const neoStats = document.getElementById('neoStats');
    
    const totalCount = neoData.length;
    const hazardousCount = neoData.filter(neo => neo.is_potentially_hazardous_asteroid).length;
    const largeCount = neoData.filter(neo => 
        neo.estimated_diameter.meters.estimated_diameter_max > 500
    ).length;
    
    const avgSpeed = neoData.reduce((sum, neo) => 
        sum + parseFloat(neo.close_approach_data[0].relative_velocity.kilometers_per_hour), 0
    ) / neoData.length;
    
    neoStats.innerHTML = `
        <div class="neo-stat-card">
            <div class="neo-stat-number">${totalCount}</div>
            <div class="neo-stat-label">Total Asteroids</div>
        </div>
        <div class="neo-stat-card">
            <div class="neo-stat-number">${hazardousCount}</div>
            <div class="neo-stat-label">Potentially Hazardous</div>
        </div>
        <div class="neo-stat-card">
            <div class="neo-stat-number">${largeCount}</div>
            <div class="neo-stat-label">Large (>500m)</div>
        </div>
        <div class="neo-stat-card">
            <div class="neo-stat-number">${Math.round(avgSpeed).toLocaleString()}</div>
            <div class="neo-stat-label">Avg Speed (km/h)</div>
        </div>
    `;
}

function filterNEOs() {
    let filteredData = [...neoData];
    
    switch(currentFilter) {
        case 'hazardous':
            filteredData = filteredData.filter(neo => neo.is_potentially_hazardous_asteroid);
            break;
        case 'large':
            filteredData = filteredData.filter(neo => 
                neo.estimated_diameter.meters.estimated_diameter_max > 500
            );
            break;
        case 'close':
            filteredData = filteredData.filter(neo => 
                parseFloat(neo.close_approach_data[0].miss_distance.kilometers) < 10000000
            );
            break;
    }
    
    displayNEOs(filteredData);
}

function displayNEOs(neos) {
    const neoList = document.getElementById('neoList');
    neoList.innerHTML = '';
    
    neos.forEach(neo => {
        const card = document.createElement('div');
        card.className = `neo-card ${neo.is_potentially_hazardous_asteroid ? 'hazardous' : ''}`;
        
        const diameter = Math.round(neo.estimated_diameter.meters.estimated_diameter_max);
        const velocity = Math.round(parseFloat(neo.close_approach_data[0].relative_velocity.kilometers_per_hour));
        const distance = Math.round(parseFloat(neo.close_approach_data[0].miss_distance.kilometers));
        const closeDate = neo.close_approach_data[0].close_approach_date;
        
        card.innerHTML = `
            <div class="neo-header">
                <h3 class="neo-name">${neo.name}</h3>
                ${neo.is_potentially_hazardous_asteroid ? '<span class="hazard-badge">⚠️ Hazardous</span>' : ''}
            </div>
            <div class="neo-details">
                <div class="neo-detail">
                    <span class="detail-label">Diameter</span>
                    <span class="detail-value">${diameter.toLocaleString()} m</span>
                </div>
                <div class="neo-detail">
                    <span class="detail-label">Velocity</span>
                    <span class="detail-value">${velocity.toLocaleString()} km/h</span>
                </div>
                <div class="neo-detail">
                    <span class="detail-label">Miss Distance</span>
                    <span class="detail-value">${distance.toLocaleString()} km</span>
                </div>
            </div>
            <p style="margin-top: 1rem; color: var(--text-secondary);">
                Close approach: ${closeDate}
            </p>
        `;
        
        neoList.appendChild(card);
    });
    
    if (neos.length === 0) {
        neoList.innerHTML = '<p style="text-align:center; color: var(--text-secondary);">No asteroids found matching the current filter.</p>';
    }
}

// ===================================
// ISS TRACKER (PART 2 CONTINUES...)
// ===================================

async function fetchISSPosition() {
    try {
        // Fetch ISS position
        const posResponse = await fetch(CONFIG.ISS_API);
        const posData = await posResponse.json();
        
        updateISSPosition(posData.iss_position);
        
        // Fetch ISS crew
        const crewResponse = await fetch(CONFIG.ISS_CREW_API);
        const crewData = await crewResponse.json();
        
        displayISSCrew(crewData.people.filter(person => person.craft === 'ISS'));
        
        // Update position every 5 seconds
        setInterval(async () => {
            const response = await fetch(CONFIG.ISS_API);
            const data = await response.json();
            updateISSPosition(data.iss_position);
        }, 5000);
        
    } catch (error) {
        console.error('Error fetching ISS data:', error);
    }
}

function updateISSPosition(position) {
    document.getElementById('issLat').textContent = parseFloat(position.latitude).toFixed(4) + '°';
    document.getElementById('issLon').textContent = parseFloat(position.longitude).toFixed(4) + '°';
    document.getElementById('mapLat').textContent = parseFloat(position.latitude).toFixed(4) + '°';
    document.getElementById('mapLon').textContent = parseFloat(position.longitude).toFixed(4) + '°';
}

function displayISSCrew(crew) {
    const crewList = document.getElementById('issCrew');
    crewList.innerHTML = '';
    
    crew.forEach(member => {
        const crewDiv = document.createElement('div');
        crewDiv.className = 'crew-member';
        crewDiv.innerHTML = `
            <div class="crew-name">👨‍🚀 ${member.name}</div>
            <div class="crew-role">Astronaut</div>
        `;
        crewList.appendChild(crewDiv);
    });
}

// ===================================
// SPACE LAUNCHES
// ===================================

async function fetchLaunches() {
    const launchLoading = document.getElementById('launchLoading');
    const launchesGrid = document.getElementById('launchesGrid');
    
    try {
        // Mock launch data (replace with real API if available)
        const mockLaunches = [
            {
                name: "Starship Flight Test",
                date: "2024-12-15",
                location: "Starbase, Texas",
                agency: "SpaceX",
                status: "go",
                image: "https://images.unsplash.com/photo-1516849841032-87cbac4d88f7?w=500"
            },
            {
                name: "Artemis III Moon Mission",
                date: "2025-09-01",
                location: "Kennedy Space Center",
                agency: "NASA",
                status: "go",
                image: "https://images.unsplash.com/photo-1541185933-ef5d8ed016c2?w=500"
            },
            {
                name: "Europa Clipper",
                date: "2024-10-10",
                location: "Kennedy Space Center",
                agency: "NASA/JPL",
                status: "go",
                image: "https://images.unsplash.com/photo-1446776653964-20c1d3a81b06?w=500"
            },
            {
                name: "Crew Dragon Demo-3",
                date: "2024-11-20",
                location: "Cape Canaveral",
                agency: "SpaceX",
                status: "tbd",
                image: "https://images.unsplash.com/photo-1457364559154-aa2644600ebb?w=500"
            },
            {
                name: "JWST Successor Development",
                date: "TBD 2030",
                location: "Various",
                agency: "NASA/ESA",
                status: "tbd",
                image: "https://images.unsplash.com/photo-1614730321146-b6fa6a46bcb4?w=500"
            },
            {
                name: "Mars Sample Return",
                date: "2028-07-01",
                location: "Kennedy Space Center",
                agency: "NASA/ESA",
                status: "go",
                image: "https://images.unsplash.com/photo-1614728894747-a83421e2b9c9?w=500"
            }
        ];
        
        displayLaunches(mockLaunches);
        
    } catch (error) {
        console.error('Error fetching launches:', error);
    } finally {
        launchLoading.style.display = 'none';
    }
}

function displayLaunches(launches) {
    const launchesGrid = document.getElementById('launchesGrid');
    launchesGrid.innerHTML = '';
    
    launches.forEach(launch => {
        const card = document.createElement('div');
        card.className = 'launch-card';
        card.innerHTML = `
            <img src="${launch.image}" alt="${launch.name}" class="launch-image">
            <div class="launch-content">
                <h3 class="launch-name">${launch.name}</h3>
                <div class="launch-info">
                    <div class="launch-info-item">📅 ${launch.date}</div>
                    <div class="launch-info-item">📍 ${launch.location}</div>
                    <div class="launch-info-item">🚀 ${launch.agency}</div>
                </div>
                <span class="launch-status ${launch.status}">${launch.status === 'go' ? 'Confirmed' : 'To Be Determined'}</span>
            </div>
        `;
        launchesGrid.appendChild(card);
    });
}

// ===================================
// NASA IMAGE SEARCH
// ===================================

async function searchNASAImages() {
    const query = document.getElementById('searchQuery').value.trim();
    
    if (!query) {
        alert('Please enter a search term');
        return;
    }
    
    const galleryLoading = document.getElementById('galleryLoading');
    const imageGallery = document.getElementById('imageGallery');
    
    galleryLoading.style.display = 'block';
    imageGallery.innerHTML = '';
    
    try {
        const response = await fetch(`${CONFIG.NASA_IMAGE_API}?q=${encodeURIComponent(query)}&media_type=image`);
        const data = await response.json();
        
        if (data.collection.items.length > 0) {
            displayGalleryImages(data.collection.items.slice(0, 24));
        } else {
            imageGallery.innerHTML = '<p style="text-align:center; grid-column: 1/-1; color: var(--text-secondary);">No images found. Try a different search term.</p>';
        }
    } catch (error) {
        console.error('Error searching NASA images:', error);
        showError('Failed to search NASA images');
    } finally {
        galleryLoading.style.display = 'none';
    }
}

function displayGalleryImages(items) {
    const imageGallery = document.getElementById('imageGallery');
    
    items.forEach(item => {
        const data = item.data[0];
        const imageUrl = item.links && item.links[0] ? item.links[0].href : '';
        
        if (imageUrl) {
            const card = document.createElement('div');
            card.className = 'gallery-item';
            card.innerHTML = `
                <img src="${imageUrl}" alt="${data.title}" loading="lazy">
                <div class="gallery-item-info">
                    <div class="gallery-item-title">${data.title}</div>
                    <div class="gallery-item-date">${data.date_created ? new Date(data.date_created).toLocaleDateString() : 'Unknown'}</div>
                </div>
            `;
            
            card.addEventListener('click', () => {
                openModal(imageUrl, data.title + (data.description ? '<br><br>' + data.description.substring(0, 200) + '...' : ''));
            });
            
            imageGallery.appendChild(card);
        }
    });
}

// ===================================
// MODAL
// ===================================

function openModal(imageSrc, caption) {
    const modal = document.getElementById('imageModal');
    const modalImg = document.getElementById('modalImage');
    const modalCaption = document.getElementById('modalCaption');
    
    modal.classList.add('active');
    modalImg.src = imageSrc;
    modalCaption.innerHTML = caption;
    document.body.style.overflow = 'hidden';
}

function closeModal() {
    const modal = document.getElementById('imageModal');
    modal.classList.remove('active');
    document.body.style.overflow = 'auto';
}

// ===================================
// UTILITY FUNCTIONS
// ===================================

function showError(message) {
    console.error(message);
    // You can implement a toast notification here
    alert(message);
}

// ===================================
// ADDITIONAL FEATURES
// ===================================

// Smooth scroll for CTA button
window.scrollToSection = scrollToSection;

// Add keyboard shortcuts
document.addEventListener('keydown', (e) => {
    // ESC to close modal
    if (e.key === 'Escape') {
        closeModal();
    }
});

// Performance optimization: Lazy loading
if ('IntersectionObserver' in window) {
    const imageObserver = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const img = entry.target;
                img.src = img.dataset.src;
                img.classList.remove('lazy');
                imageObserver.unobserve(img);
            }
        });
    });
}

// Console easter egg
console.log('%c🚀 Space Explorer Dashboard', 'font-size: 20px; color: #00d4ff; font-weight: bold;');
console.log('%cBuilt with ❤️ for space enthusiasts', 'font-size: 14px; color: #b8c1ec;');
console.log('%cData provided by NASA Open APIs', 'font-size: 12px; color: #888;');