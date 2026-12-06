// script.js - behaviour for the Matcha House one-page website


// ---------- Part 1: navbar (mobile menu button and highlight) ----------
const menuButton = document.getElementById("menubutton");
const navLinks = document.getElementById("navlinks");
const sectionIds = ["home", "about", "menu", "gallery", "contact"];

menuButton.addEventListener("click", function () {
    // Show or hide the links on phones
    navLinks.classList.toggle("open");

    if (navLinks.classList.contains("open")) {
        menuButton.textContent = "Close";
    } else {
        menuButton.textContent = "Menu";
    }
});

// After tapping a link on a phone, close the menu again
navLinks.addEventListener("click", function (e) {
    if (e.target.tagName === "A") {
        navLinks.classList.remove("open");
        menuButton.textContent = "Menu";
    }
});

// Highlight the link of the section you are reading
window.addEventListener("scroll", function () {
    let currentId = "home";

    for (const id of sectionIds) {
        if (document.getElementById(id).getBoundingClientRect().top <= 120) {
            currentId = id;
        }
    }

    for (const link of navLinks.children) {
        if (link.getAttribute("href") === `#${currentId}`) {
            link.classList.add("active");
        } else {
            link.classList.remove("active");
        }
    }
});


// ---------- Part 2: menu (category list, search and order) ----------
const categoryList = document.getElementById("categorylist");
const filterButtons = document.querySelectorAll(".filterbutton");
const menuCards = document.querySelectorAll(".menucard");
const menuCount = document.getElementById("menucount");
const searchBox = document.getElementById("menusearch");
const clearButton = document.getElementById("clearsearch");
const menuGrid = document.getElementById("menugrid");

// The order cart: a list of objects like { name: "Matcha", price: 279, quantity: 1 }
const cart = [];
const orderList = document.getElementById("orderlist");
const orderTotal = document.getElementById("ordertotal");
const emptyMessage = document.getElementById("emptymessage");
const navCartCount = document.getElementById("navcartcount");
const bottomOrderText = document.getElementById("bottomordertext");
const drawerCount = document.getElementById("drawercount");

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

// One listener on the whole category list (event delegation)
categoryList.addEventListener("click", function (e) {
    const category = e.target.getAttribute("data-category");

    // Ignore clicks that are not on a category button
    if (category === null) {
        return;
    }

    currentCategory = category;

    for (const button of filterButtons) {
        button.classList.remove("active");
    }
    e.target.classList.add("active");

    applyFilters();
});

// Search while typing
searchBox.addEventListener("input", applyFilters);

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

// Redraws the order list, the total and the counters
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

    navCartCount.textContent = totalItems;
    drawerCount.textContent = totalItems;
    bottomOrderText.textContent = `Order · ${totalItems} · ₹${totalPrice}`;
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

// Clicks on the "Add to order" buttons (event delegation on the list)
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

// Draw the empty order when the page opens
updateOrder();


// ---------- Part 3: order drawer (2 steps) ----------
const drawer = document.getElementById("drawer");
const overlay = document.getElementById("overlay");
const closeDrawerButton = document.getElementById("closedrawer");
const openOrderButtons = document.querySelectorAll(".openorder");
const stepOne = document.getElementById("stepone");
const stepTwo = document.getElementById("steptwo");
const stepOneLabel = document.getElementById("steponelabel");
const stepTwoLabel = document.getElementById("steptwolabel");
const continueButton = document.getElementById("continuebutton");
const backButton = document.getElementById("backbutton");
const stepOneError = document.getElementById("steponeerror");
const stepTwoError = document.getElementById("steptwoerror");
const whatsappButton = document.getElementById("whatsappbutton");
const copyButton = document.getElementById("copybutton");
const copyStatus = document.getElementById("copystatus");

const orderName = document.getElementById("ordername");
const orderMobile = document.getElementById("ordermobile");
const orderAddress = document.getElementById("orderaddress");
const orderArea = document.getElementById("orderarea");
const orderLandmark = document.getElementById("orderlandmark");
const orderPin = document.getElementById("orderpin");
const orderNote = document.getElementById("ordernote");

