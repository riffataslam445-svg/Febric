// =====================================================
// TEXORA 2050 — SMART TEXTILE BACKEND
// AI IMAGE GENERATOR + SUPABASE ORDER SYSTEM
// ETHER AI + RUNWAY VIDEO ENGINE
// SUPABASE UUID ADMIN AUTHENTICATION
// =====================================================


// =====================================================
// 01. IMPORTS
// =====================================================

const express = require("express");
const OpenAI = require("openai");
const dotenv = require("dotenv");
const cors = require("cors");
const fs = require("fs");
const path = require("path");

const { createClient } = require("@supabase/supabase-js");

dotenv.config();
const crypto = require("crypto");


// =====================================================
// 02. SERVER CONFIGURATION
// =====================================================

const app = express();

const PORT = process.env.PORT || 3000;

const IMAGE_ROOT = process.env.IMAGE_ROOT
    ? path.resolve(process.env.IMAGE_ROOT)
    : path.join(__dirname, "../images");


// =====================================================
// 03. ENVIRONMENT VALIDATION
// =====================================================

const requiredVariables = [
    "SUPABASE_URL",
    "SUPABASE_SECRET_KEY"
];

const missingVariables = requiredVariables.filter(
    key => !process.env[key]
);

if (missingVariables.length > 0) {

    console.error(
        "MISSING ENVIRONMENT VARIABLES:",
        missingVariables.join(", ")
    );

    process.exit(1);

}


// =====================================================
// 04. OPENAI CONFIGURATION
// =====================================================

const openai = process.env.OPENAI_API_KEY
    ? new OpenAI({
        apiKey: process.env.OPENAI_API_KEY
    })
    : null;

console.log(
    openai
        ? "ETHER OPENAI CLIENT INITIALIZED"
        : "ETHER AI: API KEY NOT CONFIGURED"
);


// =====================================================
// 05. SUPABASE DATABASE CONNECTION
// =====================================================

const supabase = createClient(
    process.env.SUPABASE_URL,
    process.env.SUPABASE_SECRET_KEY
);

console.log("TEXORA SUPABASE CLIENT INITIALIZED");


// =====================================================
// 06. SECURE CORS CONFIGURATION
// =====================================================

const allowedOrigins = [
    process.env.FRONTEND_ORIGIN,
    "http://127.0.0.1:5500",
    "http://localhost:5500"
].filter(Boolean);

app.use(cors({

    origin: function (origin, callback) {

        if (!origin || allowedOrigins.includes(origin)) {
            return callback(null, true);
        }

        return callback(
            new Error("Origin not allowed by TEXORA security.")
        );

    },

    credentials: true,

    methods: [
        "GET",
        "POST",
        "PATCH",
        "DELETE",
        "OPTIONS"
    ],

    allowedHeaders: [
        "Content-Type",
        "Authorization"
    ]

}));


// =====================================================
// 07. BODY PARSING
// =====================================================

app.use(express.json({
    limit: "10mb"
}));


// =====================================================
// 08. GENERATED IMAGE STATIC DIRECTORY
// =====================================================

app.use(
    "/images",
    express.static(IMAGE_ROOT)
);


// =====================================================
// 09. FABRIC CATEGORIES
// =====================================================

const allowedCategories = [

    "lawn",
    "silk",
    "chiffon",
    "cotton",
    "bridal",
    "organza",
    "velvet",
    "linen",
    "khaddar"

];


// =====================================================
// 10. SUPABASE ADMIN AUTHENTICATION
// =====================================================

async function verifyAdmin(req, res, next) {

    try {

        const authorization =
            req.headers.authorization || "";

        const token = authorization.startsWith("Bearer ")
            ? authorization.slice(7).trim()
            : "";

        if (!token) {

            return res.status(401).json({
                success: false,
                message: "Authentication required."
            });

        }

        // Verify Supabase access token

        const { data, error } =
            await supabase.auth.getUser(token);

        if (error || !data.user) {

            return res.status(401).json({
                success: false,
                message: "Invalid or expired authentication."
            });

        }

        // Authenticated user UUID

        const authenticatedID =
            String(data.user.id || "").trim().toLowerCase();

        // Configured admin UUID

        const adminID =
            String(process.env.TEXORA_ADMIN_USER_ID || "")
                .trim()
                .toLowerCase();

        if (!adminID) {

            console.error(
                "ADMIN ERROR: TEXORA_ADMIN_USER_ID missing."
            );

            return res.status(503).json({
                success: false,
                message: "Admin UUID configuration is missing."
            });

        }

        // Debug information

        console.log("--------------------------------");

        console.log(
            "TEXORA AUTHENTICATED USER:",
            authenticatedID
        );

        console.log(
            "TEXORA CONFIGURED ADMIN:",
            adminID
        );

        console.log(
            "ADMIN MATCH:",
            authenticatedID === adminID
        );

        console.log("--------------------------------");

        // Verify administrator

        if (authenticatedID !== adminID) {

            return res.status(403).json({
                success: false,
                message: "Admin access denied."
            });

        }

        req.adminUser = data.user;

        next();

    } catch (error) {

        console.error(
            "ADMIN AUTHENTICATION ERROR:",
            error
        );

        return res.status(500).json({
            success: false,
            message: "Admin verification failed."
        });

    }

}

