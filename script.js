document.addEventListener("DOMContentLoaded", function () {
    // Menu category filter
    const filterButtons = document.querySelectorAll(".filter-btn");
    const menuCards = document.querySelectorAll(".menu-card");
    const filterStatus = document.getElementById("filter-status");

    if (filterButtons.length > 0 && menuCards.length > 0) {
        for (let i = 0; i < filterButtons.length; i++) {
            filterButtons[i].addEventListener("click", function (e) {
                const category = e.currentTarget.getAttribute("data-category");

                for (let j = 0; j < filterButtons.length; j++) {
                    filterButtons[j].classList.remove("active");
                }
                e.currentTarget.classList.add("active");

                let count = 0;
                for (let k = 0; k < menuCards.length; k++) {
                    const cardCat = menuCards[k].getAttribute("data-category");
                    if (category === "all" || cardCat === category) {
                        menuCards[k].classList.remove("hidden-item");
                        count++;
                    } else {
                        menuCards[k].classList.add("hidden-item");
                    }
                }

                if (filterStatus) {
                    filterStatus.textContent = "Showing " + count + " menu items";
                }
            });
        }
    }

    // Gallery switcher
    const featuredImage = document.getElementById("featured-image");
    const showcaseIndex = document.getElementById("showcase-index");
    const showcaseTitle = document.getElementById("showcase-title");
    const showcaseDesc = document.getElementById("showcase-desc");
    const prevSlide = document.getElementById("prev-slide");
    const nextSlide = document.getElementById("next-slide");
    const galleryCards = document.querySelectorAll(".gallery-card");

    const slides = [
        {
            src: "images/hero-cafe.png",
            alt: "Matcha and Espresso Table",
            code: "01 / 05",
            title: "Matcha & Espresso Table",
            desc: "Freshly whisked ceremonial matcha beside iced coffee and espresso."
        },
        {
            src: "images/about-cafe.png",
            alt: "Kalyan Nagar Cafe Seating",
            code: "02 / 05",
            title: "Cafe Seating",
            desc: "Calm wooden tables for studying, reading, and everyday meetups."
        },
        {
            src: "images/menu-drinks.png",
            alt: "Iced Fruit Teas and Gelato Latte",
            code: "03 / 05",
            title: "Iced Teas & Gelato",
            desc: "Chilled fruit teas and gelato matcha latte served fresh."
        },
        {
            src: "images/menu-desserts.png",
            alt: "Cookies, Tiramisu and Cheesecake",
            code: "04 / 05",
            title: "Cookies & Cakes",
            desc: "Warm cookies, tiramisu, cheesecake, and lava cake."
        },
        {
            src: "images/menu-coffee.png",
            alt: "Latte Art and Iced Americano",
            code: "05 / 05",
            title: "Latte & Americano",
            desc: "Espresso classics prepared to order."
        }
    ];

    let activeSlide = 0;

    function showSlide(index) {
        if (!featuredImage || !showcaseTitle) {
            return;
        }
        activeSlide = (index + slides.length) % slides.length;
        const item = slides[activeSlide];

        featuredImage.setAttribute("src", item.src);
        featuredImage.setAttribute("alt", item.alt);
        if (showcaseIndex) {
            showcaseIndex.textContent = item.code;
        }
        showcaseTitle.textContent = item.title;
        if (showcaseDesc) {
            showcaseDesc.textContent = item.desc;
        }

        for (let i = 0; i < galleryCards.length; i++) {
            galleryCards[i].classList.remove("active-thumb");
        }
        if (galleryCards[activeSlide]) {
            galleryCards[activeSlide].classList.add("active-thumb");
        }
    }

    if (featuredImage && galleryCards.length > 0) {
        if (prevSlide) {
            prevSlide.addEventListener("click", function () {
                showSlide(activeSlide - 1);
            });
        }
        if (nextSlide) {
            nextSlide.addEventListener("click", function () {
                showSlide(activeSlide + 1);
            });
        }
        for (let i = 0; i < galleryCards.length; i++) {
            galleryCards[i].addEventListener("click", function (e) {
                const idx = parseInt(e.currentTarget.getAttribute("data-index"), 10);
                showSlide(idx);
            });
        }
    }

    // Contact form feedback
    const contactForm = document.getElementById("contact-form");
    const formFeedback = document.getElementById("form-feedback");

    if (contactForm && formFeedback) {
        contactForm.addEventListener("submit", function () {
            const nameInput = document.getElementById("customer-name");
            const nameVal = nameInput ? nameInput.value.trim() : "";
            if (nameVal.length >= 2) {
                formFeedback.textContent = "Thanks, " + nameVal + ". Opening your email app with your note.";
            }
        });
    }
});
