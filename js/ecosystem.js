/* =========================================================
   TEXORA 2050 — INTELLIGENT ECOSYSTEM
   INTERACTIVE ECOSYSTEM EXPERIENCE
========================================================= */

(() => {

    "use strict";


    /* =====================================================
       01. CONFIGURATION
    ===================================================== */

    const CONFIG = {
        pageSelector: ".ecosystem-page",
        cardSelector: ".world-card",
        animationClass: "eco-visible"
    };


    /* =====================================================
       02. INITIALIZE ECOSYSTEM
    ===================================================== */

    document.addEventListener("DOMContentLoaded", () => {

        const ecosystem = document.querySelector(CONFIG.pageSelector);

        if (!ecosystem) {
            return;
        }

        initializeSmoothNavigation();
        initializeScrollAnimations();
        initializeWorldCards();
        initializeWorkflow();
        initializeOrbitNodes();
        initializeSystemStatus();

        console.log(
            "%c TEXORA 2050 — ECOSYSTEM ACTIVATED ",
            "background:#39294F;color:#E8D8B8;padding:10px;font-weight:bold;"
        );

    });


    /* =====================================================
       03. SMOOTH NAVIGATION
    ===================================================== */

    function initializeSmoothNavigation() {

        document.querySelectorAll(
            '.ecosystem-page a[href^="#"]'
        ).forEach(link => {

            link.addEventListener("click", event => {

                const targetID = link.getAttribute("href");

                if (!targetID || targetID === "#") {
                    return;
                }

                const target = document.querySelector(targetID);

                if (!target) {
                    return;
                }

                event.preventDefault();

                target.scrollIntoView({
                    behavior: "smooth",
                    block: "start"
                });

            });

        });

    }


    /* =====================================================
       04. SCROLL REVEAL ANIMATIONS
    ===================================================== */

    function initializeScrollAnimations() {

        const elements = document.querySelectorAll(
            ".ecosystem-page .world-card, " +
            ".ecosystem-page .section-heading, " +
            ".ecosystem-page .technology-content, " +
            ".ecosystem-page .technology-visual, " +
            ".ecosystem-page .workflow-step, " +
            ".ecosystem-page .eco-cta"
        );

        if (!("IntersectionObserver" in window)) {
            elements.forEach(element => {
                element.classList.add(CONFIG.animationClass);
            });
            return;
        }

        const observer = new IntersectionObserver(
            (entries, currentObserver) => {

                entries.forEach(entry => {

                    if (entry.isIntersecting) {

                        entry.target.classList.add(
                            CONFIG.animationClass
                        );

                        currentObserver.unobserve(entry.target);

                    }

                });

            },
            {
                threshold: 0.12,
                rootMargin: "0px 0px -35px 0px"
            }
        );

        elements.forEach(element => {

            element.classList.add("eco-reveal");

            observer.observe(element);

        });

    }


    /* =====================================================
       05. WORLD CARD INTERACTIONS
    ===================================================== */

    function initializeWorldCards() {

        const cards = document.querySelectorAll(
            CONFIG.cardSelector
        );

        cards.forEach(card => {

            const button = card.querySelector(".world-button");

            if (!button) {
                return;
            }

            if (button.disabled) {
                button.setAttribute("aria-disabled", "true");
                return;
            }

            button.addEventListener("click", () => {

                const destination = button.getAttribute("data-link");

                if (destination) {
                    window.location.href = destination;
                }

            });

        });

    }


    /* =====================================================
       06. WORKFLOW INTERACTIONS
    ===================================================== */

    function initializeWorkflow() {

        const steps = document.querySelectorAll(
            ".ecosystem-page .workflow-step"
        );

        steps.forEach((step, index) => {

            step.setAttribute("data-workflow-step", index + 1);

            step.addEventListener("mouseenter", () => {

                step.classList.add("workflow-active");

            });

            step.addEventListener("mouseleave", () => {

                step.classList.remove("workflow-active");

            });

        });

    }


    /* =====================================================
       07. TECHNOLOGY ORBIT NODES
    ===================================================== */

    function initializeOrbitNodes() {

        const nodes = document.querySelectorAll(
            ".ecosystem-page .tech-node"
        );

        const nodeInformation = {
            "node-customer": "Customer Intelligence",
            "node-shop": "Shopkeeper Intelligence",
            "node-tailor": "Tailor Intelligence",
            "node-admin": "Admin Intelligence"
        };

        nodes.forEach(node => {

            const nodeClass = Array.from(node.classList).find(
                className => nodeInformation[className]
            );

            if (!nodeClass) {
                return;
            }

            node.setAttribute(
                "title",
                nodeInformation[nodeClass]
            );

            node.setAttribute("tabindex", "0");

            node.setAttribute("role", "img");

            node.setAttribute(
                "aria-label",
                nodeInformation[nodeClass]
            );

        });

    }


    /* =====================================================
       08. SYSTEM STATUS
    ===================================================== */

    function initializeSystemStatus() {

        const status = document.querySelector(
            ".ecosystem-page .hero-label"
        );

        if (!status) {
            return;
        }

        status.setAttribute("aria-label", "TEXORA system active");

        console.log("SYSTEM STATUS: ONLINE");
        console.log("CUSTOMER INTELLIGENCE: READY");
        console.log("SHOPKEEPER INTELLIGENCE: READY");
        console.log("TAILOR INTELLIGENCE: READY");
        console.log("ADMIN INTELLIGENCE: IN DEVELOPMENT");

    }


})();