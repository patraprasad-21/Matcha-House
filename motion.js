// motion.js - extra animations for the Matcha House one-page website.
// It runs after script.js. If something here fails, the site still works.

(function () {
    "use strict";

    // People who asked their device for less motion get the calm version
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        return;
    }

    const root = document.documentElement;
    root.classList.add("mo");

    // Mouse effects only make sense with a real mouse (not on phones)
    const hasMouse = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    const isSmall = window.innerWidth < 700;

    function pick(selector, parent) {
        return (parent || document).querySelector(selector);
    }

    function pickAll(selector, parent) {
        return Array.from((parent || document).querySelectorAll(selector));
    }

    function clamp(value, low, high) {
        return Math.min(high, Math.max(low, value));
    }


    // ---------- 1: text split into words and letters ----------
    // Wraps every word in a span.w and every letter in a span.ch (letters get --i for the delay)
    function splitText(element) {
        let counter = 0;

        function walk(node) {
            for (const child of Array.from(node.childNodes)) {
                if (child.nodeType === 3) {
                    const pieces = child.textContent.split(/(\s+)/);
                    const fragment = document.createDocumentFragment();

                    for (const piece of pieces) {
                        if (piece === "") {
                            continue;
                        }
                        if (piece.trim() === "") {
                            fragment.append(document.createTextNode(" "));
                            continue;
                        }

                        const word = document.createElement("span");
                        word.className = "w";
                        word.setAttribute("aria-hidden", "true");

                        for (const letter of piece) {
                            const ch = document.createElement("span");
                            ch.className = "ch";
                            ch.style.setProperty("--i", counter);
                            ch.textContent = letter;
                            word.append(ch);
                            counter++;
                        }
                        fragment.append(word);
                    }
                    child.replaceWith(fragment);
                } else if (child.nodeType === 1) {
                    walk(child);
                }
            }
        }

        element.setAttribute("aria-label", element.textContent.replace(/\s+/g, " ").trim());
        walk(element);
    }

    const heroTitle = pick(".hero h1");
    if (heroTitle) {
        splitText(heroTitle);
    }

    // Section headings: the letters rise when you scroll to them
    const headings = pickAll(".section h2, .bliss h2, .picks h2");
    for (const heading of headings) {
        splitText(heading);
        heading.classList.add("sp");
    }

    const headingObserver = new IntersectionObserver(function (entries) {
        for (const entry of entries) {
            if (entry.isIntersecting) {
                entry.target.classList.add("inview");
                headingObserver.unobserve(entry.target);
            }
        }
    }, { threshold: 0.3 });

    for (const heading of headings) {
        headingObserver.observe(heading);
    }


    // ---------- 2: loader cup fills with matcha ----------
    const loader = pick("#loader");
    const loaderFill = pick("#loaderfill");

    if (loader && loaderFill) {
        const cup = document.createElement("div");
        cup.className = "loadercup";
        pick(".loadername", loader).after(cup);

        // script.js changes the width of the bar, so we copy that into the cup
        new MutationObserver(function () {
            cup.style.setProperty("--p", loaderFill.style.width || "0%");
        }).observe(loaderFill, { attributes: true, attributeFilter: ["style"] });
    }


    // ---------- 3: hero (moving picture, glow, embers, open badge) ----------
    const hero = pick("#home");

    if (hero) {
        const heroBg = document.createElement("div");
        heroBg.className = "herobg";
        hero.prepend(heroBg);

        // Warm lamp glows
        const orbSpots = [[18, 14], [42, 6], [62, 30], [82, 12]];
        for (const spot of orbSpots) {
            const orb = document.createElement("div");
            orb.className = "orb";
            orb.style.left = `${spot[0]}%`;
            orb.style.top = `${spot[1]}%`;
            hero.append(orb);
        }

        // Floating embers
        const emberCount = isSmall ? 8 : 16;
        for (let i = 0; i < emberCount; i++) {
            const ember = document.createElement("div");
            ember.className = "ember";
            ember.style.left = `${Math.random() * 100}%`;
            ember.style.setProperty("--dx", `${Math.random() * 120 - 60}px`);
            ember.style.animationDuration = `${9 + Math.random() * 9}s`;
            ember.style.animationDelay = `-${Math.random() * 14}s`;
            ember.style.transform = `scale(${0.6 + Math.random()})`;
            hero.append(ember);
        }

        const cue = document.createElement("div");
        cue.className = "scrollcue";
        hero.append(cue);

        // The picture shifts a little with the mouse
        if (hasMouse) {
            hero.addEventListener("mousemove", function (e) {
                const box = hero.getBoundingClientRect();
                hero.style.setProperty("--mx", ((e.clientX - box.left) / box.width - 0.5).toFixed(3));
                hero.style.setProperty("--my", ((e.clientY - box.top) / box.height - 0.5).toFixed(3));
            });
        }

        // Open now badge (uses Indian time because the cafe is in Bangalore)
        const heroCard = pick(".herocard", hero);
        if (heroCard) {
            const badge = document.createElement("p");
            badge.className = "opennow";
            badge.innerHTML = "<i></i><span></span>";
            heroCard.prepend(badge);

            function updateBadge() {
                const parts = new Intl.DateTimeFormat("en-GB", {
                    timeZone: "Asia/Kolkata",
                    hour: "numeric",
                    hour12: false
                }).formatToParts(new Date());
                let hour = 0;
                for (const part of parts) {
                    if (part.type === "hour") {
                        hour = parseInt(part.value) % 24;
                    }
                }

                const text = pick("span", badge);
                if (hour >= 7 && hour < 21) {
                    badge.classList.remove("closed");
                    text.textContent = "Open now · until 9 PM";
                } else {
                    badge.classList.add("closed");
                    text.textContent = "Closed now · opens 7 AM";
                }
            }

            updateBadge();
            setInterval(updateBadge, 60000);
        }
    }


    // ---------- 4: scrolling marquee band ----------
    const marquee = pick("#marquee");
    let marqueeAnimation = null;

    if (marquee) {
        const track = pick(".marqueetrack", marquee);
        marqueeAnimation = track.animate(
            [{ transform: "translateX(0)" }, { transform: "translateX(-50%)" }],
            { duration: 28000, iterations: Infinity }
        );
        // Start in the middle so it can also run backwards smoothly
        marqueeAnimation.currentTime = 1000000;

        // Pause the band while the mouse is over it
        marquee.addEventListener("mouseenter", function () {
            marqueeAnimation.pause();
        });
        marquee.addEventListener("mouseleave", function () {
            marqueeAnimation.play();
        });
    }


    // ---------- 5: cursor follower and sparkle trail ----------
    if (hasMouse) {
        const dot = document.createElement("div");
        const ring = document.createElement("div");
        dot.className = "cur";
        ring.className = "curring";
        document.body.append(dot, ring);

        let mouseX = -100;
        let mouseY = -100;
        let ringX = -100;
        let ringY = -100;
        let lastSparkX = 0;
        let lastSparkY = 0;

        document.addEventListener("mousemove", function (e) {
            mouseX = e.clientX;
            mouseY = e.clientY;
            root.classList.add("curon");

            // A little sparkle every 40 pixels
            if (Math.hypot(mouseX - lastSparkX, mouseY - lastSparkY) > 40) {
                lastSparkX = mouseX;
                lastSparkY = mouseY;

                const spark = document.createElement("div");
                spark.className = "spark";
                spark.style.left = `${mouseX - 3}px`;
                spark.style.top = `${mouseY - 3}px`;
                document.body.append(spark);

                const fall = spark.animate([
                    { transform: "translate(0, 0) scale(1)", opacity: 0.9 },
                    { transform: `translate(${Math.random() * 30 - 15}px, ${20 + Math.random() * 25}px) scale(0)`, opacity: 0 }
                ], { duration: 700, easing: "ease-out" });
                fall.onfinish = function () {
                    spark.remove();
                };
            }
        });

        document.addEventListener("mouseleave", function () {
            root.classList.remove("curon");
        });

        // The ring grows over things you can click
        document.addEventListener("mouseover", function (e) {
            const clickable = e.target.closest("a, button, .menucard, .pick, .gpanel, input, textarea");
            ring.classList.toggle("big", clickable !== null);
        });

        // Moves the ring smoothly toward the mouse every frame
        function followMouse() {
            ringX += (mouseX - ringX) * 0.18;
            ringY += (mouseY - ringY) * 0.18;
            dot.style.transform = `translate(${mouseX}px, ${mouseY}px)`;
            ring.style.transform = `translate(${ringX}px, ${ringY}px)`;
            requestAnimationFrame(followMouse);
        }
        followMouse();


        // ---------- 6: magnetic buttons ----------
        document.addEventListener("mousemove", function (e) {
            const magnet = e.target.closest(".pill, .roundbutton");
            if (magnet === null) {
                return;
            }
            const box = magnet.getBoundingClientRect();
            const dx = e.clientX - (box.left + box.width / 2);
            const dy = e.clientY - (box.top + box.height / 2);
            magnet.style.translate = `${dx * 0.22}px ${dy * 0.3}px`;
        });

        document.addEventListener("mouseout", function (e) {
            const magnet = e.target.closest(".pill, .roundbutton");
            if (magnet !== null && !magnet.contains(e.relatedTarget)) {
                magnet.style.translate = "";
            }
        });


        // ---------- 7: 3D tilt on cards ----------
        document.addEventListener("mousemove", function (e) {
            const card = e.target.closest(".menucard, .pick, .gcard");
            if (card === null) {
                return;
            }
            const box = card.getBoundingClientRect();
            const x = (e.clientX - box.left) / box.width - 0.5;
            const y = (e.clientY - box.top) / box.height - 0.5;
            const lift = card.classList.contains("menucard") ? -6 : -3;
            card.style.transform = `perspective(700px) translateY(${lift}px) rotateX(${(-y * 9).toFixed(2)}deg) rotateY(${(x * 11).toFixed(2)}deg)`;
        });

        document.addEventListener("mouseout", function (e) {
            const card = e.target.closest(".menucard, .pick, .gcard");
            if (card !== null && !card.contains(e.relatedTarget)) {
                card.style.transform = "";
            }
        });
    }


    // ---------- 8: leaves drifting down the page ----------
    const canvas = document.createElement("canvas");
    canvas.className = "leaves";
    document.body.append(canvas);
    const context = canvas.getContext("2d");
    const leafColours = ["#A3B36B", "#7C8B52", "#DDB97E", "#C5D38A"];
    let leaves = [];

    function sizeCanvas() {
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;
    }

    function makeLeaf(startAnywhere) {
        return {
            x: Math.random() * canvas.width,
            y: startAnywhere ? Math.random() * canvas.height : -20,
            size: 7 + Math.random() * 9,
            speed: 0.35 + Math.random() * 0.7,
            sway: Math.random() * Math.PI * 2,
            swaySpeed: 0.008 + Math.random() * 0.014,
            turn: Math.random() * Math.PI * 2,
            turnSpeed: (Math.random() - 0.5) * 0.04,
            colour: leafColours[Math.floor(Math.random() * leafColours.length)]
        };
    }

    sizeCanvas();
    const leafCount = isSmall ? 3 : 5;
    for (let i = 0; i < leafCount; i++) {
        leaves.push(makeLeaf(true));
    }
    window.addEventListener("resize", sizeCanvas);

    const leafMenu = document.getElementById("menu");
    function drawLeaves() {
        const menuBox = leafMenu.getBoundingClientRect();
        const overMenu = menuBox.top < window.innerHeight && menuBox.bottom > 0;
        canvas.style.opacity = overMenu ? "0" : "1";
        canvas.style.transition = "opacity 0.4s";
        if (!document.hidden) {
            context.clearRect(0, 0, canvas.width, canvas.height);

            for (let i = 0; i < leaves.length; i++) {
                const leaf = leaves[i];
                leaf.y += leaf.speed;
                leaf.sway += leaf.swaySpeed;
                leaf.turn += leaf.turnSpeed;
                leaf.x += Math.sin(leaf.sway) * 0.7;

                if (leaf.y > canvas.height + 20) {
                    leaves[i] = makeLeaf(false);
                    continue;
                }

                context.save();
                context.translate(leaf.x, leaf.y);
                context.rotate(leaf.turn);
                context.globalAlpha = 0.55;
                context.fillStyle = leaf.colour;
                context.beginPath();
                context.moveTo(0, -leaf.size);
                context.quadraticCurveTo(leaf.size * 0.8, 0, 0, leaf.size);
                context.quadraticCurveTo(-leaf.size * 0.8, 0, 0, -leaf.size);
                context.fill();
                context.strokeStyle = "rgba(35, 27, 20, 0.35)";
                context.beginPath();
                context.moveTo(0, -leaf.size);
                context.lineTo(0, leaf.size);
                context.stroke();
                context.restore();
            }
        }
        requestAnimationFrame(drawLeaves);
    }
    drawLeaves();


    // ---------- 9: scroll effects ----------
    const orderButton = pick(".floatorder");
    const progressBar = document.createElement("div");
    progressBar.className = "progress";
    document.body.append(progressBar);

    const ghost = pick(".ghost");
    const menuSection = pick("#menu");
    const aboutPhoto = pick(".aboutphoto");
    const receipt = pick(".receipt");
    const sticker = pick(".sticker");
    const tiltedCards = pickAll(".tcard");
    const tiltBase = [-2, 0, 2];

    let lastScroll = window.scrollY;
    let scrollSpeed = 0;
    const topBar = document.querySelector(".topbar");
    let waiting = false;

    function onScroll() {
        if (waiting) {
            return;
        }
        waiting = true;
        requestAnimationFrame(function () {
            waiting = false;
            const scrolled = window.scrollY;
            const viewHeight = window.innerHeight;
            const total = document.documentElement.scrollHeight - viewHeight;
            topBar.classList.toggle("faded", scrolled > 60);

            scrollSpeed = scrolled - lastScroll;
            lastScroll = scrolled;

            // Top progress bar
            progressBar.style.transform = `scaleX(${total > 0 ? scrolled / total : 0})`;

            // Hide the floating Order button while the hero is on screen
            if (orderButton) {
                orderButton.classList.toggle("away", scrolled < viewHeight * 0.55);
            }

            // Hero picture moves slower than the page
            if (hero && scrolled < viewHeight * 1.2) {
                hero.style.setProperty("--sy", `${(scrolled * 0.28).toFixed(1)}px`);
            }

            // Big faded MATCHA HOUSE text slides sideways
            if (ghost && menuSection) {
                const top = menuSection.getBoundingClientRect().top;
                ghost.style.transform = `translateX(${(top / viewHeight * -160).toFixed(1)}px)`;
            }

            // Pictures that float at a different speed from the page
            for (const item of [aboutPhoto, receipt]) {
                if (item) {
                    const box = item.getBoundingClientRect();
                    const offset = (box.top + box.height / 2 - viewHeight / 2) / viewHeight;
                    item.style.translate = `0 ${(offset * -34).toFixed(1)}px`;
                }
            }

            // The round sticker swells when you scroll fast
            if (sticker) {
                sticker.style.scale = (1 + clamp(Math.abs(scrollSpeed) * 0.012, 0, 0.35)).toFixed(3);
            }

            // Tilted cards straighten up as they reach the middle of the screen
            for (let i = 0; i < tiltedCards.length; i++) {
                const box = tiltedCards[i].getBoundingClientRect();
                const offset = (box.top + box.height / 2 - viewHeight / 2) / viewHeight;
                const direction = tiltBase[i] === 0 ? 1 : Math.sign(tiltBase[i]);
                const angle = tiltBase[i] + clamp(offset, -1, 1.5) * direction * 5;
                const lift = clamp(offset, -1, 1.5) * 34;
                tiltedCards[i].style.transform = `translateY(${lift.toFixed(1)}px) rotate(${angle.toFixed(2)}deg)`;
            }

            // The marquee speeds up and reverses with your scrolling
            if (marqueeAnimation) {
                marqueeAnimation.playbackRate = clamp(1 + scrollSpeed * 0.35, -6, 6);
            }
        });
    }

    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    onScroll();

    // Marquee slows back to normal speed when you stop scrolling
    setInterval(function () {
        if (marqueeAnimation && Math.abs(marqueeAnimation.playbackRate - 1) > 0.05) {
            marqueeAnimation.playbackRate += (1 - marqueeAnimation.playbackRate) * 0.25;
        }
    }, 80);


    // ---------- 10: things that pop in as you scroll ----------
    function popIn(element, delay) {
        element.animate([
            { opacity: 0, transform: "translateY(34px) scale(0.94)" },
            { opacity: 1, transform: "none" }
        ], { duration: 650, delay: delay, easing: "cubic-bezier(0.2, 0.8, 0.2, 1)", fill: "backwards" });
    }

    const popObserver = new IntersectionObserver(function (entries) {
        let order = 0;
        for (const entry of entries) {
            if (entry.isIntersecting) {
                popIn(entry.target, order * 70);
                order++;
                popObserver.unobserve(entry.target);
            }
        }
    }, { threshold: 0.12 });

    const popItems = pickAll(".menucard, .fact, .infolist li, .footerlayout > *, .pick");
    for (const item of popItems) {
        popObserver.observe(item);
    }

    // Numbers that count up
    const counters = pickAll("[data-count]");
    const countObserver = new IntersectionObserver(function (entries) {
        for (const entry of entries) {
            if (entry.isIntersecting) {
                const target = parseInt(entry.target.getAttribute("data-count"));
                const start = performance.now();

                function step(now) {
                    const progress = clamp((now - start) / 1400, 0, 1);
                    const eased = 1 - Math.pow(1 - progress, 3);
                    entry.target.textContent = Math.round(target * eased);
                    if (progress < 1) {
                        requestAnimationFrame(step);
                    }
                }
                requestAnimationFrame(step);
                countObserver.unobserve(entry.target);
            }
        }
    }, { threshold: 0.6 });

    for (const counter of counters) {
        countObserver.observe(counter);
    }


    // ---------- 11: menu filter makes the cards shuffle in ----------
    function shuffleCards() {
        // Wait one frame so script.js has already hidden and shown the cards
        requestAnimationFrame(function () {
            const shown = pickAll(".menucard:not(.hidden)");
            for (let i = 0; i < shown.length && i < 18; i++) {
                shown[i].animate([
                    { opacity: 0, transform: "translateY(26px) scale(0.93)" },
                    { opacity: 1, transform: "none" }
                ], { duration: 480, delay: i * 35, easing: "cubic-bezier(0.2, 0.8, 0.2, 1)", fill: "backwards" });
            }
        });
    }

    pick("#categorylist").addEventListener("click", shuffleCards);
    pick("#clearsearch").addEventListener("click", shuffleCards);

    let searchTimer = null;
    pick("#menusearch").addEventListener("input", function () {
        clearTimeout(searchTimer);
        searchTimer = setTimeout(shuffleCards, 180);
    });


    // ---------- 12: adding to the order (picture flies to the order button) ----------
    const orderText = pick("#floatordertext");

    function burst(x, y) {
        const colours = ["#DDB97E", "#FFF1D6", "#A3B36B", "#B98B4F"];
        for (let i = 0; i < 10; i++) {
            const bit = document.createElement("div");
            bit.className = "bit";
            bit.style.left = `${x}px`;
            bit.style.top = `${y}px`;
            bit.style.backgroundColor = colours[i % colours.length];
            document.body.append(bit);

            const angle = (Math.PI * 2 * i) / 10 + Math.random() * 0.5;
            const distance = 40 + Math.random() * 40;
            const move = bit.animate([
                { transform: "translate(0, 0) scale(1)", opacity: 1 },
                { transform: `translate(${Math.cos(angle) * distance}px, ${Math.sin(angle) * distance}px) scale(0)`, opacity: 0 }
            ], { duration: 600, easing: "ease-out" });
            move.onfinish = function () {
                bit.remove();
            };
        }
    }

    pick("#menugrid").addEventListener("click", function (e) {
        const button = e.target.closest(".addbutton");
        if (button === null || orderButton === null) {
            return;
        }

        const card = button.closest(".menucard");
        const picture = pick(".menuimg", card);
        const from = (picture || button).getBoundingClientRect();
        const to = orderButton.getBoundingClientRect();
        const buttonBox = button.getBoundingClientRect();

        burst(buttonBox.left + buttonBox.width / 2, buttonBox.top + buttonBox.height / 2);

        // A small round copy of the food picture flies to the order button
        const flyer = document.createElement("div");
        flyer.className = "flyer";
        if (picture) {
            flyer.style.backgroundImage = getComputedStyle(picture).backgroundImage;
        }
        flyer.style.left = `${from.left + from.width / 2 - 34}px`;
        flyer.style.top = `${from.top + from.height / 2 - 34}px`;
        flyer.style.width = "68px";
        flyer.style.height = "68px";
        document.body.append(flyer);

        const dx = to.left + to.width / 2 - (from.left + from.width / 2);
        const dy = to.top + to.height / 2 - (from.top + from.height / 2);

        const flight = flyer.animate([
            { transform: "translate(0, 0) scale(1)", opacity: 1 },
            { transform: `translate(${dx * 0.5}px, ${dy * 0.5 - 70}px) scale(0.8)`, opacity: 1, offset: 0.45 },
            { transform: `translate(${dx}px, ${dy}px) scale(0.2)`, opacity: 0.4 }
        ], { duration: 800, easing: "cubic-bezier(0.5, 0, 0.3, 1)" });

        flight.onfinish = function () {
            flyer.remove();
            orderButton.classList.remove("bump");
            // Reading offsetWidth restarts the CSS animation
            void orderButton.offsetWidth;
            orderButton.classList.add("bump");
        };
    });

    // Order button also pops whenever its text changes (for example the + and - buttons)
    if (orderText) {
        new MutationObserver(function () {
            orderButton.classList.remove("bump");
            void orderButton.offsetWidth;
            orderButton.classList.add("bump");
        }).observe(orderText, { childList: true, characterData: true, subtree: true });
    }


    // ---------- 13: receipts print out when you flip them ----------
    function printReceipt() {
        const paper = pick(".receipt");
        if (paper === null) {
            return;
        }
        paper.animate([
            { clipPath: "inset(0 0 100% 0)", opacity: 0.3 },
            { clipPath: "inset(0 0 0 0)", opacity: 1 }
        ], { duration: 650, easing: "cubic-bezier(0.2, 0.8, 0.2, 1)" });
    }

    pick("#receiptnext").addEventListener("click", printReceipt);
    pick("#receiptprevious").addEventListener("click", printReceipt);


    // ---------- 14: more motion (round 2) ----------

    // After the intro, hero letters can react to the mouse
    setTimeout(function () {
        root.classList.add("settled");
    }, 4500);

    // Ripple where you click a button
    document.addEventListener("click", function (e) {
        const target = e.target.closest(".pill, .addbutton, .filterbutton");
        if (target === null) {
            return;
        }
        const box = target.getBoundingClientRect();
        const ripple = document.createElement("span");
        ripple.className = "ripple";
        ripple.style.left = `${e.clientX - box.left}px`;
        ripple.style.top = `${e.clientY - box.top}px`;
        target.append(ripple);
        setTimeout(function () {
            ripple.remove();
        }, 700);
    });

    // Big blocks are revealed with a wipe
    const wipeObserver = new IntersectionObserver(function (entries) {
        for (const entry of entries) {
            if (entry.isIntersecting) {
                entry.target.animate([
                    { clipPath: "inset(0 100% 0 0 round 28px)" },
                    { clipPath: "inset(0 0 0 0 round 28px)" }
                ], { duration: 1100, easing: "cubic-bezier(0.7, 0, 0.2, 1)" });
                wipeObserver.unobserve(entry.target);
            }
        }
    }, { threshold: 0.2 });

    for (const block of pickAll(".aboutphoto, .gallerywrap, .contactpanel")) {
        wipeObserver.observe(block);
    }

    // Confetti when an order is sent on WhatsApp
    function confetti(x, y) {
        const colours = ["#DDB97E", "#FFF1D6", "#A3B36B", "#B98B4F", "#D9566A"];
        for (let i = 0; i < 46; i++) {
            const piece = document.createElement("div");
            piece.className = "confetti";
            piece.style.left = `${x}px`;
            piece.style.top = `${y}px`;
            piece.style.backgroundColor = colours[i % colours.length];
            document.body.append(piece);

            const dx = (Math.random() - 0.5) * 520;
            const up = 120 + Math.random() * 260;
            const fall = piece.animate([
                { transform: "translate(0, 0) rotate(0deg)", opacity: 1 },
                { transform: `translate(${dx * 0.6}px, ${-up}px) rotate(${Math.random() * 360}deg)`, opacity: 1, offset: 0.4 },
                { transform: `translate(${dx}px, ${300 + Math.random() * 200}px) rotate(${Math.random() * 720}deg)`, opacity: 0 }
            ], { duration: 1500 + Math.random() * 700, easing: "ease-out" });
            fall.onfinish = function () {
                piece.remove();
            };
        }
    }

    pick("#whatsappbutton").addEventListener("click", function (e) {
        // script.js shows an error message when the details are wrong, so only celebrate when there is none
        setTimeout(function () {
            if (pick("#steptwoerror").textContent === "") {
                confetti(e.clientX, e.clientY);
            }
        }, 30);
    });

    // Clicking anywhere outside the small menu closes it
    document.addEventListener("click", function (e) {
        const menu = pick("#navoverlay");
        if (menu.classList.contains("open") && !menu.contains(e.target) && !e.target.closest("#opennav")) {
            menu.classList.remove("open");
        }
    });
})();
