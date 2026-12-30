/* ============================================
   TEXORA 2050 — DIGITAL PASSPORT ENGINE
   UPDATED ACCOUNT & IDENTITY SYSTEM
============================================ */

(() => {

    "use strict";

    /* =========================================
       01. SUPABASE CONFIGURATION
    ========================================= */

    const SUPABASE_URL =
        "https://jnrdyjegjwubiwerwfgi.supabase.co";

    const SUPABASE_KEY =
        "sb_publishable_wfeq429VVP2dsDJnXhWtrg_2aAm0sne";

    const $ = id => document.getElementById(id);

    const message = $("accountMessage");
    const ordersContainer = $("ordersContainer");

    let supabaseClient;


    /* =========================================
       02. SAFE ELEMENT UPDATE
    ========================================= */

    function setText(id, value) {

        const element = $(id);

        if (element) {
            element.textContent = value;
        }

    }


    function showMessage(text) {

        if (message) {
            message.textContent = text;
        }

    }


    /* =========================================
       03. SUPABASE INITIALIZATION
    ========================================= */

    function initializeSupabase() {

        if (!window.supabase ||
            typeof window.supabase.createClient !== "function") {

            throw new Error(
                "Supabase library not loaded. Please check the CDN script."
            );

        }

        supabaseClient = window.supabase.createClient(
            SUPABASE_URL,
            SUPABASE_KEY
        );

    }


async function initialize() {

    try {

        showMessage("Connecting to TEXORA Identity System...");

        initializeSupabase();

        // =========================================
        // AUTHENTICATION CHECK
        // =========================================

        const { data, error } =
            await supabaseClient.auth.getSession();

        if (error) throw error;


        // USER NOT LOGGED IN
        if (!data.session) {

            window.location.replace("login.html");
            return;

        }


        const user = data.session.user;


        // EMAIL NOT VERIFIED
        if (!user.email_confirmed_at) {

            window.location.replace("verify-otp.html");
            return;

        }


        // IDENTITY VERIFICATION
        const orbital =
            sessionStorage.getItem("texoraOrbitalVerified") === "true";

        const matrix =
            sessionStorage.getItem("texoraMatrixVerified") === "true";


        if (!orbital || !matrix) {

            window.location.replace("verify-identity.html");
            return;

        }


        // ALL CHECKS PASSED
        await loadProfile(user);
        await loadOrders(user);

        showMessage("TEXORA Identity System Active.");

        console.log("TEXORA 2050 — Account System Activated");
        console.log("Authenticated User:", user.id);


    } catch (error) {

        console.error("TEXORA ACCOUNT ERROR:", error);

        showMessage(
            "ACCOUNT ERROR: " +
            (error.message || "Unable to load account.")
        );

    }

}

    /* =========================================
       06. LOAD USER ORDERS
    ========================================= */

    async function loadOrders(user) {

        if (!ordersContainer) {

            console.warn(
                "ordersContainer element not found."
            );

            return;

        }


        try {

            const { data: orders, error } =
                await supabaseClient
                    .from("orders")
                    .select(
                        "order_id, total_amount, total_meters, order_status, created_at"
                    )
                    .eq("customer_email", user.email)
                    .order("created_at", {
                        ascending: false
                    });


            if (error) {
                throw error;
            }


            const list = orders || [];


            setText("orderCount", list.length);


            const totalMeters = list.reduce(
                (sum, order) =>
                    sum + Number(order.total_meters || 0),
                0
            );


            setText(
                "fabricMeters",
                totalMeters.toFixed(1) + " m"
            );


            /* EMPTY ORDERS */

            if (!list.length) {

                ordersContainer.innerHTML = `
                    <div class="empty-message">
                        No orders yet.<br>
                        Explore TEXORA fabric collections
                        to get started.
                    </div>
                `;

                return;

            }


            /* DISPLAY ORDERS */

            ordersContainer.innerHTML = list.map(order => {

                const date = order.created_at
                    ? new Date(
                        order.created_at
                    ).toLocaleDateString("en-PK")
                    : "Date unavailable";


                const meters =
                    Number(order.total_meters || 0);


                const amount =
                    Number(order.total_amount || 0);


                return `

                    <div class="order-card">

                        <div>

                            <strong>
                                ${escapeHTML(order.order_id || "TXR ORDER")}
                            </strong>

                            <small>
                                ${date} · ${meters.toFixed(1)} meters
                            </small>

                            <span class="order-status">
                                ${escapeHTML(
                                    order.order_status || "Order Received"
                                )}
                            </span>

                        </div>

                        <div class="order-total">
                            Rs. ${amount.toLocaleString("en-PK")}
                        </div>

                    </div>

                `;

            }).join("");

        }

        catch (error) {

            console.error(
                "ORDER DATABASE ERROR:",
                error
            );


            ordersContainer.innerHTML = `
                <div class="empty-message">
                    Order history is currently unavailable.
                    Please check database access.
                </div>
            `;

        }

    }


    /* =========================================
       07. HTML SECURITY
    ========================================= */

    function escapeHTML(value) {

        return String(value).replace(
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


    /* =========================================
       08. LOGOUT SYSTEM
    ========================================= */

    const logoutButton = $("logoutButton");


    if (logoutButton) {

        logoutButton.addEventListener(
            "click",

            async () => {

                logoutButton.disabled = true;

                try {

                    const { error } =
                        await supabaseClient.auth.signOut();


                    if (error) {
                        throw error;
                    }


                    sessionStorage.removeItem(
                        "texoraOrbitalVerified"
                    );

                    sessionStorage.removeItem(
                        "texoraMatrixVerified"
                    );


                    window.location.href = "login.html";

                }

                catch (error) {

                    console.error(
                        "LOGOUT ERROR:",
                        error
                    );

                    showMessage(error.message);

                    logoutButton.disabled = false;

                }

            }

        );

    }


    /* =========================================
       09. START SYSTEM
    ========================================= */

    initialize();

})();
