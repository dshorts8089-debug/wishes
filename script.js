// Hide loading screen when page is fully loaded
window.addEventListener('load', function() {
    const loadingScreen = document.getElementById('loadingScreen');
    
    // Add a slight delay to show the animation
    setTimeout(() => {
        loadingScreen.classList.add('hidden');
    }, 3000); // Show loading for 3 seconds
});

// Function to get URL parameters
function getUrlParameter(name) {
    name = name.replace(/[\[]/, '\[').replace(/[\]]/, '\]');
    const regex = new RegExp('[\\?&]' + name + '=([^&#]*)');
    const results = regex.exec(location.search);
    return results === null ? '' : decodeURIComponent(results[1].replace(/\+/g, ' '));
}

// Check for URL parameters when the page loads
window.addEventListener('DOMContentLoaded', function() {
    const nameParam = getUrlParameter('name');
    const ageParam = getUrlParameter('age');
    const messageParam = getUrlParameter('message');
    const imagesParam = getUrlParameter('images');
    
    // If parameters exist, display the saved wish
    if (nameParam && ageParam) {
        // Hide the welcome and form sections
        document.getElementById('welcomeSection').style.display = 'none';
        document.getElementById('formSection').style.display = 'none';
        
        // Show the wishes section
        const wishesSection = document.getElementById('wishesSection');
        wishesSection.style.display = 'block';
        
        // Populate the wish details
        document.getElementById('displayedName').textContent = nameParam;
        document.getElementById('displayedAge').textContent = ageParam;
        document.getElementById('displayedMessage').textContent = messageParam || `Wishing ${nameParam} a wonderful birthday filled with joy and happiness!`;
        
        // Restore images if available
        if (imagesParam) {
            const mediaContainer = document.getElementById('mediaContainer');
            
            try {
                // Decode the images parameter
                const decodedImages = decodeURIComponent(imagesParam);
                const imagesData = JSON.parse(decodedImages);
                
                // Add images
                imagesData.forEach(image => {
                    if (image.type === 'base64') {
                        // Create image element with base64 source
                        const img = document.createElement('img');
                        img.src = image.src;
                        img.alt = image.alt || 'Birthday photo';
                        img.className = 'media-item';
                        mediaContainer.appendChild(img);
                    } else if (image.type === 'url') {
                        // Regular image URL
                        const img = document.createElement('img');
                        img.src = image.src;
                        img.alt = image.alt || 'Birthday photo';
                        img.className = 'media-item';
                        mediaContainer.appendChild(img);
                    }
                });
            } catch (e) {
                console.error('Error restoring images:', e);
            }
        }
        
        // Trigger the cake animation
        setTimeout(() => {
            animateCake();
        }, 1000);
    }
});

// Main functionality
const form = document.getElementById('wishForm');
const formSection = document.getElementById('formSection');
const wishesSection = document.getElementById('wishesSection');

form.addEventListener('submit', function(e) {
    e.preventDefault();
    
    const name = document.getElementById('name').value;
    const age = document.getElementById('age').value;
    const message = document.getElementById('message').value;
    
    // Display the entered information
    document.getElementById('displayedName').textContent = name;
    document.getElementById('displayedAge').textContent = age;
    document.getElementById('displayedMessage').textContent = message || `Wishing ${name} a wonderful birthday filled with joy and happiness!`;
    
    // Handle photo upload
    const photoInput = document.getElementById('photo');
    if (photoInput.files && photoInput.files[0]) {
        const reader = new FileReader();
        reader.onload = function(e) {
            const img = document.createElement('img');
            img.src = e.target.result;
            img.className = 'media-item';
            img.alt = 'Birthday photo';
            document.getElementById('mediaContainer').appendChild(img);
        }
        reader.readAsDataURL(photoInput.files[0]);
    }
    
    // Handle video upload
    const videoInput = document.getElementById('video');
    if (videoInput.files && videoInput.files[0]) {
        const reader = new FileReader();
        reader.onload = function(e) {
            const video = document.createElement('video');
            video.src = e.target.result;
            video.controls = true;
            video.className = 'media-item';
            video.alt = 'Birthday video';
            document.getElementById('mediaContainer').appendChild(video);
        }
        reader.readAsDataURL(videoInput.files[0]);
    }
    
    // Switch to wishes section
    formSection.style.display = 'none';
    wishesSection.style.display = 'block';
    
    // Trigger cake animation after a delay
    setTimeout(() => {
        animateCake();
    }, 1000);
});

