
/* =========================================================
   TEXORA 2050 — TAILORING INTELLIGENCE SYSTEM
   MARKETPLACE CONNECTION
   INVENTORY MANAGEMENT
   FABRIC CALCULATOR
   ORDER MANAGEMENT
   PRODUCTION TRACKING
   3D FACTORY CONNECTION
========================================================= */

(() => {
    "use strict";

    /* =========================================
       01. CONFIGURATION
    ========================================= */

    const CONFIG = {
        ORDERS_KEY: "texoraTailoringRequests",
        ACTIVE_KEY: "texoraActiveTailoringRequest",
        SELECTED_FABRIC_KEY: "texoraSelectedFabric",
        INVENTORY_KEY: "texoraInventory",

        SUIT_METERS: 4.5,
        MAX_METERS: 10000
    };

    const STAGES = [
        {
            name: "Request Received",
            description: "Your tailoring request has been received.",
            icon: "fa-clipboard-check"
        },
        {
            name: "Fabric Verification",
            description: "Fabric quantity and quality are being verified.",
            icon: "fa-magnifying-glass"
        },
        {
            name: "Fabric Cutting",
            description: "Your fabric is being prepared and cut.",
            icon: "fa-scissors"
        },
        {
            name: "Stitching",
            description: "Your selected design is being stitched.",
            icon: "fa-shirt"
        },
        {
            name: "Quality Check",
            description: "Your outfit is undergoing its final inspection.",
            icon: "fa-shield-halved"
        },
        {
            name: "Delivery",
            description: "Your completed outfit is ready for delivery.",
            icon: "fa-truck-fast"
        }
    ];

    const $ = id => document.getElementById(id);

    let currentOrder = null;
    let selectedMarketplaceFabric = null;
    let notificationTimer = null;
    let isSubmitting = false;

    /* =========================================
       02. SAFE STORAGE
    ========================================= */

    function readStorage(key, fallback = null) {

        try {

            const value = localStorage.getItem(key);

            return value === null
                ? fallback
                : JSON.parse(value);

        } catch (error) {

            console.error(
                "TEXORA STORAGE READ ERROR:",
                key,
                error
            );

            return fallback;
        }
    }

    function writeStorage(key, value) {

        try {

            localStorage.setItem(
                key,
                JSON.stringify(value)
            );

            return true;

        } catch (error) {

            console.error(
                "TEXORA STORAGE WRITE ERROR:",
                error
            );

            return false;
        }
    }

    function getOrders() {

        const orders = readStorage(
            CONFIG.ORDERS_KEY,
            []
        );

        return Array.isArray(orders)
            ? orders
            : [];
    }

    function saveOrders(orders) {

        return writeStorage(
            CONFIG.ORDERS_KEY,
            orders
        );
    }

    function getInventory() {

        const inventory = readStorage(
            CONFIG.INVENTORY_KEY,
            []
        );

        return Array.isArray(inventory)
            ? inventory
            : [];
    }

    function getActiveOrder() {

        try {

            const activeID = localStorage.getItem(
                CONFIG.ACTIVE_KEY
            );

            if (!activeID) return null;

            return getOrders().find(
                order => order.id === activeID
            ) || null;

        } catch (error) {

            console.error(error);

            return null;
        }
    }

    function saveActiveOrder(order) {

        try {

            localStorage.setItem(
                CONFIG.ACTIVE_KEY,
                order.id
            );

            currentOrder = order;

            return true;

        } catch (error) {

            console.error(
                "ACTIVE ORDER ERROR:",
                error
            );

            return false;
        }
    }

    /* =========================================
       03. NOTIFICATION SYSTEM
    ========================================= */

    function showMessage(message, type = "success") {

        let box = $("tailoringNotification");

        if (!box) {

            box = document.createElement("div");

            box.id = "tailoringNotification";

            box.className =
                "tailoring-notification";

            document.body.appendChild(box);
        }

        box.textContent = message;

        box.classList.remove(
            "success",
            "error",
            "show"
        );

        box.classList.add(type);

        requestAnimationFrame(() => {

            box.classList.add("show");
        });

        clearTimeout(notificationTimer);

        notificationTimer = setTimeout(() => {

            box.classList.remove("show");

        }, 4500);
    }

    /* =========================================
       04. MARKETPLACE INVENTORY MATCHING
    ========================================= */

    function findInventoryIndex(inventory, fabric) {

        if (!fabric || !Array.isArray(inventory)) {
            return -1;
        }

        return inventory.findIndex(item => {

            if (!item) return false;

            const bundleMatches =
                fabric.bundleID &&
                (
                    String(item.bundleID) ===
                        String(fabric.bundleID) ||

                    String(item.id) ===
                        String(fabric.bundleID)
                );

            const numericMatches =
                fabric.id !== undefined &&
                (
                    String(item.numericId) ===
                        String(fabric.id) ||

                    String(item.id) ===
                        String(fabric.id)
                );

            return Boolean(
                bundleMatches || numericMatches
            );
        });
    }

    function getCategoryValue(category) {

        const value = String(
            category || ""
        ).toLowerCase();

        const categories = [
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

        return categories.find(
            item => value.includes(item)
        ) || "";
    }

    /* =========================================
       05. SELECTED MARKETPLACE FABRIC PANEL
    ========================================= */

    function createSelectedFabricPanel() {

        if ($("marketplaceFabricPanel")) {
            return;
        }

        const categoryField = $("fabricCategory");

        if (!categoryField) return;

        const panel = document.createElement("section");

        panel.id = "marketplaceFabricPanel";

        panel.className =
            "marketplace-fabric-panel";

        panel.hidden = true;

        panel.innerHTML = `
            <div class="marketplace-fabric-image-wrap">

                <img
                    id="marketplaceFabricImage"
                    src=""
                    alt="Selected marketplace fabric"
                >

            </div>

            <div class="marketplace-fabric-details">

                <span class="marketplace-fabric-label">
                    MARKETPLACE SELECTED FABRIC
                </span>

                <h3 id="marketplaceFabricName">
                    Selected Fabric
                </h3>

                <p id="marketplaceFabricCategory"></p>

                <p id="marketplaceFabricBundle"></p>

                <p id="marketplaceFabricMeters"></p>

                <p id="marketplaceFabricStock"></p>

                <button
                    type="button"
                    id="removeMarketplaceFabric"
                    class="remove-marketplace-fabric"
                >
                    <i class="fa-solid fa-xmark"></i>
                    Remove Selected Fabric
                </button>

            </div>
        `;

        categoryField.parentElement.insertAdjacentElement(
            "beforebegin",
            panel
        );

        $("removeMarketplaceFabric").addEventListener(
            "click",
            removeMarketplaceFabric
        );
    }

    function renderSelectedFabricPanel() {

        const fabric = selectedMarketplaceFabric;

        if (!fabric) return;

        createSelectedFabricPanel();

        const panel = $("marketplaceFabricPanel");

        if (!panel) return;

        panel.hidden = false;

        const image = $("marketplaceFabricImage");

        if (image) {

            image.style.display = "";

            image.src =
                fabric.imageUrl ||
                fabric.image ||
                "";

            image.alt =
                fabric.name || "Selected TEXORA fabric";

            image.onerror = () => {

                image.style.display = "none";
            };
        }

        $("marketplaceFabricName").textContent =
            fabric.name || "Selected Fabric";

        $("marketplaceFabricCategory").textContent =
            "Category: " +
            (fabric.category || "Fabric");

        $("marketplaceFabricBundle").textContent =
            "Bundle ID: " +
            (fabric.bundleID || fabric.id || "N/A");

        $("marketplaceFabricMeters").textContent =
            "Selected Quantity: " +
            Number(fabric.meters || 0).toFixed(2) +
            " meters";

        const inventory = getInventory();

        const index = findInventoryIndex(
            inventory,
            fabric
        );

        $("marketplaceFabricStock").textContent =
            index >= 0
                ? "Available Stock: " +
                    Number(inventory[index].stock).toFixed(2) +
                    " meters"
                : "Inventory record not found";
    }

    function removeMarketplaceFabric() {

        try {

            localStorage.removeItem(
                CONFIG.SELECTED_FABRIC_KEY
            );

        } catch (error) {

            console.error(error);
        }

        selectedMarketplaceFabric = null;

        const panel = $("marketplaceFabricPanel");

        if (panel) {
            panel.hidden = true;
        }

        showMessage(
            "Marketplace fabric removed successfully."
        );
    }

    /* =========================================
       06. LOAD MARKETPLACE FABRIC
    ========================================= */

    function loadMarketplaceFabric() {

        const fabric = readStorage(
            CONFIG.SELECTED_FABRIC_KEY
        );

        if (
            !fabric ||
            typeof fabric !== "object" ||
            Array.isArray(fabric)
        ) {
            return;
        }

        selectedMarketplaceFabric = fabric;

        renderSelectedFabricPanel();

        const categoryValue = getCategoryValue(
            fabric.category
        );

        const categorySelect = $("fabricCategory");

        if (categorySelect && categoryValue) {

            const matchingOption = Array.from(
                categorySelect.options
            ).find(option => {

                return option.value.toLowerCase() ===
                    categoryValue;
            });

            if (matchingOption) {

                categorySelect.value =
                    matchingOption.value;

                categorySelect.dispatchEvent(
                    new Event("change", {
                        bubbles: true
                    })
                );
            }
        }

        const metersInput = $("fabricMeters");

        if (
            metersInput &&
            Number(fabric.meters) > 0
        ) {

            metersInput.value =
                Number(fabric.meters).toFixed(2);
        }

        calculateSuits(false);

        showMessage(
            "Marketplace fabric connected successfully."
        );

        console.log(
            "TEXORA SELECTED FABRIC:",
            fabric
        );
    }

    /* =========================================
       07. FABRIC CALCULATOR
    ========================================= */

    function calculateSuits(showErrors = true) {

        const metersInput = $("fabricMeters");

        if (!metersInput) return null;

        const meters = Number(
            metersInput.value
        );

        if (
            !Number.isFinite(meters) ||
            meters <= 0 ||
            meters > CONFIG.MAX_METERS
        ) {

            if (showErrors) {

                showMessage(
                    "Please enter a valid fabric quantity.",
                    "error"
                );
            }

            return null;
        }

        const suits = Math.floor(
            meters / CONFIG.SUIT_METERS
        );

        const used = Number(
            (suits * CONFIG.SUIT_METERS).toFixed(2)
        );

        const remaining = Number(
            (meters - used).toFixed(2)
        );

        if ($("estimatedSuits")) {

            $("estimatedSuits").textContent =
                suits;
        }

        if ($("availableMeters")) {

            $("availableMeters").textContent =
                meters.toFixed(2) + " m";
        }

        if ($("usedMeters")) {

            $("usedMeters").textContent =
                used.toFixed(2) + " m";
        }

        if ($("remainingMeters")) {

            $("remainingMeters").textContent =
                remaining.toFixed(2) + " m";
        }

        const result = $("tailoringResult");

        if (result) {

            result.classList.add("show");

            result.textContent =
                `${suits} complete suit(s) possible. ` +
                `${used.toFixed(2)} meters required. ` +
                `${remaining.toFixed(2)} meters remaining.`;
        }

        return {
            meters,
            suits,
            used,
            remaining
        };
    }

    function initializeCalculator() {

        const button = $("calculateTailoring");

        if (button) {

            button.addEventListener(
                "click",
                () => calculateSuits(true)
            );
        }

        const input = $("fabricMeters");

        if (input) {

            input.addEventListener(
                "input",
                () => calculateSuits(false)
            );
        }
    }

    /* =========================================
       08. MEASUREMENT VALIDATION
    ========================================= */

    function getInputValue(id) {

        const element = $(id);

        return element
            ? String(element.value || "").trim()
            : "";
    }

    function validateMeasurements() {

        const fields = [
            "chest",
            "waist",
            "shoulder",
            "sleeve",
            "length",
            "trouser"
        ];

        const measurements = {};

        for (const field of fields) {

            const value = getInputValue(field);

            const number = Number(value);

            if (
                !value ||
                !Number.isFinite(number) ||
                number <= 0 ||
                number > 500
            ) {

                return {
                    success: false,
                    message:
                        `Please enter a valid ${field} measurement.`
                };
            }

            measurements[field] = number;
        }

        return {
            success: true,
            measurements
        };
    }

    /* =========================================
       09. INVENTORY STOCK DEDUCTION
    ========================================= */

    function deductFabricStock(fabric, meters) {

        if (!fabric || !fabric.bundleID) {

            return {
                success: false,
                message:
                    "Marketplace fabric Bundle ID is missing."
            };
        }

        const inventory = getInventory();

        const index = findInventoryIndex(
            inventory,
            fabric
        );

        if (index === -1) {

            return {
                success: false,
                message:
                    "Selected fabric was not found in inventory. Please select it again."
            };
        }

        const item = inventory[index];

        const availableStock = Number(item.stock);

        if (
            !Number.isFinite(availableStock) ||
            availableStock < 0
        ) {

            return {
                success: false,
                message:
                    "Inventory stock information is invalid."
            };
        }

        if (meters > availableStock) {

            return {
                success: false,
                message:
                    `Insufficient stock. Only ${availableStock} meters available.`
            };
        }

        const updatedInventory = inventory.map(
            entry => ({ ...entry })
        );

        const remainingStock = Number(
            (availableStock - meters).toFixed(2)
        );

        updatedInventory[index].stock =
            remainingStock;

        updatedInventory[index].updatedAt =
            new Date().toISOString();

        if (!writeStorage(
            CONFIG.INVENTORY_KEY,
            updatedInventory
        )) {

            return {
                success: false,
                message:
                    "Inventory could not be updated."
            };
        }

        return {
            success: true,
            previousStock: availableStock,
            remainingStock,
            metersDeducted: meters,
            bundleID: fabric.bundleID
        };
    }

    /* =========================================
       10. PRODUCTION CONTROL PANEL
    ========================================= */

    function createProductionControls() {

        const dashboard =
            document.querySelector(
                "#productionTracking .production-dashboard"
            ) ||
            $("productionTracking");

        if (
            !dashboard ||
            $("productionManagerControls")
        ) {
            return;
        }

        const panel = document.createElement("section");

        panel.id = "productionManagerControls";

        panel.className =
            "production-manager-controls";

        panel.innerHTML = `
            <div class="production-log">

                <h3>
                    <i class="fa-solid fa-sliders"></i>
                    Production Stage Control
                </h3>

                <p>
                    Demo control: manually update the production stage.
                </p>

                <div class="production-manager-actions">

                    <select
                        id="productionStatusSelect"
                        aria-label="Select production stage"
                    >

                        ${STAGES.map((stage, index) => `
                            <option value="${index}">
                                ${index + 1}. ${stage.name}
                            </option>
                        `).join("")}

                    </select>

                    <button
                        type="button"
                        id="updateProductionStatus"
                    >
                        Update Production
                    </button>

                </div>

            </div>
        `;

        dashboard.appendChild(panel);

        $("updateProductionStatus").addEventListener(
            "click",
            () => {

                if (!currentOrder) {

                    showMessage(
                        "Submit a tailoring request first.",
                        "error"
                    );

                    return;
                }

                const selectedStage = Number(
                    $("productionStatusSelect").value
                );

                updateProductionStage(selectedStage);
            }
        );
    }

    /* =========================================
       11. ACTIVITY LOG
    ========================================= */

    function addActivity(message) {

        if (!currentOrder) return;

        if (!Array.isArray(currentOrder.activities)) {

            currentOrder.activities = [];
        }

        const activity = {
            message: String(message),
            time: new Date().toISOString()
        };

        currentOrder.activities.push(activity);

        const log = $("productionActivityLog");

        if (log) {

            const item = createActivityElement(activity);

            const empty = log.querySelector(
                ".production-empty"
            );

            if (empty) empty.remove();

            log.prepend(item);
        }
    }

    function createActivityElement(activity) {

        const item = document.createElement("li");

        const icon = document.createElement("i");

        icon.className =
            "fa-solid fa-circle-check";

        const text = document.createElement("span");

        const date = new Date(activity.time);

        text.textContent =
            `${date.toLocaleString()} — ${activity.message}`;

        item.append(icon, text);

        return item;
    }

    /* =========================================
       12. PRODUCTION TIMELINE
    ========================================= */

    function renderProduction(order) {

        if (!order) return;

        const stageIndex = Math.max(
            0,
            Math.min(
                Number(order.stage) || 0,
                STAGES.length - 1
            )
        );

        const stage = STAGES[stageIndex];

        if ($("productionCurrentStage")) {

            $("productionCurrentStage").textContent =
                stage.name;
        }

        if ($("productionStageDescription")) {

            $("productionStageDescription").textContent =
                stage.description;
        }

        const progress = Math.round(
            (stageIndex / (STAGES.length - 1)) * 100
        );

        if ($("productionProgressFill")) {

            $("productionProgressFill").style.width =
                progress + "%";
        }

        if ($("productionProgressText")) {

            $("productionProgressText").textContent =
                progress + "% Complete";
        }

        if ($("productionStageCount")) {

            $("productionStageCount").textContent =
                `Stage ${stageIndex + 1} of ${STAGES.length}`;
        }

        if ($("productionOrderID")) {

            $("productionOrderID").textContent =
                order.id;
        }

        if ($("productionFabric")) {

            $("productionFabric").textContent =
                order.fabric?.name ||
                order.category ||
                "Custom Fabric";
        }

        if ($("productionUpdated")) {

            const updatedDate = new Date(
                order.updatedAt
            );

            $("productionUpdated").textContent =
                updatedDate.toLocaleString();
        }

        renderTimeline(stageIndex);

        renderActivityLog(order);

        const selector = $("productionStatusSelect");

        if (selector) {

            selector.value = String(stageIndex);
        }
    }

    function renderTimeline(activeStage) {

        const timeline = $("productionTimeline");

        if (!timeline) return;

        const steps = timeline.querySelectorAll(
            ".timeline-step"
        );

        steps.forEach((step, index) => {

            step.classList.remove(
                "active",
                "completed",
                "waiting"
            );

            const status = step.querySelector(
                ".stage-status"
            );

            if (index < activeStage) {

                step.classList.add("completed");

                if (status) {
                    status.textContent = "Completed";
                }

            } else if (index === activeStage) {

                step.classList.add("active");

                if (status) {
                    status.textContent = "In Progress";
                }

            } else {

                step.classList.add("waiting");

                if (status) {
                    status.textContent = "Waiting";
                }
            }
        });
    }

    function renderActivityLog(order) {

        const log = $("productionActivityLog");

        if (!log) return;

        log.replaceChildren();

        const activities = Array.isArray(order.activities)
            ? order.activities
            : [];

        activities.slice().reverse().forEach(activity => {

            log.appendChild(
                createActivityElement(activity)
            );
        });

        if (!activities.length) {

            const empty = document.createElement("div");

            empty.className =
                "production-empty";

            empty.textContent =
                "Production activity will appear here.";

            log.appendChild(empty);
        }
    }

    /* =========================================
       13. SAVE PRODUCTION STAGE
    ========================================= */

    function updateProductionStage(stageIndex) {

        if (!currentOrder) return;

        if (
            !Number.isInteger(stageIndex) ||
            stageIndex < 0 ||
            stageIndex >= STAGES.length
        ) {

            showMessage(
                "Invalid production stage.",
                "error"
            );

            return;
        }

        if (stageIndex === Number(currentOrder.stage)) {

            showMessage(
                "This production stage is already selected."
            );

            return;
        }

        const previousStage = currentOrder.stage;

        currentOrder.stage = stageIndex;

        currentOrder.updatedAt =
            new Date().toISOString();

        addActivity(
            `${STAGES[stageIndex].name} — production status updated.`
        );

        const orders = getOrders();

        const index = orders.findIndex(
            order => order.id === currentOrder.id
        );

        if (index === -1) {

            currentOrder.stage = previousStage;

            showMessage(
                "Order record not found.",
                "error"
            );

            return;
        }

        orders[index] = currentOrder;

        if (!saveOrders(orders)) {

            currentOrder.stage = previousStage;

            showMessage(
                "Unable to save production update.",
                "error"
            );

            return;
        }

        saveActiveOrder(currentOrder);

        renderProduction(currentOrder);

        notifyProductionStage(stageIndex);

        showMessage(
            `${STAGES[stageIndex].name} updated successfully.`
        );
    }

    /* =========================================
       14. 3D FACTORY CONNECTION
    ========================================= */

    function notifyProductionStage(stageIndex) {

        document.dispatchEvent(
            new CustomEvent("texora:stagechange", {

                detail: {
                    index: stageIndex,
                    stageIndex,
                    stage: STAGES[stageIndex]
                }
            })
        );
    }

    /* =========================================
       15. ORDER CREATION
    ========================================= */

    function createTailoringOrder(data) {

        const now = new Date().toISOString();

        return {

            id:
                "TXR-TAILOR-" +
                Date.now() +
                "-" +
                Math.floor(Math.random() * 1000),

            category: data.category,

            design: data.design,

            meters: data.meters,

            suits: data.calculation.suits,

            usedMeters: data.calculation.used,

            remainingMeters: data.calculation.remaining,

            fabric: data.fabric,

            measurements: data.measurements,

            stitchingType: data.stitchingType,

            deliveryType: data.deliveryType,

            notes: data.notes,

            stage: 0,

            status: "Request Received",

            inventoryDeducted: false,

            inventoryDeduction: null,

            createdAt: now,

            updatedAt: now,

            activities: [
                {
                    message:
                        "Tailoring request received successfully.",
                    time: now
                }
            ]
        };
    }

    /* =========================================
       16. SUBMIT TAILORING REQUEST
    ========================================= */

    function submitTailoringRequest() {

        if (isSubmitting) return;

        isSubmitting = true;

        const button = $("submitTailoringOrder");

        const originalText = button
            ? button.innerHTML
            : "";

        if (button) {

            button.disabled = true;

            button.textContent =
                "SUBMITTING ORDER...";
        }

        let originalInventory = null;

        let inventoryChanged = false;

        let orderSaved = false;

        let previousActiveID = null;

        try {

            const category = getInputValue(
                "fabricCategory"
            );

            const design = getInputValue(
                "fabricDesign"
            );

            const meters = Number(
                getInputValue("fabricMeters")
            );

            /* VALIDATE CATEGORY */

            if (!category) {

                showMessage(
                    "Please select a fabric category.",
                    "error"
                );

                return;
            }

            /* VALIDATE DESIGN */

            if (!design) {

                showMessage(
                    "Please select a fabric design.",
                    "error"
                );

                return;
            }

            /* VALIDATE METERS */

            if (
                !Number.isFinite(meters) ||
                meters <= 0 ||
                meters > CONFIG.MAX_METERS
            ) {

                showMessage(
                    "Please enter a valid fabric quantity.",
                    "error"
                );

                return;
            }

            const calculation = calculateSuits(false);

            if (
                !calculation ||
                calculation.suits < 1
            ) {

                showMessage(
                    "At least 4.5 meters are required for one complete suit.",
                    "error"
                );

                return;
            }

            /* VALIDATE MEASUREMENTS */

            const measurementResult =
                validateMeasurements();

            if (!measurementResult.success) {

                showMessage(
                    measurementResult.message,
                    "error"
                );

                return;
            }

            /* CHECK SELECTED FABRIC QUANTITY */

            if (selectedMarketplaceFabric) {

                const selectedMeters = Number(
                    selectedMarketplaceFabric.meters
                );

                if (
                    Number.isFinite(selectedMeters) &&
                    selectedMeters > 0 &&
                    meters > selectedMeters
                ) {

                    showMessage(
                        `You selected ${selectedMeters} meters from Marketplace. Please select a quantity within that amount.`,
                        "error"
                    );

                    return;
                }
            }

            /* FABRIC DETAILS */

            const fabric = selectedMarketplaceFabric
                ? {

                    id:
                        selectedMarketplaceFabric.id || "",

                    name:
                        selectedMarketplaceFabric.name ||
                        "Marketplace Fabric",

                    category:
                        selectedMarketplaceFabric.category ||
                        category,

                    bundleID:
                        selectedMarketplaceFabric.bundleID || "",

                    price:
                        Number(
                            selectedMarketplaceFabric.price
                        ) || 0,

                    image:
                        selectedMarketplaceFabric.image || "",

                    imageUrl:
                        selectedMarketplaceFabric.imageUrl ||
                        selectedMarketplaceFabric.image ||
                        "",

                    quality:
                        selectedMarketplaceFabric.quality || "",

                    meters

                }
                : null;

            /* CREATE ORDER */

            const order = createTailoringOrder({

                category,

                design,

                meters,

                calculation,

                fabric,

                measurements:
                    measurementResult.measurements,

                stitchingType:
                    getInputValue("stitchingType"),

                deliveryType:
                    getInputValue("deliveryType"),

                notes:
                    getInputValue("tailoringNotes")
            });

            /* INVENTORY BACKUP */

            if (selectedMarketplaceFabric) {

                originalInventory = getInventory();

                const inventoryResult =
                    deductFabricStock(
                        selectedMarketplaceFabric,
                        meters
                    );

                if (!inventoryResult.success) {

                    showMessage(
                        inventoryResult.message,
                        "error"
                    );

                    return;
                }

                inventoryChanged = true;

                order.inventoryDeducted = true;

                order.inventoryDeduction = {

                    bundleID:
                        inventoryResult.bundleID,

                    metersDeducted:
                        inventoryResult.metersDeducted,

                    previousStock:
                        inventoryResult.previousStock,

                    remainingStock:
                        inventoryResult.remainingStock,

                    deductedAt:
                        new Date().toISOString()
                };

                order.activities.push({

                    message:
                        `${meters} meters deducted from inventory. Remaining stock: ${inventoryResult.remainingStock} meters.`,

                    time: new Date().toISOString()
                });
            }

            /* SAVE ORDER */

            const orders = getOrders();

            previousActiveID = localStorage.getItem(
                CONFIG.ACTIVE_KEY
            );

            orders.push(order);

            if (!saveOrders(orders)) {

                throw new Error(
                    "Order could not be saved."
                );
            }

            orderSaved = true;

            /* SAVE ACTIVE ORDER */

            if (!saveActiveOrder(order)) {

                throw new Error(
                    "Active order could not be saved."
                );
            }

            currentOrder = order;

            /* UPDATE INTERFACE */

            createProductionControls();

            renderProduction(order);

            notifyProductionStage(0);

            /* REMOVE SELECTED FABRIC AFTER SUCCESS */

            if (selectedMarketplaceFabric) {

                localStorage.removeItem(
                    CONFIG.SELECTED_FABRIC_KEY
                );

                selectedMarketplaceFabric = null;

                const panel = $("marketplaceFabricPanel");

                if (panel) {
                    panel.hidden = true;
                }
            }

            /* SCROLL TO PRODUCTION */

            const productionSection = $(
                "productionTracking"
            );

            if (productionSection) {

                productionSection.scrollIntoView({

                    behavior: "smooth",

                    block: "start"
                });
            }

            /* SUCCESS */

            showMessage(
                "Your tailoring order has been submitted successfully!"
            );

            console.log(
                "TEXORA TAILORING ORDER:",
                order
            );

        } catch (error) {

            console.error(
                "TEXORA ORDER SUBMISSION ERROR:",
                error
            );

            /* ROLLBACK ORDER */

            if (orderSaved && currentOrder) {

                const orders = getOrders().filter(
                    order => order.id !== currentOrder.id
                );

                saveOrders(orders);
            }

            /* RESTORE INVENTORY */

            if (
                inventoryChanged &&
                originalInventory
            ) {

                writeStorage(
                    CONFIG.INVENTORY_KEY,
                    originalInventory
                );
            }

            /* RESTORE ACTIVE ORDER */

            try {

                if (previousActiveID) {

                    localStorage.setItem(
                        CONFIG.ACTIVE_KEY,
                        previousActiveID
                    );

                } else {

                    localStorage.removeItem(
                        CONFIG.ACTIVE_KEY
                    );
                }

            } catch (storageError) {

                console.error(storageError);
            }

            showMessage(
                error.message ||
                "An unexpected error occurred.",
                "error"
            );

        } finally {

            isSubmitting = false;

            if (button) {

                button.disabled = false;

                button.innerHTML =
                    originalText ||
                    `SUBMIT TAILORING ORDER
                     <i class="fa-solid fa-arrow-right"></i>`;
            }
        }
    }

    /* =========================================
       17. SUBMIT BUTTON CONNECTION
    ========================================= */

    function initializeSubmitButton() {

        const button = $("submitTailoringOrder");

        if (!button) {

            console.error(
                "TEXORA: Submit button not found."
            );

            return;
        }

        button.addEventListener(
            "click",
            event => {

                event.preventDefault();

                submitTailoringRequest();
            }
        );

        console.log(
            "Tailoring submit button connected."
        );
    }

    /* =========================================
       18. INVENTORY CROSS-TAB SYNC
    ========================================= */

    window.addEventListener(
        "storage",
        event => {

            if (
                event.key === CONFIG.INVENTORY_KEY ||
                event.key === CONFIG.SELECTED_FABRIC_KEY
            ) {

                if (selectedMarketplaceFabric) {

                    renderSelectedFabricPanel();
                }

                console.log(
                    "TEXORA inventory data refreshed."
                );
            }

            if (event.key === CONFIG.ORDERS_KEY) {

                const savedOrder = getActiveOrder();

                if (savedOrder) {

                    currentOrder = savedOrder;

                    renderProduction(savedOrder);
                }
            }
        }
    );

    /* =========================================
       19. INITIALIZE TAILORING SYSTEM
    ========================================= */

    function initialize() {

        createSelectedFabricPanel();

        loadMarketplaceFabric();

        initializeCalculator();

        initializeSubmitButton();

        createProductionControls();

        const savedOrder = getActiveOrder();

        if (savedOrder) {

            currentOrder = savedOrder;

            renderProduction(savedOrder);

            console.log(
                "Previous tailoring order restored:",
                savedOrder.id
            );
        }

        console.log(
            "===================================="
        );

        console.log(
            "TEXORA 2050 TAILORING INTELLIGENCE"
        );

        console.log(
            "Marketplace Connection: Active"
        );

        console.log(
            "Inventory Management: Active"
        );

        console.log(
            "Fabric Calculator: Active"
        );

        console.log(
            "Production Tracking: Active"
        );

        console.log(
            "3D Factory Event Connection: Ready"
        );

        console.log(
            "Suit Requirement:",
            CONFIG.SUIT_METERS,
            "meters"
        );

        console.log(
            "===================================="
        );
    }

    if (document.readyState === "loading") {

        document.addEventListener(
            "DOMContentLoaded",
            initialize
        );

    } else {

        initialize();
    }

})();
