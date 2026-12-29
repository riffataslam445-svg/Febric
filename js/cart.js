/* =========================================================
   TEXORA 2050 — SMART SHOPPING CART
   ADVANCED CART MANAGEMENT SYSTEM
========================================================= */

(() => {

    "use strict";

    /* ================================================
       01. CONFIGURATION
    ================================================ */

    const STORAGE_KEY = "texoraCart";
    const CHECKOUT_PAGE = "checkout.html";
    const MIN_METERS = 0.5;
    const METER_STEP = 0.5;

    /* ================================================
       02. HTML ELEMENTS
    ================================================ */

    const cartItemsContainer =
        document.getElementById("cartItems");

    const totalMetersElement =
        document.getElementById("totalMeters");

    const subtotalElement =
        document.getElementById("cartSubtotal");

    const totalElement =
        document.getElementById("cartTotal");

    const checkoutButton =
        document.getElementById("checkoutBtn");

    if (!cartItemsContainer) {
        console.error("TEXORA CART: Cart container missing.");
        return;
    }

    /* ================================================
       03. LOAD CART
    ================================================ */

    let cart = [];

    try {

        const storedCart =
            JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");

        cart = Array.isArray(storedCart)
            ? storedCart
            : [];

    } catch (error) {

        console.error("CART LOAD ERROR:", error);

        cart = [];

    }

    /* ================================================
       04. VALIDATE CART ITEMS
    ================================================ */

    function validateItem(item) {

        return (
            item &&
            item.id !== undefined &&
            item.id !== null &&
            String(item.name || "").trim() !== "" &&
            Number.isFinite(Number(item.price)) &&
            Number(item.price) > 0 &&
            Number.isFinite(Number(item.meters)) &&
            Number(item.meters) >= MIN_METERS
        );

    }

    cart = cart.filter(validateItem);

    /* ================================================
       05. PRICE FORMAT
    ================================================ */

    function formatPrice(amount) {

        return "Rs. " +
            Number(amount).toLocaleString("en-PK", {
                maximumFractionDigits: 2
            });

    }

    /* ================================================
       06. ESCAPE HTML
    ================================================ */

    function escapeHTML(value) {

        return String(value ?? "").replace(
            /[&<>"']/g,
            character => ({
                "&": "&amp;",
                "<": "&lt;",
                ">": "&gt;",
                '"': "&quot;",
                "'": "&#39;"
            })[character]
        );

    }

    /* ================================================
       07. SAVE CART
    ================================================ */

    function saveCart() {

        try {

            localStorage.setItem(
                STORAGE_KEY,
                JSON.stringify(cart)
            );

            updateHeaderCartCount();

        } catch (error) {

            console.error("CART SAVE ERROR:", error);

            alert("Unable to save cart. Browser storage may be full.");

        }

    }

    /* ================================================
       08. HEADER CART COUNT
    ================================================ */

    function updateHeaderCartCount() {

        const totalMeters = cart.reduce(
            (total, item) =>
                total + Number(item.meters),
            0
        );

        document.querySelectorAll(
            "#cart-count, .cart-count, [data-cart-count]"
        ).forEach(element => {

            element.textContent =
                totalMeters.toLocaleString("en-PK");

        });

    }

    /* ================================================
       09. EMPTY CART
    ================================================ */

    function renderEmptyCart() {

        cartItemsContainer.innerHTML = `

            <div class="empty-cart">

                <div class="empty-cart-icon">
                    <i class="fa-solid fa-bag-shopping"></i>
                </div>

                <h3>Your Cart is Empty</h3>

                <p>
                    Your next creation starts with the perfect fabric.
                </p>

                <a href="shop.html" class="continue-shopping">
                    <i class="fa-solid fa-arrow-left"></i>
                    Explore Fabrics
                </a>

            </div>

        `;

    }

    /* ================================================
       10. RENDER CART ITEMS
    ================================================ */

    function renderCart() {

        if (cart.length === 0) {

            renderEmptyCart();

            updateSummary();

            return;

        }

        cartItemsContainer.innerHTML = cart.map(item => {

            const id = escapeHTML(item.id);
            const name = escapeHTML(item.name);
            const image = escapeHTML(item.image || "");

            const meters = Number(item.meters);
            const price = Number(item.price);

            const itemTotal = meters * price;

            return `

                <article class="cart-product"
                    data-product-id="${id}">

                    <div class="cart-product-image">

                        <img
                            src="${image}"
                            alt="${name}"
                            loading="lazy"
                        >

                    </div>

                    <div class="cart-product-info">

                        <h3>${name}</h3>

                        <p>
                            Price:
                            ${formatPrice(price)} / meter
                        </p>

                        <p class="item-total">
                            ${formatPrice(itemTotal)}
                        </p>

                        <div class="quantity-control">

                            <button
                                type="button"
                                data-action="decrease"
                                data-id="${id}"
                                aria-label="Decrease meters"
                                ${meters <= MIN_METERS ? "disabled" : ""}
                            >
                                <i class="fa-solid fa-minus"></i>
                            </button>

                            <strong>
                                ${meters.toLocaleString("en-PK")} M
                            </strong>

                            <button
                                type="button"
                                data-action="increase"
                                data-id="${id}"
                                aria-label="Increase meters"
                            >
                                <i class="fa-solid fa-plus"></i>
                            </button>

                        </div>

                    </div>

                    <button
                        class="remove-item"
                        type="button"
                        data-action="remove"
                        data-id="${id}"
                    >
                        <i class="fa-solid fa-trash"></i>
                        Remove
                    </button>

                </article>

            `;

        }).join("");

        updateSummary();

    }

    /* ================================================
       11. ORDER SUMMARY
    ================================================ */

    function updateSummary() {

        const totalMeters = cart.reduce(
            (total, item) =>
                total + Number(item.meters),
            0
        );

        const subtotal = cart.reduce(
            (total, item) =>
                total +
                Number(item.price) *
                Number(item.meters),
            0
        );

        if (totalMetersElement) {

            totalMetersElement.textContent =
                totalMeters.toLocaleString("en-PK") + " M";

        }

        if (subtotalElement) {

            subtotalElement.textContent =
                formatPrice(subtotal);

        }

        if (totalElement) {

            totalElement.textContent =
                formatPrice(subtotal);

        }

        if (checkoutButton) {

            checkoutButton.disabled =
                cart.length === 0;

        }

    }

    /* ================================================
       12. QUANTITY AND REMOVE EVENTS
    ================================================ */

    cartItemsContainer.addEventListener("click", event => {

        const actionButton =
            event.target.closest("[data-action]");

        if (!actionButton) return;

        const action = actionButton.dataset.action;
        const id = actionButton.dataset.id;

        const item = cart.find(
            product => String(product.id) === String(id)
        );

        if (!item) return;

        if (action === "increase") {

            item.meters =
                Number(item.meters) + METER_STEP;

        }

        else if (action === "decrease") {

            item.meters = Math.max(
                MIN_METERS,
                Number(item.meters) - METER_STEP
            );

        }

        else if (action === "remove") {

            const confirmed = confirm(
                "Remove this fabric from your shopping cart?"
            );

            if (!confirmed) return;

            cart = cart.filter(
                product => String(product.id) !== String(id)
            );

        }

        saveCart();

        renderCart();

    });

    /* ================================================
       13. CHECKOUT
    ================================================ */

    if (checkoutButton) {

        checkoutButton.addEventListener("click", () => {

            if (cart.length === 0) {

                alert("Your shopping cart is empty.");

                return;

            }

            const invalidItem = cart.some(
                item => !validateItem(item)
            );

            if (invalidItem) {

                alert(
                    "Invalid fabric information. Please review your cart."
                );

                return;

            }

            saveCart();

            window.location.href = CHECKOUT_PAGE;

        });

    }

    /* ================================================
       14. CROSS-TAB CART SYNC
    ================================================ */

    window.addEventListener("storage", event => {

        if (event.key !== STORAGE_KEY) return;

        try {

            const updatedCart =
                JSON.parse(event.newValue || "[]");

            cart = Array.isArray(updatedCart)
                ? updatedCart.filter(validateItem)
                : [];

            renderCart();

            updateHeaderCartCount();

        } catch (error) {

            console.error("CART SYNC ERROR:", error);

        }

    });

    /* ================================================
       15. INITIALIZE
    ================================================ */

    renderCart();

    updateHeaderCartCount();

    console.log(
        "TEXORA 2050 — Smart Shopping Cart Activated."
    );

    console.log(
        "Cart Products:",
        cart.length
    );

})();