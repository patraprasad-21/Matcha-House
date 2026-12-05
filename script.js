// script.js - behaviour for the Matcha House website
// This one file is used on every page. Each part first checks
// that its elements exist, so it only runs on the page that needs it.


// ---------- Part 1: mobile menu button (all pages) ----------
const menuButton = document.getElementById("menubutton");
const navLinks = document.getElementById("navlinks");

if (menuButton !== null) {
    menuButton.addEventListener("click", function () {
        // Show or hide the links
        navLinks.classList.toggle("open");

        // Change the button text to match
        if (navLinks.classList.contains("open")) {
            menuButton.textContent = "Close";
        } else {
            menuButton.textContent = "Menu";
        }
    });
}


// ---------- Part 2: menu filter (menu.html) ----------
const filterBar = document.getElementById("filterbar");

if (filterBar !== null) {
    const filterButtons = document.querySelectorAll(".filterbutton");
    const menuCards = document.querySelectorAll(".menucard");
    const menuCount = document.getElementById("menucount");

    // One listener on the whole bar (event delegation)
    filterBar.addEventListener("click", function (e) {
        const category = e.target.getAttribute("data-category");

        // Ignore clicks that are not on a filter button
        if (category === null) {
            return;
        }

        let visibleCount = 0;

        // Show the cards that match, hide the others
        for (const card of menuCards) {
            if (category === "all" || card.getAttribute("data-category") === category) {
                card.classList.remove("hidden");
                visibleCount++;
            } else {
                card.classList.add("hidden");
            }
        }

        // Highlight only the button that was clicked
        for (const button of filterButtons) {
            button.classList.remove("active");
        }
        e.target.classList.add("active");

        menuCount.textContent = `Showing ${visibleCount} menu items.`;
    });
}


// ---------- Part 3: gallery slider (gallery.html) ----------
const featuredImage = document.getElementById("featuredimage");

if (featuredImage !== null) {
    // Information for each of the 5 scenes
    const slides = [
        {
            image: "images/hero-cafe.png",
            alt: "Ceremonial matcha bowl, iced latte, and espresso cup on a wooden table",
            title: "Matcha & Espresso Table",
            text: "Freshly whisked ceremonial matcha beside iced coffee and espresso."
        },
        {
            image: "images/about-cafe.png",
            alt: "Study-friendly cafe interior with wooden tables and coffee bar",
            title: "Cafe Seating",
            text: "Calm tables for studying and catch-ups."
        },
        {
            image: "images/menu-drinks.png",
            alt: "Iced fruit teas and gelato matcha latte",
            title: "Iced Teas & Gelato",
            text: "Chilled teas and gelato matcha latte."
        },
        {
            image: "images/menu-desserts.png",
            alt: "Cookies, tiramisu and cheesecake",
            title: "Cookies & Cakes",
            text: "Baked cookies, cheesecake, and tiramisu."
        },
        {
            image: "images/menu-coffee.png",
            alt: "Latte art and iced americano",
            title: "Latte & Americano",
            text: "Espresso classics served hot or iced."
        }
    ];

    const featuredTitle = document.getElementById("featuredtitle");
    const featuredText = document.getElementById("featuredtext");
    const slideCounter = document.getElementById("slidecounter");
    const previousButton = document.getElementById("previousbutton");
    const nextButton = document.getElementById("nextbutton");
    const thumbs = document.querySelectorAll(".thumb");

    let currentIndex = 0;

    // Shows one scene on the page
    function showSlide(index) {
        // % keeps the number between 0 and 4, so the slider loops around
        currentIndex = index % slides.length;
        const slide = slides[currentIndex];

        featuredImage.setAttribute("src", slide.image);
        featuredImage.setAttribute("alt", slide.alt);
        featuredTitle.textContent = slide.title;
        featuredText.textContent = slide.text;
        slideCounter.textContent = `0${currentIndex + 1} / 0${slides.length}`;

        // Highlight the matching small card
        for (const thumb of thumbs) {
            thumb.classList.remove("active");
        }
        thumbs[currentIndex].classList.add("active");
    }

    nextButton.addEventListener("click", function () {
        showSlide(currentIndex + 1);
    });

    previousButton.addEventListener("click", function () {
        // Adding slides.length first avoids a negative number
        showSlide(currentIndex + slides.length - 1);
    });

    // Clicking a small card jumps to that scene
    for (const thumb of thumbs) {
        thumb.addEventListener("click", function (e) {
            showSlide(parseInt(e.currentTarget.getAttribute("data-index")));
        });
    }
}
