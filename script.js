/* =========================================================
   MATCHA HOUSE - INTERACTIVE SCRIPTS (MODULES 6 & 7)
   ========================================================= */

document.addEventListener("DOMContentLoaded", function () {
    // 1. Mobile Navigation Menu Toggle (All Pages)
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

    // 2. Menu Page Category Filter (menu.html)
    const filterButtons = document.querySelectorAll(".filter-btn");
    const menuCards = document.querySelectorAll(".menu-card");
    const filterStatus = document.getElementById("filter-status");

    if (filterButtons.length > 0 && menuCards.length > 0) {
        for (let i = 0; i < filterButtons.length; i++) {
            filterButtons[i].addEventListener("click", function (e) {
                const selectedCategory = e.currentTarget.getAttribute("data-category");

                // Update active button state
                for (let j = 0; j < filterButtons.length; j++) {
                    filterButtons[j].classList.remove("active");
                }
                e.currentTarget.classList.add("active");

                // Show matching cards and count visible items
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

    // 3. Gallery Page Interactive Photo Switcher (gallery.html)
    const featuredImage = document.getElementById("featured-image");
    const featuredCaption = document.getElementById("featured-caption");
    const prevSlideBtn = document.getElementById("prev-slide");
    const nextSlideBtn = document.getElementById("next-slide");
    const galleryCards = document.querySelectorAll(".gallery-card");

    const galleryPhotos = [
        {
            src: "images/gallery-1.webp",
            alt: "Ceremonial Matcha prepared at Matcha House",
            caption: "1 / 6 — Ceremonial Matcha whisked fresh to order"
        },
        {
            src: "images/gallery-2.webp",
            alt: "Caffè Latte and Cappuccino served in ceramic cups",
            caption: "2 / 6 — Freshly brewed Caffè Latte and Cappuccino"
        },
        {
            src: "images/gallery-3.webp",
            alt: "Chocolate Chip Cookies, Tiramisu, and Cheesecake",
            caption: "3 / 6 — House-baked cookies, Cheesecake, and Tiramisu"
        },
        {
            src: "images/gallery-4.webp",
            alt: "Apple Yuzu Tea and Peach Iced Tea with ice",
            caption: "4 / 6 — Refreshing Apple Yuzu Tea and Peach Iced Tea"
        },
        {
            src: "images/gallery-5.webp",
            alt: "Gelato Matcha Latte and Black Sugar Boba Latte",
            caption: "5 / 6 — Gelato Matcha Latte and Black Sugar Boba Latte"
        },
        {
            src: "images/gallery-6.webp",
            alt: "Calm seating corner inside Matcha House Kalyan Nagar",
            caption: "6 / 6 — Calm study-friendly seating in Kammanahalli, Kalyan Nagar"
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

    // 4. Contact Form Validation Feedback (contact.html)
    const contactForm = document.getElementById("contact-form");
    const formFeedback = document.getElementById("form-feedback");

    if (contactForm && formFeedback) {
        contactForm.addEventListener("submit", function () {
            const nameInput = document.getElementById("customer-name");
            const trimmedName = nameInput ? nameInput.value.trim() : "";

            if (trimmedName.length >= 2) {
                formFeedback.textContent = "Thank you, " + trimmedName + "! Opening your email client to send the message.";
            }
        });
    }
});
