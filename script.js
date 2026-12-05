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

    // Gallery showcase switcher (HTML + CSS cards)
    const showcaseIndex = document.getElementById("showcase-index");
    const showcaseTitle = document.getElementById("showcase-title");
    const showcaseDesc = document.getElementById("showcase-desc");
    const showcaseTag = document.getElementById("showcase-tag");
    const prevSlideBtn = document.getElementById("prev-slide");
    const nextSlideBtn = document.getElementById("next-slide");
    const galleryCards = document.querySelectorAll(".gallery-card");

    const galleryItems = [
        {
            indexLabel: "01 / 06",
            title: "Ceremonial Matcha",
            desc: "Whisked fresh to order in a warm ceramic bowl with a rich, earthy finish.",
            tag: "Signature Drink · ₹279"
        },
        {
            indexLabel: "02 / 06",
            title: "Caffe Latte & Cappuccino",
            desc: "Balanced espresso paired with steamed milk and velvety foam.",
            tag: "Coffee Classics · ₹119 / ₹89"
        },
        {
            indexLabel: "03 / 06",
            title: "Cookies & Desserts",
            desc: "Chocolate chip cookies, tiramisu, cheesecake, and lava cake.",
            tag: "Fresh Bakes · From ₹39"
        },
        {
            indexLabel: "04 / 06",
            title: "Apple Yuzu & Peach Iced Tea",
            desc: "Chilled fruit and citrus teas made for warm Bangalore afternoons.",
            tag: "Iced Teas · ₹149 / ₹99"
        },
        {
            indexLabel: "05 / 06",
            title: "Gelato Matcha & Boba Latte",
            desc: "Creamy gelato matcha and brown sugar boba chilled over ice.",
            tag: "Cold Specials · ₹149 / ₹129"
        },
        {
            indexLabel: "06 / 06",
            title: "Kammanahalli, Kalyan Nagar",
            desc: "Calm tables suited for studying, reading, and everyday meetups.",
            tag: "Open Daily · 7:00 AM – 9:00 PM"
        }
    ];

    let currentSlideIndex = 0;

    function updateGalleryShowcase(index) {
        if (!showcaseTitle || !showcaseDesc) {
            return;
        }
        currentSlideIndex = (index + galleryItems.length) % galleryItems.length;
        const currentItem = galleryItems[currentSlideIndex];

        if (showcaseIndex) {
            showcaseIndex.textContent = currentItem.indexLabel;
        }
        showcaseTitle.textContent = currentItem.title;
        showcaseDesc.textContent = currentItem.desc;
        if (showcaseTag) {
            showcaseTag.textContent = currentItem.tag;
        }

        for (let i = 0; i < galleryCards.length; i++) {
            galleryCards[i].classList.remove("active-thumb");
        }
        if (galleryCards[currentSlideIndex]) {
            galleryCards[currentSlideIndex].classList.add("active-thumb");
        }
    }

    if (showcaseTitle && galleryCards.length > 0) {
        if (prevSlideBtn) {
            prevSlideBtn.addEventListener("click", function () {
                updateGalleryShowcase(currentSlideIndex - 1);
            });
        }

        if (nextSlideBtn) {
            nextSlideBtn.addEventListener("click", function () {
                updateGalleryShowcase(currentSlideIndex + 1);
            });
        }

        for (let i = 0; i < galleryCards.length; i++) {
            galleryCards[i].addEventListener("click", function (e) {
                const clickedIndex = parseInt(e.currentTarget.getAttribute("data-index"), 10);
                updateGalleryShowcase(clickedIndex);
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