window.copyLink = async function() {
    // Get the current wish data
    const name = document.getElementById('displayedName').textContent;
    const age = document.getElementById('displayedAge').textContent;
    const message = document.getElementById('displayedMessage').textContent;
    
    // Get images from the media container
    const mediaContainer = document.getElementById('mediaContainer');
    const images = [];
    const videos = [];
    
    // Process images
    const imgElements = mediaContainer.querySelectorAll('img');
    const imagePromises = [];
    
    imgElements.forEach(img => {
        if (img.src.startsWith('blob:')) {
            // Convert blob to base64 for sharing
            const promise = new Promise((resolve) => {
                const canvas = document.createElement('canvas');
                const ctx = canvas.getContext('2d');
                const tempImg = new Image();
                
                tempImg.onload = function() {
                    canvas.width = tempImg.width;
                    canvas.height = tempImg.height;
                    ctx.drawImage(tempImg, 0, 0);
                    
                    // Convert to base64 and add to images array
                    const base64 = canvas.toDataURL('image/jpeg', 0.8); // Compress to reduce URL length
                    images.push({
                        src: base64,
                        alt: img.alt || '',
                        type: 'base64'
                    });
                    resolve();
                };
                
                tempImg.onerror = function() {
                    resolve(); // Resolve even if there's an error
                };
                
                tempImg.src = img.src;
            });
            
            imagePromises.push(promise);
        } else {
            // Regular image URL
            images.push({
                src: img.src,
                alt: img.alt || '',
                type: 'url'
            });
        }
    });
    
    // Process videos
    const videoElements = mediaContainer.querySelectorAll('video');
    videoElements.forEach(video => {
        if (video.src.startsWith('blob:')) {
            // For videos, we'll need to handle differently or skip
            // For now, we'll skip videos in the URL due to size constraints
            console.warn('Video sharing not supported in URL due to size constraints');
        } else {
            videos.push({
                src: video.src,
                type: 'url'
            });
        }
    });
    
    // Wait for all images to be processed
    await Promise.all(imagePromises);
    
    // Create and copy the URL
    const baseUrl = window.location.href.split('#')[0].split('?')[0];
    const encodedName = encodeURIComponent(name);
    const encodedAge = encodeURIComponent(age);
    const encodedMessage = encodeURIComponent(message);
    
    // Convert images array to JSON and then to base64 to reduce URL length
    const imagesJson = JSON.stringify(images);
    const encodedImages = encodeURIComponent(imagesJson);
    
    const wishUrl = `${baseUrl}?name=${encodedName}&age=${encodedAge}&message=${encodedMessage}&images=${encodedImages}`;
    
    navigator.clipboard.writeText(wishUrl).then(function() {
        // Show a temporary notification
        const notification = document.createElement('div');
        notification.textContent = 'Link copied to clipboard!';
        notification.style.position = 'fixed';
        notification.style.bottom = '20px';
        notification.style.left = '50%';
        notification.style.transform = 'translateX(-50%)';
        notification.style.backgroundColor = '#4CAF50';
        notification.style.color = 'white';
        notification.style.padding = '10px 20px';
        notification.style.borderRadius = '5px';
        notification.style.zIndex = '1000';
        document.body.appendChild(notification);
        
        setTimeout(function() {
            document.body.removeChild(notification);
        }, 2000);
    }).catch(function(err) {
        console.error('Could not copy text: ', err);
        alert('Failed to copy link. Please try again.');
    });
};

window.goBack = function() {
    const welcomeSection = document.getElementById('welcomeSection');
    
    // Show welcome section
    welcomeSection.style.display = 'flex';
    
    // Hide form section
    formSection.style.display = 'none';
    
    // Hide wishes section
    wishesSection.style.display = 'none';
    
    // Clear the form
    document.getElementById('wishForm').reset();
    
    // Clear media container
    document.getElementById('mediaContainer').innerHTML = '';
};

function animateCake() {
    // Since we're using an emoji cake, we'll just animate the emoji
    const cakeEmoji = document.querySelector('.cake-emoji');
    
    // Add celebration animation to the cake emoji
    if (cakeEmoji) {
        cakeEmoji.style.animation = 'pulse 0.8s 3, float 3s ease-in-out infinite';
        
        // Create confetti effect
        createConfetti();
        
        // After a delay, add celebration text
        setTimeout(() => {
            // Add celebration text
            const celebrationText = document.createElement('div');
            celebrationText.innerHTML = '🎂 Happy Birthday! 🎂';
            celebrationText.style.fontSize = '2rem';
            celebrationText.style.fontWeight = 'bold';
            celebrationText.style.margin = '20px 0';
            celebrationText.style.color = '#9370DB';
            celebrationText.style.textShadow = '2px 2px 4px rgba(0,0,0,0.3)';
            celebrationText.style.animation = 'bounce 1s';
            
            // Insert after the cake
            const cakeContainer = document.querySelector('.cake-container');
            cakeContainer.parentNode.insertBefore(celebrationText, cakeContainer.nextSibling);
            
            
        }, 1000);
    }
}