// =====================================================
// 11. ADMIN ACCESS CHECK
// =====================================================

app.get(
    "/api/admin/access",
    verifyAdmin,
    (req, res) => {

        res.json({

            success: true,

            isAdmin: true,

            userId: req.adminUser.id,

            message: "TEXORA Admin Access Granted."

        });

    }
);


// =====================================================
// 12. RUNWAY CLIENT
// =====================================================

async function getRunwayClient() {

    if (!process.env.RUNWAYML_API_SECRET) {

        throw new Error(
            "Runway API key is missing."
        );

    }

    const { default: RunwayML } =
        await import("@runwayml/sdk");

    return new RunwayML({

        apiKey: process.env.RUNWAYML_API_SECRET

    });

}


// =====================================================
// 13. HOME ROUTE
// =====================================================

app.get("/", (req, res) => {

    res.json({

        success: true,

        message: "TEXORA 2050 Backend Server is Running!",

        version: "2050.01",

        services: [

            "AI Fabric Design Generator",

            "Supabase Order Management",

            "Admin Order Controls",

            "ETHER AI Intelligence",

            "Runway AI Video Generator"

        ]

    });

});


// =====================================================
// 14. DATABASE CONNECTION TEST
// =====================================================

app.get("/api/database-status", async (req, res) => {

    try {

        const { error } = await supabase

            .from("orders")

            .select("id")

            .limit(1);


        if (error) {
            throw error;
        }


        res.json({

            success: true,

            database: "Connected",

            message: "TEXORA Supabase database is working."

        });


    } catch (error) {

        console.error(
            "DATABASE ERROR:",
            error.message
        );

        res.status(500).json({

            success: false,

            database: "Connection failed",

            message: error.message

        });

    }

});


// =====================================================
// 15. AI IMAGE GENERATION
// POLLINATIONS API — ADVANCED CANCELLATION ENGINE
// =====================================================

const activeImageRequests = new Map();

