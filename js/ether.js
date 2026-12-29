/* =========================================================
   TEXORA 2050 — ETHER INTELLIGENCE ENGINE
   REAL AI BACKEND + SUPABASE + DASHBOARD
   HOME DESIGN COMPATIBLE VERSION
========================================================= */

(() => {

    "use strict";

    document.addEventListener("DOMContentLoaded", initializeEther);


    function initializeEther() {

        /* =====================================================
           01. CONFIGURATION
        ===================================================== */

        const CONFIG = {

            API_URL: "http://localhost:3000/api/ether-chat",

            SUPABASE_URL:
                "https://jnrdyjegjwubiwerwfgi.supabase.co",

            SUPABASE_KEY:
                "sb_publishable_wfeq429VVP2dsDJnXhWtrg_2aAm0sne",

            METERS_PER_SUIT: 4.5,

            MAX_HISTORY: 12,

            REQUEST_TIMEOUT: 90000,

            HISTORY_KEY: "texoraEtherDashboardHistory"

        };


        let supabaseClient = null;

        let currentUser = null;

        let recognition = null;

        let conversationHistory = [];

        let isProcessing = false;


        /* =====================================================
           02. DOM ELEMENTS
        ===================================================== */

        const chatForm =
            document.getElementById("etherChatForm");

        const chatInput =
            document.getElementById("etherInput");

        const chatMessages =
            document.getElementById("chatMessages");

        const voiceButton =
            document.getElementById("voiceButton");

        const sendButton =
            document.getElementById("sendButton");

        const systemTime =
            document.getElementById("systemTime");

        const systemDate =
            document.getElementById("systemDate");

        const fabricMeters =
            document.getElementById("fabricMeters");

        const calculateButton =
            document.getElementById("calculateSuitButton");

        const calculatorResult =
            document.getElementById("calculatorResult");

        const connectionStatus =
            document.getElementById("connectionStatus");

        const coreStatus =
            document.getElementById("coreStatus");

        const capabilityStatus =
            document.getElementById("aiChatCapability");


        /* =====================================================
           03. SUPABASE INITIALIZATION
        ===================================================== */

        function setConnectionStatus(status) {

            if (connectionStatus) {

                connectionStatus.textContent = status;

            }

        }


        function initializeSupabase() {

            if (!window.supabase) {

                console.warn(
                    "ETHER: Supabase library not loaded."
                );

                setConnectionStatus("GUEST MODE");

                return;

            }

            try {

                supabaseClient =
                    window.supabase.createClient(
                        CONFIG.SUPABASE_URL,
                        CONFIG.SUPABASE_KEY
                    );

                initializeUser();

            } catch (error) {

                console.error(
                    "ETHER SUPABASE ERROR:",
                    error
                );

                setConnectionStatus("OFFLINE");

            }

        }


        async function initializeUser() {

            if (!supabaseClient) return;

            try {

                const { data, error } =
                    await supabaseClient.auth.getSession();

                if (error) throw error;

                currentUser =
                    data.session?.user || null;

                setConnectionStatus(
                    currentUser
                        ? "ACCOUNT CONNECTED"
                        : "GUEST MODE"
                );

                supabaseClient.auth.onAuthStateChange(
                    (_event, session) => {

                        currentUser =
                            session?.user || null;

                        setConnectionStatus(
                            currentUser
                                ? "ACCOUNT CONNECTED"
                                : "GUEST MODE"
                        );

                    }
                );

            } catch (error) {

                console.error(
                    "ETHER USER CONNECTION:",
                    error
                );

                setConnectionStatus("OFFLINE");

            }

        }


        initializeSupabase();


        /* =====================================================
           04. SYSTEM CLOCK
        ===================================================== */

        function updateClock() {

            const now = new Date();

            if (systemTime) {

                systemTime.textContent =
                    now.toLocaleTimeString("en-PK", {

                        hour: "2-digit",

                        minute: "2-digit",

                        second: "2-digit",

                        hour12: true,

                        timeZone: "Asia/Karachi"

                    });

            }


            if (systemDate) {

                systemDate.textContent =
                    now.toLocaleDateString("en-PK", {

                        day: "2-digit",

                        month: "long",

                        year: "numeric",

                        timeZone: "Asia/Karachi"

                    }).toUpperCase();

            }

        }


        updateClock();

        setInterval(updateClock, 1000);


        /* =====================================================
           05. CHAT MESSAGE ENGINE
        ===================================================== */

        function addMessage(message, sender = "ether") {

            if (!chatMessages) return;

            const row = document.createElement("div");

            row.className =
                sender === "user"
                    ? "chat-message user-message"
                    : "chat-message ether-message";


            const avatar = document.createElement("div");

            avatar.className = "message-avatar";

            avatar.textContent =
                sender === "user" ? "U" : "E";


            const content = document.createElement("div");

            content.className = "message-content";


            const label = document.createElement("span");

            label.className = "message-sender";

            label.textContent =
                sender === "user" ? "YOU" : "ETHER";


            const bubble = document.createElement("div");

            bubble.className = "message-bubble";

            bubble.textContent = String(message);


            content.append(label, bubble);

            row.append(avatar, content);

            chatMessages.appendChild(row);


            chatMessages.scrollTop =
                chatMessages.scrollHeight;

        }


        /* =====================================================
           06. TYPING INDICATOR
        ===================================================== */

        function showTyping() {

            if (!chatMessages) return;

            removeTyping();

            const typing = document.createElement("div");

            typing.className =
                "chat-message ether-message";

            typing.id = "etherTyping";


            const avatar = document.createElement("div");

            avatar.className = "message-avatar";

            avatar.textContent = "E";


            const content = document.createElement("div");

            content.className = "message-content";


            const label = document.createElement("span");

            label.className = "message-sender";

            label.textContent = "ETHER";


            const bubble = document.createElement("div");

            bubble.className = "message-bubble";

            bubble.textContent =
                "ETHER is processing your request...";


            content.append(label, bubble);

            typing.append(avatar, content);

            chatMessages.appendChild(typing);


            chatMessages.scrollTop =
                chatMessages.scrollHeight;

        }


        function removeTyping() {

            document.getElementById("etherTyping")?.remove();

        }


        /* =====================================================
           07. FABRIC DATABASE
        ===================================================== */

        const fabricKnowledge = [

            {
                name: "Lawn",
                price: 1200,
                qualities: ["Everyday", "Premium"],
                description:
                    "Lightweight, breathable fabric ideal for summer."
            },

            {
                name: "Silk",
                price: 3200,
                qualities: ["Luxury", "Premium"],
                description:
                    "Smooth and elegant fabric for formal occasions."
            },

            {
                name: "Chiffon",
                price: 1800,
                qualities: ["Premium", "Luxury"],
                description:
                    "Light flowing fabric for dupattas and elegant outfits."
            },

            {
                name: "Cotton",
                price: 900,
                qualities: ["Everyday", "Premium"],
                description:
                    "Comfortable and breathable everyday fabric."
            },

            {
                name: "Bridal",
                price: 5500,
                qualities: ["Bridal", "Luxury"],
                description:
                    "Decorative fabrics for weddings and special occasions."
            },

            {
                name: "Organza",
                price: 2500,
                qualities: ["Premium", "Luxury"],
                description:
                    "Sheer structured fabric for formal and festive designs."
            },

            {
                name: "Velvet",
                price: 3500,
                qualities: ["Luxury", "Premium"],
                description:
                    "Rich textured fabric suitable for winter and evening wear."
            },

            {
                name: "Linen",
                price: 1600,
                qualities: ["Premium", "Everyday"],
                description:
                    "Natural-looking, breathable and comfortable fabric."
            },

            {
                name: "Khaddar",
                price: 1300,
                qualities: ["Everyday", "Premium"],
                description:
                    "Warm fabric suitable for winter outfits."
            }

        ];


        /* =====================================================
           08. FABRIC RECOMMENDATIONS
        ===================================================== */

        function recommendFabric(query) {

            const q = query.toLowerCase();

            let selected = [];

            if (
                q.includes("wedding") ||
                q.includes("bridal") ||
                q.includes("shaadi")
            ) {

                selected = fabricKnowledge.filter(f =>
                    ["Bridal", "Silk", "Organza"].includes(f.name)
                );

            } else if (
                q.includes("summer") ||
                q.includes("garmi") ||
                q.includes("hot")
            ) {

                selected = fabricKnowledge.filter(f =>
                    ["Lawn", "Cotton", "Linen"].includes(f.name)
                );

            } else if (
                q.includes("winter") ||
                q.includes("sardi")
            ) {

                selected = fabricKnowledge.filter(f =>
                    ["Velvet", "Khaddar"].includes(f.name)
                );

            } else if (
                q.includes("budget") ||
                q.includes("cheap") ||
                q.includes("affordable")
            ) {

                selected = [...fabricKnowledge]
                    .sort((a, b) => a.price - b.price)
                    .slice(0, 3);

            } else if (
                q.includes("luxury") ||
                q.includes("premium")
            ) {

                selected = fabricKnowledge
                    .filter(f =>
                        f.qualities.includes("Luxury") ||
                        f.qualities.includes("Premium")
                    )
                    .slice(0, 4);

            } else {

                selected = fabricKnowledge.slice(0, 4);

            }


            return selected.map(fabric =>

                `${fabric.name} — Approx. Rs. ${fabric.price}/meter\n` +
                fabric.description

            ).join("\n\n");

        }


        /* =====================================================
           09. SUIT CALCULATOR
        ===================================================== */

        function calculateSuits(meters) {

            if (
                !Number.isFinite(meters) ||
                meters <= 0
            ) {

                return "Please enter a valid fabric quantity.";

            }

            const suits = Math.floor(
                meters / CONFIG.METERS_PER_SUIT
            );

            const remaining = Number(
                (meters % CONFIG.METERS_PER_SUIT).toFixed(2)
            );

            return (
                `Fabric Quantity: ${meters} meters\n\n` +
                `Estimated Complete Suits: ${suits}\n` +
                `Remaining Fabric: ${remaining} meters\n\n` +
                `Calculation: ${CONFIG.METERS_PER_SUIT} meters per suit.`
            );

        }


        function updateCalculatorDisplay(meters) {

            if (!calculatorResult) return;

            const suits = Math.floor(
                meters / CONFIG.METERS_PER_SUIT
            );

            const remaining = Number(
                (meters % CONFIG.METERS_PER_SUIT).toFixed(2)
            );

            calculatorResult.replaceChildren();

            const title = document.createElement("span");

            title.textContent = "ESTIMATED SUITS";


            const value = document.createElement("strong");

            value.textContent = suits;


            const detail = document.createElement("small");

            detail.textContent =
                `Remaining: ${remaining} meters | 4.5 meters per suit`;


            calculatorResult.append(title, value, detail);

        }


        if (calculateButton) {

            calculateButton.addEventListener("click", () => {

                const meters = Number(fabricMeters?.value);

                if (!fabricMeters?.value || meters <= 0) {

                    if (calculatorResult) {

                        calculatorResult.textContent =
                            "Please enter a valid quantity.";

                    }

                    fabricMeters?.focus();

                    return;

                }

                const result = calculateSuits(meters);

                updateCalculatorDisplay(meters);

                addMessage(result, "ether");

            });

        }


        /* =====================================================
           10. DESIGN INTELLIGENCE
        ===================================================== */

        function designAdvisor(query) {

            const q = query.toLowerCase();

            if (
                q.includes("wedding") ||
                q.includes("shaadi") ||
                q.includes("bridal")
            ) {

                return `
DESIGN INTELLIGENCE: WEDDING

Recommended fabrics:
• Silk
• Bridal
• Organza

Design direction:
• Elegant embroidery
• Traditional detailing
• Champagne and jewel-tone combinations

ETHER TIP:
Choose fabric according to the season and embroidery weight.
                `;

            }


            if (
                q.includes("office") ||
                q.includes("formal")
            ) {

                return `
DESIGN INTELLIGENCE: FORMAL

Recommended fabrics:
• Cotton
• Linen
• Premium Silk

Design direction:
• Clean silhouettes
• Minimal embroidery
• Sophisticated neutral colors.
                `;

            }


            if (
                q.includes("casual") ||
                q.includes("daily")
            ) {

                return `
DESIGN INTELLIGENCE: DAILY WEAR

Recommended fabrics:
• Lawn
• Cotton
• Linen

Design direction:
• Comfortable cuts
• Minimal detailing
• Breathable fabrics.
                `;

            }


            return `
DESIGN INTELLIGENCE

Please tell me your occasion.

I can recommend designs for:
• Wedding
• Bridal
• Formal
• Office
• Casual
• Summer
• Winter
            `;

        }


        /* =====================================================
           11. ORDER TRACKING
        ===================================================== */

        async function findOrder(query) {

            const orderMatch =
                query.match(/TXR-[A-Z0-9-]+/i);

            if (!orderMatch) {

                return `
To check your order, please enter your order ID.

Example: TXR-2026-0001

You must be logged in with the email used for your order.
                `;

            }


            if (!supabaseClient) {

                return "Database connection is unavailable.";

            }


            if (!currentUser) {

                return "Please log in to your TEXORA account first.";

            }


            const orderID =
                orderMatch[0].toUpperCase();


            try {

                const { data, error } = await supabaseClient
                    .from("orders")
                    .select(
                        "order_id,total_amount,total_meters,order_status,created_at"
                    )
                    .eq("order_id", orderID)
                    .eq("customer_email", currentUser.email)
                    .maybeSingle();


                if (error) throw error;


                if (!data) {

                    return "No matching order was found for your account.";

                }


                return `
ORDER ORACLE — ORDER FOUND

Order ID: ${data.order_id}

Status: ${data.order_status}

Fabric Quantity: ${data.total_meters} meters

Total Amount: Rs. ${data.total_amount}

Order Date: ${new Date(data.created_at).toLocaleDateString("en-PK")}

ETHER is monitoring your order information.
                `;

            } catch (error) {

                console.error(
                    "ETHER ORDER TRACKING:",
                    error
                );

                return "Unable to retrieve your order right now. Please try again.";

            }

        }


        /* =====================================================
           12. LOCAL INTELLIGENCE
        ===================================================== */

        async function processLocalQuestion(query) {

            const q = query.toLowerCase().trim();


            if (!q) {

                return null;

            }


            // Calculator

            if (
                q.includes("suit") &&
                (
                    q.includes("meter") ||
                    q.includes("calculate") ||
                    q.includes("fabric")
                )
            ) {

                const numbers =
                    q.match(/\d+(?:\.\d+)?/);

                if (numbers) {

                    return calculateSuits(
                        Number(numbers[0])
                    );

                }

            }


            // Exact order tracking

            if (
                q.includes("order") &&
                /TXR-[A-Z0-9-]+/i.test(query)
            ) {

                return await findOrder(query);

            }


            // Fabric price intelligence

            if (
                q.includes("budget") ||
                q.includes("price") ||
                q.includes("cheap") ||
                q.includes("affordable")
            ) {

                return `
PRICE INTELLIGENCE

${recommendFabric(query)}

Prices are illustrative estimates. Actual marketplace prices may vary.
                `;

            }


            // Fabric recommendations

            if (
                q.includes("recommend fabric") ||
                q.includes("suggest fabric") ||
                q.includes("which fabric")
            ) {

                return `
FABRIC INTELLIGENCE

${recommendFabric(query)}
                `;

            }


            return null;

        }


        /* =====================================================
           13. REAL AI BACKEND CONNECTION
        ===================================================== */

        async function askEtherAI(message) {

            const controller = new AbortController();

            const timeout = setTimeout(
                () => controller.abort(),
                CONFIG.REQUEST_TIMEOUT
            );


            try {

                const response = await fetch(
                    CONFIG.API_URL,
                    {

                        method: "POST",

                        headers: {
                            "Content-Type": "application/json"
                        },

                        body: JSON.stringify({

                            message: message,

                            history: conversationHistory,

                            page: "ether-dashboard",

                            language: "auto"

                        }),

                        signal: controller.signal

                    }
                );


                const data = await response.json();


                if (!response.ok || !data.success) {

                    throw new Error(
                        data.message ||
                        data.error ||
                        `AI server returned HTTP ${response.status}`
                    );

                }


                const reply =
                    data.reply || data.assistant;


                if (
                    typeof reply !== "string" ||
                    !reply.trim()
                ) {

                    throw new Error(
                        "ETHER received an empty AI response."
                    );

                }


                conversationHistory.push({

                    role: "user",

                    content: message

                });


                conversationHistory.push({

                    role: "assistant",

                    content: reply

                });


                conversationHistory =
                    conversationHistory.slice(
                        -CONFIG.MAX_HISTORY
                    );


                saveConversationHistory();


                return reply;


            } catch (error) {

                console.error(
                    "ETHER AI BACKEND ERROR:",
                    error
                );

                if (error.name === "AbortError") {

                    throw new Error(
                        "ETHER response timed out. Please try again."
                    );

                }

                if (error instanceof TypeError) {

                    throw new Error(
                        "Cannot connect to ETHER AI server. Make sure node server.js is running on port 3000."
                    );

                }

                throw error;

            } finally {

                clearTimeout(timeout);

            }

        }


        /* =====================================================
           14. CHAT HISTORY
        ===================================================== */

        function loadConversationHistory() {

            try {

                const saved = sessionStorage.getItem(
                    CONFIG.HISTORY_KEY
                );

                if (!saved) return;

                const parsed = JSON.parse(saved);

                if (Array.isArray(parsed)) {

                    conversationHistory =
                        parsed.filter(item =>
                            item &&
                            ["user", "assistant"].includes(item.role) &&
                            typeof item.content === "string"
                        ).slice(-CONFIG.MAX_HISTORY);

                }

            } catch (error) {

                console.warn(
                    "ETHER HISTORY:",
                    error
                );

                conversationHistory = [];

            }

        }


        function saveConversationHistory() {

            try {

                sessionStorage.setItem(
                    CONFIG.HISTORY_KEY,
                    JSON.stringify(conversationHistory)
                );

            } catch (error) {

                console.warn(
                    "ETHER HISTORY SAVE:",
                    error
                );

            }

        }


        loadConversationHistory();


        /* =====================================================
           15. MAIN QUESTION PROCESSOR
        ===================================================== */

        async function processQuestion(query) {

            const question = query.trim();

            if (!question) {

                return "Please enter your question.";

            }


            // Exact local tasks first

            const localReply =
                await processLocalQuestion(question);

            if (localReply) {

                return localReply;

            }


            // Everything else goes to real AI

            return await askEtherAI(question);

        }


        /* =====================================================
           16. CHAT FORM
        ===================================================== */

        if (chatForm && chatInput) {

            chatForm.addEventListener(
                "submit",
                async event => {

                    event.preventDefault();


                    const query =
                        chatInput.value.trim();


                    if (!query || isProcessing) return;


                    isProcessing = true;


                    addMessage(query, "user");


                    chatInput.value = "";


                    if (sendButton) {

                        sendButton.disabled = true;

                    }


                    showTyping();


                    try {

                        const response =
                            await processQuestion(query);


                        removeTyping();


                        addMessage(
                            response,
                            "ether"
                        );


                    } catch (error) {

                        console.error(
                            "ETHER ENGINE:",
                            error
                        );


                        removeTyping();


                        addMessage(
                            `ETHER CONNECTION ERROR: ${error.message}`,
                            "ether"
                        );

                    } finally {

                        isProcessing = false;


                        if (sendButton) {

                            sendButton.disabled = false;

                        }


                        chatInput.focus();

                    }

                }
            );

        }


        /* =====================================================
           17. QUICK PROMPTS + MODULE CARDS
        ===================================================== */

        document.querySelectorAll("[data-prompt]")
            .forEach(button => {

                button.addEventListener("click", () => {

                    const prompt =
                        button.dataset.prompt;


                    if (
                        !chatInput ||
                        !chatForm ||
                        !prompt ||
                        isProcessing
                    ) {

                        return;

                    }


                    chatInput.value = prompt;


                    chatForm.requestSubmit();


                    document.getElementById("etherChatPanel")
                        ?.scrollIntoView({

                            behavior: "smooth",

                            block: "center"

                        });

                });

            });


        /* =====================================================
           18. SIDEBAR NAVIGATION
        ===================================================== */

        const navigationPrompts = {

            overview:
                "Tell me about ETHER intelligence and TEXORA 2050.",

            fabric:
                "Recommend premium fabrics and explain their uses.",

            design:
                "Recommend fabric and design for a Pakistani fashion occasion.",

            tailoring:
                "Help me calculate fabric meters for stitching and explain the tailoring process.",

            orders:
                "Explain TEXORA order tracking and how I can check my order.",

            inventory:
                "Help me understand fabric inventory, stock management and marketplace updates.",

            trends:
                "Analyze Pakistani textile trends and future fabric innovations."

        };


        const navigationButtons =
            document.querySelectorAll(".ether-nav-item");


        navigationButtons.forEach(button => {

            button.addEventListener("click", () => {

                navigationButtons.forEach(item => {

                    item.classList.remove("active");

                });


                button.classList.add("active");


                const section =
                    button.dataset.section;


                const prompt =
                    navigationPrompts[section];


                if (prompt && chatInput && chatForm) {

                    chatInput.value = prompt;


                    document.getElementById("etherChatPanel")
                        ?.scrollIntoView({

                            behavior: "smooth",

                            block: "center"

                        });


                    chatInput.focus();

                }

            });

        });


        /* =====================================================
           19. VOICE RECOGNITION
        ===================================================== */

        const SpeechRecognition =
            window.SpeechRecognition ||
            window.webkitSpeechRecognition;


        if (voiceButton) {

            if (SpeechRecognition) {

                recognition =
                    new SpeechRecognition();


                recognition.lang = "ur-PK";

                recognition.interimResults = false;

                recognition.continuous = false;


                recognition.onstart = () => {

                    voiceButton.classList.add("recording");

                    voiceButton.setAttribute(
                        "aria-label",
                        "Listening"
                    );

                };


                recognition.onresult = event => {

                    const transcript =
                        event.results[0][0].transcript;


                    if (chatInput) {

                        chatInput.value = transcript;

                        chatInput.focus();

                    }

                };


                recognition.onerror = event => {

                    console.error(
                        "ETHER VOICE ERROR:",
                        event.error
                    );


                    addMessage(
                        "Voice recognition error. Please try again or type your question.",
                        "ether"
                    );

                };


                recognition.onend = () => {

                    voiceButton.classList.remove("recording");

                    voiceButton.setAttribute(
                        "aria-label",
                        "Start voice input"
                    );

                };


                voiceButton.addEventListener("click", () => {

                    try {

                        recognition.start();

                    } catch (error) {

                        console.warn(
                            "VOICE ALREADY ACTIVE:",
                            error
                        );

                    }

                });


            } else {

                voiceButton.addEventListener("click", () => {

                    addMessage(
                        "Your browser does not support voice recognition. Please use Google Chrome.",
                        "ether"
                    );

                });

            }

        }


        /* =====================================================
           20. AI CAPABILITY STATUS
        ===================================================== */

        async function checkAIConnection() {

            if (!capabilityStatus) return;

            try {

                const response = await fetch(
                    "http://localhost:3000/",
                    {
                        method: "GET"
                    }
                );


                if (!response.ok) {

                    throw new Error("Backend unavailable");

                }


                capabilityStatus.className =
                    "capability-active";

                capabilityStatus.innerHTML = `
                    <i class="fa-solid fa-circle-check"></i>
                    BACKEND ONLINE
                `;


            } catch (error) {

                capabilityStatus.className =
                    "capability-checking";

                capabilityStatus.innerHTML = `
                    <i class="fa-solid fa-circle-exclamation"></i>
                    OFFLINE
                `;

                console.warn(
                    "ETHER BACKEND STATUS:",
                    error
                );

            }

        }


        checkAIConnection();


        /* =====================================================
           21. SPEECH RESPONSE
        ===================================================== */

        function speak(message, language = "en-US") {

            if (!("speechSynthesis" in window)) return;

            window.speechSynthesis.cancel();


            const speech =
                new SpeechSynthesisUtterance(
                    String(message)
                );


            speech.lang = language;

            speech.rate = 0.95;

            speech.pitch = 1.05;


            window.speechSynthesis.speak(speech);

        }


        /* =====================================================
           22. GLOBAL ETHER API
        ===================================================== */

        /*
           IMPORTANT:
           Existing floating ETHER functions are preserved.
           Dashboard functions are merged into window.ETHER.
        */

        window.ETHER = {

            ...(window.ETHER || {}),

            speak,

            calculateSuits,

            recommendFabric,

            processQuestion,

            askAI: askEtherAI,

            getUser: () => currentUser,

            getSupabase: () => supabaseClient

        };


        /* =====================================================
           23. INITIALIZATION
        ===================================================== */

        if (coreStatus) {

            coreStatus.textContent =
                "CORE ACTIVE";

        }


        console.log(
            "%c TEXORA 2050 — ETHER DASHBOARD ACTIVATED ",
            "background:#39294F;color:white;padding:10px;font-weight:bold;"
        );


        console.log("ETHER CORE: ONLINE");

        console.log("LOCAL INTELLIGENCE: READY");

        console.log("AI BACKEND: CONNECTING");

        console.log("SUPABASE: INITIALIZED");

        console.log("SIDEBAR: READY");

        console.log("QUICK PROMPTS: READY");

    }

})();