function createConfetti() {
    // Create confetti particles
    for (let i = 0; i < 20; i++) {
        const confetti = document.createElement('div');
        confetti.classList.add('confetti-particle');
        confetti.style.position = 'absolute';
        confetti.style.width = Math.random() * 10 + 5 + 'px';
        confetti.style.height = Math.random() * 10 + 5 + 'px';
        confetti.style.background = ['#ff69b4', '#9370db', '#32cd32', '#ffd700', '#ff4500'][Math.floor(Math.random() * 5)];
        confetti.style.borderRadius = '50%';
        confetti.style.left = '50%';
        confetti.style.top = '40%';
        confetti.style.opacity = '0';
        confetti.style.zIndex = '100';
        
        document.body.appendChild(confetti);
        
        // Animate the confetti
        const angle = Math.random() * Math.PI * 2;
        const distance = 50 + Math.random() * 100;
        const duration = 1000 + Math.random() * 1000;
        
        const animation = confetti.animate([
            { opacity: 1, transform: 'translate(0, 0)' },
            { opacity: 0, transform: `translate(${Math.cos(angle) * distance}px, ${Math.sin(angle) * distance}px)` }
        ], {
            duration: duration,
            easing: 'cubic-bezier(0,0,0.2,1)'
        });
        
        animation.onfinish = () => {
            confetti.remove();
        };
    }
}

// Add CSS for fadeOut animation dynamically
const style = document.createElement('style');
style.innerHTML = `
    @keyframes fadeOut {
        0% { opacity: 1; transform: scaleY(1); }
        100% { opacity: 0; transform: scaleY(0); }
    }
`;
document.head.appendChild(style);

// Navigation functionality
document.addEventListener('DOMContentLoaded', function() {
    const homeLink = document.getElementById('home-link');
    const aboutLink = document.getElementById('about-link');
    const createWishBtn = document.getElementById('createWishBtn');
    const welcomeSection = document.getElementById('welcomeSection');
    
    // Initially show welcome section
    welcomeSection.style.display = 'flex';
    
    createWishBtn.addEventListener('click', function(e) {
        e.preventDefault();
        
        // Show form section
        formSection.style.display = 'block';
        
        // Hide welcome section
        welcomeSection.style.display = 'none';
        
        // Hide wishes section
        if (wishesSection.style.display === 'block') {
            wishesSection.style.display = 'none';
        }
    });
    
    homeLink.addEventListener('click', function(e) {
        e.preventDefault();
        
        // Show welcome section
        welcomeSection.style.display = 'flex';
        
        // Hide form section
        formSection.style.display = 'none';
        
        // Hide wishes section
        if (wishesSection.style.display === 'block') {
            wishesSection.style.display = 'none';
        }
    });
    
    aboutLink.addEventListener('click', function(e) {
        e.preventDefault();
        
        // Create and show about content
        showAboutContent();
    });
});

function showAboutContent() {
    // Create overlay for about content
    const overlay = document.createElement('div');
    overlay.className = 'modal-overlay';
    overlay.style.position = 'fixed';
    overlay.style.top = '0';
    overlay.style.left = '0';
    overlay.style.width = '100%';
    overlay.style.height = '100%';
    overlay.style.backgroundColor = 'rgba(0, 0, 0, 0.7)';
    overlay.style.zIndex = '2000';
    overlay.style.display = 'flex';
    overlay.style.justifyContent = 'center';
    overlay.style.alignItems = 'center';
    
    // Create modal content
    const modal = document.createElement('div');
    modal.className = 'modal-content';
    modal.style.backgroundColor = 'white';
    modal.style.padding = '30px';
    modal.style.borderRadius = '10px';
    modal.style.maxWidth = '600px';
    modal.style.maxHeight = '80vh';
    modal.style.overflowY = 'auto';
    modal.style.textAlign = 'center';
    modal.style.boxShadow = '0 5px 15px rgba(0, 0, 0, 0.3)';
    
    modal.innerHTML = `
        <h2 style="color: #9370DB; margin-top: 0;">About Wishes</h2>
        <p><strong>Purpose:</strong> Our Birthday Wishes website is designed to help you create heartfelt, personalized birthday greetings for your loved ones. With just a few simple inputs, you can generate a beautiful, animated birthday card that celebrates the special people in your life.</p>
        <p><strong>Usage:</strong> Simply enter the birthday person's name, age, and a personal message, then add photos or videos if you'd like. Once created, your personalized birthday page will feature animated elements like a glowing cake with candles, festive decorations, and a customized message that highlights the recipient's name and age.</p>
        <p><strong>Features:</strong> The website offers a complete birthday experience with animated cake and candle effects, festive decorations including balloons and confetti, media upload capabilities, and an easy-to-share link so you can send your wishes to friends and family across all social platforms.</p>
        <p style="margin-top: 20px; font-style: italic; color: #777; font-size: 0.9em;">This birthday wishing platform created by jamsheed.k 2026</p>
        <button id="close-about" class="btn" style="margin-top: 20px;">Close</button>
    `;
    
    overlay.appendChild(modal);
    document.body.appendChild(overlay);
    
    // Close button functionality
    document.getElementById('close-about').addEventListener('click', function() {
        document.body.removeChild(overlay);
    });
}