app.post("/api/generate-image", async (req, res) => {

    const requestID = crypto.randomUUID();

    const controller = new AbortController();

    let clientDisconnected = false;
    let generationCompleted = false;

    activeImageRequests.set(requestID, controller);


    // ---------------------------------------------
    // 01. UPSTREAM ABORT MONITOR
    // ---------------------------------------------

    controller.signal.addEventListener("abort", () => {

        console.log(
            "TEXORA UPSTREAM ABORT SIGNAL:",
            requestID
        );

    });


    // ---------------------------------------------
    // 02. CLIENT REQUEST ABORT
    // ---------------------------------------------

    req.on("aborted", () => {

        clientDisconnected = true;

        console.log(
            "TEXORA REQUEST ABORTED:",
            requestID
        );

        if (!generationCompleted) {
            controller.abort();
        }

    });


    // ---------------------------------------------
    // 03. RESPONSE CONNECTION MONITOR
    // ---------------------------------------------

    res.on("close", () => {

        if (!res.writableEnded && !generationCompleted) {

            clientDisconnected = true;

            console.log(
                "TEXORA CLIENT DISCONNECTED:",
                requestID
            );

            controller.abort();

        }

    });


    try {

        // -----------------------------------------
        // 04. REQUEST VALIDATION
        // -----------------------------------------

        const {
            category = "lawn",
            color = "pastel pink",
            style = "floral",
            suitType = "three piece Pakistani suit"
        } = req.body || {};


        if (!allowedCategories.includes(category)) {

            return res.status(400).json({

                success: false,

                message: "Invalid fabric category."

            });

        }


        if (

            typeof color !== "string" ||
            typeof style !== "string" ||
            typeof suitType !== "string" ||

            !color.trim() ||
            !style.trim() ||
            !suitType.trim() ||

            color.length > 60 ||
            style.length > 100 ||
            suitType.length > 60

        ) {

            return res.status(400).json({

                success: false,

                message: "Invalid design details."

            });

        }


        // -----------------------------------------
        // 05. API KEY VALIDATION
        // -----------------------------------------

        const pollinationsKey =
            process.env.POLLINATIONS_API_KEY;


        if (!pollinationsKey) {

            return res.status(503).json({

                success: false,

                message: "Pollinations API key is missing."

            });

        }


   
// -----------------------------------------
// 06. IMAGE PROMPT
// -----------------------------------------

const prompt = `
Create a premium photorealistic Pakistani fashion product photograph.

Outfit: ${suitType}
Fabric: ${category}
Main colour: ${color.trim()}
Design style: ${style.trim()}

Show a complete Pakistani outfit.

Beautiful shirt design.
Matching trousers.
Elegant dupatta.
Authentic Pakistani embroidery.
Realistic textile texture.
Premium fabric details.

Professional fashion photography.
Full outfit clearly visible.
Luxury studio background.

No text.
No watermark.
No logo.
`;


        // -----------------------------------------
        // 07. IMAGE PROVIDER URL
        // -----------------------------------------

        const imageURL =

            "https://gen.pollinations.ai/image/" +

            encodeURIComponent(prompt) +

            "?width=768" +

            "&height=768" +

            "&model=black-forest-labs/flux.1-schnell" +

            "&nologo=true";


        console.log(
            "TEXORA IMAGE REQUEST STARTED:",
            requestID
        );


        // -----------------------------------------
        // 08. UPSTREAM IMAGE REQUEST
        // -----------------------------------------

        const timeoutSignal =
            AbortSignal.timeout(120000);


        const combinedSignal =
            AbortSignal.any([

                controller.signal,

                timeoutSignal

            ]);


        const imageResponse = await fetch(imageURL, {

            method: "GET",

            headers: {

                "Authorization": `Bearer ${pollinationsKey}`,

                "Accept": "image/*"

            },

            signal: combinedSignal

        });


        // -----------------------------------------
        // 09. CHECK CANCELLATION
        // -----------------------------------------

        if (
            clientDisconnected ||
            controller.signal.aborted ||
            res.destroyed
        ) {

            console.log(
                "TEXORA GENERATION CANCELLED AFTER FETCH:",
                requestID
            );

            return;

        }


        // -----------------------------------------
        // 10. PROVIDER RESPONSE VALIDATION
        // -----------------------------------------

        if (!imageResponse.ok) {

            const errorText =
                await imageResponse.text();

            throw new Error(

                `Pollinations API ${imageResponse.status}: ` +

                errorText.slice(0, 300)

            );

        }


        const contentType =

            imageResponse.headers.get("content-type") || "";


        if (!contentType.startsWith("image/")) {

            throw new Error(
                "Image provider returned an invalid file."
            );

        }


        // -----------------------------------------
        // 11. READ GENERATED IMAGE
        // -----------------------------------------

        const imageBuffer = Buffer.from(

            await imageResponse.arrayBuffer()

        );


        if (
            clientDisconnected ||
            controller.signal.aborted ||
            res.destroyed
        ) {

            console.log(
                "TEXORA IMAGE BUFFER CANCELLED:",
                requestID
            );

            return;

        }


        if (!imageBuffer.length) {

            throw new Error(
                "Generated image is empty."
            );

        }


        // -----------------------------------------
        // 12. IMAGE FILE EXTENSION
        // -----------------------------------------

        let extension = "jpg";


        if (contentType.includes("png")) {

            extension = "png";

        } else if (contentType.includes("webp")) {

            extension = "webp";

        }


        // -----------------------------------------
        // 13. CREATE CATEGORY DIRECTORY
        // -----------------------------------------

        const categoryFolder = path.join(

            IMAGE_ROOT,

            "fabrics",

            category

        );


        fs.mkdirSync(categoryFolder, {

            recursive: true

        });


        // -----------------------------------------
        // 14. GENERATE UNIQUE FILE NAME
        // -----------------------------------------

        const imageName =

            `${category}-${Date.now()}-${requestID.slice(0, 8)}.${extension}`;


        const imagePath = path.join(

            categoryFolder,

            imageName

        );


        // -----------------------------------------
        // 15. FINAL CANCELLATION CHECK
        // -----------------------------------------

        if (
            clientDisconnected ||
            controller.signal.aborted ||
            res.destroyed
        ) {

            console.log(
                "TEXORA IMAGE SAVE CANCELLED:",
                requestID
            );

            return;

        }


        // -----------------------------------------
        // 16. SAVE IMAGE
        // -----------------------------------------

        fs.writeFileSync(

            imagePath,

            imageBuffer

        );


        // -----------------------------------------
        // 17. IMAGE URL
        // -----------------------------------------

        const imagePathURL =

            `/images/fabrics/${category}/${imageName}`;


        generationCompleted = true;


        console.log(
            "TEXORA IMAGE GENERATED:",
            imageName
        );


        // -----------------------------------------
        // 18. SEND SUCCESS RESPONSE
        // -----------------------------------------

        if (!res.headersSent && !res.destroyed) {

            return res.status(200).json({

                success: true,

                message:
                    "TEXORA design generated successfully!",

                image: imagePathURL,

                filename: imageName,

                category: category,

                requestID: requestID

            });

        }


    } catch (error) {


        // -----------------------------------------
        // 19. CANCELLATION / TIMEOUT HANDLING
        // -----------------------------------------

        if (

            controller.signal.aborted ||

            error.name === "AbortError" ||

            error.name === "TimeoutError"

        ) {

            const wasTimeout =
                timeoutSignal?.aborted &&
                !controller.signal.aborted;


            console.log(

                wasTimeout

                    ? "TEXORA IMAGE GENERATION TIMEOUT:"

                    : "TEXORA IMAGE GENERATION STOPPED:",

                requestID

            );


            if (

                !clientDisconnected &&

                !res.headersSent &&

                !res.destroyed

            ) {

                return res.status(408).json({

                    success: false,

                    message: wasTimeout

                        ? "Image generation timed out."

                        : "Image generation cancelled."

                });

            }


            return;

        }


        // -----------------------------------------
        // 20. OTHER ERRORS
        // -----------------------------------------

        console.error(

            "TEXORA IMAGE GENERATION ERROR:",

            error

        );


        if (

            !clientDisconnected &&

            !res.headersSent &&

            !res.destroyed

        ) {

            return res.status(502).json({

                success: false,

                message: "Image generation failed.",

                error: error.message

            });

        }


    } finally {


        // -----------------------------------------
        // 21. CLEANUP
        // -----------------------------------------

        activeImageRequests.delete(requestID);


        console.log(

            "TEXORA IMAGE REQUEST FINISHED:",

            requestID

        );


    }

});


