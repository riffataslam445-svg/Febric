/* =====================================================
   TEXORA 2050
   ADVANCED SMART FACTORY ENGINE
   ANIMATED FACTORY + TIMER + 3D + STAGE TRACKING
   NO VIDEO FILES REQUIRED
===================================================== */

"use strict";

document.addEventListener("DOMContentLoaded", initializeProduction);

function initializeProduction() {

    /* =========================================
       01. CONFIGURATION
    ========================================= */

    const CONFIG = {
        demoMode: true,
        secondsPerMinute: 10,
        autoAdvanceDelay: 1500
    };

    const SECONDS_PER_MINUTE = CONFIG.demoMode
        ? CONFIG.secondsPerMinute
        : 60;


    /* =========================================
       02. PRODUCTION STAGES
    ========================================= */

    const stages = [

        {
            name: "Fabric Inspection",
            description: "Inspecting fabric quality, texture and measurements.",
            duration: 10,
            icon: "fa-magnifying-glass",
            animation: "inspection",
            title: "Fabric Inspection",
            visualDescription: "Scanning fabric quality and texture."
        },

        {
            name: "Fabric Cutting",
            description: "Precision cutting according to selected measurements.",
            duration: 30,
            icon: "fa-scissors",
            animation: "cutting",
            title: "Precision Cutting",
            visualDescription: "Automated fabric cutting simulation."
        },

        {
            name: "Stitching",
            description: "Transforming fabric pieces into your selected outfit.",
            duration: 120,
            icon: "fa-gears",
            animation: "stitching",
            title: "Smart Stitching",
            visualDescription: "Digital stitching process in progress."
        },

        {
            name: "Quality Check",
            description: "Checking stitching, measurements and finishing quality.",
            duration: 20,
            icon: "fa-microscope",
            animation: "quality",
            title: "Quality Inspection",
            visualDescription: "Checking measurements and finishing."
        },

        {
            name: "Packaging",
            description: "Preparing and packaging your finished outfit.",
            duration: 15,
            icon: "fa-box-open",
            animation: "packaging",
            title: "Premium Packaging",
            visualDescription: "Preparing your outfit for dispatch."
        },

        {
            name: "Delivery",
            description: "Your finished outfit is being prepared for delivery.",
            duration: null,
            icon: "fa-truck-fast",
            animation: "delivery",
            title: "Smart Delivery",
            visualDescription: "Your order is ready for delivery."
        }

    ];


    /* =========================================
       03. DOM ELEMENTS
    ========================================= */

    const get = id => document.getElementById(id);

    const elements = {

        currentStage: get("productionCurrentStage"),
        description: get("productionStageDescription"),

        timer: get("productionTimer"),
        progress: get("productionProgressFill"),
        progressText: get("productionProgressText"),

        elapsed: get("productionElapsed"),
        duration: get("productionDuration"),
        stageCount: get("productionStageCount"),

        pause: get("productionPause"),
        resume: get("productionResume"),
        next: get("productionNext"),

        timeline: get("productionTimeline"),
        activity: get("productionActivityLog"),

        updated: get("productionUpdated"),
        orderID: get("productionOrderID"),
        fabric: get("productionFabric"),

        factory: get("factoryAnimation"),
        factoryIcon: get("factoryStageIcon"),
        factoryTitle: get("factoryAnimationTitle"),
        factoryDescription: get("factoryAnimationDescription"),

        videoName: get("videoStageName")

    };


    /* =========================================
       04. STATE
    ========================================= */

    let currentStageIndex = 0;

    let remainingSeconds = 0;

    let totalSeconds = 0;

    let timerInterval = null;

    let advanceTimeout = null;

    let isPaused = false;

    let isFinished = false;

    let isDeliveryPending = false;


    /* =========================================
       05. HELPER FUNCTIONS
    ========================================= */

    function formatTime(seconds) {

        seconds = Math.max(0, Math.floor(seconds));

        const minutes = Math.floor(seconds / 60);

        const remaining = seconds % 60;

        return (
            String(minutes).padStart(2, "0") +
            ":" +
            String(remaining).padStart(2, "0")
        );

    }


    function updateTime() {

        if (elements.updated) {

            elements.updated.textContent =
                new Date().toLocaleTimeString("en-PK");

        }

    }


    function safeText(element, value) {

        if (element) {

            element.textContent = value;

        }

    }


    /* =========================================
       06. ACTIVITY LOG
    ========================================= */

    function addActivity(message) {

        if (!elements.activity) return;

        const empty = elements.activity.querySelector(
            ".production-empty"
        );

        if (empty) empty.remove();

        const item = document.createElement("div");

        item.className = "production-activity-item";

        const icon = document.createElement("i");

        icon.className = "fa-solid fa-circle-check";

        const text = document.createElement("span");

        text.textContent = message;

        const time = document.createElement("small");

        time.textContent = new Date().toLocaleTimeString("en-PK");

        item.append(icon, text, time);

        elements.activity.prepend(item);

    }


    /* =========================================
       07. SMART FACTORY ANIMATION
    ========================================= */

    function updateFactoryAnimation(index) {

        const stage = stages[index];

        if (!stage) return;

        safeText(elements.factoryTitle, stage.title);

        safeText(
            elements.factoryDescription,
            stage.visualDescription
        );

        safeText(elements.videoName, stage.title);


        if (elements.factoryIcon) {

            elements.factoryIcon.innerHTML = "";

            const icon = document.createElement("i");

            icon.className = "fa-solid " + stage.icon;

            elements.factoryIcon.appendChild(icon);

        }


        if (elements.factory) {

            elements.factory.dataset.stage = stage.animation;

            elements.factory.classList.remove("factory-stage-change");

            void elements.factory.offsetWidth;

            elements.factory.classList.add("factory-stage-change");

        }

        console.log(
            "TEXORA FACTORY:",
            stage.title
        );

    }


    /* =========================================
       08. TIMELINE ENGINE
    ========================================= */

    function updateTimeline() {

        if (!elements.timeline) return;

        const steps = elements.timeline.querySelectorAll(
            ".timeline-step"
        );

        steps.forEach((step, index) => {

            step.classList.remove(
                "active",
                "completed"
            );

            const status = step.querySelector(".stage-status");

            if (index < currentStageIndex) {

                step.classList.add("completed");

                safeText(status, "Completed");

            }

            else if (index === currentStageIndex) {

                if (isFinished || isDeliveryPending) {

                    step.classList.add("completed");

                    safeText(
                        status,
                        isDeliveryPending
                            ? "Awaiting Confirmation"
                            : "Completed"
                    );

                } else {

                    step.classList.add("active");

                    safeText(
                        status,
                        isPaused ? "Paused" : "In Progress"
                    );

                }

            }

            else {

                safeText(status, "Waiting");

            }

        });

    }


    /* =========================================
       09. DISPLAY UPDATE
    ========================================= */

    function updateDisplay() {

        const stage = stages[currentStageIndex];

        if (!stage) return;

        safeText(elements.currentStage, stage.name);

        safeText(elements.description, stage.description);

        safeText(
            elements.stageCount,
            `Stage ${currentStageIndex + 1} of ${stages.length}`
        );


        const elapsedSeconds = Math.max(
            0,
            totalSeconds - remainingSeconds
        );


        const progress = totalSeconds > 0
            ? Math.min(
                100,
                (elapsedSeconds / totalSeconds) * 100
            )
            : 0;


        if (elements.progress) {

            elements.progress.style.width = progress + "%";

        }


        safeText(
            elements.progressText,
            totalSeconds > 0
                ? Math.round(progress) + "%"
                : "Awaiting delivery"
        );


        safeText(
            elements.timer,
            stage.duration === null
                ? "--:--"
                : formatTime(remainingSeconds)
        );


        safeText(
            elements.elapsed,
            "Elapsed: " + formatTime(elapsedSeconds)
        );


        safeText(
            elements.duration,
            stage.duration !== null
                ? "Total: " + stage.duration + " min"
                : "Time: Location Based"
        );


        updateTimeline();

        updateTime();

    }


    /* =========================================
       10. 3D FACTORY CONNECTION
    ========================================= */

    function notify3D(stageIndex) {

        const stage = stages[stageIndex];

        window.dispatchEvent(

            new CustomEvent("texora:stagechange", {

                detail: {

                    index: stageIndex,

                    stageIndex: stageIndex,

                    stage: stage

                }

            })

        );

    }


    /* =========================================
       11. START PRODUCTION STAGE
    ========================================= */

    function startStage(index) {

        if (index < 0 || index >= stages.length) return;

        clearInterval(timerInterval);

        clearTimeout(advanceTimeout);

        currentStageIndex = index;

        const stage = stages[index];

        isPaused = false;

        isFinished = false;

        isDeliveryPending = false;


        totalSeconds = stage.duration !== null
            ? stage.duration * SECONDS_PER_MINUTE
            : 0;

        remainingSeconds = totalSeconds;


        updateFactoryAnimation(index);

        notify3D(index);

        updateDisplay();

        addActivity(stage.name + " started.");


        if (stage.duration === null) {

            isDeliveryPending = true;

            updateDisplay();

            addActivity(
                "Delivery stage is awaiting delivery confirmation."
            );

            return;

        }


        timerInterval = setInterval(() => {

            if (isPaused || isFinished) return;

            remainingSeconds = Math.max(
                0,
                remainingSeconds - 1
            );

            updateDisplay();


            if (remainingSeconds <= 0) {

                completeStage();

            }

        }, 1000);

    }


    /* =========================================
       12. COMPLETE STAGE
    ========================================= */

    function completeStage() {

        clearInterval(timerInterval);

        isFinished = true;

        remainingSeconds = 0;

        updateDisplay();

        addActivity(
            stages[currentStageIndex].name +
            " production stage completed."
        );


        if (currentStageIndex < stages.length - 1) {

            advanceTimeout = setTimeout(() => {

                startStage(currentStageIndex + 1);

            }, CONFIG.autoAdvanceDelay);

        } else {

            completeProduction();

        }

    }


    /* =========================================
       13. FINAL PRODUCTION COMPLETION
    ========================================= */

    function completeProduction() {

        clearInterval(timerInterval);

        clearTimeout(advanceTimeout);

        isFinished = true;

        isDeliveryPending = false;

        if (elements.progress) {

            elements.progress.style.width = "100%";

        }

        safeText(elements.progressText, "100%");

        safeText(elements.timer, "DONE");

        safeText(
            elements.currentStage,
            "Production Demo Completed"
        );

        safeText(
            elements.description,
            "All production demo stages have been simulated successfully."
        );

        safeText(
            elements.elapsed,
            "Production: Completed"
        );

        updateTimeline();

        addActivity(
            "All six production demo stages completed."
        );

    }


    /* =========================================
       14. PAUSE
    ========================================= */

    function pauseProduction() {

        if (isFinished || isDeliveryPending || isPaused) return;

        isPaused = true;

        updateDisplay();

        addActivity("Production demo paused.");

    }


    /* =========================================
       15. RESUME
    ========================================= */

    function resumeProduction() {

        if (isFinished || isDeliveryPending || !isPaused) return;

        isPaused = false;

        updateDisplay();

        addActivity("Production demo resumed.");

    }


    /* =========================================
       16. NEXT STAGE
    ========================================= */

    function nextStage() {

        if (currentStageIndex >= stages.length - 1) {

            addActivity(
                "Production has already reached delivery."
            );

            return;

        }

        addActivity("Production stage manually advanced.");

        startStage(currentStageIndex + 1);

    }


    /* =========================================
       17. BUTTON EVENTS
    ========================================= */

    elements.pause?.addEventListener(
        "click",
        pauseProduction
    );

    elements.resume?.addEventListener(
        "click",
        resumeProduction
    );

    elements.next?.addEventListener(
        "click",
        nextStage
    );


    /* =========================================
       18. DELIVERY CONFIRMATION
    ========================================= */

    window.addEventListener(
        "texora:delivery-confirmed",
        () => {

            if (!isDeliveryPending) return;

            completeProduction();

            addActivity("Delivery confirmed.");

        }
    );


    /* =========================================
       19. MARKETPLACE FABRIC INFORMATION
    ========================================= */

    try {

        const selectedFabric = JSON.parse(
            localStorage.getItem("texoraSelectedFabric") || "null"
        );

        if (selectedFabric && elements.fabric) {

            safeText(
                elements.fabric,
                selectedFabric.name ||
                selectedFabric.category ||
                "Selected Fabric"
            );

        }

    } catch (error) {

        console.warn(
            "TEXORA: Fabric information unavailable.",
            error
        );

    }


    /* =========================================
       20. INITIALIZE PRODUCTION
    ========================================= */

    startStage(0);


    /* =========================================
       21. GLOBAL PRODUCTION CONTROLS
    ========================================= */

    window.TEXORA_PRODUCTION = {

        startStage,

        pause: pauseProduction,

        resume: resumeProduction,

        next: nextStage,

        getCurrentStage() {

            return currentStageIndex;

        },

        getStages() {

            return stages;

        },

        confirmDelivery() {

            window.dispatchEvent(
                new CustomEvent("texora:delivery-confirmed")
            );

        }

    };


    console.log(
        "TEXORA 2050 — SMART FACTORY ENGINE ONLINE"
    );

    console.log(
        "FACTORY VISUALIZATION: ACTIVE"
    );

    console.log(
        "DEMO MODE:",
        CONFIG.demoMode
    );

}
