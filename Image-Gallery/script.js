document.addEventListener('DOMContentLoaded', () => {
    // DOM Elements
    const filterBtns = document.querySelectorAll('.filter-btn');
    const galleryItems = document.querySelectorAll('.gallery-item');
    const lightbox = document.getElementById('lightbox');
    const lightboxImg = document.getElementById('lightbox-img');
    const lightboxCaption = document.getElementById('lightbox-caption');
    const lightboxCategory = document.getElementById('lightbox-category');
    const lightboxLoader = document.getElementById('lightbox-loader');
    const closeBtn = document.getElementById('close-btn');
    const prevBtn = document.getElementById('prev-btn');
    const nextBtn = document.getElementById('next-btn');

    // State
    let currentIndex = 0;
    let visibleItems = Array.from(galleryItems);

    // Advanced Filtering with staggered animation
    filterBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            // Remove active state
            filterBtns.forEach(b => b.classList.remove('active'));
            // Set active state
            btn.classList.add('active');

            const filterValue = btn.getAttribute('data-filter');

            visibleItems = [];
            let delay = 0;

            galleryItems.forEach(item => {
                if (filterValue === 'all' || item.getAttribute('data-category') === filterValue) {
                    item.classList.remove('hidden');
                    visibleItems.push(item);
                    
                    // Staggered reveal animation
                    setTimeout(() => {
                        item.style.opacity = '1';
                        item.style.transform = 'translateY(0) scale(1)';
                    }, delay);
                    delay += 50;
                } else {
                    item.style.opacity = '0';
                    item.style.transform = 'translateY(20px) scale(0.95)';
                    
                    setTimeout(() => {
                        if (item.style.opacity === '0') {
                            item.classList.add('hidden');
                        }
                    }, 400); 
                }
            });
        });
    });

    // Lightbox Logic
    galleryItems.forEach((item) => {
        item.addEventListener('click', () => {
            currentIndex = visibleItems.indexOf(item);
            if(currentIndex !== -1) {
                openLightbox(visibleItems[currentIndex]);
            }
        });
    });

    function openLightbox(item) {
        const img = item.querySelector('img');
        const title = item.querySelector('h3').innerText;
        const category = item.querySelector('.category-tag').innerText;
        
        // Show loader, hide image until loaded
        lightboxImg.style.opacity = '0';
        lightboxLoader.style.display = 'block';

        // Load new image
        lightboxImg.src = img.src;
        lightboxImg.alt = img.alt;
        
        lightboxImg.onload = () => {
            lightboxLoader.style.display = 'none';
            lightboxImg.style.opacity = '1';
        };

        lightboxCaption.innerText = title;
        lightboxCategory.innerText = category;
        
        lightbox.classList.add('active');
        document.body.style.overflow = 'hidden'; 
    }

    function closeLightbox() {
        lightbox.classList.remove('active');
        document.body.style.overflow = 'auto'; 
        
        setTimeout(() => {
            if(!lightbox.classList.contains('active')) {
                lightboxImg.src = '';
            }
        }, 400);
    }

    function navigate(direction) {
        if (visibleItems.length <= 1) return;

        // Smooth exit animation for current image
        lightboxImg.style.opacity = '0';
        lightboxImg.style.transform = direction === 1 ? 'translateX(-30px)' : 'translateX(30px)';
        
        // Disable buttons temporarily to prevent rapid clicking
        nextBtn.style.pointerEvents = 'none';
        prevBtn.style.pointerEvents = 'none';

        setTimeout(() => {
            currentIndex += direction;
            
            // Loop around
            if (currentIndex >= visibleItems.length) currentIndex = 0;
            if (currentIndex < 0) currentIndex = visibleItems.length - 1;

            const nextItem = visibleItems[currentIndex];
            const img = nextItem.querySelector('img');
            const title = nextItem.querySelector('h3').innerText;
            const category = nextItem.querySelector('.category-tag').innerText;

            // Show loader
            lightboxLoader.style.display = 'block';

            // Prepare for entry animation
            lightboxImg.style.transform = direction === 1 ? 'translateX(30px)' : 'translateX(-30px)';
            
            // Update details
            lightboxCaption.innerText = title;
            lightboxCategory.innerText = category;
            lightboxImg.src = img.src;
            lightboxImg.alt = img.alt;

            lightboxImg.onload = () => {
                lightboxLoader.style.display = 'none';
                lightboxImg.style.opacity = '1';
                lightboxImg.style.transform = 'translateX(0)';
                
                // Re-enable buttons
                nextBtn.style.pointerEvents = 'auto';
                prevBtn.style.pointerEvents = 'auto';
            };
        }, 300);
    }

    // Event Listeners
    closeBtn.addEventListener('click', closeLightbox);
    nextBtn.addEventListener('click', () => navigate(1));
    prevBtn.addEventListener('click', () => navigate(-1));

    // Close on backdrop click
    lightbox.querySelector('.lightbox-backdrop').addEventListener('click', closeLightbox);

    // Keyboard support
    document.addEventListener('keydown', (e) => {
        if (!lightbox.classList.contains('active')) return;
        
        if (e.key === 'Escape') closeLightbox();
        if (e.key === 'ArrowRight') navigate(1);
        if (e.key === 'ArrowLeft') navigate(-1);
    });

    // Initialize initial styles for animation
    galleryItems.forEach(item => {
        item.style.transition = 'opacity 0.4s ease, transform 0.4s cubic-bezier(0.25, 1, 0.5, 1)';
    });
    
    lightboxImg.style.transition = 'opacity 0.3s ease, transform 0.4s cubic-bezier(0.25, 1, 0.5, 1)';
});