// =====================================================
// 16. CUSTOMER ORDER API
// =====================================================

app.post("/api/orders", async (req, res) => {

    try {

        const order = req.body;

        if (!order || typeof order !== "object") {

            return res.status(400).json({

                success: false,

                message: "Invalid order information."

            });

        }


        const customer = order.customer || {};

        const products = order.products;


        // Customer validation

        if (

            typeof customer.name !== "string" ||

            !customer.name.trim() ||

            typeof customer.phone !== "string" ||

            !customer.phone.trim() ||

            typeof customer.address !== "string" ||

            !customer.address.trim() ||

            typeof customer.city !== "string" ||

            !customer.city.trim()

        ) {

            return res.status(400).json({

                success: false,

                message: "Customer information is incomplete."

            });

        }


        // Products validation

        if (

            !Array.isArray(products) ||

            products.length === 0 ||

            products.length > 100

        ) {

            return res.status(400).json({

                success: false,

                message: "Order must contain valid products."

            });

        }


        let calculatedMeters = 0;

        let calculatedAmount = 0;


        for (const item of products) {

            const price = Number(item.price);

            const meters = Number(item.meters);


            if (

                !item.id ||

                typeof item.name !== "string" ||

                !Number.isFinite(price) ||

                !Number.isFinite(meters) ||

                price <= 0 ||

                meters < 0.5 ||

                meters > 10000

            ) {

                return res.status(400).json({

                    success: false,

                    message: "Invalid fabric product information."

                });

            }


            calculatedMeters += meters;

            calculatedAmount += price * meters;

        }


        // Payment validation

        if (
            order.paymentMethod !== "Cash on Delivery"
        ) {

            return res.status(400).json({

                success: false,

                message: "Unsupported payment method."

            });

        }


        // Generate order ID

        const orderID =

            "TXR-" +

            Date.now() +

            "-" +

            Math.floor(1000 + Math.random() * 9000);


        // Save order to Supabase

        const { data, error } = await supabase

            .from("orders")

            .insert({

                order_id: orderID,

                customer_name: customer.name.trim(),

                customer_phone: customer.phone.trim(),

                customer_email: customer.email || null,

                customer_address: customer.address.trim(),

                customer_city: customer.city.trim(),

                customer_postal: customer.postal || null,

                order_notes: customer.notes || null,

                products: products,

                total_meters: Number(
                    calculatedMeters.toFixed(2)
                ),

                total_amount: Number(
                    calculatedAmount.toFixed(2)
                ),

                payment_method: "Cash on Delivery",

                order_status: "Order Received"

            })

            .select()

            .single();


        if (error) {
            throw error;
        }


        res.status(201).json({

            success: true,

            message: "Order successfully saved to TEXORA database.",

            order: data

        });


    } catch (error) {

        console.error(
            "ORDER SAVE ERROR:",
            error
        );

        res.status(500).json({

            success: false,

            message: "Unable to save customer order.",

            error: error.message

        });

    }

});


// =====================================================
// 17. ADMIN — GET ALL ORDERS
// =====================================================

app.get(
    "/api/orders",
    verifyAdmin,
    async (req, res) => {

        try {

            const { data, error } = await supabase

                .from("orders")

                .select("*")

                .order("created_at", {

                    ascending: false

                });


            if (error) {
                throw error;
            }


            res.json({

                success: true,

                totalOrders: data.length,

                orders: data

            });


        } catch (error) {

            console.error(
                "FETCH ORDERS ERROR:",
                error
            );

            res.status(500).json({

                success: false,

                message: "Unable to retrieve orders."

            });

        }

    }
);


// =====================================================
// 18. ADMIN — UPDATE ORDER STATUS
// =====================================================

