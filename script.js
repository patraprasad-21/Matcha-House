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


// ---------- Part 2: menu page (filter, search and order) ----------
const filterBar = document.getElementById("filterbar");

if (filterBar !== null) {
    const filterButtons = document.querySelectorAll(".filterbutton");
    const menuCards = document.querySelectorAll(".menucard");
    const menuCount = document.getElementById("menucount");
    const searchBox = document.getElementById("menusearch");
    const clearButton = document.getElementById("clearsearch");
    const menuGrid = document.getElementById("menugrid");

    // The order cart: a list of objects like { name: "Matcha", price: 279, quantity: 1 }
    const cart = [];
    const orderBarText = document.getElementById("orderbartext");
    const orderList = document.getElementById("orderlist");
    const orderTotal = document.getElementById("ordertotal");
    const emptyMessage = document.getElementById("emptymessage");
    const orderName = document.getElementById("ordername");
    const orderMobile = document.getElementById("ordermobile");
    const orderNote = document.getElementById("ordernote");
    const whatsappLink = document.getElementById("whatsapplink");

    let currentCategory = "all";

    // Shows only the cards that match the chosen category AND the search words
    function applyFilters() {
        const searchText = searchBox.value.trim().toLowerCase();
        let visibleCount = 0;

        for (const card of menuCards) {
            const itemName = card.querySelector("h3").textContent.toLowerCase();
            const categoryMatch = currentCategory === "all" || card.getAttribute("data-category") === currentCategory;
            // indexOf gives -1 when the search words are not found
            const searchMatch = itemName.indexOf(searchText) !== -1;

            if (categoryMatch && searchMatch) {
                card.classList.remove("hidden");
                visibleCount++;
            } else {
                card.classList.add("hidden");
            }
        }

        if (visibleCount === 0) {
            menuCount.textContent = "No items found. Try another word.";
        } else {
            menuCount.textContent = `Showing ${visibleCount} menu items.`;
        }
    }

    // One listener on the whole bar (event delegation)
    filterBar.addEventListener("click", function (e) {
        const category = e.target.getAttribute("data-category");

        // Ignore clicks that are not on a filter button
        if (category === null) {
            return;
        }

        currentCategory = category;

        // Highlight only the button that was clicked
        for (const button of filterButtons) {
            button.classList.remove("active");
        }
        e.target.classList.add("active");

        applyFilters();
    });

    // Search while typing. A key press happens before the box changes,
    // so we wait 0 milliseconds and then read the new text.
    searchBox.addEventListener("keydown", function () {
        setTimeout(applyFilters, 0);
    });

    clearButton.addEventListener("click", function () {
        searchBox.value = "";
        applyFilters();
    });

    // Makes one small + or - button for a line of the order
    function makeQuantityButton(label, action, itemName) {
        const button = document.createElement("button");
        button.setAttribute("type", "button");
        button.setAttribute("data-action", action);
        button.setAttribute("data-name", itemName);
        button.classList.add("quantitybutton");
        button.textContent = label;
        return button;
    }

    // Redraws the order list, the total and the bar at the top
    function updateOrder() {
        // Remove the old lines first
        while (orderList.firstElementChild !== null) {
            orderList.firstElementChild.remove();
        }

        let totalItems = 0;
        let totalPrice = 0;

        for (const item of cart) {
            totalItems += item.quantity;
            totalPrice += item.price * item.quantity;

            const line = document.createElement("li");
            line.classList.add("orderline");

            const lineText = document.createElement("span");
            lineText.textContent = `${item.name} × ${item.quantity} = ₹${item.price * item.quantity}`;

            const lineButtons = document.createElement("div");
            lineButtons.classList.add("linebuttons");
            lineButtons.append(makeQuantityButton("−", "less", item.name));
            lineButtons.append(makeQuantityButton("+", "more", item.name));

            line.append(lineText);
            line.append(lineButtons);
            orderList.append(line);
        }

        let itemWord = "items";
        if (totalItems === 1) {
            itemWord = "item";
        }

        orderBarText.textContent = `${totalItems} ${itemWord} · ₹${totalPrice}`;
        orderTotal.textContent = `Total: ₹${totalPrice}`;

        // Show the "order is empty" message only when the cart is empty
        if (cart.length === 0) {
            emptyMessage.classList.remove("hidden");
        } else {
            emptyMessage.classList.add("hidden");
        }
    }

    // Adds (change = 1) or removes (change = -1) one of an item
    function changeQuantity(itemName, change) {
        for (let i = 0; i < cart.length; i++) {
            if (cart[i].name === itemName) {
                cart[i].quantity += change;

                // When the quantity reaches 0, take the item out of the cart
                if (cart[i].quantity <= 0) {
                    cart.splice(i, 1);
                }
                break;
            }
        }
        updateOrder();
    }

    // Clicks on the "Add to order" buttons (event delegation on the grid)
    menuGrid.addEventListener("click", function (e) {
        const priceText = e.target.getAttribute("data-price");

        // Ignore clicks that are not on an add button
        if (priceText === null) {
            return;
        }

        const itemName = e.target.getAttribute("data-name");
        const price = parseInt(priceText);
        let found = false;

        for (const item of cart) {
            if (item.name === itemName) {
                item.quantity++;
                found = true;
            }
        }

        if (found === false) {
            cart.push({ name: itemName, price: price, quantity: 1 });
        }

        // Show "Added" for a moment, then change the text back
        const addButton = e.target;
        addButton.textContent = "Added ✓";
        setTimeout(function () {
            addButton.textContent = "Add to order";
        }, 800);

        updateOrder();
    });

    // Clicks on the + and - buttons inside the order list
    orderList.addEventListener("click", function (e) {
        const action = e.target.getAttribute("data-action");

        if (action === null) {
            return;
        }

        const itemName = e.target.getAttribute("data-name");

        if (action === "more") {
            changeQuantity(itemName, 1);
        } else {
            changeQuantity(itemName, -1);
        }
    });

    // Builds the WhatsApp message just before the link opens
    whatsappLink.addEventListener("click", function () {
        // Nothing to send yet, so the link only jumps back to the order box
        if (cart.length === 0) {
            whatsappLink.setAttribute("href", "#yourorder");
            return;
        }

        let customerName = orderName.value.trim();
        let customerMobile = orderMobile.value.trim();
        const customerNote = orderNote.value.trim();

        if (customerName === "") {
            customerName = "Not given";
        }
        if (customerMobile === "") {
            customerMobile = "Not given";
        }

        let message = "Hi Matcha House, I would like to order:\n";
        let totalPrice = 0;

        for (const item of cart) {
            message += `${item.name} x ${item.quantity} = ₹${item.price * item.quantity}\n`;
            totalPrice += item.price * item.quantity;
        }

        message += `Total: ₹${totalPrice}\n`;
        message += `Name: ${customerName}\n`;
        message += `Mobile: ${customerMobile}`;

        if (customerNote !== "") {
            message += `\nNote: ${customerNote}`;
        }

        // encodeURIComponent makes the text safe to put inside a web address
        whatsappLink.setAttribute("href", `https://wa.me/917093622317?text=${encodeURIComponent(message)}`);
    });

    // Draw the empty order when the page opens
    updateOrder();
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


// ---------- Part 4: receipt reviews (about.html) ----------
const receiptTopic = document.getElementById("receipttopic");

if (receiptTopic !== null) {
    // Real customer reviews still need to be added by the owner
    const receipts = [
        {
            bill: "Bill no. 001",
            topic: "Calm Study Spot",
            text: "[TO REPLACE: Customer review about the seating and study vibe.]"
        },
        {
            bill: "Bill no. 002",
            topic: "Fresh Drinks",
            text: "[TO REPLACE: Customer review about matcha, coffee, or iced teas.]"
        },
        {
            bill: "Bill no. 003",
            topic: "Sweet Treats",
            text: "[TO REPLACE: Customer review about cookies, tiramisu, or cakes.]"
        }
    ];

    const receiptBill = document.getElementById("receiptbill");
    const receiptText = document.getElementById("receipttext");
    const receiptCounter = document.getElementById("receiptcounter");
    const receiptPrevious = document.getElementById("receiptprevious");
    const receiptNext = document.getElementById("receiptnext");

    let receiptIndex = 0;

    // Shows one receipt on the page
    function showReceipt(index) {
        // % keeps the number inside the list, so the pager loops around
        receiptIndex = index % receipts.length;
        const receipt = receipts[receiptIndex];

        receiptBill.textContent = receipt.bill;
        receiptTopic.textContent = receipt.topic;
        receiptText.textContent = receipt.text;
        receiptCounter.textContent = `${receiptIndex + 1} / ${receipts.length}`;
    }

    receiptNext.addEventListener("click", function () {
        showReceipt(receiptIndex + 1);
    });

    receiptPrevious.addEventListener("click", function () {
        showReceipt(receiptIndex + receipts.length - 1);
    });
}
