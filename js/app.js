/* =====================================================
   TEXORA 2050
   HOMEPAGE INTELLIGENCE SYSTEM
   Navigation • Cart • HUD • Interactions
===================================================== */

"use strict";

document.addEventListener("DOMContentLoaded", function () {

    console.log("TEXORA 2050 — Homepage System Activated");


    /* =================================================
       1. MOBILE NAVIGATION
    ================================================= */

    const menuToggle = document.getElementById("menuToggle");

    const navigation =
        document.getElementById("navigation") ||
        document.querySelector(".navigation") ||
        document.querySelector(".nav-links");

    function closeMobileMenu() {

        if (!menuToggle || !navigation) return;

        navigation.classList.remove("show");

        menuToggle.setAttribute("aria-expanded", "false");

        const icon = menuToggle.querySelector("i");

        if (icon) {
            icon.classList.remove("fa-times");
            icon.classList.add("fa-bars");
        }

    }


    if (menuToggle && navigation) {

        menuToggle.setAttribute("aria-expanded", "false");

        menuToggle.addEventListener("click", function (event) {

            event.stopPropagation();

            const isOpen = navigation.classList.toggle("show");

            menuToggle.setAttribute(
                "aria-expanded",
                String(isOpen)
            );

            const icon = menuToggle.querySelector("i");

            if (icon) {

                icon.classList.toggle("fa-bars", !isOpen);

                icon.classList.toggle("fa-times", isOpen);

            }

        });


        // Close when clicking outside

        document.addEventListener("click", function (event) {

            if (
                !menuToggle.contains(event.target) &&
                !navigation.contains(event.target)
            ) {
                closeMobileMenu();
            }

        });


        // Close after selecting a page

        navigation.querySelectorAll("a").forEach(function (link) {

            link.addEventListener("click", closeMobileMenu);

        });


        // Close when switching to desktop

        window.addEventListener("resize", function () {

            if (window.innerWidth > 768) {
                closeMobileMenu();
            }

        });

    }



    /* =================================================
       2. SHOPPING CART COUNTER
    ================================================= */

    function updateCartCount() {

        const cartCounter =
            document.getElementById("cart-count") ||
            document.querySelector(".cart-icon span");

        if (!cartCounter) return;

        let cart = [];

        try {

            cart = JSON.parse(
                localStorage.getItem("texoraCart") || "[]"
            );

            if (!Array.isArray(cart)) {
                cart = [];
            }

        } catch (error) {

            console.error("TEXORA CART ERROR:", error);

            cart = [];

        }


        const totalItems = cart.reduce(function (total, item) {

            return total + (Number(item.quantity) || 1);

        }, 0);


        cartCounter.textContent = totalItems;

        cartCounter.setAttribute(
            "aria-label",
            `${totalItems} items in cart`
        );

    }


    // Initial cart update

    updateCartCount();


    // Update when cart changes in another browser tab

    window.addEventListener("storage", function (event) {

        if (event.key === "texoraCart") {
            updateCartCount();
        }

    });


    // Allow other scripts to refresh the counter

    window.TEXORA = window.TEXORA || {};

    window.TEXORA.updateCartCount = updateCartCount;



    /* =================================================
       3. NEWSLETTER FORM
    ================================================= */

    const newsletterForm =
        document.getElementById("newsletterForm");

    if (newsletterForm) {

        newsletterForm.addEventListener("submit", function (event) {

            event.preventDefault();

            const emailInput = newsletterForm.querySelector(
                'input[type="email"]'
            );

            if (!emailInput) return;

            const email = emailInput.value.trim();

            if (!email) {

                alert("Please enter your email address.");

                return;

            }

            if (!emailInput.checkValidity()) {

                alert("Please enter a valid email address.");

                return;

            }

            /*
             * Frontend validation only.
             * Actual newsletter subscription requires
             * a connected backend endpoint.
             */

            alert(
                "Thank you for your interest in TEXORA 2050!\n\n" +
                "Newsletter subscription service will be available soon."
            );

            newsletterForm.reset();

        });

    }



    /* =================================================
       4. SMOOTH SCROLLING
    ================================================= */

    document.querySelectorAll('a[href^="#"]').forEach(
        function (anchor) {

            anchor.addEventListener("click", function (event) {

                const href = this.getAttribute("href");

                if (!href || href === "#") return;

                let target = null;

                try {

                    target = document.querySelector(href);

                } catch (error) {

                    console.warn(
                        "Invalid navigation selector:",
                        href
                    );

                }

                if (target) {

                    event.preventDefault();

                    target.scrollIntoView({

                        behavior: "smooth",

                        block: "start"

                    });

                }

            });

        }
    );



    /* =================================================
       5. HEADER SCROLL EFFECT
    ================================================= */

    const header =
        document.querySelector(".main-header") ||
        document.querySelector(".header");

    function handleHeaderScroll() {

        if (!header) return;

        if (window.scrollY > 40) {

            header.classList.add("scrolled");

        } else {

            header.classList.remove("scrolled");

        }

    }


    window.addEventListener(
        "scroll",
        handleHeaderScroll,
        { passive: true }
    );

    handleHeaderScroll();



    /* =================================================
       6. IMAGE LOADING MONITOR
    ================================================= */

    document.querySelectorAll("img").forEach(function (img) {

        if (img.complete && img.naturalWidth === 0) {

            console.warn(
                "TEXORA IMAGE FAILED:",
                img.src
            );

        }

        img.addEventListener("error", function () {

            console.warn(
                "TEXORA IMAGE FAILED:",
                img.src
            );

        });

    });



    /* =================================================
       7. SYSTEM LIVE STATUS
    ================================================= */

    const liveStatus = document.querySelector(".system-live");

    if (liveStatus) {

        liveStatus.setAttribute(
            "title",
            "TEXORA interface loaded"
        );

    }



    /* =================================================
       8. HOMEPAGE INITIALIZATION
    ================================================= */

    console.log(
        "BEYOND FABRIC. BEYOND IMAGINATION."
    );

    console.log(
        "TEXORA 2050 Homepage JavaScript Loaded Successfully."
    );

});