app.patch(
    "/api/orders/:id/status",
    verifyAdmin,
    async (req, res) => {

        try {

            const { id } = req.params;

            const status =
                req.body.status || req.body.orderStatus;


            const allowedStatuses = [

                "Order Received",

                "Cutting in Progress",

                "Stitching in Progress",

                "Ready for Delivery",

                "Delivered",

                "Cancelled"

            ];


            if (!allowedStatuses.includes(status)) {

                return res.status(400).json({

                    success: false,

                    message: "Invalid order status."

                });

            }


            const { data, error } = await supabase

                .from("orders")

                .update({

                    order_status: status

                })

                .eq("order_id", id)

                .select()

                .single();


            if (error) {

                if (error.code === "PGRST116") {

                    return res.status(404).json({

                        success: false,

                        message: "Order not found."

                    });

                }

                throw error;

            }


            res.json({

                success: true,

                message: "Order status updated successfully.",

                order: data

            });


        } catch (error) {

            console.error(
                "STATUS UPDATE ERROR:",
                error
            );

            res.status(500).json({

                success: false,

                message: "Unable to update order status."

            });

        }

    }
);


// =====================================================
// 19. TEXORA 2050 — COMPLETE ADMIN INTELLIGENCE APIs
// =====================================================


// -----------------------------------------------------
// HELPER: SAFE DATABASE QUERY
// -----------------------------------------------------

async function getTableRecords(table, options = {}) {

    try {

        let query = supabase
            .from(table)
            .select("*");

        if (options.orderBy) {

            query = query.order(options.orderBy, {
                ascending: false
            });

        }

        if (options.limit) {

            query = query.limit(options.limit);

        }

        const { data, error } = await query;

        if (error) {

            console.warn(
                `TEXORA TABLE ${table}:`,
                error.message
            );

            return {
                success: false,
                records: [],
                error: error.message
            };

        }

        return {
            success: true,
            records: data || [],
            error: null
        };

    } catch (error) {

        return {
            success: false,
            records: [],
            error: error.message
        };

    }

}


// -----------------------------------------------------
// HELPER: GET FIRST AVAILABLE TABLE
// -----------------------------------------------------

async function getAvailableRecords(tableNames, options = {}) {

    for (const table of tableNames) {

        const result = await getTableRecords(
            table,
            options
        );

        if (result.success) {

            return {
                table,
                records: result.records
            };

        }

    }

    return {
        table: null,
        records: []
    };

}


// -----------------------------------------------------
// HELPER: ADMIN DASHBOARD DATA
// -----------------------------------------------------

async function getAdminDatabaseData() {

    const [
        ordersResult,
        profilesResult,
        productsResult,
        transactionsResult
    ] = await Promise.all([

        getTableRecords("orders", {
            orderBy: "created_at"
        }),

        getTableRecords("profiles", {
            orderBy: "created_at"
        }),

        getAvailableRecords([
            "products",
            "fabrics",
            "marketplace_products"
        ]),

        getAvailableRecords([
            "transactions",
            "payments",
            "payment_transactions"
        ], {
            orderBy: "created_at"
        })

    ]);

    return {

        orders: ordersResult.records,

        profiles: profilesResult.records,

        products: productsResult.records,

        transactions: transactionsResult.records,

        productTable: productsResult.table,

        transactionTable: transactionsResult.table

    };

}


// -----------------------------------------------------
// 19A. COMPLETE DASHBOARD SUMMARY
// -----------------------------------------------------

