/* =========================================================
   TEXORA 2050
   SHOPKEEPER INTELLIGENCE ENGINE
   INVENTORY + STOCK + CUSTOMER ORDERS
   ADVANCED HUD DASHBOARD
========================================================= */

(() => {

    "use strict";


    /* =====================================================
       01. CONFIGURATION
    ===================================================== */

    const INVENTORY_KEY = "texoraInventory";
    const ORDERS_KEY = "texoraTailoringRequests";

    const $ = id => document.getElementById(id);

    let inventory = [];
    let orders = [];


    /* =====================================================
       02. DEFAULT INVENTORY
    ===================================================== */

    const defaultInventory = [

        {
            id: "TXR-LW-0101",
            name: "Premium Royal Lawn",
            category: "Lawn",
            price: 1200,
            stock: 85,
            quality: "Premium"
        },

        {
            id: "TXR-SK-0102",
            name: "Luxury Silk Collection",
            category: "Silk",
            price: 3200,
            stock: 45,
            quality: "Luxury"
        },

        {
            id: "TXR-CH-0103",
            name: "Elegant Chiffon",
            category: "Chiffon",
            price: 1800,
            stock: 60,
            quality: "Premium"
        },

        {
            id: "TXR-CT-0104",
            name: "Classic Cotton",
            category: "Cotton",
            price: 900,
            stock: 120,
            quality: "Everyday"
        },

        {
            id: "TXR-BR-0105",
            name: "Royal Bridal Fabric",
            category: "Bridal",
            price: 5500,
            stock: 30,
            quality: "Bridal"
        },

        {
            id: "TXR-OR-0106",
            name: "Premium Organza",
            category: "Organza",
            price: 2500,
            stock: 50,
            quality: "Luxury"
        },

        {
            id: "TXR-VL-0107",
            name: "Velvet Signature",
            category: "Velvet",
            price: 3500,
            stock: 35,
            quality: "Luxury"
        },

        {
            id: "TXR-LN-0108",
            name: "Natural Linen",
            category: "Linen",
            price: 1600,
            stock: 70,
            quality: "Premium"
        },

        {
            id: "TXR-KH-0109",
            name: "Winter Khaddar",
            category: "Khaddar",
            price: 1300,
            stock: 90,
            quality: "Everyday"
        }

    ];


    /* =====================================================
       03. SAFE STORAGE
    ===================================================== */

    function read(key, fallback) {

        try {

            const value = localStorage.getItem(key);

            return value ? JSON.parse(value) : fallback;

        } catch (error) {

            console.error("TEXORA Storage Error:", error);

            return fallback;

        }

    }


    function saveInventory() {

        try {

            localStorage.setItem(
                INVENTORY_KEY,
                JSON.stringify(inventory)
            );

        } catch (error) {

            console.error("Inventory Save Error:", error);

            notify(
                "Unable to save inventory. Check browser storage.",
                "error"
            );

        }

    }


    function saveOrders() {

        try {

            localStorage.setItem(
                ORDERS_KEY,
                JSON.stringify(orders)
            );

            return true;

        } catch (error) {

            console.error("Order Save Error:", error);

            notify("Unable to save order changes.", "error");

            return false;

        }

    }


    function loadData() {

        const savedInventory = read(INVENTORY_KEY, null);

        inventory = Array.isArray(savedInventory)
            ? savedInventory
            : defaultInventory.map(item => ({ ...item }));

        const savedOrders = read(ORDERS_KEY, []);

        orders = Array.isArray(savedOrders)
            ? savedOrders
            : [];

        if (!savedInventory) {

            saveInventory();

        }

    }


    /* =====================================================
       04. NOTIFICATION SYSTEM
    ===================================================== */

    function notify(message, type = "success") {

        let box = $("shopkeeperNotification");

        if (!box) {

            box = document.createElement("div");

            box.id = "shopkeeperNotification";

            document.body.appendChild(box);

        }

        clearTimeout(box.timer);

        const isError = type === "error";

        box.innerHTML = `
            <span class="notification-icon">
                <i class="fa-solid ${
                    isError
                        ? "fa-circle-exclamation"
                        : "fa-circle-check"
                }"></i>
            </span>

            <span class="notification-message">
                ${escapeHTML(message)}
            </span>
        `;

        Object.assign(box.style, {

            position: "fixed",

            top: "22px",

            right: "22px",

            zIndex: "99999",

            display: "flex",

            alignItems: "center",

            gap: "12px",

            maxWidth: "350px",

            padding: "15px 20px",

            borderRadius: "13px",

            background: isError
                ? "rgba(255,240,244,.97)"
                : "rgba(239,255,247,.97)",

            color: isError
                ? "#B34B65"
                : "#27845F",

            border: "1px solid currentColor",

            boxShadow: "0 12px 35px rgba(73,51,77,.13)",

            fontSize: "11px",

            fontWeight: "700",

            backdropFilter: "blur(15px)",

            animation: "notificationIn .3s ease"

        });

        box.timer = setTimeout(() => {

            box.style.opacity = "0";

            box.style.transform = "translateX(20px)";

            setTimeout(() => box.remove(), 300);

        }, 3500);

    }


    /* =====================================================
       05. HTML SECURITY
    ===================================================== */

    function escapeHTML(value) {

        return String(value ?? "").replace(/[&<>"']/g, char => ({

            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#039;"

        })[char]);

    }


    /* =====================================================
       06. STATISTICS
    ===================================================== */

    function renderStats() {

        const totalProducts = $("totalProducts");
        const totalStock = $("totalStock");
        const totalOrders = $("totalOrders");
        const lowStockCount = $("lowStockCount");
        const orderCount = $("orderCount");

        const meters = inventory.reduce(

            (sum, item) => {

                return sum + Math.max(
                    0,
                    Number(item.stock) || 0
                );

            },

            0

        );

        const lowStock = inventory.filter(

            item => Number(item.stock) <= 10

        );

        if (totalProducts) {

            totalProducts.textContent =
                inventory.length.toLocaleString();

        }

        if (totalStock) {

            totalStock.textContent =
                meters.toLocaleString(undefined, {
                    maximumFractionDigits: 2
                }) + " m";

        }

        if (totalOrders) {

            totalOrders.textContent =
                orders.length.toLocaleString();

        }

        if (lowStockCount) {

            lowStockCount.textContent =
                lowStock.length.toLocaleString();

        }

        if (orderCount) {

            orderCount.textContent =
                orders.length + " Orders";

        }

    }


    /* =====================================================
       07. INVENTORY RENDERING
    ===================================================== */

    function renderInventory() {

        const table = $("inventoryTable");

        if (!table) return;

        const searchInput = $("inventorySearch");
        const categoryInput = $("inventoryCategory");

        const search = searchInput
            ? searchInput.value.trim().toLowerCase()
            : "";

        const category = categoryInput
            ? categoryInput.value.toLowerCase()
            : "all";


        const filtered = inventory.filter(item => {

            const matchesSearch =

                String(item.name)
                    .toLowerCase()
                    .includes(search)

                ||

                String(item.id)
                    .toLowerCase()
                    .includes(search);


            const matchesCategory =

                category === "all"

                ||

                String(item.category)
                    .toLowerCase() === category;


            return matchesSearch && matchesCategory;

        });


        if (!filtered.length) {

            table.innerHTML = `
                <tr>
                    <td colspan="7">
                        <i class="fa-solid fa-magnifying-glass"></i>
                        No matching fabric found.
                    </td>
                </tr>
            `;

            return;

        }


        table.innerHTML = filtered.map(item => {

            const stock = Math.max(
                0,
                Number(item.stock) || 0
            );

            const low = stock <= 10;

            return `

                <tr>

                    <td>
                        <strong>
                            ${escapeHTML(item.name)}
                        </strong>
                    </td>

                    <td>
                        ${escapeHTML(item.id)}
                    </td>

                    <td>
                        ${escapeHTML(item.category)}
                    </td>

                    <td>
                        Rs. ${(
                            Number(item.price) || 0
                        ).toLocaleString()}
                    </td>

                    <td>
                        <strong>
                            ${stock.toFixed(2)} m
                        </strong>
                    </td>

                    <td>

                        <span class="status-badge ${low ? "low" : ""}">

                            <i class="fa-solid ${
                                low
                                    ? "fa-triangle-exclamation"
                                    : "fa-circle-check"
                            }"></i>

                            ${low ? "LOW STOCK" : "AVAILABLE"}

                        </span>

                    </td>

                    <td>

                        <button
                            class="table-action"
                            data-stock-id="${escapeHTML(item.id)}"
                            type="button"
                        >

                            <i class="fa-solid fa-pen-to-square"></i>

                            Update

                        </button>

                    </td>

                </tr>

            `;

        }).join("");

    }


    /* =====================================================
       08. ORDER STAGE
    ===================================================== */

    function orderStageName(index) {

        return [

            "Request Received",

            "Fabric Verification",

            "Fabric Cutting",

            "Stitching",

            "Quality Check",

            "Delivery"

        ][index] || "Unknown";

    }


    /* =====================================================
       09. CUSTOMER ORDERS
    ===================================================== */

    function renderOrders() {

        const table = $("ordersTable");

        if (!table) return;


        if (!orders.length) {

            table.innerHTML = `

                <tr>

                    <td colspan="7">

                        <i class="fa-solid fa-inbox"></i>

                        No customer tailoring orders received yet.

                    </td>

                </tr>

            `;

            return;

        }


        table.innerHTML = orders.slice().reverse().map(order => {

            const fabricName =
                order.fabric?.name ||
                order.category ||
                "Fabric";

            const stage = Math.max(

                0,

                Math.min(
                    Number(order.stage) || 0,
                    5
                )

            );

            const completed = stage === 5;


            return `

                <tr>

                    <td>

                        <strong>
                            ${escapeHTML(order.id || "N/A")}
                        </strong>

                    </td>

                    <td>
                        ${escapeHTML(fabricName)}
                    </td>

                    <td>
                        ${(Number(order.meters) || 0).toFixed(2)} m
                    </td>

                    <td>
                        ${Number(order.suits) || 0}
                    </td>

                    <td>
                        ${escapeHTML(order.design || "N/A")}
                    </td>

                    <td>

                        <span class="status-badge">

                            ${escapeHTML(orderStageName(stage))}

                        </span>

                    </td>

                    <td>

                        <button
                            class="table-action"
                            data-order-id="${escapeHTML(order.id || "")}"
                            type="button"
                            ${completed ? "disabled" : ""}
                        >

                            <i class="fa-solid ${
                                completed
                                    ? "fa-check"
                                    : "fa-arrow-right"
                            }"></i>

                            ${completed ? "Completed" : "Next Stage"}

                        </button>

                    </td>

                </tr>

            `;

        }).join("");

    }


    /* =====================================================
       10. STOCK ALERTS
    ===================================================== */

    function renderAlerts() {

        const container = $("stockAlerts");

        if (!container) return;


        const lowStock = inventory.filter(

            item => Number(item.stock) <= 10

        );


        if (!lowStock.length) {

            container.innerHTML = `

                <div class="alert-empty">

                    <i class="fa-solid fa-circle-check"></i>

                    All registered inventory items have
                    sufficient stock.

                </div>

            `;

            return;

        }


        container.innerHTML = lowStock.map(item => `

            <div class="alert-item">

                <i class="fa-solid fa-triangle-exclamation"></i>

                <span>

                    <strong>
                        ${escapeHTML(item.name)}
                    </strong>

                    — only

                    <strong>
                        ${Number(item.stock).toFixed(2)} meters
                    </strong>

                    remaining.

                </span>

            </div>

        `).join("");

    }


    /* =====================================================
       11. REFRESH DASHBOARD
    ===================================================== */

    function refreshDashboard() {

        renderStats();

        renderInventory();

        renderOrders();

        renderAlerts();

    }


    /* =====================================================
       12. MODAL CONTROLS
    ===================================================== */

    function openModal(id) {

        const modal = $(id);

        if (modal) {

            modal.classList.add("show");

            document.body.style.overflow = "hidden";

        }

    }


    function closeModal(id) {

        const modal = $(id);

        if (modal) {

            modal.classList.remove("show");

        }

        const openModals = document.querySelectorAll(
            ".modal-overlay.show"
        );

        if (!openModals.length) {

            document.body.style.overflow = "";

        }

    }


    /* =====================================================
       13. ADD FABRIC
    ===================================================== */

    $("addFabricBtn")?.addEventListener("click", () => {

        openModal("fabricModal");

    });


    $("closeFabricModal")?.addEventListener("click", () => {

        closeModal("fabricModal");

    });


    $("fabricForm")?.addEventListener("submit", event => {

        event.preventDefault();


        const name = $("newFabricName").value.trim();

        const category = $("newFabricCategory").value;

        const price = Number($("newFabricPrice").value);

        const stock = Number($("newFabricStock").value);

        const quality = $("newFabricQuality").value;


        if (

            !name ||

            !category ||

            !Number.isFinite(price) ||

            price <= 0 ||

            !Number.isFinite(stock) ||

            stock < 0.5

        ) {

            notify(
                "Please enter valid fabric details.",
                "error"
            );

            return;

        }


        const code = category
            .slice(0, 2)
            .toUpperCase();


        const id =

            "TXR-" +

            code +

            "-" +

            Date.now().toString().slice(-8);


        inventory.push({

            id,

            name,

            category,

            price,

            stock,

            quality

        });


        saveInventory();

        $("fabricForm").reset();

        closeModal("fabricModal");

        refreshDashboard();

        notify("New fabric successfully registered.");

    });


    /* =====================================================
       14. UPDATE STOCK
    ===================================================== */

    $("inventoryTable")?.addEventListener("click", event => {

        const button = event.target.closest("[data-stock-id]");

        if (!button) return;


        const item = inventory.find(

            fabric => fabric.id === button.dataset.stockId

        );


        if (!item) return;


        $("stockFabricId").value = item.id;

        $("stockFabricName").value = item.name;

        $("stockNewQuantity").value = item.stock;


        openModal("stockModal");

    });


    $("closeStockModal")?.addEventListener("click", () => {

        closeModal("stockModal");

    });


    $("stockForm")?.addEventListener("submit", event => {

        event.preventDefault();


        const id = $("stockFabricId").value;

        const quantity = Number(
            $("stockNewQuantity").value
        );


        if (

            !Number.isFinite(quantity) ||

            quantity < 0

        ) {

            notify(
                "Please enter a valid stock quantity.",
                "error"
            );

            return;

        }


        const item = inventory.find(

            fabric => fabric.id === id

        );


        if (!item) {

            notify("Fabric record not found.", "error");

            return;

        }


        item.stock = quantity;


        saveInventory();

        closeModal("stockModal");

        refreshDashboard();

        notify("Fabric stock updated successfully.");

    });


    /* =====================================================
       15. ORDER PRODUCTION CONTROL
    ===================================================== */

    $("ordersTable")?.addEventListener("click", event => {

        const button = event.target.closest("[data-order-id]");

        if (!button) return;


        const order = orders.find(

            item => String(item.id) === button.dataset.orderId

        );


        if (!order) return;


        const currentStage = Math.max(
            0,
            Number(order.stage) || 0
        );


        if (currentStage >= 5) {

            notify("This order has reached the delivery stage.");

            return;

        }


        const nextStage = currentStage + 1;

        const updatedAt = new Date().toISOString();


        order.stage = nextStage;

        order.updatedAt = updatedAt;


        if (!Array.isArray(order.activities)) {

            order.activities = [];

        }


        order.activities.push({

            message:
                orderStageName(nextStage) +
                " — updated by shopkeeper.",

            time: updatedAt

        });


        if (!saveOrders()) return;


        refreshDashboard();

        notify(
            "Production updated: " + orderStageName(nextStage)
        );

    });


    /* =====================================================
       16. SEARCH AND CATEGORY FILTER
    ===================================================== */

    $("inventorySearch")?.addEventListener(
        "input",
        renderInventory
    );


    $("inventoryCategory")?.addEventListener(
        "change",
        renderInventory
    );


    /* =====================================================
       17. CLOSE MODALS
    ===================================================== */

    document.querySelectorAll(".modal-overlay").forEach(modal => {

        modal.addEventListener("click", event => {

            if (event.target === modal) {

                closeModal(modal.id);

            }

        });

    });


    document.addEventListener("keydown", event => {

        if (event.key === "Escape") {

            document.querySelectorAll(
                ".modal-overlay.show"
            ).forEach(modal => {

                closeModal(modal.id);

            });

        }

    });


    /* =====================================================
       18. SIDEBAR ACTIVE SECTION
    ===================================================== */

    const navigationLinks = document.querySelectorAll(
        ".side-nav a[href^='#']"
    );


    const sections = Array.from(navigationLinks)

        .map(link => $(link.getAttribute("href").slice(1)))

        .filter(Boolean);


    function updateActiveNavigation() {

        const position = window.scrollY + 160;

        let currentSection = sections[0]?.id;


        sections.forEach(section => {

            if (position >= section.offsetTop) {

                currentSection = section.id;

            }

        });


        navigationLinks.forEach(link => {

            link.classList.toggle(

                "active",

                link.getAttribute("href") ===
                "#" + currentSection

            );

        });

    }


    window.addEventListener(
        "scroll",
        updateActiveNavigation,
        { passive: true }
    );


    navigationLinks.forEach(link => {

        link.addEventListener("click", () => {

            navigationLinks.forEach(item => {

                item.classList.remove("active");

            });

            link.classList.add("active");

        });

    });


    /* =====================================================
       19. CROSS-TAB STORAGE SYNC
    ===================================================== */

    window.addEventListener("storage", event => {

        if (

            event.key === INVENTORY_KEY ||

            event.key === ORDERS_KEY

        ) {

            loadData();

            refreshDashboard();

        }

    });


    /* =====================================================
       20. INITIALIZE
    ===================================================== */

    loadData();

    refreshDashboard();

    updateActiveNavigation();


    console.log(
        "TEXORA 2050 — SHOPKEEPER INTELLIGENCE ACTIVE"
    );


})();