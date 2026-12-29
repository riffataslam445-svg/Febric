/* =================================================
   TEXORA — ADMIN COMMAND CENTER
   ORDER MANAGEMENT + LIVE DASHBOARD
================================================= */

(() => {

    "use strict";

    const API_URL = "http://localhost:3000/api";

    let adminKey = "";
    let allOrders = [];
    let isLoading = false;

    const getElement = id => document.getElementById(id);

    const loginSection = getElement("loginSection");
    const dashboardSection = getElement("dashboardSection");
    const loginButton = getElement("loginButton");
    const adminKeyInput = getElement("adminKey");
    const loginMessage = getElement("loginMessage");
    const ordersTable = getElement("ordersTable");
    const statusFilter = getElement("statusFilter");
    const refreshButton = getElement("refreshButton");
    const logoutButton = getElement("logoutButton");

    /* =============================================
       VALIDATE REQUIRED HTML ELEMENTS
    ============================================= */

    const requiredElements = {
        loginSection,
        dashboardSection,
        loginButton,
        adminKeyInput,
        loginMessage,
        ordersTable,
        statusFilter,
        refreshButton,
        logoutButton
    };

    const missingElements = Object.entries(requiredElements)
        .filter(([, element]) => !element)
        .map(([name]) => name);

    if (missingElements.length) {
        console.error(
            "TEXORA Admin: Missing HTML elements:",
            missingElements
        );
        return;
    }

    /* =============================================
       ORDER STATUSES
    ============================================= */

    const statuses = [
        "Order Received",
        "Cutting in Progress",
        "Stitching in Progress",
        "Ready for Delivery",
        "Delivered",
        "Cancelled"
    ];

    /* =============================================
       SAFE HTML
    ============================================= */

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

    function formatNumber(value) {

        const number = Number(value);

        return Number.isFinite(number)
            ? number.toLocaleString("en-PK")
            : "0";

    }

    /* =============================================
       API REQUEST
    ============================================= */

    async function apiRequest(url, options = {}) {

        const response = await fetch(url, {
            ...options,
            headers: {
                ...(options.headers || {}),
                "x-admin-key": adminKey
            }
        });

        let result;

        try {
            result = await response.json();
        } catch {
            throw new Error("Server returned an invalid response.");
        }

        if (!response.ok || !result.success) {
            throw new Error(
                result.message || `Server error: ${response.status}`
            );
        }

        return result;

    }

    /* =============================================
       ADMIN LOGIN
    ============================================= */

    loginButton.addEventListener("click", loginAdmin);

    adminKeyInput.addEventListener("keydown", event => {

        if (event.key === "Enter") {
            loginAdmin();
        }

    });

    async function loginAdmin() {

        adminKey = adminKeyInput.value.trim();

        if (!adminKey) {

            loginMessage.textContent =
                "Please enter your Admin API Key.";

            return;

        }

        loginButton.disabled = true;
        loginButton.textContent = "VERIFYING...";

        loginMessage.textContent = "";

        try {

            const result = await apiRequest(
                `${API_URL}/orders`
            );

            allOrders = Array.isArray(result.orders)
                ? result.orders
                : [];

            loginSection.hidden = true;
            dashboardSection.hidden = false;

            renderDashboard();

            console.log("TEXORA Admin: Login successful.");

        } catch (error) {

            loginMessage.textContent = error.message;
            adminKey = "";

        } finally {

            loginButton.disabled = false;
            loginButton.textContent = "ACCESS DASHBOARD";

        }

    }

    /* =============================================
       LOAD ORDERS
    ============================================= */

    async function loadOrders() {

        if (isLoading) return;

        isLoading = true;

        refreshButton.disabled = true;
        refreshButton.textContent = "REFRESHING...";

        ordersTable.innerHTML = `
            <tr>
                <td colspan="8">Loading orders...</td>
            </tr>
        `;

        try {

            const result = await apiRequest(
                `${API_URL}/orders`
            );

            allOrders = Array.isArray(result.orders)
                ? result.orders
                : [];

            renderDashboard();

        } catch (error) {

            ordersTable.innerHTML = `
                <tr>
                    <td colspan="8">
                        ${escapeHTML(error.message)}
                    </td>
                </tr>
            `;

        } finally {

            isLoading = false;
            refreshButton.disabled = false;
            refreshButton.textContent = "REFRESH ORDERS";

        }

    }

    /* =============================================
       DASHBOARD STATISTICS
    ============================================= */

    function renderStats() {

        getElement("totalOrders").textContent =
            allOrders.length;

        getElement("newOrders").textContent =
            allOrders.filter(order =>
                order.order_status === "Order Received"
            ).length;

        getElement("productionOrders").textContent =
            allOrders.filter(order =>
                [
                    "Cutting in Progress",
                    "Stitching in Progress"
                ].includes(order.order_status)
            ).length;

        getElement("deliveredOrders").textContent =
            allOrders.filter(order =>
                order.order_status === "Delivered"
            ).length;

    }

    /* =============================================
       ORDER STATUS OPTIONS
    ============================================= */

    function createStatusOptions(currentStatus) {

        return statuses.map(status => `

            <option
                value="${escapeHTML(status)}"
                ${currentStatus === status ? "selected" : ""}
            >
                ${escapeHTML(status)}
            </option>

        `).join("");

    }

    /* =============================================
       DISPLAY ORDERS
    ============================================= */

    function renderOrders() {

        const selectedStatus = statusFilter.value;

        const filteredOrders = allOrders.filter(order => {

            return selectedStatus === "all" ||
                order.order_status === selectedStatus;

        });

        if (!filteredOrders.length) {

            ordersTable.innerHTML = `
                <tr>
                    <td colspan="8">
                        No orders found.
                    </td>
                </tr>
            `;

            return;

        }

        ordersTable.innerHTML = filteredOrders.map(order => {

            const orderID = escapeHTML(order.order_id);

            return `

                <tr>

                    <td>
                        <strong>${orderID}</strong>
                    </td>

                    <td>
                        ${escapeHTML(order.customer_name)}
                    </td>

                    <td>
                        ${escapeHTML(order.customer_phone)}
                    </td>

                    <td>
                        ${formatNumber(order.total_meters)} M
                    </td>

                    <td>
                        Rs. ${formatNumber(order.total_amount)}
                    </td>

                    <td>
                        ${escapeHTML(order.payment_method)}
                    </td>

                    <td>
                        ${escapeHTML(order.order_status)}
                    </td>

                    <td>

                        <select
                            class="status-select"
                            data-id="${orderID}"
                        >
                            ${createStatusOptions(order.order_status)}
                        </select>

                        <button
                            type="button"
                            class="update-button"
                            data-id="${orderID}"
                        >
                            UPDATE
                        </button>

                    </td>

                </tr>

            `;

        }).join("");

        /* UPDATE BUTTON EVENTS */

        ordersTable.querySelectorAll(".update-button")
            .forEach(button => {

                button.addEventListener("click", () => {

                    updateOrderStatus(button.dataset.id, button);

                });

            });

    }

    /* =============================================
       UPDATE ORDER STATUS
    ============================================= */

    async function updateOrderStatus(orderID, button) {

        const select = [...ordersTable.querySelectorAll(".status-select")]
            .find(element => element.dataset.id === orderID);

        if (!select) return;

        const newStatus = select.value;

        if (!confirm(
            `Update order ${orderID} to ${newStatus}?`
        )) {
            return;
        }

        button.disabled = true;
        button.textContent = "UPDATING...";

        try {

            await apiRequest(
                `${API_URL}/orders/${encodeURIComponent(orderID)}/status`,
                {
                    method: "PATCH",

                    headers: {
                        "Content-Type": "application/json"
                    },

                    body: JSON.stringify({
                        orderStatus: newStatus
                    })
                }
            );

            alert("Order status updated successfully!");

            await loadOrders();

        } catch (error) {

            alert(error.message);

            button.disabled = false;
            button.textContent = "UPDATE";

        }

    }

    /* =============================================
       RENDER DASHBOARD
    ============================================= */

    function renderDashboard() {

        renderStats();
        renderOrders();

    }

    /* =============================================
       FILTER
    ============================================= */

    statusFilter.addEventListener("change", renderOrders);

    /* =============================================
       REFRESH
    ============================================= */

    refreshButton.addEventListener("click", loadOrders);

    /* =============================================
       LOGOUT
    ============================================= */

    logoutButton.addEventListener("click", () => {

        if (!confirm("Are you sure you want to logout?")) {
            return;
        }

        adminKey = "";
        allOrders = [];

        adminKeyInput.value = "";
        loginMessage.textContent = "";

        dashboardSection.hidden = true;
        loginSection.hidden = false;

        console.log("TEXORA Admin: Logged out.");

    });

    /* =============================================
       SYSTEM READY
    ============================================= */

    console.log(
        "TEXORA — Admin Command Center Activated"
    );

})();