app.get(
    "/api/admin/dashboard-summary",
    verifyAdmin,
    async (req, res) => {

        try {

            const db = await getAdminDatabaseData();

            const orders = db.orders;

            const profiles = db.profiles;

            const products = db.products;

            const transactions = db.transactions;


            const totalOrders = orders.length;

            const totalUsers = profiles.filter(profile => {

                const role = String(
                    profile.role ||
                    profile.account_type ||
                    profile.user_type ||
                    "customer"
                ).toLowerCase();

                return ![
                    "admin",
                    "shopkeeper",
                    "seller"
                ].includes(role);

            }).length;


            const shopkeepers = profiles.filter(profile => {

                const role = String(
                    profile.role ||
                    profile.account_type ||
                    profile.user_type ||
                    ""
                ).toLowerCase();

                return [
                    "shopkeeper",
                    "seller",
                    "vendor"
                ].includes(role);

            });


            const totalRevenue = orders.reduce(
                (sum, order) => {

                    const status = String(
                        order.order_status || ""
                    ).toLowerCase();

                    if (status === "cancelled") {
                        return sum;
                    }

                    return sum + Number(
                        order.total_amount || 0
                    );

                },
                0
            );


            const totalMeters = orders.reduce(
                (sum, order) => {

                    return sum + Number(
                        order.total_meters || 0
                    );

                },
                0
            );


            const productionStatuses = [
                "cutting in progress",
                "stitching in progress"
            ];


            const activeProduction = orders.filter(order => {

                return productionStatuses.includes(
                    String(order.order_status || "").toLowerCase()
                );

            }).length;


            const today = new Date()
                .toISOString()
                .slice(0, 10);


            const todayOrders = orders.filter(order => {

                return String(
                    order.created_at || ""
                ).slice(0, 10) === today;

            }).length;


            const statusCounts = {};

            orders.forEach(order => {

                const status =
                    order.order_status || "Unknown";

                statusCounts[status] =
                    (statusCounts[status] || 0) + 1;

            });


            const uniqueProducts = new Set();

            orders.forEach(order => {

                const items = Array.isArray(order.products)
                    ? order.products
                    : [];

                items.forEach(item => {

                    if (item.id) {
                        uniqueProducts.add(String(item.id));
                    }

                });

            });


            res.json({

                success: true,

                source: "Supabase",

                generatedAt: new Date().toISOString(),

                statistics: {

                    totalUsers,

                    totalShopkeepers: shopkeepers.length,

                    totalProducts: products.length,

                    totalOrders,

                    totalRevenue: Number(
                        totalRevenue.toFixed(2)
                    ),

                    totalMeters: Number(
                        totalMeters.toFixed(2)
                    ),

                    activeProduction,

                    todayOrders,

                    uniqueOrderedProducts: uniqueProducts.size

                },

                statusCounts,

                recentOrders: orders.slice(0, 10),

                databaseTables: {

                    orders: "orders",

                    users: "profiles",

                    products: db.productTable,

                    transactions: db.transactionTable

                }

            });

        } catch (error) {

            console.error(
                "ADMIN SUMMARY ERROR:",
                error
            );

            res.status(500).json({

                success: false,

                message: "Dashboard analytics failed.",

                error: error.message

            });

        }

    }
);


// -----------------------------------------------------
// 19B. ALL REGISTERED USERS
// -----------------------------------------------------

app.get(
    "/api/admin/users",
    verifyAdmin,
    async (req, res) => {

        try {

            const result = await getTableRecords(
                "profiles",
                {
                    orderBy: "created_at"
                }
            );

            if (!result.success) {

                throw new Error(
                    "Profiles table unavailable: " +
                    result.error
                );

            }

            const users = result.records.filter(profile => {

                const role = String(
                    profile.role ||
                    profile.account_type ||
                    profile.user_type ||
                    "customer"
                ).toLowerCase();

                return ![
                    "admin",
                    "shopkeeper",
                    "seller",
                    "vendor"
                ].includes(role);

            });

            res.json({

                success: true,

                totalUsers: users.length,

                users

            });

        } catch (error) {

            res.status(500).json({

                success: false,

                message: error.message

            });

        }

    }
);


// -----------------------------------------------------
// 19C. SHOPKEEPER MANAGEMENT
// -----------------------------------------------------

app.get(
    "/api/admin/shopkeepers",
    verifyAdmin,
    async (req, res) => {

        try {

            const result = await getTableRecords(
                "profiles",
                {
                    orderBy: "created_at"
                }
            );

            if (!result.success) {
                throw new Error(result.error);
            }

            const shopkeepers = result.records.filter(profile => {

                const role = String(
                    profile.role ||
                    profile.account_type ||
                    profile.user_type ||
                    ""
                ).toLowerCase();

                return [
                    "shopkeeper",
                    "seller",
                    "vendor"
                ].includes(role);

            });

            res.json({

                success: true,

                totalShopkeepers: shopkeepers.length,

                shopkeepers

            });

        } catch (error) {

            res.status(500).json({

                success: false,

                message: error.message

            });

        }

    }
);


// -----------------------------------------------------
// 19D. MARKETPLACE INVENTORY
// -----------------------------------------------------

app.get(
    "/api/admin/marketplace",
    verifyAdmin,
    async (req, res) => {

        try {

            const result = await getAvailableRecords([
                "products",
                "fabrics",
                "marketplace_products"
            ]);

            res.json({

                success: true,

                sourceTable: result.table,

                totalProducts: result.records.length,

                products: result.records

            });

        } catch (error) {

            res.status(500).json({

                success: false,

                message: error.message

            });

        }

    }
);


// -----------------------------------------------------
// 19E. ALL ORDERS
// -----------------------------------------------------

app.get(
    "/api/admin/orders",
    verifyAdmin,
    async (req, res) => {

        try {

            const result = await getTableRecords(
                "orders",
                {
                    orderBy: "created_at"
                }
            );

            if (!result.success) {
                throw new Error(result.error);
            }

            res.json({

                success: true,

                totalOrders: result.records.length,

                orders: result.records

            });

        } catch (error) {

            res.status(500).json({

                success: false,

                message: error.message

            });

        }

    }
);


// -----------------------------------------------------
// 19F. PRODUCTION MONITORING
// -----------------------------------------------------

