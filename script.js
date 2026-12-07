// script.js - behaviour for the Matcha House one-page website


// Tell the CSS that JavaScript is running (turns on the reveal animations)
document.body.classList.add("js");


// ---------- Part 1: loading screen ----------
const loaderPercent = document.getElementById("loaderpercent");
const loaderFill = document.getElementById("loaderfill");
let percent = 0;

function finishLoading() {
    // The "loaded" class fades the loading screen away and starts the hero animation
    document.body.classList.add("loaded");
}

const loaderTimer = setInterval(function () {
    percent += 5 + Math.floor(Math.random() * 8);

    if (percent >= 100) {
        percent = 100;
        clearInterval(loaderTimer);
        setTimeout(finishLoading, 250);
    }

    loaderPercent.textContent = `${percent}%`;
    loaderFill.style.width = `${percent}%`;
}, 70);


// ---------- Part 2: full-screen menu ----------
const navOverlay = document.getElementById("navoverlay");
const openNavButton = document.getElementById("opennav");
const closeNavButton = document.getElementById("closenav");

openNavButton.addEventListener("click", function () {
    navOverlay.classList.add("open");
});

closeNavButton.addEventListener("click", function () {
    navOverlay.classList.remove("open");
});

// Clicking any big link closes the menu (the page then scrolls to that section)
navOverlay.addEventListener("click", function (e) {
    if (e.target.tagName === "A") {
        navOverlay.classList.remove("open");
    }
});


// ---------- Part 3: reveal sections as you scroll ----------
const revealItems = document.querySelectorAll(".reveal");

if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver(function (entries) {
        for (const entry of entries) {
            if (entry.isIntersecting) {
                entry.target.classList.add("visible");
                observer.unobserve(entry.target);
            }
        }
    }, { threshold: 0.15 });

    for (const item of revealItems) {
        observer.observe(item);
    }
} else {
    // Very old browsers: just show everything
    for (const item of revealItems) {
        item.classList.add("visible");
    }
}


// ---------- Part 4: menu (category list, search and order) ----------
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
const floatOrderText = document.getElementById("floatordertext");
const drawerCount = document.getElementById("drawercount");

let currentCategory = "all";

// Lower-cases text and removes accents, so "acai" finds "Açai" and "caffe" finds "Caffè"
function plain(text) {
    return text.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
}

// Shows only the cards that match the chosen category AND the search words
function applyFilters() {
    const searchText = plain(searchBox.value.trim());
    let visibleCount = 0;

    for (const card of menuCards) {
        const itemName = plain(card.querySelector("h3").textContent);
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

    drawerCount.textContent = totalItems;
    floatOrderText.textContent = `Order · ${totalItems} · ₹${totalPrice}`;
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

// Clicks on the "Add" buttons (event delegation on the list)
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


// ---------- Part 5: order drawer (2 steps) ----------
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

// Pressing Escape closes the drawer and the full-screen menu
document.addEventListener("keydown", function (e) {
    if (e.key === "Escape") {
        closeDrawer();
        navOverlay.classList.remove("open");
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
    if (/^[0-9]{10}$/.test(mobile) === false) {
        stepTwoError.textContent = "Please enter a 10 digit mobile number.";
        return false;
    }

    if (orderAddress.value.trim() === "" || orderArea.value.trim() === "") {
        stepTwoError.textContent = "Please enter your house number, building and area.";
        return false;
    }

    // A PIN code is exactly 6 digits
    const pin = orderPin.value.trim();
    if (/^[0-9]{6}$/.test(pin) === false) {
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

    // Some browsers have no clipboard (for example on plain http pages)
    if (!navigator.clipboard) {
        copyStatus.textContent = "Could not copy. Please use the WhatsApp button instead.";
        return;
    }

    navigator.clipboard.writeText(buildOrderText()).then(function () {
        copyStatus.textContent = "Order text copied. Paste it into WhatsApp or a message.";
    }).catch(function () {
        copyStatus.textContent = "Could not copy. Please use the WhatsApp button instead.";
    });
});


// ---------- Part 6: gallery strip (the clicked or hovered panel grows) ----------
const galleryPanels = document.querySelectorAll(".gpanel");

function activatePanel(index) {
    for (let i = 0; i < galleryPanels.length; i++) {
        if (i === index) {
            galleryPanels[i].classList.add("active");
        } else {
            galleryPanels[i].classList.remove("active");
        }
    }
}

for (let i = 0; i < galleryPanels.length; i++) {
    galleryPanels[i].addEventListener("click", function () {
        activatePanel(i);
    });
    galleryPanels[i].addEventListener("mouseover", function () {
        activatePanel(i);
    });
}


// ---------- Part 7: receipt reviews ----------
// Sample reviews written for this course project (not from real customers)
const receipts = [
    {
        bill: "Bill no. 001 (sample)",
        topic: "Calm Study Spot",
        text: "Quiet corner, steady Wi-Fi and a matcha latte that lasts the whole assignment. I came for an hour and stayed for three. - Sample guest"
    },
    {
        bill: "Bill no. 002 (sample)",
        topic: "Fresh Drinks",
        text: "The gelato matcha latte is the best thing on the menu. Smooth, not too sweet, and the iced teas are properly cold. - Sample guest"
    },
    {
        bill: "Bill no. 003 (sample)",
        topic: "Sweet Treats",
        text: "Warm chocolate chip cookie and a slice of tiramisu for under 150 rupees. Honest prices and generous portions. - Sample guest"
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


// ---------- Part 8: signature picks carousel arrows ----------
const pickRow = document.getElementById("pickrow");

document.getElementById("picknext").addEventListener("click", function () {
    pickRow.scrollBy({ left: 280, behavior: "smooth" });
});

document.getElementById("pickprev").addEventListener("click", function () {
    pickRow.scrollBy({ left: -280, behavior: "smooth" });
});


// ---------- Part 9: Signature Picks open the matching menu category ----------
const pickRowLinks = document.getElementById("pickrow");

pickRowLinks.addEventListener("click", function (e) {
    const category = e.target.getAttribute("data-pick");

    // Ignore clicks that are not on an Order link
    if (category === null) {
        return;
    }

    // Clear the search box, then press the matching category button
    searchBox.value = "";
    for (const button of filterButtons) {
        if (button.getAttribute("data-category") === category) {
            button.click();
        }
    }
});


// ---------- Part 10: contact form message ----------
// The form opens the visitor's email app. It cannot send an email by itself,
// so the message says exactly that.
const contactForm = document.getElementById("contact-form");
const formStatus = document.getElementById("formstatus");

contactForm.addEventListener("submit", function () {
    formStatus.textContent = "Opening your email app. If nothing opens, email us at patraprasad599@gmail.com.";
});
