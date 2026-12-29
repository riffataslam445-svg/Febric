/* =========================================================
   TEXORA 2050 — SMART FABRIC MARKETPLACE
   COMPLETE MARKETPLACE + SMART TAILORING CONNECTION

   FEATURES:
   1. 500 Fabric Database
   2. 09 Fabric Categories
   3. Fabric Image Connection
   4. Category Filtering
   5. Search System
   6. Price Filtering
   7. Quality Filtering
   8. Price Sorting
   9. Wishlist
   10. Shopping Cart
   11. Meter Calculator
   12. Estimated Suit Calculator
   13. Fabric Preview
   14. Marketplace to Tailoring Transfer
========================================================= */

(() => {

    "use strict";


    // =====================================================
    // 01. FABRIC DATABASE
    // =====================================================

    const fabricCategories = [

        {
            category: "lawn",
            code: "LW",
            basePrice: 1200,
            quality: "premium",

            names: [
                "Premium Lawn", "Floral Lawn", "Printed Lawn",
                "Digital Lawn", "Embroidered Lawn",
                "Summer Lawn", "Luxury Lawn"
            ],

            variants: [
                "Noor", "Rose Garden", "Lavender", "Royal",
                "Pearl", "Blossom", "Crystal", "Imperial"
            ]
        },

        {
            category: "silk",
            code: "SK",
            basePrice: 3200,
            quality: "luxury",

            names: [
                "Royal Silk", "Pure Silk", "Soft Silk",
                "Digital Silk", "Printed Silk",
                "Luxury Silk", "Designer Silk"
            ],

            variants: [
                "Celestial", "Midnight", "Golden", "Imperial",
                "Majestic", "Velvet Touch", "Royal Heritage",
                "Pearl Shine"
            ]
        },

        {
            category: "chiffon",
            code: "CH",
            basePrice: 1800,
            quality: "premium",

            names: [
                "Premium Chiffon", "Soft Chiffon",
                "Printed Chiffon", "Embroidered Chiffon",
                "Digital Chiffon", "Luxury Chiffon",
                "Wedding Chiffon"
            ],

            variants: [
                "Pearl Mist", "Crystal", "Rose", "Elegant",
                "Dream", "Royal", "Blossom", "Starlight"
            ]
        },

        {
            category: "cotton",
            code: "CT",
            basePrice: 900,
            quality: "everyday",

            names: [
                "Pure Cotton", "Premium Cotton",
                "Printed Cotton", "Soft Cotton",
                "Digital Cotton", "Summer Cotton",
                "Designer Cotton"
            ],

            variants: [
                "Classic", "Comfort", "Breeze", "Natural",
                "Fresh", "Pearl", "Essential", "Pure Touch"
            ]
        },

        {
            category: "bridal",
            code: "BR",
            basePrice: 5500,
            quality: "bridal",

            names: [
                "Red Bridal Lehenga", "Golden Bridal Pishwas",
                "Ivory Embroidered Suit", "Royal Zardozi Lehenga",
                "Bridal Sharara Suit", "Luxury Wedding Maxi",
                "Designer Bridal Dress"
            ],

            variants: [
                "Ruby Red", "Royal Gold", "Pearl White",
                "Deep Maroon", "Champagne", "Rose Gold",
                "Emerald Green", "Antique Gold"
            ]
        },

        {
            category: "organza",
            code: "OR",
            basePrice: 2500,
            quality: "luxury",

            names: [
                "Pure Organza", "Embroidered Organza",
                "Printed Organza", "Digital Organza",
                "Soft Organza", "Luxury Organza",
                "Wedding Organza"
            ],

            variants: [
                "Crystal", "Pearl", "Rose", "Golden",
                "Dream", "Royal", "Starlight", "Imperial"
            ]
        },

        {
            category: "velvet",
            code: "VL",
            basePrice: 3500,
            quality: "luxury",

            names: [
                "Royal Velvet", "Premium Velvet",
                "Soft Velvet", "Embroidered Velvet",
                "Printed Velvet", "Winter Velvet",
                "Designer Velvet"
            ],

            variants: [
                "Midnight", "Imperial", "Royal Touch",
                "Golden", "Majestic", "Pearl",
                "Luxury", "Heritage"
            ]
        },

        {
            category: "linen",
            code: "LN",
            basePrice: 1600,
            quality: "premium",

            names: [
                "Pure Linen", "Premium Linen",
                "Printed Linen", "Soft Linen",
                "Summer Linen", "Designer Linen",
                "Natural Linen"
            ],

            variants: [
                "Natural", "Breeze", "Classic", "Earth",
                "Pearl", "Essential", "Fresh", "Comfort"
            ]
        },

        {
            category: "khaddar",
            code: "KH",
            basePrice: 1300,
            quality: "everyday",

            names: [
                "Premium Khaddar", "Winter Khaddar",
                "Printed Khaddar", "Soft Khaddar",
                "Designer Khaddar", "Classic Khaddar",
                "Warm Khaddar"
            ],

            variants: [
                "Winter Bloom", "Classic", "Royal",
                "Natural", "Heritage", "Comfort",
                "Warm Touch", "Imperial"
            ]
        }

    ];


    // =====================================================
    // 02. IMAGE CONNECTION SYSTEM
    // =====================================================

    function getFabricImage(category, imageNumber) {

        const number = String(imageNumber).padStart(2, "0");

        const imagePaths = {

            lawn:
                `../images/Texora_2050_Design_${number}.png`,

            silk:
                `../images/Silk_Design_${number}.png`,

            chiffon:
                `../images/Chiffon_Design_${number}_HD.png`,

            cotton:
                `../images/Cotton_Design_${number}_HD.png`,

            bridal:
                `../images/Bridal_Design_${number}_HD.png`

        };

        if (imagePaths[category]) {
            return imagePaths[category];
        }

        return `../images/fabrics/${category}/${category}-${number}.jpg`;

    }


    // =====================================================
    // 03. GENERATE 500 FABRICS
    // =====================================================

    const fabrics = [];

    const fabricBadges = [

        "NEW ARRIVAL",
        "PREMIUM",
        "BESTSELLER",
        "SIGNATURE",
        "EXCLUSIVE",
        "LUXURY",
        "POPULAR",
        "COLLECTION"

    ];

    let fabricID = 101;

    fabricCategories.forEach((categoryData, categoryIndex) => {

        const totalProducts =
            categoryIndex < 5 ? 56 : 55;

        for (let i = 0; i < totalProducts; i++) {

            const variant =
                categoryData.variants[
                    Math.floor(i / categoryData.names.length)
                ];

            const fabricName =
                categoryData.names[
                    i % categoryData.names.length
                ];

            const imageNumber = i + 1;

            const fabric = {

                id: fabricID,

                name: `${variant} ${fabricName}`,

                category: categoryData.category,

                price:
                    categoryData.basePrice + ((i % 8) * 150),

                stock:
                    25 + ((i * 17 + categoryIndex * 13) % 156),

                badge:
                    fabricBadges[i % fabricBadges.length],

                description:
                    `${variant} ${fabricName} from TEXORA exclusive textile collection.`,

                image:
                    getFabricImage(categoryData.category, imageNumber),

                quality:
                    categoryData.quality,

                bundleID:
                    `TXR-${categoryData.code}-${String(fabricID).padStart(4, "0")}`

            };

            fabrics.push(fabric);

            fabricID++;

        }

    });

    console.log("TEXORA FABRICS:", fabrics.length);

// =====================================================
// TEXORA 2050 — SINGLE SHARED INVENTORY SYSTEM
// Marketplace + Shopkeeper Dashboard
// =====================================================

const INVENTORY_KEY = "texoraInventory";

function loadSharedInventory() {
    try {
        const inventory = JSON.parse(
            localStorage.getItem(INVENTORY_KEY) || "[]"
        );

        return Array.isArray(inventory) ? inventory : [];

    } catch (error) {
        console.error("INVENTORY LOAD ERROR:", error);
        return [];
    }
}


function saveSharedInventory(inventory) {
    try {
        localStorage.setItem(
            INVENTORY_KEY,
            JSON.stringify(inventory)
        );

        return true;

    } catch (error) {
        console.error("INVENTORY SAVE ERROR:", error);
        return false;
    }
}


function syncMarketplaceInventory() {

    const inventory = loadSharedInventory();

    fabrics.forEach(fabric => {

        const record = inventory.find(item =>
            item.bundleID === fabric.bundleID ||
            String(item.numericId ?? item.id) === String(fabric.id)
        );

        if (record) {

            fabric.stock = Math.max(
                0,
                Number(record.stock ?? fabric.stock)
            );

            if (Number.isFinite(Number(record.price))) {
                fabric.price = Number(record.price);
            }

            record.id = fabric.bundleID;
            record.numericId = fabric.id;
            record.bundleID = fabric.bundleID;
            record.name = fabric.name;
            record.category = fabric.category;
            record.image = fabric.image;
            record.quality = fabric.quality;
            record.badge = fabric.badge;

        } else {

            inventory.push({

                id: fabric.bundleID,
                numericId: fabric.id,
                bundleID: fabric.bundleID,

                name: fabric.name,
                category: fabric.category,

                price: fabric.price,
                stock: fabric.stock,

                quality: fabric.quality,
                image: fabric.image,
                badge: fabric.badge,

                description: fabric.description,

                updatedAt: new Date().toISOString()

            });

        }

    });

    saveSharedInventory(inventory);

    console.log(
        "TEXORA INVENTORY CONNECTED:",
        inventory.length
    );
}


// Initial synchronization
syncMarketplaceInventory();


// =====================================================
// LIVE INVENTORY UPDATE
// =====================================================

window.addEventListener("storage", function(event) {

    if (event.key !== INVENTORY_KEY) {
        return;
    }

    const inventory = loadSharedInventory();

    fabrics.forEach(fabric => {

        const record = inventory.find(item =>
            item.bundleID === fabric.bundleID ||
            String(item.numericId ?? item.id) === String(fabric.id)
        );

        if (!record) return;

        fabric.stock = Math.max(
            0,
            Number(record.stock ?? 0)
        );

        if (Number.isFinite(Number(record.price))) {
            fabric.price = Number(record.price);
        }

    });

    renderFabrics();

    console.log("TEXORA LIVE INVENTORY UPDATED");

});
    // =====================================================
    // 04. HTML ELEMENTS
    // =====================================================

    const fabricGrid =
        document.getElementById("fabricGrid");

    const filterButtons =
        document.querySelectorAll(".filter-btn");

    const searchInput =
        document.getElementById("fabricSearch");

    const priceFilter =
        document.getElementById("priceFilter");

    const sortSelect =
        document.getElementById("sortFabrics");

    const productCount =
        document.getElementById("productCount");

    const cartCountElement =
        document.getElementById("cart-count");


    let activeCategory = "all";

    let selectedFabric = null;

    let cart = [];

    let wishlist = [];


    // =====================================================
    // 05. LOAD LOCAL STORAGE
    // =====================================================

    try {

        cart =
            JSON.parse(localStorage.getItem("texoraCart")) || [];

        wishlist =
            JSON.parse(localStorage.getItem("texoraWishlist")) || [];

        if (!Array.isArray(cart)) cart = [];

        if (!Array.isArray(wishlist)) wishlist = [];

    } catch (error) {

        console.error("TEXORA STORAGE ERROR:", error);

        cart = [];

        wishlist = [];

    }


    // =====================================================
    // 06. ENVIRONMENT SYSTEM
    // =====================================================

    const environmentData = {

        all: "Fabric Universe",

        lawn: "Summer Garden",

        silk: "Luxury Silk Studio",

        chiffon: "Soft Chiffon Gallery",

        cotton: "Natural Cotton Studio",

        bridal: "Royal Bridal Palace",

        organza: "Crystal Organza Gallery",

        velvet: "Velvet Luxury Lounge",

        linen: "Natural Linen Studio",

        khaddar: "Winter Textile Lounge"

    };


    function changeFabricEnvironment(category) {

        const environment =
            environmentData[category] || environmentData.all;

        document.body.dataset.fabricEnvironment = category;

        const toolbarTitle =
            document.querySelector(".marketplace-toolbar h2");

        const toolbarLabel =
            document.querySelector(".toolbar-label");

        if (toolbarTitle) {

            toolbarTitle.textContent = environment;

        }

        if (toolbarLabel) {

            toolbarLabel.textContent =
                "TEXORA / " + category.toUpperCase() + " COLLECTION";

        }

        console.log("ACTIVE ENVIRONMENT:", environment);

    }


    // =====================================================
    // 07. FILTER FABRICS
    // =====================================================

    function getFilteredFabrics() {

        let filtered = [...fabrics];


        // CATEGORY

        if (activeCategory !== "all") {

            filtered = filtered.filter(fabric =>
                fabric.category === activeCategory
            );

        }


        // SEARCH

        const searchTerm = searchInput
            ? searchInput.value.toLowerCase().trim()
            : "";

        if (searchTerm) {

            filtered = filtered.filter(fabric => {

                return (

                    fabric.name.toLowerCase().includes(searchTerm) ||

                    fabric.category.toLowerCase().includes(searchTerm) ||

                    fabric.description.toLowerCase().includes(searchTerm) ||

                    fabric.bundleID.toLowerCase().includes(searchTerm)

                );

            });

        }


        // PRICE

        if (priceFilter) {

            if (priceFilter.value === "low") {

                filtered = filtered.filter(fabric =>
                    fabric.price < 1000
                );

            }

            if (priceFilter.value === "medium") {

                filtered = filtered.filter(fabric =>
                    fabric.price >= 1000 &&
                    fabric.price <= 3000
                );

            }

            if (priceFilter.value === "high") {

                filtered = filtered.filter(fabric =>
                    fabric.price > 3000
                );

            }

        }


        // QUALITY

        const selectedQuality = Array.from(

            document.querySelectorAll(
                ".marketplace-sidebar input[type='checkbox']:checked"
            )

        ).map(input => input.value);

        if (selectedQuality.length) {

            filtered = filtered.filter(fabric =>
                selectedQuality.includes(fabric.quality)
            );

        }


        // SORTING

        if (sortSelect && sortSelect.value === "low") {

            filtered.sort((a, b) => a.price - b.price);

        }

        if (sortSelect && sortSelect.value === "high") {

            filtered.sort((a, b) => b.price - a.price);

        }

        return filtered;

    }


    // =====================================================
    // 08. RENDER FABRICS
    // =====================================================

    function renderFabrics() {

        if (!fabricGrid) return;

        const filtered = getFilteredFabrics();

        if (productCount) {

            productCount.textContent =
                `${filtered.length} Fabrics Found`;

        }

        if (!filtered.length) {

            fabricGrid.innerHTML = `

                <div class="no-fabrics">

                    <i class="fa-solid fa-magnifying-glass"></i>

                    <h3>No Fabrics Found</h3>

                    <p>Try another category or search keyword.</p>

                </div>

            `;

            return;

        }


        fabricGrid.innerHTML = filtered.map(fabric => {

            const isWishlisted =
                wishlist.includes(fabric.id);

            return `

                <article class="fabric-card">

                    <div class="fabric-image">

                        <img
                            src="${fabric.image}"
                            alt="${fabric.name}"
                            data-fabric-id="${fabric.id}"
                            data-category="${fabric.category}"
                            loading="lazy"
                        >

                        <span class="fabric-badge">
                            ${fabric.badge}
                        </span>

                        <button
                            class="wishlist-btn ${isWishlisted ? "wish-active" : ""}"
                            data-wishlist-id="${fabric.id}"
                            aria-label="Toggle wishlist"
                            type="button"
                        >

                            <i class="${isWishlisted ? "fa-solid" : "fa-regular"} fa-heart"></i>

                        </button>

                    </div>


                    <div class="fabric-details">

                        <span class="fabric-code">
                            ${fabric.bundleID}
                        </span>

                        <h3>${fabric.name}</h3>

                        <p>${fabric.description}</p>


                        <div class="fabric-price">

                            <strong>
                                Rs. ${fabric.price.toLocaleString("en-PK")}
                            </strong>

                            <span>/ meter</span>

                        </div>


                        <div class="fabric-stock">

                            <i class="fa-solid fa-cubes-stacked"></i>

                            ${fabric.stock} meters available

                        </div>


                        <button
                            class="select-fabric-btn"
                            data-select-id="${fabric.id}"
                            type="button"
                        >

                            Select Fabric

                            <i class="fa-solid fa-arrow-right"></i>

                        </button>

                    </div>

                </article>

            `;

        }).join("");


        // IMAGE ERROR HANDLING

        fabricGrid.querySelectorAll(".fabric-image img").forEach(img => {

            img.addEventListener("error", function() {

                this.classList.add("image-missing");

                this.alt =
                    "Image missing: " + this.dataset.category;

                console.error("IMAGE NOT FOUND:", this.src);

            }, { once: true });

        });

    }


    // =====================================================
    // 09. CATEGORY BUTTON EVENTS
    // =====================================================

    filterButtons.forEach(button => {

        button.addEventListener("click", function() {

            activeCategory =
                (this.dataset.category || "all").toLowerCase();

            filterButtons.forEach(btn => {

                btn.classList.remove("active");

            });

            this.classList.add("active");

            changeFabricEnvironment(activeCategory);

            renderFabrics();

            console.log("SELECTED CATEGORY:", activeCategory);

        });

    });


    // =====================================================
    // 10. SEARCH AND FILTER EVENTS
    // =====================================================

    if (searchInput) {

        searchInput.addEventListener("input", renderFabrics);

    }

    if (priceFilter) {

        priceFilter.addEventListener("change", renderFabrics);

    }

    if (sortSelect) {

        sortSelect.addEventListener("change", renderFabrics);

    }

    document.querySelectorAll(
        ".marketplace-sidebar input[type='checkbox']"
    ).forEach(input => {

        input.addEventListener("change", renderFabrics);

    });


    // =====================================================
    // 11. UPDATE CART COUNT
    // =====================================================

    function updateCartCount() {

        const totalItems = cart.reduce(

            (total, item) =>
                total + Number(item.meters || 0),

            0

        );

        if (cartCountElement) {

            cartCountElement.textContent = totalItems;

        }

        document.querySelectorAll(
            "#cart-count, .cart-count, [data-cart-count]"
        ).forEach(badge => {

            badge.textContent = totalItems;

        });

        localStorage.setItem(
            "texoraCart",
            JSON.stringify(cart)
        );

    }


    // =====================================================
    // 12. CREATE METER CALCULATOR MODAL
    // =====================================================

    function createMeterModal() {

        if (document.getElementById("texoraMeterModal")) return;

        const modal = document.createElement("div");

        modal.id = "texoraMeterModal";

        modal.style.display = "none";

        modal.innerHTML = `

            <div class="texora-modal-overlay">

                <div class="texora-modal-box">

                    <button
                        class="texora-modal-close"
                        type="button"
                        aria-label="Close calculator"
                    >
                        &times;
                    </button>


                    <span class="texora-modal-tag">
                        TEXORA SMART TAILORING
                    </span>


                    <h2>Fabric Quantity Calculator</h2>


                    <div class="texora-fabric-preview">

                        <img
                            id="texoraPreviewImage"
                            src=""
                            alt="Selected fabric preview"
                        >

                        <div>

                            <strong id="selectedFabricName">
                                Selected Fabric
                            </strong>

                            <span id="texoraPreviewCategory">
                                FABRIC COLLECTION
                            </span>

                            <span id="texoraPreviewCode">
                                TXR-BUNDLE
                            </span>

                        </div>

                    </div>


                    <div class="texora-meter-field">

                        <label for="texoraMeters">
                            Required Fabric (Meters)
                        </label>

                        <input
                            type="number"
                            id="texoraMeters"
                            min="0.5"
                            step="0.5"
                            value="4.5"
                        >

                    </div>


                    <div class="texora-calculator-result">

                        <div>

                            <span>Estimated Suits</span>

                            <strong id="estimatedSuits">1</strong>

                        </div>


                        <div>

                            <span>Fabric Price</span>

                            <strong id="fabricTotal">Rs. 0</strong>

                        </div>

                    </div>


                    <p class="texora-calculator-note">

                        Estimated calculation: 4.5 meters per suit.
                        Actual requirement may vary by design and size.

                    </p>


                    <button
                        id="texoraConfirmCart"
                        class="texora-confirm-btn"
                        type="button"
                    >

                        <i class="fa-solid fa-bag-shopping"></i>

                        Add to Shopping Cart

                    </button>


                    <button
                        id="texoraUseForTailoring"
                        class="texora-tailoring-btn"
                        type="button"
                    >

                        <i class="fa-solid fa-scissors"></i>

                        Use This Fabric for Tailoring

                        <i class="fa-solid fa-arrow-right"></i>

                    </button>


                    <div class="texora-modal-footer">

                        TEXORA 2050 / SMART FABRIC SYSTEM

                    </div>

                </div>

            </div>

        `;

        document.body.appendChild(modal);


        // MODAL CSS

        const style = document.createElement("style");

        style.id = "texoraMeterModalStyles";

        style.textContent = `

            #texoraMeterModal {
                position: fixed;
                inset: 0;
                z-index: 99999;
                display: none;
            }

            .texora-modal-overlay {
                position: absolute;
                inset: 0;
                background: rgba(20, 15, 30, 0.75);
                backdrop-filter: blur(12px);
                display: flex;
                align-items: center;
                justify-content: center;
                padding: 20px;
                overflow-y: auto;
            }

            .texora-modal-box {
                width: 100%;
                max-width: 490px;
                max-height: 94vh;
                overflow-y: auto;
                padding: 32px;
                position: relative;
                border-radius: 22px;
                background: #f8f5f0;
                color: #49334d;
                border: 1px solid #b89a65;
                box-shadow: 0 20px 70px rgba(0,0,0,.35);
            }

            .texora-modal-close {
                position: absolute;
                right: 18px;
                top: 12px;
                border: none;
                background: none;
                font-size: 30px;
                cursor: pointer;
                color: #49334d;
            }

            .texora-modal-tag {
                font-size: 11px;
                letter-spacing: 3px;
                color: #a48653;
                font-weight: 700;
            }

            .texora-modal-box h2 {
                margin: 15px 0;
                font-size: 25px;
                font-family: 'Playfair Display', serif;
            }

            .texora-fabric-preview {
                display: flex;
                align-items: center;
                gap: 15px;
                padding: 12px;
                background: #eee7df;
                border-radius: 13px;
                margin: 18px 0;
            }

            .texora-fabric-preview img {
                width: 85px;
                height: 100px;
                object-fit: cover;
                border-radius: 9px;
                background: #fff;
            }

            .texora-fabric-preview strong,
            .texora-fabric-preview span {
                display: block;
            }

            .texora-fabric-preview strong {
                font-size: 15px;
                margin-bottom: 8px;
            }

            .texora-fabric-preview span {
                font-size: 10px;
                margin-top: 5px;
                letter-spacing: 1px;
                color: #766b72;
            }

            .texora-meter-field {
                margin: 22px 0;
            }

            .texora-meter-field label {
                display: block;
                margin-bottom: 10px;
                font-weight: 600;
            }

            .texora-meter-field input {
                width: 100%;
                padding: 14px;
                border: 1px solid #c8b99e;
                border-radius: 10px;
                font-size: 18px;
                background: white;
                color: #49334d;
                box-sizing: border-box;
            }

            .texora-calculator-result {
                display: grid;
                grid-template-columns: 1fr 1fr;
                gap: 12px;
                margin: 20px 0;
            }

            .texora-calculator-result div {
                padding: 17px;
                border-radius: 12px;
                background: #eee7df;
            }

            .texora-calculator-result span {
                display: block;
                font-size: 12px;
            }

            .texora-calculator-result strong {
                display: block;
                margin-top: 8px;
                font-size: 20px;
            }

            .texora-calculator-note {
                font-size: 12px;
                line-height: 1.6;
                color: #766b72;
            }

            .texora-confirm-btn,
            .texora-tailoring-btn {
                width: 100%;
                padding: 15px;
                margin-top: 12px;
                border-radius: 10px;
                font-weight: 700;
                cursor: pointer;
                transition: .3s ease;
                display: flex;
                align-items: center;
                justify-content: center;
                gap: 10px;
            }

            .texora-confirm-btn {
                border: none;
                background: #49334d;
                color: white;
            }

            .texora-confirm-btn:hover {
                background: #76527d;
                transform: translateY(-2px);
            }

            .texora-tailoring-btn {
                border: 1px solid #b89a65;
                background: linear-gradient(135deg, #b89a65, #e5d2a8);
                color: #49334d;
            }

            .texora-tailoring-btn:hover {
                transform: translateY(-2px);
                box-shadow: 0 8px 22px rgba(184,154,101,.3);
            }

            .texora-modal-footer {
                text-align: center;
                font-size: 9px;
                letter-spacing: 2px;
                margin-top: 20px;
                color: #a48653;
            }

            @media(max-width:480px) {

                .texora-modal-box {
                    padding: 25px 18px;
                }

                .texora-modal-box h2 {
                    font-size: 21px;
                }

            }

        `;

        document.head.appendChild(style);


        // CLOSE BUTTON

        modal.querySelector(".texora-modal-close")
            .addEventListener("click", closeMeterModal);


        // OUTSIDE CLICK

        modal.querySelector(".texora-modal-overlay")
            .addEventListener("click", function(event) {

                if (event.target === this) {

                    closeMeterModal();

                }

            });


        // QUANTITY INPUT

        modal.querySelector("#texoraMeters")
            .addEventListener("input", updateTotal);


        // CART BUTTON

        modal.querySelector("#texoraConfirmCart")
            .addEventListener("click", addToCart);


        // TAILORING BUTTON

        modal.querySelector("#texoraUseForTailoring")
            .addEventListener("click", sendFabricToTailoring);

    }


    // =====================================================
    // 13. OPEN METER CALCULATOR
    // =====================================================

    function openMeterModal(fabric) {

        selectedFabric = fabric;

        createMeterModal();

        const modal =
            document.getElementById("texoraMeterModal");

        modal.style.display = "block";


        document.getElementById("selectedFabricName")
            .textContent = fabric.name;


        document.getElementById("texoraPreviewImage")
            .src = fabric.image;


        document.getElementById("texoraPreviewCategory")
            .textContent = fabric.category.toUpperCase();


        document.getElementById("texoraPreviewCode")
            .textContent = fabric.bundleID;


        document.getElementById("texoraMeters")
            .value = 4.5;


        updateTotal();

    }


    // =====================================================
    // 14. SMART PRICE AND SUIT CALCULATOR
    // =====================================================

    function updateTotal() {

        if (!selectedFabric) return;

        const meterInput =
            document.getElementById("texoraMeters");

        if (!meterInput) return;

        const meters = Number(meterInput.value);

        const validMeters =
            Number.isFinite(meters) && meters >= 0;

        const totalPrice = validMeters
            ? meters * selectedFabric.price
            : 0;

        const suits = validMeters
            ? Math.floor(meters / 4.5)
            : 0;


        document.getElementById("estimatedSuits")
            .textContent = suits;


        document.getElementById("fabricTotal")
            .textContent =
                "Rs. " + totalPrice.toLocaleString("en-PK");

    }


function getValidMeters() {

    const meterInput =
        document.getElementById("texoraMeters");

    if (!meterInput || !selectedFabric) {
        return null;
    }

    // Always check the latest shared stock.
    const inventory = loadSharedInventory();

    const latestRecord = inventory.find(item =>
        item.bundleID === selectedFabric.bundleID ||
        String(item.id) === String(selectedFabric.id)
    );

    if (latestRecord) {

        selectedFabric.stock = Math.max(
            0,
            Number(latestRecord.stock ?? 0)
        );

    }

    const meters = Number(meterInput.value);

    if (!Number.isFinite(meters) || meters < 0.5) {

        alert("Please enter at least 0.5 meters.");
        meterInput.focus();

        return null;
    }

    if (meters > selectedFabric.stock) {

        alert(
            "Sorry! Only " +
            selectedFabric.stock +
            " meters are currently available."
        );

        meterInput.focus();

        return null;
    }

    return meters;
}


    // =====================================================
    // 16. ADD FABRIC TO SHOPPING CART
    // =====================================================

    function addToCart() {

        if (!selectedFabric) return;

        const meters = getValidMeters();

        if (meters === null) return;


        const existingItem = cart.find(
            item => item.id === selectedFabric.id
        );


        if (existingItem) {

            if (
                Number(existingItem.meters) + meters >
                selectedFabric.stock
            ) {

                alert("Requested quantity exceeds available stock.");

                return;

            }

            existingItem.meters =
                Number(existingItem.meters) + meters;

        } else {

            cart.push({

                id: selectedFabric.id,

                name: selectedFabric.name,

                category: selectedFabric.category,

                price: selectedFabric.price,

                meters: meters,

                quantity: 1,

                image: selectedFabric.image,

                bundleID: selectedFabric.bundleID,

                quality: selectedFabric.quality

            });

        }


        updateCartCount();

        const fabricName = selectedFabric.name;

        closeMeterModal();

        alert(
            fabricName +
            " successfully added to your shopping cart!"
        );

    }


    // =====================================================
    // 17. MARKETPLACE TO TAILORING TRANSFER
    // =====================================================

    function sendFabricToTailoring() {

        if (!selectedFabric) {

            alert("Please select a fabric first.");

            return;

        }


        const meters = getValidMeters();

        if (meters === null) return;


        // COMPLETE SELECTED FABRIC DATA

        const tailoringFabric = {

            id: selectedFabric.id,

            name: selectedFabric.name,

            category: selectedFabric.category,

            image: selectedFabric.image,

            price: selectedFabric.price,

            stock: selectedFabric.stock,

            meters: meters,

            bundleID: selectedFabric.bundleID,

            quality: selectedFabric.quality,

            description: selectedFabric.description,

            selectedAt: new Date().toISOString()

        };


        try {

            localStorage.setItem(
                "texoraSelectedFabric",
                JSON.stringify(tailoringFabric)
            );

            console.log(
                "TEXORA FABRIC TRANSFERRED:",
                tailoringFabric
            );


            // OPEN TAILORING STUDIO

            window.location.href = "tailoring.html";

        } catch (error) {

            console.error(
                "FABRIC TRANSFER ERROR:",
                error
            );

            alert(
                "Unable to transfer fabric. Please check browser storage."
            );

        }

    }


    // =====================================================
    // 18. CLOSE METER MODAL
    // =====================================================

    function closeMeterModal() {

        const modal =
            document.getElementById("texoraMeterModal");

        if (modal) {

            modal.style.display = "none";

        }

    }


    // =====================================================
    // 19. FABRIC CARD EVENTS
    // =====================================================

    if (fabricGrid) {

        fabricGrid.addEventListener("click", function(event) {


            // SELECT FABRIC

            const selectButton =
                event.target.closest("[data-select-id]");

            if (selectButton) {

                const id =
                    Number(selectButton.dataset.selectId);

                const fabric = fabrics.find(
                    item => item.id === id
                );

                if (fabric) {

                    openMeterModal(fabric);

                }

                return;

            }


            // WISHLIST

            const wishlistButton =
                event.target.closest("[data-wishlist-id]");

            if (wishlistButton) {

                const id =
                    Number(wishlistButton.dataset.wishlistId);

                const index = wishlist.indexOf(id);


                if (index === -1) {

                    wishlist.push(id);

                } else {

                    wishlist.splice(index, 1);

                }


                localStorage.setItem(
                    "texoraWishlist",
                    JSON.stringify(wishlist)
                );

                renderFabrics();

            }

        });

    }


    // =====================================================
    // 20. KEYBOARD SUPPORT
    // =====================================================

    document.addEventListener("keydown", function(event) {

        if (event.key === "Escape") {

            closeMeterModal();

        }

    });


    // =====================================================
    // 21. INITIALIZE TEXORA 2050
    // =====================================================

    createMeterModal();

    updateCartCount();

    changeFabricEnvironment("all");

    renderFabrics();


    console.log(
        "TEXORA 2050 — Smart Fabric Marketplace Activated"
    );

    console.log(
        "Total Fabrics:",
        fabrics.length
    );

    console.log(
        "Marketplace to Tailoring Transfer: READY"
    );


    // =====================================================
    // END OF TEXORA 2050 MARKETPLACE ENGINE
    // =====================================================

})();