app.get(
    "/api/admin/production",
    verifyAdmin,
    async (req, res) => {

        try {

            const result = await getTableRecords(
                "orders",
                {
                    orderBy: "created_at"
                }
            );

            if (!result.success) {
                throw new Error(result.error);
            }

            const production = result.records.filter(order => {

                const status = String(
                    order.order_status || ""
                ).toLowerCase();

                return [
                    "cutting in progress",
                    "stitching in progress",
                    "ready for delivery"
                ].includes(status);

            });

            res.json({

                success: true,

                totalProduction: production.length,

                production

            });

        } catch (error) {

            res.status(500).json({

                success: false,

                message: error.message

            });

        }

    }
);


// -----------------------------------------------------
// 19G. FINANCIAL RECORDS
// -----------------------------------------------------

app.get(
    "/api/admin/finance",
    verifyAdmin,
    async (req, res) => {

        try {

            const result = await getAvailableRecords([
                "transactions",
                "payments",
                "payment_transactions"
            ], {
                orderBy: "created_at"
            });

            res.json({

                success: true,

                sourceTable: result.table,

                totalTransactions: result.records.length,

                transactions: result.records

            });

        } catch (error) {

            res.status(500).json({

                success: false,

                message: error.message

            });

        }

    }
);

// =====================================================
// 20. ETHER AI — TEXORA INTELLIGENCE
// =====================================================

app.post("/api/ether-chat", async (req, res) => {

    try {

        if (!openai) {

            return res.status(503).json({

                success: false,

                message: "ETHER AI is not configured. OpenAI API key is missing."

            });

        }


        const {

            message,

            history = [],

            page = "Unknown",

            language = "auto"

        } = req.body || {};


        if (

            typeof message !== "string" ||

            !message.trim() ||

            message.length > 5000

        ) {

            return res.status(400).json({

                success: false,

                message: "Please provide a valid message."

            });

        }


        const safeHistory = Array.isArray(history)

            ? history.slice(-10).filter(item =>

                item &&

                ["user", "assistant"].includes(item.role) &&

                typeof item.content === "string"

            )

            : [];


        const instructions = `

You are ETHER, the official intelligent assistant
of TEXORA 2050.

Brand:
TEXORA 2050
Beyond Fabric. Beyond Imagination.

You are a professional, intelligent,
friendly, multilingual textile assistant.

Understand and respond in the language
used by the customer.

Support English, Urdu, Roman Urdu,
Arabic, French, German, Spanish, Chinese,
Turkish and other languages.

Never force Hindi when the user speaks Urdu.

YOUR EXPERTISE:

1. Fabric recommendations.
2. Lawn, silk, chiffon, cotton and bridal fabrics.
3. Suit calculations.
4. Pakistani fashion and clothing.
5. Occasion-based designs.
6. Fabric quality and care.
7. Budget recommendations.
8. Tailoring guidance.
9. Order-related general guidance.
10. TEXORA website assistance.

SUIT CALCULATION:

One standard suit approximately requires
4.5 meters of fabric.

Actual requirements depend on design,
size and fabric width.

IMPORTANT RULES:

- Be helpful and professional.
- Give clear and accurate answers.
- Match the customer's language.
- Never invent order information.
- Never claim an order is placed unless
  the database confirms it.
- Never expose API keys or private data.
- Do not claim to control features
  that are not connected.

CURRENT WEBSITE PAGE:
${String(page).slice(0, 150)}

CUSTOMER LANGUAGE:
${String(language).slice(0, 40)}

You are ETHER. Not JARVIS.

`;


        const conversation = [

            ...safeHistory.map(item => ({

                role: item.role,

                content: item.content

            })),

            {

                role: "user",

                content: message.trim()

            }

        ];


        const model =
            process.env.ETHER_MODEL || "gpt-6.3-astra";


        const response = await openai.responses.create({

            model: model,

            instructions: instructions,

            input: conversation,

            max_output_tokens: 700

        });


        const reply = response.output_text;


        if (
            typeof reply !== "string" ||
            !reply.trim()
        ) {

            throw new Error(
                "ETHER AI returned an empty response."
            );

        }


        res.json({

            success: true,

            assistant: "ETHER",

            reply: reply.trim(),

            language: language,

            model: model

        });


        } catch (error) {

        console.error("ETHER AI ERROR:", {
            message: error.message,
            status: error.status,
            code: error.code,
            type: error.type
        });


        // =========================================
        // OPENAI CREDITS EXHAUSTED
        // =========================================

        if (
            error.code === "credit_balance_exhausted" ||
            error.code === "insufficient_quota" ||
            error.type === "insufficient_quota"
        ) {

            return res.status(503).json({

                success: false,

                code: "ETHER_CREDITS_EXHAUSTED",

                assistant: "ETHER",

                message:
                    "ETHER AI is temporarily unavailable because API credits are exhausted. Please try again later."

            });

        }


        // =========================================
        // OPENAI RATE LIMIT
        // =========================================

        if (error.status === 429) {

            return res.status(429).json({

                success: false,

                code: "ETHER_RATE_LIMIT",

                assistant: "ETHER",

                message:
                    "ETHER AI is receiving too many requests. Please try again shortly."

            });

        }


        // =========================================
        // OTHER SERVER ERRORS
        // =========================================

        return res.status(500).json({

            success: false,

            code: "ETHER_TEMPORARILY_UNAVAILABLE",

            assistant: "ETHER",

            message:
                "ETHER AI is temporarily unavailable.",

            error: process.env.NODE_ENV === "development"
                ? error.message
                : undefined

        });

    }

});