// Shows step 1 (the order) or step 2 (delivery details)
function showStep(number) {
    if (number === 1) {
        stepOne.classList.remove("hidden");
        stepTwo.classList.add("hidden");
        stepOneLabel.classList.add("active");
        stepTwoLabel.classList.remove("active");
    } else {
        stepOne.classList.add("hidden");
        stepTwo.classList.remove("hidden");
        stepOneLabel.classList.remove("active");
        stepTwoLabel.classList.add("active");
    }
}

function openDrawer() {
    showStep(1);
    stepOneError.textContent = "";
    drawer.classList.add("open");
    overlay.classList.add("open");
}

function closeDrawer() {
    drawer.classList.remove("open");
    overlay.classList.remove("open");
}

for (const button of openOrderButtons) {
    button.addEventListener("click", openDrawer);
}

closeDrawerButton.addEventListener("click", closeDrawer);
overlay.addEventListener("click", closeDrawer);

// Pressing Escape also closes the drawer
document.addEventListener("keydown", function (e) {
    if (e.key === "Escape") {
        closeDrawer();
    }
});

continueButton.addEventListener("click", function () {
    if (cart.length === 0) {
        stepOneError.textContent = "Your order is empty. Add an item from the menu first.";
        return;
    }
    stepOneError.textContent = "";
    showStep(2);
});

backButton.addEventListener("click", function () {
    showStep(1);
});

// Builds the order message. Used for WhatsApp and for copying
function buildOrderText() {
    let message = "Hi Matcha House, I would like to order:\n";
    let totalPrice = 0;

    for (const item of cart) {
        message += `${item.name} x ${item.quantity} = ₹${item.price * item.quantity}\n`;
        totalPrice += item.price * item.quantity;
    }

    message += `Total: ₹${totalPrice}\n\n`;
    message += `Name: ${orderName.value.trim()}\n`;
    message += `Mobile: ${orderMobile.value.trim()}\n`;
    message += `Address: ${orderAddress.value.trim()}, ${orderArea.value.trim()}\n`;

    if (orderLandmark.value.trim() !== "") {
        message += `Landmark: ${orderLandmark.value.trim()}\n`;
    }

    message += `PIN code: ${orderPin.value.trim()}`;

    if (orderNote.value.trim() !== "") {
        message += `\nNote: ${orderNote.value.trim()}`;
    }

    return message;
}

// Checks the delivery details. Returns true when everything is filled in
function detailsAreValid() {
    copyStatus.textContent = "";

    if (orderName.value.trim().length < 2) {
        stepTwoError.textContent = "Please enter your full name.";
        return false;
    }

    // A mobile number is exactly 10 digits
    const mobile = orderMobile.value.trim();
    if (mobile.length !== 10 || isNaN(mobile)) {
        stepTwoError.textContent = "Please enter a 10 digit mobile number.";
        return false;
    }

    if (orderAddress.value.trim() === "" || orderArea.value.trim() === "") {
        stepTwoError.textContent = "Please enter your house number, building and area.";
        return false;
    }

    // A PIN code is exactly 6 digits
    const pin = orderPin.value.trim();
    if (pin.length !== 6 || isNaN(pin)) {
        stepTwoError.textContent = "Please enter a 6 digit PIN code.";
        return false;
    }

    stepTwoError.textContent = "";
    return true;
}

whatsappButton.addEventListener("click", function () {
    if (detailsAreValid() === false) {
        return;
    }

    // encodeURIComponent makes the text safe to put inside a web address
    const link = `https://wa.me/917093622317?text=${encodeURIComponent(buildOrderText())}`;
    window.open(link, "_blank");
});

copyButton.addEventListener("click", function () {
    if (detailsAreValid() === false) {
        return;
    }

    navigator.clipboard.writeText(buildOrderText()).then(function () {
        copyStatus.textContent = "Order text copied. Paste it into WhatsApp or a message.";
    }).catch(function () {
        copyStatus.textContent = "Could not copy. Please use the WhatsApp button instead.";
    });
});


// ---------- Part 4: receipt reviews (About section) ----------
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
const receiptTopic = document.getElementById("receipttopic");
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


// ---------- Part 5: gallery slider ----------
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

const featuredImage = document.getElementById("featuredimage");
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
