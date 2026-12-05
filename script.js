/* =========================================================
   MATCHA HOUSE - INTERACTIVITY (MODULES 6 & 7 ONLY)
   ========================================================= */

document.addEventListener("DOMContentLoaded", function () {
    // Mobile navigation toggle
    const menuToggle = document.getElementById("menu-toggle");
    const navLinks = document.getElementById("nav-links");

    if (menuToggle && navLinks) {
        menuToggle.addEventListener("click", function () {
            navLinks.classList.toggle("open");
            const isOpen = navLinks.classList.contains("open");
            menuToggle.setAttribute("aria-expanded", String(isOpen));
            menuToggle.textContent = isOpen ? "Close" : "Menu";
        });
    }

    // Menu category filter
    const filterButtons = document.querySelectorAll(".filter-btn");
    const menuCards = document.querySelectorAll(".menu-card");
    const filterStatus = document.getElementById("filter-status");

    if (filterButtons.length > 0 && menuCards.length > 0) {
        for (let i = 0; i < filterButtons.length; i++) {
            filterButtons[i].addEventListener("click", function (e) {
                const selectedCategory = e.currentTarget.getAttribute("data-category");

                for (let j = 0; j < filterButtons.length; j++) {
                    filterButtons[j].classList.remove("active");
                }
                e.currentTarget.classList.add("active");

                let visibleCount = 0;
                for (let k = 0; k < menuCards.length; k++) {
                    const cardCategory = menuCards[k].getAttribute("data-category");
                    if (selectedCategory === "all" || cardCategory === selectedCategory) {
                        menuCards[k].classList.remove("hidden-item");
                        visibleCount++;
                    } else {
                        menuCards[k].classList.add("hidden-item");
                    }
                }

                if (filterStatus) {
                    filterStatus.textContent = "Showing " + visibleCount + " menu items";
                }
            });
        }
    }

    // Gallery viewer and thumbnail switcher
    const featuredImage = document.getElementById("featured-image");
    const featuredCaption = document.getElementById("featured-caption");
    const imageStatus = document.getElementById("image-status");
    const prevSlideBtn = document.getElementById("prev-slide");
    const nextSlideBtn = document.getElementById("next-slide");
    const galleryCards = document.querySelectorAll(".gallery-card");

    const galleryPhotos = [
        {
            src: "images/gallery-1.webp",
            alt: "Matcha House ceremonial matcha drink",
            caption: "01 / 06 — Ceremonial Matcha (images/gallery-1.webp)"
        },
        {
            src: "images/gallery-2.webp",
            alt: "Matcha House caffe latte and cappuccino",
            caption: "02 / 06 — Coffee & Lattes (images/gallery-2.webp)"
        },
        {
            src: "images/gallery-3.webp",
            alt: "Matcha House cookies and desserts",
            caption: "03 / 06 — Cookies & Desserts (images/gallery-3.webp)"
        },
        {
            src: "images/gallery-4.webp",
            alt: "Matcha House iced fruit teas",
            caption: "04 / 06 — Iced Teas (images/gallery-4.webp)"
        },
        {
            src: "images/gallery-5.webp",
            alt: "Matcha House gelato latte and boba",
            caption: "05 / 06 — Specialty Cold Drinks (images/gallery-5.webp)"
        },
        {
            src: "images/gallery-6.webp",
            alt: "Matcha House seating in Kalyan Nagar",
            caption: "06 / 06 — Kalyan Nagar Space (images/gallery-6.webp)"
        }
    ];

    let currentSlideIndex = 0;

    function updateGalleryViewer(index) {
        if (!featuredImage || !featuredCaption) {
            return;
        }
        currentSlideIndex = (index + galleryPhotos.length) % galleryPhotos.length;
        const currentPhoto = galleryPhotos[currentSlideIndex];

        featuredImage.setAttribute("src", currentPhoto.src);
        featuredImage.setAttribute("alt", currentPhoto.alt);
        featuredCaption.textContent = currentPhoto.caption;

        for (let i = 0; i < galleryCards.length; i++) {
            galleryCards[i].classList.remove("active-thumb");
        }
        if (galleryCards[currentSlideIndex]) {
            galleryCards[currentSlideIndex].classList.add("active-thumb");
        }
    }

    if (featuredImage && galleryCards.length > 0) {
        featuredImage.addEventListener("error", function () {
            if (imageStatus) {
                imageStatus.textContent = "Image file not found yet in images/. Upload your .webp files to the images/ folder on GitHub.";
            }
        });

        if (prevSlideBtn) {
            prevSlideBtn.addEventListener("click", function () {
                updateGalleryViewer(currentSlideIndex - 1);
            });
        }

        if (nextSlideBtn) {
            nextSlideBtn.addEventListener("click", function () {
                updateGalleryViewer(currentSlideIndex + 1);
            });
        }

        for (let i = 0; i < galleryCards.length; i++) {
            galleryCards[i].addEventListener("click", function (e) {
                const clickedIndex = parseInt(e.currentTarget.getAttribute("data-index"), 10);
                updateGalleryViewer(clickedIndex);
            });
        }
    }

    // Contact form confirmation message
    const contactForm = document.getElementById("contact-form");
    const formFeedback = document.getElementById("form-feedback");

    if (contactForm && formFeedback) {
        contactForm.addEventListener("submit", function () {
            const nameInput = document.getElementById("customer-name");
            const trimmedName = nameInput ? nameInput.value.trim() : "";

            if (trimmedName.length >= 2) {
                formFeedback.textContent = "Thanks, " + trimmedName + ". Opening your email app with your message.";
            }
        });
    }
});