// =====================================================
// 21. RUNWAY AI — PRODUCTION VIDEO
// =====================================================

app.post("/api/production-video", async (req, res) => {

    try {

        const {

            imageData,

            category = "lawn",

            color = "original",

            stage = "inspection"

        } = req.body || {};


        // Validate image

        if (

            typeof imageData !== "string" ||

            !/^data:image\/(png|jpeg|webp);base64,/i.test(imageData)

        ) {

            return res.status(400).json({

                success: false,

                message: "Valid fabric image is required."

            });

        }


        if (

            Buffer.byteLength(imageData, "utf8") >

            5 * 1024 * 1024

        ) {

            return res.status(413).json({

                success: false,

                message: "Fabric image must be under 5MB."

            });

        }


        // Validate category

        if (!allowedCategories.includes(category)) {

            return res.status(400).json({

                success: false,

                message: "Invalid fabric category."

            });

        }


        // Production stages

        const stages = {

            inspection:
                "A professional textile factory worker carefully inspecting the selected fabric under industrial inspection lights.",

            cutting:
                "An industrial automatic fabric cutting machine precisely cutting the selected textile on a large cutting table.",

            stitching:
                "Professional garment workers stitching the selected textile using realistic industrial sewing machines.",

            quality:
                "A professional quality control expert examining the finished garment and checking every seam and fabric detail.",

            packaging:
                "The finished garment made from the selected fabric being carefully folded and packed in premium textile packaging.",

            delivery:
                "A premium textile delivery package being prepared for dispatch from a modern garment factory."

        };


        if (!stages[stage]) {

            return res.status(400).json({

                success: false,

                message: "Invalid production stage."

            });

        }


        const promptText = `

Create a photorealistic cinematic textile manufacturing video.

Fabric category: ${category}
Fabric colour: ${String(color).slice(0, 60)}

Preserve the original fabric's colour,
print, texture and visual identity.

PRODUCTION PROCESS:

${stages[stage]}

Show authentic industrial textile machinery,
realistic human movements, natural fabric
physics and professional factory lighting.

Ultra realistic documentary footage.

No cartoon animation.
No artificial-looking machines.
No text.
No watermark.

`;


        const runway = await getRunwayClient();


        console.log(
            "ETHER: Generating production video..."
        );


        const result = await runway.imageToVideo

            .create({

                model: "seedance2_5",

                promptImage: imageData,

                promptText: promptText,

                ratio: "1280:720",

                duration: 5

            })

            .waitForTaskOutput();


        const videoUrl = result.output?.[0];


        if (!videoUrl) {

            throw new Error(
                "Runway did not return a video URL."
            );

        }


        res.json({

            success: true,

            message: "ETHER AI production video generated!",

            stage: stage,

            category: category,

            videoUrl: videoUrl

        });


    } catch (error) {

        console.error(
            "TEXORA RUNWAY VIDEO ERROR:",
            error
        );

        res.status(500).json({

            success: false,

            message: "AI video generation failed.",

            error: error.message

        });

    }

});


// =====================================================
// 22. GLOBAL ERROR HANDLER
// =====================================================

app.use((error, req, res, next) => {

    console.error(
        "TEXORA SERVER ERROR:",
        error
    );


    if (res.headersSent) {

        return next(error);

    }


    res.status(500).json({

        success: false,

        message: "An unexpected server error occurred."

    });

});


// =====================================================
// 23. START TEXORA SERVER
// =====================================================

app.listen(PORT, () => {

    console.log("-----------------------------------");

    console.log(" TEXORA 2050 SMART BACKEND");

    console.log("-----------------------------------");

    console.log(
        ` Server: http://localhost:${PORT}`
    );

    console.log(" AI Image Generator: Ready");

    console.log(" Supabase Client: Initialized");

    console.log(" Order Management API: Ready");

    console.log(" Admin API: Supabase UUID Protected");

    console.log(
        " Admin UUID:",
        process.env.TEXORA_ADMIN_USER_ID
            ? "Configured"
            : "Not Configured"
    );

    console.log(
        " ETHER AI:",
        openai ? "Configured" : "Offline"
    );

    console.log(
        " Runway AI:",
        process.env.RUNWAYML_API_SECRET
            ? "Configured"
            : "Not Configured"
    );

    console.log("-----------------------------------");

});