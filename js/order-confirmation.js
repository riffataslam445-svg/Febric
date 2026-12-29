/* ============================================
   TEXORA 2050
   DIGITAL ORDER CONFIRMATION ENGINE
   SAFE ORDER DISPLAY SYSTEM
============================================ */

(() => {

    "use strict";


    /* =========================================
       01. ELEMENT SELECTOR
    ========================================= */

    const $ = id => document.getElementById(id);


    /* =========================================
       02. GET SAVED ORDER
    ========================================= */

    function getSavedOrder() {

        try {

            const savedOrder =
                localStorage.getItem("texoraLastOrder");

            if (!savedOrder) {
                return null;
            }

            return JSON.parse(savedOrder);

        }

        catch (error) {

            console.error(
                "TEXORA ORDER STORAGE ERROR:",
                error
            );

            return null;

        }

    }


    const order = getSavedOrder();


    if (!order || typeof order !== "object") {

        alert("No confirmed order was found.");

        window.location.replace("shop.html");

        return;

    }


    /* =========================================
       03. SAFE TEXT
    ========================================= */

    function setText(id, value) {

        const element = $(id);

        if (!element) {

            console.warn(
                "Missing HTML element:",
                id
            );

            return;

        }

        element.textContent = value;

    }


    /* =========================================
       04. HTML SECURITY
    ========================================= */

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


    /* =========================================
       05. FORMAT PRICE
    ========================================= */

    function formatPrice(amount) {

        const value = Number(amount);

        return "Rs. " +
            (Number.isFinite(value) ? value : 0)
                .toLocaleString("en-PK");

    }


    /* =========================================
       06. FORMAT METERS
    ========================================= */

    function formatMeters(value) {

        const meters = Number(value);

        return (
            Number.isFinite(meters) ? meters : 0
        ).toFixed(1);

    }


    /* =========================================
       07. ORDER INFORMATION
    ========================================= */

    function displayOrderInformation() {

        setText(
            "orderID",
            order.orderID || "---"
        );


        setText(
            "customerName",
            order.customer?.name || "---"
        );


        setText(
            "customerPhone",
            order.customer?.phone || "---"
        );


        setText(
            "paymentMethod",
            order.paymentMethod || "---"
        );


        setText(
            "orderStatus",
            order.orderStatus || "Order Received"
        );


        setText(
            "totalMeters",
            formatMeters(order.totalMeters) + " Meters"
        );


        setText(
            "totalAmount",
            formatPrice(order.totalAmount)
        );

    }


    /* =========================================
       08. ORDER DATE
    ========================================= */

    function displayOrderDate() {

        const date = order.date
            ? new Date(order.date)
            : new Date();


        const validDate =
            Number.isNaN(date.getTime())
                ? new Date()
                : date;


        setText(
            "orderDate",

            validDate.toLocaleDateString(
                "en-PK",
                {
                    day: "2-digit",
                    month: "long",
                    year: "numeric"
                }
            )
        );

    }


    /* =========================================
       09. ORDERED FABRICS
    ========================================= */

    function displayOrderedProducts() {

        const container = $("confirmedItems");


        if (!container) {

            console.error(
                "confirmedItems element not found."
            );

            return;

        }


        const products = Array.isArray(order.products)
            ? order.products
            : [];


        if (products.length === 0) {

            container.innerHTML = `
                <div class="empty-message">
                    No product details available.
                </div>
            `;

            return;

        }


        container.innerHTML = products.map(item => {

            const name = escapeHTML(
                item.name || "Fabric"
            );


            const meters = Number(item.meters || 0);

            const price = Number(item.price || 0);


            const validMeters =
                Number.isFinite(meters) ? meters : 0;


            const validPrice =
                Number.isFinite(price) ? price : 0;


            return `

                <div class="confirmed-item">

                    <div class="confirmed-item-info">

                        <strong>
                            ${name}
                        </strong>

                        <small>
                            ${formatMeters(validMeters)} Meters
                        </small>

                    </div>

                    <span class="confirmed-item-price">

                        ${formatPrice(
                            validPrice * validMeters
                        )}

                    </span>

                </div>

            `;

        }).join("");

    }


    /* =========================================
       10. INITIALIZE CONFIRMATION
    ========================================= */

    function initializeConfirmation() {

        try {

            displayOrderInformation();

            displayOrderDate();

            displayOrderedProducts();


            console.log(
                "TEXORA 2050 — ORDER CONFIRMATION ACTIVE"
            );


            console.log(
                "Confirmed Order:",
                order.orderID
            );

        }

        catch (error) {

            console.error(
                "ORDER CONFIRMATION ERROR:",
                error
            );

        }

    }


    initializeConfirmation();


})();