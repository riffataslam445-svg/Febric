/* =====================================================
   TEXORA 2050 — COMPLETE ADMIN INTELLIGENCE
   ADMIN DASHBOARD | LIVE DATABASE | SUPABASE AUTH
===================================================== */

(() => {

    "use strict";

    // =================================================
    // CONFIGURATION
    // =================================================

    const API = "http://localhost:3000/api";

    const SUPABASE_URL =
        "https://jnrdyjegjwubiwerwfgi.supabase.co";

    const SUPABASE_KEY =
        "sb_publishable_wfeq429VVP2dsDJnXhWtrg_2aAm0sne";

    const REFRESH_TIME = 30000;

    let supabaseClient = null;

    let session = null;

    let refreshTimer = null;

    let notificationHistory = [];

    let dashboardInitialized = false;


    // =================================================
    // DOM READY
    // =================================================

    document.addEventListener(
        "DOMContentLoaded",
        initialize
    );


    async function initialize() {

        console.log("TEXORA 2050 ADMIN INITIALIZING...");

        initializeNavigation();

        initializeDashboardLinks();

        initializeNotificationButton();

        setStatus("databaseStatus", "CONNECTING...");
        setStatus("authStatus", "VERIFYING...");
        setStatus("marketplaceStatus", "CONNECTING...");

        await initializeAdmin();

    }


    // =================================================
    // SUPABASE INITIALIZATION
    // =================================================

    function initializeSupabase() {

        if (
            !window.supabase ||
            typeof window.supabase.createClient !== "function"
        ) {

            throw new Error(
                "Supabase library unavailable. Check HTML script loading order."
            );

        }

        if (supabaseClient) {
            return supabaseClient;
        }

        supabaseClient = window.supabase.createClient(
            SUPABASE_URL,
            SUPABASE_KEY
        );

        console.log("TEXORA SUPABASE INITIALIZED");

        return supabaseClient;

    }


    // =================================================
    // AUTHENTICATION
    // =================================================

    async function initializeAdmin() {

        try {

            const client = initializeSupabase();

            const result = await client.auth.getSession();

            if (result.error) {
                throw result.error;
            }

            session = result.data.session;

            if (!session) {

                setStatus("authStatus", "LOGIN REQUIRED");

                addNotification(
                    "Please login using your TEXORA account.",
                    "error"
                );

                return;

            }

            console.log("SUPABASE SESSION FOUND");

            const access = await request(
                "/admin/access"
            );

            if (!access.isAdmin) {

                throw new Error(
                    "Admin access denied. Check administrator ID."
                );

            }

            dashboardInitialized = true;

            setStatus("authStatus", "ADMIN VERIFIED");

            addNotification(
                "Administrator authentication successful.",
                "success"
            );

            await refreshDashboard();

            if (refreshTimer) {
                clearInterval(refreshTimer);
            }

            refreshTimer = setInterval(
                refreshDashboard,
                REFRESH_TIME
            );

            console.log(
                "TEXORA ADMIN DASHBOARD ACTIVE"
            );

        } catch (error) {

            console.error(
                "ADMIN INITIALIZATION ERROR:",
                error
            );

            setStatus(
                "authStatus",
                "ACCESS DENIED"
            );

            addNotification(
                error.message,
                "error"
            );

        }

    }


    // =================================================
    // API REQUEST
    // =================================================

    async function request(endpoint, options = {}) {

        if (!session?.access_token) {

            throw new Error(
                "Admin session missing. Please login again."
            );

        }

        const response = await fetch(
            API + endpoint,
            {

                ...options,

                headers: {

                    ...(options.headers || {}),

                    "Content-Type": "application/json",

                    "Authorization":
                        `Bearer ${session.access_token}`

                }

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

        if (!response.ok) {

            throw new Error(
                result.message ||
                result.error ||
                `API Error: ${response.status}`
            );

        }

        return result;

    }


    // =================================================
    // DASHBOARD REFRESH
    // =================================================

    async function refreshDashboard() {

        if (!dashboardInitialized) return;

        console.log(
            "TEXORA DASHBOARD REFRESHING..."
        );

        const tasks = [

            ["Summary", loadSummary],

            ["Users", loadUsers],

            ["Shopkeepers", loadShopkeepers],

            ["Marketplace", loadMarketplace],

            ["Orders", loadOrders],

            ["Production", loadProduction],

            ["Finance", loadFinance]

        ];

        const results = await Promise.allSettled(

            tasks.map(task => task[1]())

        );

        results.forEach((result, index) => {

            if (result.status === "rejected") {

                console.error(
                    tasks[index][0] + " ERROR:",
                    result.reason
                );

            }

        });

        await loadDatabaseHealth();

    }


    // =================================================
    // SUMMARY
    // =================================================

    async function loadSummary() {

        const data = await request(
            "/admin/dashboard-summary"
        );

        const s = data.statistics || {};

        setText(
            "totalUsers",
            number(s.totalUsers)
        );

        setText(
            "totalShopkeepers",
            number(s.totalShopkeepers)
        );

        setText(
            "totalProducts",
            number(s.totalProducts)
        );

        setText(
            "totalOrders",
            number(s.totalOrders)
        );

        setText(
            "totalRevenue",
            currency(s.totalRevenue)
        );

        setText(
            "activeProduction",
            number(s.activeProduction)
        );

        renderActivity(
            data.statusCounts || {}
        );

        renderAnalyticsDetails(s);

    }


    // =================================================
    // USERS
    // =================================================

    async function loadUsers() {

        const data = await request(
            "/admin/users"
        );

        const rows = data.users || [];

        const body = document.getElementById(
            "usersTable"
        );

        if (!body) return;

        if (!rows.length) {

            body.innerHTML = emptyRow(
                5,
                "No user records found."
            );

            return;

        }

        body.innerHTML = rows.map(user => `

            <tr>

                <td>
                    ${safe(
                        user.full_name ||
                        user.name ||
                        user.email ||
                        "User"
                    )}
                </td>

                <td>
                    ${safe(user.email || "—")}
                </td>

                <td>
                    ${date(user.created_at)}
                </td>

                <td>
                    <span class="panel-badge">
                        ${safe(user.status || "ACTIVE")}
                    </span>
                </td>

                <td>
                    REGISTERED
                </td>

            </tr>

        `).join("");

    }


    // =================================================
    // SHOPKEEPERS
    // =================================================

    async function loadShopkeepers() {

        const data = await request(
            "/admin/shopkeepers"
        );

        const rows = data.shopkeepers || [];

        const body = document.getElementById(
            "shopkeepersTable"
        );

        if (!body) return;

        if (!rows.length) {

            body.innerHTML = emptyRow(
                5,
                "No shopkeeper records found."
            );

            return;

        }

        body.innerHTML = rows.map(shop => `

            <tr>

                <td>
                    ${safe(
                        shop.full_name ||
                        shop.name ||
                        "Shopkeeper"
                    )}
                </td>

                <td>
                    ${safe(
                        shop.business_name ||
                        shop.shop_name ||
                        "—"
                    )}
                </td>

                <td>
                    ${safe(
                        shop.phone ||
                        shop.phone_number ||
                        "—"
                    )}
                </td>

                <td>
                    REGISTERED
                </td>

                <td>
                    ACTIVE
                </td>

            </tr>

        `).join("");

    }


    // =================================================
    // MARKETPLACE
    // =================================================

    async function loadMarketplace() {

        const data = await request(
            "/admin/products"
        );

        const rows = data.products || [];

        const body = document.getElementById(
            "marketplaceTable"
        );

        if (!body) return;

        if (!rows.length) {

            body.innerHTML = emptyRow(
                5,
                "No marketplace product records found."
            );

            return;

        }

        body.innerHTML = rows.map(product => `

            <tr>

                <td>
                    ${safe(
                        product.name ||
                        product.fabric_name ||
                        product.title ||
                        "Fabric"
                    )}
                </td>

                <td>
                    ${safe(product.category || "—")}
                </td>

                <td>
                    ${currency(
                        product.price ||
                        product.base_price
                    )}
                </td>

                <td>
                    ${safe(
                        product.stock ??
                        product.quantity ??
                        product.meters ??
                        "—"
                    )}
                </td>

                <td>
                    ${safe(
                        product.status ||
                        "AVAILABLE"
                    )}
                </td>

            </tr>

        `).join("");

    }


    // =================================================
    // ORDERS
    // =================================================

    async function loadOrders() {

        // Backend existing endpoint: GET /api/orders

        const data = await request(
            "/orders"
        );

        const orders = data.orders || [];

        const body = document.getElementById(
            "ordersTable"
        );

        if (!body) return;

        if (!orders.length) {

            body.innerHTML = emptyRow(
                6,
                "No customer orders found."
            );

            return;

        }

        body.innerHTML = orders.map(order => {

            const items = Array.isArray(order.products)
                ? order.products
                : [];

            const names = items.map(item => {

                return (
                    item.name ||
                    item.fabric_name ||
                    item.title ||
                    "Fabric"
                );

            }).join(", ");

            const orderId =
                order.order_id ||
                order.id;

            return `

                <tr>

                    <td>
                        ${safe(orderId)}
                    </td>

                    <td>
                        ${safe(
                            order.customer_name ||
                            "Customer"
                        )}
                    </td>

                    <td>
                        ${safe(
                            names ||
                            "Fabric Order"
                        )}
                    </td>

                    <td>
                        ${currency(order.total_amount)}
                    </td>

                    <td>
                        ${date(order.created_at)}
                    </td>

                    <td>

                        <select
                            class="admin-order-status"
                            data-id="${safe(orderId)}"
                        >

                            ${statusOptions(
                                order.order_status
                            )}

                        </select>

                    </td>

                </tr>

            `;

        }).join("");

        initializeOrderControls();

    }


    // =================================================
    // ORDER STATUS OPTIONS
    // =================================================

    function statusOptions(current) {

        const statuses = [

            "Order Received",

            "Cutting in Progress",

            "Stitching in Progress",

            "Ready for Delivery",

            "Delivered",

            "Cancelled"

        ];

        return statuses.map(status => `

            <option
                value="${safe(status)}"
                ${status === current ? "selected" : ""}
            >
                ${safe(status)}
            </option>

        `).join("");

    }


    // =================================================
    // ORDER STATUS UPDATE
    // =================================================

    function initializeOrderControls() {

        document.querySelectorAll(
            ".admin-order-status"
        ).forEach(select => {

            select.addEventListener(
                "change",
                async () => {

                    const id = select.dataset.id;

                    const status = select.value;

                    select.disabled = true;

                    try {

                        await request(

                            `/orders/${encodeURIComponent(id)}/status`,

                            {

                                method: "PATCH",

                                body: JSON.stringify({
                                    status
                                })

                            }

                        );

                        addNotification(
                            `Order ${id}: ${status}`,
                            "success"
                        );

                        await refreshDashboard();

                    } catch (error) {

                        console.error(
                            "ORDER UPDATE ERROR:",
                            error
                        );

                        addNotification(
                            error.message,
                            "error"
                        );

                    } finally {

                        select.disabled = false;

                    }

                }
            );

        });

    }


    // =================================================
    // PRODUCTION
    // =================================================

    async function loadProduction() {

        const data = await request(
            "/admin/production"
        );

        const rows = data.production || [];

        const grid = document.getElementById(
            "productionGrid"
        );

        if (!grid) return;

        if (!rows.length) {

            grid.innerHTML = `

                <div class="empty-state">

                    <i class="fa-solid fa-industry"></i>

                    <p>
                        No active production records.
                    </p>

                </div>

            `;

            return;

        }

        grid.innerHTML = rows.map(order => `

            <div class="production-card">

                <strong>
                    ${safe(order.order_id || order.id)}
                </strong>

                <h4>
                    ${safe(order.customer_name || "Customer")}
                </h4>

                <p>
                    ${safe(order.order_status || "Processing")}
                </p>

                <span>
                    ${number(order.total_meters)} Meters
                </span>

            </div>

        `).join("");

    }


    // =================================================
    // FINANCE
    // =================================================

    async function loadFinance() {

        const data = await request(
            "/admin/finance"
        );

        const rows = data.transactions || [];

        const body = document.getElementById(
            "financeTable"
        );

        if (!body) return;

        if (!rows.length) {

            body.innerHTML = emptyRow(
                6,
                "No payment transaction records found."
            );

            return;

        }

        body.innerHTML = rows.map(item => `

            <tr>

                <td>
                    ${safe(
                        item.id ||
                        item.transaction_id ||
                        "—"
                    )}
                </td>

                <td>
                    ${safe(item.order_id || "—")}
                </td>

                <td>
                    ${safe(item.customer_name || "—")}
                </td>

                <td>
                    ${currency(
                        item.amount ??
                        item.total_amount
                    )}
                </td>

                <td>
                    ${safe(
                        item.payment_status ||
                        item.status ||
                        "—"
                    )}
                </td>

                <td>
                    ${date(item.created_at)}
                </td>

            </tr>

        `).join("");

    }


    // =================================================
    // DATABASE HEALTH
    // =================================================

    async function loadDatabaseHealth() {

        const element = document.getElementById(
            "databaseStatus"
        );

        if (!element) return;

        try {

            const response = await fetch(
                API + "/database-status"
            );

            const data = await response.json();

            const connected =
                response.ok &&
                (
                    data.success === true ||
                    data.database === "Connected"
                );

            element.textContent = connected
                ? "ONLINE"
                : "OFFLINE";

            element.dataset.status = connected
                ? "online"
                : "offline";

        } catch (error) {

            console.error(
                "DATABASE HEALTH ERROR:",
                error
            );

            element.textContent = "OFFLINE";

            element.dataset.status = "offline";

        }

    }


    // =================================================
    // ANALYTICS
    // =================================================

    function renderActivity(counts) {

        const container = document.getElementById(
            "activityChart"
        );

        if (!container) return;

        const entries = Object.entries(counts);

        if (!entries.length) {

            container.innerHTML = `

                <div class="empty-state">
                    No order analytics available.
                </div>

            `;

            return;

        }

        const max = Math.max(

            ...entries.map(item =>
                Number(item[1])
            ),

            1

        );

        container.innerHTML = entries.map(
            ([label, value]) => {

                const width = (
                    Number(value) / max
                ) * 100;

                return `

                    <div class="activity-row">

                        <span>
                            ${safe(label)}
                        </span>

                        <div class="activity-track">

                            <div
                                class="activity-fill"
                                style="width:${width}%"
                            ></div>

                        </div>

                        <strong>
                            ${number(value)}
                        </strong>

                    </div>

                `;

            }

        ).join("");

    }


    function renderAnalyticsDetails(stats) {

        console.log(
            "TEXORA LIVE ANALYTICS:",
            stats
        );

    }


    // =================================================
    // NOTIFICATIONS
    // =================================================

    function initializeNotificationButton() {

        const button = document.querySelector(
            ".notification-button"
        );

        const section = document.getElementById(
            "notifications"
        );

        if (button && section) {

            button.addEventListener(
                "click",
                () => {

                    section.scrollIntoView({
                        behavior: "smooth"
                    });

                }
            );

        }

    }


    function addNotification(
        message,
        type = "info"
    ) {

        notificationHistory.unshift({

            message,

            type,

            time: new Date()

        });

        notificationHistory =
            notificationHistory.slice(0, 30);

        renderNotifications();

    }


    function renderNotifications() {

        const list = document.getElementById(
            "notificationsList"
        );

        const count = document.getElementById(
            "notificationCount"
        );

        if (count) {

            count.textContent =
                notificationHistory.length;

        }

        if (!list) return;

        if (!notificationHistory.length) {

            list.innerHTML = `
                <div class="empty-state">
                    No new notifications.
                </div>
            `;

            return;

        }

        list.innerHTML = notificationHistory.map(
            item => `

                <div class="notification-item">

                    <div class="notification-content">

                        <strong>
                            ${safe(item.message)}
                        </strong>

                        <small>
                            ${date(item.time)}
                        </small>

                    </div>

                </div>

            `
        ).join("");

    }


    // =================================================
    // NAVIGATION
    // =================================================

    function initializeNavigation() {

        const links = document.querySelectorAll(
            ".side-nav a[href^='#']"
        );

        links.forEach(link => {

            link.addEventListener(
                "click",
                event => {

                    const target = document.querySelector(
                        link.getAttribute("href")
                    );

                    if (!target) return;

                    event.preventDefault();

                    target.scrollIntoView({
                        behavior: "smooth"
                    });

                }
            );

        });

        if (!("IntersectionObserver" in window)) {
            return;
        }

        const observer = new IntersectionObserver(

            entries => {

                entries.forEach(entry => {

                    if (!entry.isIntersecting) {
                        return;
                    }

                    links.forEach(link => {

                        link.classList.toggle(

                            "active",

                            link.getAttribute("href") ===
                            "#" + entry.target.id

                        );

                    });

                });

            },

            {
                rootMargin: "-25% 0px -65% 0px"
            }

        );

        document.querySelectorAll(
            ".admin-section"
        ).forEach(section => {

            observer.observe(section);

        });

    }


    // =================================================
    // DASHBOARD LINKS
    // =================================================

    function initializeDashboardLinks() {

        document.querySelectorAll(
            ".welcome-actions a[href^='#']"
        ).forEach(link => {

            link.addEventListener(
                "click",
                event => {

                    const target = document.querySelector(
                        link.getAttribute("href")
                    );

                    if (!target) return;

                    event.preventDefault();

                    target.scrollIntoView({
                        behavior: "smooth"
                    });

                }
            );

        });

    }


    // =================================================
    // HELPERS
    // =================================================

    function setText(id, value) {

        const element = document.getElementById(id);

        if (element) {

            element.textContent = value;

        }

    }


    function setStatus(id, value) {

        setText(id, value);

    }


    function number(value) {

        return Number(
            value || 0
        ).toLocaleString("en-PK");

    }


    function currency(value) {

        return "Rs. " + Number(
            value || 0
        ).toLocaleString("en-PK", {

            maximumFractionDigits: 2

        });

    }


    function date(value) {

        if (!value) return "—";

        const d = new Date(value);

        if (isNaN(d.getTime())) {
            return "—";
        }

        return d.toLocaleString("en-PK", {

            dateStyle: "medium",

            timeStyle: "short"

        });

    }


    function safe(value) {

        return String(
            value ?? ""
        ).replace(

            /[&<>"']/g,

            char => ({

                "&": "&amp;",

                "<": "&lt;",

                ">": "&gt;",

                '"': "&quot;",

                "'": "&#039;"

            })[char]

        );

    }


    function emptyRow(columns, message) {

        return `

            <tr>

                <td colspan="${columns}">

                    ${safe(message)}

                </td>

            </tr>

        `;

    }


    // =================================================
    // CLEANUP
    // =================================================

    window.addEventListener(
        "beforeunload",
        () => {

            if (refreshTimer) {

                clearInterval(refreshTimer);

            }

        }
    );


})();
