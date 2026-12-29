
/* =========================================================
   TEXORA 2050 — AI SUIT DESIGNER
   FIXED ADVANCED GENERATION ENGINE

   1. AI Image Generation
   2. Immediate Stop Generation
   3. 120 Second Timeout
   4. Duplicate Request Protection
   5. Image Loading Cancellation
   6. Download Design
   7. Save Design
   8. Smart Tailoring
   9. Race Condition Protection
   10. Duplicate Initialization Protection
========================================================= */

(() => {

    "use strict";

    /* =========================================
       01. PREVENT DUPLICATE INITIALIZATION
    ========================================= */

    if (window.__TEXORA_AI_DESIGNER_ACTIVE__) {
        console.warn("TEXORA AI Designer already initialized.");
        return;
    }

    window.__TEXORA_AI_DESIGNER_ACTIVE__ = true;


    /* =========================================
       02. CONFIGURATION
    ========================================= */

    const API_URL =
        "http://localhost:3000/api/generate-image";

    const SERVER_URL =
        "http://localhost:3000";

    const SAVED_DESIGNS_KEY =
        "texoraSavedDesigns";

    const SELECTED_DESIGN_KEY =
        "texoraSelectedDesign";

    const GENERATION_TIMEOUT = 120000;


    /* =========================================
       03. DOM ELEMENTS
    ========================================= */

    const form = document.getElementById("designerForm");
    const button = document.getElementById("generateBtn");
    const statusBox = document.getElementById("status");
    const preview = document.getElementById("preview");

    const category = document.getElementById("category");
    const suitType = document.getElementById("suitType");
    const color = document.getElementById("color");
    const style = document.getElementById("style");


    if (
        !form ||
        !button ||
        !statusBox ||
        !preview ||
        !category ||
        !suitType ||
        !color ||
        !style
    ) {

        console.error("TEXORA AI Designer: HTML elements missing.");

        window.__TEXORA_AI_DESIGNER_ACTIVE__ = false;

        return;
    }


    /* =========================================
       04. STATE
    ========================================= */

    let currentDesign = null;

    let isGenerating = false;

    let activeController = null;

    let generationTimer = null;

    let generationNumber = 0;

    const DEFAULT_BUTTON_TEXT = `
        <i class="fa-solid fa-wand-magic-sparkles"></i>
        Generate AI Design
        <i class="fa-solid fa-arrow-right"></i>
    `;


    /* =========================================
       05. CREATE STOP BUTTON
    ========================================= */

    const stopButton = document.createElement("button");

    stopButton.type = "button";

    stopButton.id = "stopGenerationBtn";

    stopButton.className = "stop-generation-btn";

    stopButton.innerHTML = `
        <i class="fa-solid fa-stop"></i>
        Stop Generation
    `;

    stopButton.style.display = "none";

    button.insertAdjacentElement("afterend", stopButton);


    /* =========================================
       06. STATUS MESSAGE
    ========================================= */

    function showStatus(message, type = "info") {

        statusBox.textContent = message;

        statusBox.className = "designer-message";

        if (type === "success") {

            statusBox.style.color = "#43876D";

        } else if (type === "error") {

            statusBox.style.color = "#C04D65";

        } else {

            statusBox.style.color = "var(--plum-light)";

        }
    }


    /* =========================================
       07. LOADING CONTROL
    ========================================= */

    function setLoading(loading) {

        button.disabled = loading;

        button.innerHTML = loading
            ? `
                <i class="fa-solid fa-spinner fa-spin"></i>
                Generating Design...
              `
            : DEFAULT_BUTTON_TEXT;

        stopButton.style.display =
            loading ? "inline-flex" : "none";

        stopButton.disabled = !loading;

    }


    /* =========================================
       08. DESIGN DETAILS
    ========================================= */

    function getDesignDetails() {

        return {
            category: category.value,
            suitType: suitType.value,
            color: color.value,
            style: style.value
        };

    }


    /* =========================================
       09. VALIDATION
    ========================================= */

    function validateDesign() {

        const details = getDesignDetails();

        if (
            !details.category ||
            !details.suitType ||
            !details.color ||
            !details.style
        ) {

            showStatus(
                "Please complete all design selections.",
                "error"
            );

            return false;
        }

        return true;

    }


    /* =========================================
       10. IMAGE URL
    ========================================= */

    function getImageURL(imagePath) {

        if (
            typeof imagePath !== "string" ||
            !imagePath.trim()
        ) {

            throw new Error("Invalid image URL received.");

        }

        return new URL(imagePath, SERVER_URL).href;

    }


    /* =========================================
       11. DISPLAY GENERATED IMAGE
    ========================================= */

    function displayGeneratedImage(
        imagePath,
        designData,
        controller,
        requestNumber
    ) {

        return new Promise((resolve, reject) => {

            let image;

            let completed = false;

            try {

                const imageURL = getImageURL(imagePath);

                image = document.createElement("img");

                image.alt = "TEXORA AI Generated Suit Design";

                image.loading = "eager";

                image.decoding = "async";

                image.className = "generated-suit-image";


                function cleanup() {

                    image.onload = null;

                    image.onerror = null;

                    controller.signal.removeEventListener(
                        "abort",
                        handleAbort
                    );

                }


                function finishError(error) {

                    if (completed) return;

                    completed = true;

                    cleanup();

                    reject(error);

                }


                function handleAbort() {

                    image.onload = null;

                    image.onerror = null;

                    image.removeAttribute("src");

                    const error = new Error("Image loading cancelled.");

                    error.name = "AbortError";

                    finishError(error);

                }


                controller.signal.addEventListener(
                    "abort",
                    handleAbort,
                    { once: true }
                );


                image.onload = () => {

                    if (
                        controller.signal.aborted ||
                        activeController !== controller ||
                        requestNumber !== generationNumber
                    ) {

                        handleAbort();

                        return;
                    }

                    if (completed) return;

                    completed = true;

                    cleanup();

                    designData.image = imageURL;

                    currentDesign = designData;

                    const imageContainer =
                        document.createElement("div");

                    imageContainer.appendChild(image);

                    preview.replaceChildren(imageContainer);

                    createActionButtons();

                    resolve();

                };


                image.onerror = () => {

                    finishError(
                        new Error("Generated image could not be loaded.")
                    );

                };


                if (controller.signal.aborted) {

                    handleAbort();

                    return;

                }

                image.src = imageURL;

            } catch (error) {

                reject(error);

            }

        });

    }


    /* =========================================
       12. ACTION BUTTONS
    ========================================= */

    function createActionButtons() {

        const actions = document.createElement("div");

        actions.className = "design-action-buttons";

        actions.innerHTML = `

            <button type="button" id="downloadDesign">
                <i class="fa-solid fa-download"></i>
                Download Design
            </button>

            <button type="button" id="saveDesign">
                <i class="fa-regular fa-bookmark"></i>
                Save Design
            </button>

            <button type="button" id="sendToTailoring">
                <i class="fa-solid fa-scissors"></i>
                Send to Tailoring
            </button>

        `;

        preview.appendChild(actions);

        actions.querySelector("#downloadDesign")
            .addEventListener("click", downloadDesign);

        actions.querySelector("#saveDesign")
            .addEventListener("click", saveDesign);

        actions.querySelector("#sendToTailoring")
            .addEventListener("click", sendToTailoring);

    }


    /* =========================================
       13. DOWNLOAD DESIGN
    ========================================= */

    async function downloadDesign() {

        if (!currentDesign) return;

        try {

            showStatus("Preparing your design download...");

            const response = await fetch(currentDesign.image);

            if (!response.ok) {

                throw new Error("Image download failed.");

            }

            const blob = await response.blob();

            const blobURL = URL.createObjectURL(blob);

            const link = document.createElement("a");

            link.href = blobURL;

            link.download = `TEXORA-${Date.now()}.png`;

            document.body.appendChild(link);

            link.click();

            link.remove();

            setTimeout(() => {
                URL.revokeObjectURL(blobURL);
            }, 1000);

            showStatus(
                "Your design has been downloaded!",
                "success"
            );

        } catch (error) {

            console.error("Download Error:", error);

            showStatus(
                "Download failed. Please try again.",
                "error"
            );

        }

    }


    /* =========================================
       14. SAVE DESIGN
    ========================================= */

    function saveDesign() {

        if (!currentDesign) return;

        try {

            const savedDesigns = JSON.parse(
                localStorage.getItem(SAVED_DESIGNS_KEY) || "[]"
            );

            if (!Array.isArray(savedDesigns)) {

                throw new Error("Invalid saved designs data.");

            }

            const newDesign = {

                ...currentDesign,

                id: "TXR-" + Date.now(),

                savedAt: new Date().toISOString()

            };

            savedDesigns.push(newDesign);

            localStorage.setItem(
                SAVED_DESIGNS_KEY,
                JSON.stringify(savedDesigns)
            );

            showStatus(
                "Your design has been saved successfully!",
                "success"
            );

        } catch (error) {

            console.error("Save Design Error:", error);

            showStatus(
                "Could not save design. Browser storage may be full.",
                "error"
            );

        }

    }


    /* =========================================
       15. SMART TAILORING
    ========================================= */

    function sendToTailoring() {

        if (!currentDesign) return;

        try {

            sessionStorage.setItem(
                SELECTED_DESIGN_KEY,
                JSON.stringify(currentDesign)
            );

            showStatus(
                "Sending your design to Smart Tailoring...",
                "success"
            );

            setTimeout(() => {

                window.location.href =
                    "tailoring.html?from=ai-designer";

            }, 700);

        } catch (error) {

            console.error("Tailoring Transfer Error:", error);

            showStatus(
                "Could not transfer your design.",
                "error"
            );

        }

    }


    /* =========================================
       16. RESET GENERATION STATE
    ========================================= */

    function resetGeneration(controller) {

        if (activeController !== controller) {
            return;
        }

        clearTimeout(generationTimer);

        generationTimer = null;

        activeController = null;

        isGenerating = false;

        setLoading(false);

    }


    /* =========================================
       17. STOP GENERATION
    ========================================= */

    function stopGeneration() {

        if (!isGenerating || !activeController) {
            return;
        }

        const controller = activeController;

        // Invalidate current generation.

        generationNumber++;

        // Release active state immediately.

        activeController = null;

        isGenerating = false;

        clearTimeout(generationTimer);

        generationTimer = null;

        // Cancel browser request and image loading.

        controller.abort();

        // Reset buttons immediately.

        setLoading(false);

        showStatus(
            "Generation stopped. You can start again.",
            "error"
        );

        console.log(
            "TEXORA AI: Generation manually stopped."
        );

    }


    stopButton.addEventListener(
        "click",
        stopGeneration
    );


    /* =========================================
       18. GENERATE AI DESIGN
    ========================================= */

    async function generateDesign() {

        if (isGenerating) return;

        if (!validateDesign()) return;


        /* START GENERATION */

        isGenerating = true;

        const requestNumber = ++generationNumber;

        const controller = new AbortController();

        activeController = controller;

        const designDetails = getDesignDetails();

        let timedOut = false;

        setLoading(true);

        showStatus(
            "AI is creating your unique Pakistani suit design..."
        );


        /* AUTOMATIC TIMEOUT */

        generationTimer = setTimeout(() => {

            if (
                activeController === controller &&
                isGenerating
            ) {

                timedOut = true;

                controller.abort();

            }

        }, GENERATION_TIMEOUT);


        try {

            /* SEND BACKEND REQUEST */

            const response = await fetch(
                API_URL,
                {
                    method: "POST",

                    headers: {
                        "Content-Type": "application/json"
                    },

                    body: JSON.stringify(designDetails),

                    signal: controller.signal
                }
            );


            /* CHECK REQUEST */

            if (
                controller.signal.aborted ||
                activeController !== controller
            ) {
                return;
            }


            /* READ JSON */

            let data;

            try {

                data = await response.json();

            } catch {

                throw new Error(
                    "Invalid response from AI server."
                );

            }


            if (
                controller.signal.aborted ||
                activeController !== controller
            ) {
                return;
            }


            /* VALIDATE RESPONSE */

            if (!response.ok || !data.success) {

                throw new Error(
                    data.message ||
                    data.error ||
                    `AI server returned status ${response.status}.`
                );

            }


            /* PREPARE DESIGN */

            const newDesign = {

                ...designDetails,

                image: null,

                createdAt: new Date().toISOString()

            };


            /* DISPLAY IMAGE */

            await displayGeneratedImage(
                data.image,
                newDesign,
                controller,
                requestNumber
            );


            /* FINAL REQUEST CHECK */

            if (
                controller.signal.aborted ||
                activeController !== controller ||
                requestNumber !== generationNumber
            ) {
                return;
            }


            showStatus(
                "Your AI design has been generated successfully!",
                "success"
            );

            console.log(
                "TEXORA AI DESIGN:",
                currentDesign
            );


        } catch (error) {

            console.error(
                "TEXORA AI ERROR:",
                error
            );


            // Ignore an old or manually cancelled request.

            if (activeController !== controller) {
                return;
            }


            if (error.name === "AbortError") {

                showStatus(
                    timedOut
                        ? "Generation timed out after 120 seconds. Please try again."
                        : "Generation was cancelled.",
                    "error"
                );

            } else {

                showStatus(
                    error.message ||
                    "Something went wrong.",
                    "error"
                );

            }

        } finally {

            // Reset only if this request is still active.

            resetGeneration(controller);

        }

    }


    /* =========================================
       19. FORM SUBMISSION
    ========================================= */

    form.addEventListener("submit", (event) => {

        event.preventDefault();

        if (isGenerating) return;

        generateDesign();

    });


    /* =========================================
       20. INITIALIZE
    ========================================= */

    setLoading(false);

    showStatus(
        "Select your preferences to begin designing."
    );

    console.log(
        "TEXORA 2050 — Fixed AI Suit Designer Activated."
    );

})();
