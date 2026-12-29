
/* =================================================
   TEXORA 2050 — SUPABASE CONNECTED CHECKOUT
   Order Submission + Validation + Confirmation
================================================= */

(() => {
    "use strict";

    /* ================================================
       01. CONFIGURATION
    ================================================ */

    const API_URL = "http://localhost:3000/api";
    const CART_KEY = "texoraCart";
    const LAST_ORDER_KEY = "texoraLastOrder";

    let isSubmitting = false;

    /* ================================================
       02. LOAD CART
    ================================================ */

    function loadCart() {
        try {
            const savedCart = JSON.parse(
                localStorage.getItem(CART_KEY)
            );

            return Array.isArray(savedCart)
                ? savedCart
                : [];

        } catch (error) {
            console.error("Cart loading error:", error);
            return [];
        }
    }

    let cart = loadCart();

    /* ================================================
       03. HTML ELEMENTS
    ================================================ */

    const checkoutItems =
        document.getElementById("checkoutItems");

    const checkoutMeters =
        document.getElementById("checkoutMeters");

    const checkoutTotal =
        document.getElementById("checkoutTotal");

    const checkoutForm =
        document.getElementById("checkoutForm");

    const checkoutMessage =
        document.getElementById("checkoutMessage");

    const placeOrderBtn =
        document.getElementById("placeOrderBtn");

    /* ================================================
       04. PRICE FORMAT
    ================================================ */

    function formatPrice(price) {
        return "Rs. " +
            Number(price || 0).toLocaleString("en-PK");
    }

    /* ================================================
       05. SAFE HTML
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
       06. VALIDATE CART
    ================================================ */

    function isValidCart() {
        return cart.length > 0 &&
            cart.every(item =>
                item &&
                item.id !== undefined &&
                Number.isFinite(Number(item.price)) &&
                Number(item.price) >= 0 &&
                Number.isFinite(Number(item.meters)) &&
                Number(item.meters) > 0
            );
    }

    /* ================================================
       07. CALCULATE ORDER
    ================================================ */

    function calculateOrder() {
        const meters = cart.reduce(
            (sum, item) =>
                sum + Number(item.meters),
            0
        );

        const total = cart.reduce(
            (sum, item) =>
                sum +
                Number(item.price) *
                Number(item.meters),
            0
        );

        return {
            meters,
            total
        };
    }

    /* ================================================
       08. DISPLAY MESSAGE
    ================================================ */

    function showMessage(message, type = "error") {
        if (checkoutMessage) {
            checkoutMessage.textContent = message;
            checkoutMessage.className =
                `checkout-message ${type}`;

            checkoutMessage.style.display = "block";
        } else {
            alert(message);
        }
    }

    /* ================================================
       09. UPDATE CART COUNT
    ================================================ */

    function updateCartCount() {
        const countElements = document.querySelectorAll(
            "#cart-count, .cart-count, [data-cart-count]"
        );

        const count = cart.reduce(
            (sum, item) =>
                sum + Number(item.meters || 0),
            0
        );

        countElements.forEach(element => {
            element.textContent = count;
        });
    }

    /* ================================================
       10. RENDER CHECKOUT SUMMARY
    ================================================ */

    function renderCheckout() {
        if (!checkoutItems) return;

        if (!cart.length) {
            checkoutItems.innerHTML = `
                <div class="checkout-empty">
                    <i class="fa-solid fa-bag-shopping"></i>
                    <p>Your shopping cart is empty.</p>
                    <a href="shop.html">
                        Explore Fabrics
                    </a>
                </div>
            `;

            if (checkoutMeters) {
                checkoutMeters.textContent = "0 M";
            }

            if (checkoutTotal) {
                checkoutTotal.textContent = "Rs. 0";
            }

            if (placeOrderBtn) {
                placeOrderBtn.disabled = true;
            }

            return;
        }

        checkoutItems.innerHTML = cart.map(item => {
            const meters = Number(item.meters);
            const price = Number(item.price);
            const itemTotal = meters * price;

            return `
                <div class="checkout-item">

                    <span>
                        <strong>
                            ${escapeHTML(item.name || "Fabric")}
                        </strong>

                        <br>

                        ${meters} meters
                    </span>

                    <strong>
                        ${formatPrice(itemTotal)}
                    </strong>

                </div>
            `;
        }).join("");

        const order = calculateOrder();

        if (checkoutMeters) {
            checkoutMeters.textContent =
                order.meters + " M";
        }

        if (checkoutTotal) {
            checkoutTotal.textContent =
                formatPrice(order.total);
        }

        if (placeOrderBtn) {
            placeOrderBtn.disabled = false;
        }

        updateCartCount();
    }

    /* ================================================
       11. GET CUSTOMER DETAILS
    ================================================ */

    function getCustomerDetails() {
        const fields = {
            name: "customerName",
            phone: "customerPhone",
            email: "customerEmail",
            address: "customerAddress",
            city: "customerCity",
            postal: "customerPostal",
            notes: "orderNotes"
        };

        const customer = {};

        for (const [key, elementID] of Object.entries(fields)) {
            const element = document.getElementById(elementID);

            if (!element && key !== "notes" &&
                key !== "postal" && key !== "email") {
                throw new Error(
                    `Checkout field missing: ${elementID}`
                );
            }

            customer[key] = element
                ? element.value.trim()
                : "";
        }

        if (!customer.name ||
            !customer.phone ||
            !customer.address ||
            !customer.city) {

            throw new Error(
                "Please complete all required customer details."
            );
        }

        return customer;
    }

    /* ================================================
       12. GET PAYMENT METHOD
    ================================================ */

    function getPaymentMethod() {
        return document.querySelector(
            "input[name='paymentMethod']:checked"
        )?.value || "Cash on Delivery";
    }

    /* ================================================
       13. SUBMIT ORDER
    ================================================ */

    if (checkoutForm) {
        checkoutForm.addEventListener(
            "submit",
            async function(event) {

                event.preventDefault();

                if (isSubmitting) return;

                cart = loadCart();

                if (!isValidCart()) {
                    showMessage(
                        "Your cart is empty or contains invalid items."
                    );
                    renderCheckout();
                    return;
                }

                if (!checkoutForm.checkValidity()) {
                    checkoutForm.reportValidity();
                    return;
                }

                let customer;

                try {
                    customer = getCustomerDetails();
                } catch (error) {
                    showMessage(error.message);
                    return;
                }

                const paymentMethod = getPaymentMethod();

                if (
                    paymentMethod.toLowerCase() !==
                    "cash on delivery"
                ) {
                    showMessage(
                        "Currently, only Cash on Delivery is available."
                    );
                    return;
                }

                const orderDetails = calculateOrder();

                isSubmitting = true;

                const button = placeOrderBtn ||
                    checkoutForm.querySelector(
                        "[type='submit']"
                    );

                const originalText = button
                    ? button.textContent
                    : "Place Order";

                if (button) {
                    button.disabled = true;
                    button.textContent =
                        "Processing Your Order...";
                }

                if (checkoutMessage) {
                    checkoutMessage.style.display = "none";
                }

                try {
                    const response = await fetch(
                        `${API_URL}/orders`,
                        {
                            method: "POST",

                            headers: {
                                "Content-Type": "application/json"
                            },

                            body: JSON.stringify({
                                customer,
                                products: cart,
                                totalMeters: orderDetails.meters,
                                totalAmount: orderDetails.total,
                                paymentMethod
                            })
                        }
                    );

                    let result;

                    try {
                        result = await response.json();
                    } catch {
                        throw new Error(
                            "Server returned an invalid response."
                        );
                    }

                    if (!response.ok || !result.success) {
                        throw new Error(
                            result.message ||
                            "Unable to save your order."
                        );
                    }

                    /* -------------------------------
                       DATABASE ORDER
                    ------------------------------- */

                    const savedOrder = result.order;

                    if (!savedOrder) {
                        throw new Error(
                            "Order was submitted, but confirmation details were missing. Please contact support before trying again."
                        );
                    }

                    const databaseOrderID =
                        savedOrder.order_id ??
                        savedOrder.id;

                    if (!databaseOrderID) {
                        throw new Error(
                            "Order ID was not returned by the server. Please contact support before submitting again."
                        );
                    }

                    /* -------------------------------
                       FINAL ORDER DETAILS
                    ------------------------------- */

                    const finalOrder = {
                        orderID: databaseOrderID,

                        customer: {
                            ...customer,
                            postalCode: customer.postal
                        },

                        products: cart,

                        totalMeters: Number(
                            savedOrder.total_meters ??
                            orderDetails.meters
                        ),

                        totalAmount: Number(
                            savedOrder.total_amount ??
                            orderDetails.total
                        ),

                        paymentMethod:
                            savedOrder.payment_method ??
                            paymentMethod,

                        orderStatus:
                            savedOrder.order_status ??
                            "Order Received",

                        orderDate:
                            savedOrder.created_at ??
                            new Date().toISOString(),

                        date:
                            savedOrder.created_at ??
                            new Date().toISOString()
                    };

                    /* -------------------------------
                       SAVE CONFIRMATION
                    ------------------------------- */

                    localStorage.setItem(
                        LAST_ORDER_KEY,
                        JSON.stringify(finalOrder)
                    );

                    /* -------------------------------
                       CLEAR CART ONLY AFTER SUCCESS
                    ------------------------------- */

                    localStorage.setItem(
                        CART_KEY,
                        JSON.stringify([])
                    );

                    cart = [];

                    updateCartCount();

                    /* -------------------------------
                       SUCCESS
                    ------------------------------- */

                    showMessage(
                        "Your order has been confirmed successfully!",
                        "success"
                    );

                    if (button) {
                        button.textContent = "Order Confirmed";
                    }

                    alert(
                        "TEXORA 2050 — Order Confirmed!\n\n" +
                        "Order ID: " + databaseOrderID +
                        "\nCustomer: " + customer.name +
                        "\nTotal: " +
                        formatPrice(finalOrder.totalAmount) +
                        "\n\nYour order has been saved successfully."
                    );

                    window.location.href =
                        "order-confirmation.html";

                } catch (error) {
                    console.error(
                        "TEXORA CHECKOUT ERROR:",
                        error
                    );

                    showMessage(
                        error.message ||
                        "Order could not be completed. Please try again."
                    );

                    if (button) {
                        button.disabled = false;
                        button.textContent = originalText;
                    }

                } finally {
                    isSubmitting = false;
                }
            }
        );
    }

    /* ================================================
       14. INITIALIZE
    ================================================ */

    renderCheckout();

    console.log(
        "TEXORA 2050 — Supabase Checkout Activated"
    );

})();
