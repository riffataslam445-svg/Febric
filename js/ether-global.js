
/* =========================================================
   TEXORA 2050 — ETHER GLOBAL INTELLIGENCE
   VERSION 2.1

   FEATURES:
   01. Auto Inject Assistant UI
   02. AI Backend Connection
   03. Multilingual Text Chat
   04. Voice Recognition
   05. Text To Speech
   06. Website Navigation
   07. Fabric Intelligence
   08. Suit Calculator
   09. Persistent Conversation Memory
   10. Global Website Integration
========================================================= */

(() => {

    "use strict";


    /* =====================================================
       01. CONFIGURATION
    ===================================================== */

    const ETHER = {

        apiURL: "http://localhost:3000/api/ether-chat",

        voiceEnabled: true,

        recognition: null,

        isListening: false,

        language: "auto",

        history: [],

        maxHistory: 20,

        storageKey: "texoraEtherHistory"

    };


    /* =====================================================
       02. WEBSITE ROUTES
    ===================================================== */

    const routes = {

        home: "index.html",
        shop: "shop.html",
        cart: "cart.html",
        checkout: "checkout.html",
        tailoring: "tailoring.html",
        account: "my-account.html",
        about: "about.html",
        contact: "contact.html",
        assistant: "ether.html",
        login: "login.html",
        designer: "ai-designer.html",
        ecosystem: "ecosystem.html"

    };


    /* =====================================================
       03. RESTORE CONVERSATION
    ===================================================== */

    function restoreHistory() {

        try {

            const saved =
                sessionStorage.getItem(ETHER.storageKey);

            if (saved) {

                const parsed = JSON.parse(saved);

                if (Array.isArray(parsed)) {

                    ETHER.history =
                        parsed.slice(-ETHER.maxHistory);

                }

            }

        }

        catch (error) {

            console.warn("ETHER history restore:", error);

            ETHER.history = [];

        }

    }


    function saveHistory() {

        try {

            sessionStorage.setItem(
                ETHER.storageKey,
                JSON.stringify(
                    ETHER.history.slice(-ETHER.maxHistory)
                )
            );

        }

        catch (error) {

            console.warn("ETHER history save:", error);

        }

    }


    /* =====================================================
       04. AUTO INJECT ASSISTANT UI
    ===================================================== */

    function injectETHER() {

        if (document.getElementById("etherGlobal")) {
            return;
        }

        const etherHTML = `

            <div id="etherGlobal">

                <button
                    id="etherLauncher"
                    type="button"
                    aria-label="Open ETHER">

                    ✧

                </button>

                <div id="etherWindow">

                    <div class="ether-global-header">

                        <div>

                            <div class="ether-global-title">
                                ETHER
                            </div>

                            <div class="ether-global-subtitle">
                                TEXORA 2050 INTELLIGENCE
                            </div>

                        </div>

                        <button
                            id="etherClose"
                            type="button"
                            aria-label="Close ETHER">

                            ×

                        </button>

                    </div>

                    <div class="ether-global-controls">

                        <select
                            id="etherGlobalLanguage"
                            aria-label="Select language">

                            <option value="auto">Auto Detect</option>
                            <option value="en-US">English</option>
                            <option value="ur-PK">Urdu</option>
                            <option value="hi-IN">Hindi</option>
                            <option value="ar-SA">Arabic</option>
                            <option value="fr-FR">French</option>
                            <option value="de-DE">German</option>
                            <option value="es-ES">Spanish</option>
                            <option value="zh-CN">Chinese</option>
                            <option value="tr-TR">Turkish</option>
                            <option value="it-IT">Italian</option>
                            <option value="ja-JP">Japanese</option>
                            <option value="ko-KR">Korean</option>
                            <option value="pt-PT">Portuguese</option>
                            <option value="ru-RU">Russian</option>

                        </select>

                        <span id="etherConnectionStatus">
                            CONNECTING...
                        </span>

                    </div>

                    <div
                        id="etherGlobalMessages"
                        aria-live="polite">
                    </div>

                    <div class="ether-global-input">

                        <button
                            id="etherGlobalVoice"
                            class="ether-global-action"
                            type="button"
                            title="Voice Input"
                            aria-label="Voice input">

                            🎙

                        </button>

                        <input
                            type="text"
                            id="etherGlobalInput"
                            placeholder="Ask ETHER anything..."
                            autocomplete="off">

                        <button
                            id="etherGlobalSend"
                            class="ether-global-action"
                            type="button"
                            aria-label="Send message">

                            ➤

                        </button>

                    </div>

                    <div class="ether-global-footer">

                        BEYOND FABRIC. BEYOND IMAGINATION.

                    </div>

                </div>

            </div>

        `;

        document.body.insertAdjacentHTML(
            "beforeend",
            etherHTML
        );

    }


    /* =====================================================
       05. INITIALIZE ETHER
    ===================================================== */

    function initializeETHER() {

        injectETHER();

        restoreHistory();

        const root =
            document.getElementById("etherGlobal");

        if (!root) return;

        if (root.dataset.initialized === "true") {
            return;
        }

        const get = id =>
            root.querySelector(`#${id}`);

        const launcher = get("etherLauncher");
        const windowBox = get("etherWindow");
        const closeButton = get("etherClose");
        const messages = get("etherGlobalMessages");
        const input = get("etherGlobalInput");
        const sendButton = get("etherGlobalSend");
        const voiceButton = get("etherGlobalVoice");
        const languageSelect = get("etherGlobalLanguage");
        const connectionStatus = get("etherConnectionStatus");

        if (
            !launcher ||
            !windowBox ||
            !closeButton ||
            !messages ||
            !input ||
            !sendButton ||
            !voiceButton ||
            !languageSelect ||
            !connectionStatus
        ) {

            console.error("ETHER UI elements are missing.");

            return;

        }

        root.dataset.initialized = "true";


        /* =================================================
           06. MESSAGE SYSTEM
        ================================================= */

        function addMessage(text, sender = "bot") {

            const message =
                document.createElement("div");

            message.className =
                `ether-global-message ${sender}`;

            message.textContent = String(text);

            messages.appendChild(message);

            messages.scrollTop =
                messages.scrollHeight;

            return message;

        }


        function showTyping() {

            const typing =
                document.createElement("div");

            typing.className =
                "ether-global-message bot ether-typing";

            typing.textContent =
                "ETHER is thinking...";

            messages.appendChild(typing);

            messages.scrollTop =
                messages.scrollHeight;

            return typing;

        }


        function restoreMessages() {

            ETHER.history.forEach(item => {

                if (
                    item.role === "user" ||
                    item.role === "assistant"
                ) {

                    addMessage(
                        item.content,
                        item.role === "user" ? "user" : "bot"
                    );

                }

            });

        }


        restoreMessages();


        /* =================================================
           07. OPEN / CLOSE
        ================================================= */

        function openAssistant() {

            windowBox.classList.add("active");

            input.focus();

        }


        function closeAssistant() {

            windowBox.classList.remove("active");

        }


        launcher.addEventListener(
            "click",
            openAssistant
        );

        closeButton.addEventListener(
            "click",
            closeAssistant
        );


        /* =================================================
           08. LANGUAGE DETECTION
        ================================================= */

        function detectLanguage(text) {

            const selected =
                languageSelect.value;

            ETHER.language = selected;

            if (selected !== "auto") {
                return selected;
            }

            if (/[\u0600-\u06FF]/.test(text)) {
                return "ur-PK";
            }

            if (
                /\b(kya|kaise|hai|hain|kar|karo|kholo|dikhao|mera|meri|mujhe|apka|aap|chahiye|batao|bataiye|acha|theek|kapra|kapray|karna)\b/i.test(text)
            ) {

                return "ur-PK";

            }

            return "en-US";

        }


        /* =================================================
           09. TEXT TO SPEECH
        ================================================= */

        function speak(text, language = "en-US") {

            if (!ETHER.voiceEnabled) return;

            if (!("speechSynthesis" in window)) return;

            window.speechSynthesis.cancel();

            const speech =
                new SpeechSynthesisUtterance(text);

            speech.lang = language;

            speech.rate = 0.95;

            speech.pitch = 1;

            const voices =
                window.speechSynthesis.getVoices();

            const languageCode =
                language.split("-")[0].toLowerCase();

            const selectedVoice =

                voices.find(voice =>
                    voice.lang.toLowerCase() ===
                    language.toLowerCase()
                ) ||

                voices.find(voice =>
                    voice.lang.toLowerCase().startsWith(languageCode)
                );

            if (selectedVoice) {
                speech.voice = selectedVoice;
            }

            window.speechSynthesis.speak(speech);

        }


        /* =================================================
           10. WEBSITE NAVIGATION
        ================================================= */

        function navigate(command) {

            const text =
                command.toLowerCase().trim();

            console.log(
                "ETHER NAVIGATION COMMAND:",
                text
            );


            // GO BACK

            if (
                /^(go back|previous page|peeche jao)$/i.test(text)
            ) {

                window.history.back();

                return true;

            }


            // REFRESH

            if (
                /^(refresh|reload|page refresh karo)$/i.test(text)
            ) {

                window.location.reload();

                return true;

            }


            // PAGE COMMANDS

            const commands = [

                {
                    words: [
                        "login",
                        "log in",
                        "sign in",
                        "open login page"
                    ],
                    route: routes.login
                },

                {
                    words: [
                        "signup",
                        "sign up",
                        "create account"
                    ],
                    route: routes.login
                },

                {
                    words: [
                        "my account",
                        "open account",
                        "profile"
                    ],
                    route: routes.account
                },

                {
                    words: [
                        "tailoring",
                        "stitching",
                        "silai",
                        "open tailoring"
                    ],
                    route: routes.tailoring
                },

                {
                    words: [
                        "checkout",
                        "payment",
                        "open checkout"
                    ],
                    route: routes.checkout
                },

                {
                    words: [
                        "cart",
                        "basket",
                        "open cart"
                    ],
                    route: routes.cart
                },

                {
                    words: [
                        "shop",
                        "fabric store",
                        "open fabrics",
                        "explore fabrics"
                    ],
                    route: routes.shop
                },

                {
                    words: [
                        "ai designer",
                        "design studio",
                        "open designer"
                    ],
                    route: routes.designer
                },

                {
                    words: [
                        "about us",
                        "about page",
                        "open about"
                    ],
                    route: routes.about
                },

                {
                    words: [
                        "contact us",
                        "contact page",
                        "open contact"
                    ],
                    route: routes.contact
                },

                {
                    words: [
                        "ether page",
                        "assistant page",
                        "open ether"
                    ],
                    route: routes.assistant
                },

                {
                    words: [
                        "ecosystem",
                        "open ecosystem"
                    ],
                    route: routes.ecosystem
                },

                {
                    words: [
                        "home",
                        "homepage",
                        "main page",
                        "open home"
                    ],
                    route: routes.home
                }

            ];


            for (const item of commands) {

                const matched =
                    item.words.some(word =>
                        text === word ||
                        text.includes(word)
                    );

                if (matched) {

                    const destination =
                        new URL(
                            item.route,
                            document.baseURI
                        );

                    console.log(
                        "ETHER OPENING:",
                        destination.href
                    );

                    window.location.assign(destination.href);

                    return true;

                }

            }

            return false;

        }


        /* =================================================
           11. LOCAL INTELLIGENCE
        ================================================= */

        function localIntelligence(text, language) {

            const lower =
                text.toLowerCase();


            // GREETINGS

            if (
                /^(hello|hi|hey|salam|assalam|assalam o alaikum|good morning|good evening)[!. ]*$/i.test(lower)
            ) {

                return language === "ur-PK"

                    ? "Assalam o Alaikum! Main ETHER hoon, TEXORA 2050 ka intelligent assistant. Aap kya maloom karna chahti hain?"

                    : "Hello! I am ETHER, your TEXORA 2050 intelligent assistant. How can I help you today?";

            }


            // SUIT CALCULATOR

            if (
                lower.includes("suit") ||
                lower.includes("meter") ||
                lower.includes("meters")
            ) {

                const match =
                    lower.match(/(\d+(?:\.\d+)?)/);

                if (match) {

                    const meters =
                        Number(match[1]);

                    if (!Number.isFinite(meters) || meters < 0) {
                        return "Please enter a valid fabric quantity.";
                    }

                    const suits =
                        Math.floor(meters / 4.5);

                    const remaining =
                        (meters - suits * 4.5).toFixed(1);

                    return language === "ur-PK"

                        ? `${meters} meter kapray se taqreeban ${suits} suit ban sakte hain. Baqi kapra ${remaining} meter hoga. Yeh estimate hai; actual requirement design aur size ke mutabiq badal sakti hai.`

                        : `Approximately ${suits} suits can be made from ${meters} meters of fabric. Remaining fabric: ${remaining} meters. This is an estimate; actual requirements depend on design and size.`;

                }

                return language === "ur-PK"

                    ? "Aik suit ke liye aam tor par taqreeban 4.5 meter kapra darkar hota hai."

                    : "One suit generally requires approximately 4.5 meters of fabric.";

            }


            // TIME

            if (
                lower.includes("time") ||
                lower.includes("waqt")
            ) {

                return new Date().toLocaleTimeString();

            }


            // DATE

            if (
                lower.includes("date") ||
                lower.includes("tareekh")
            ) {

                return new Date().toLocaleDateString();

            }


            // STOP VOICE

            if (
                lower.includes("stop voice") ||
                lower.includes("voice band")
            ) {

                window.speechSynthesis?.cancel();

                return "Voice stopped.";

            }


            return null;

        }


        /* =================================================
           12. AI BACKEND CONNECTION
        ================================================= */

        async function askAI(text, language) {

            const typing =
                showTyping();

            const controller =
                new AbortController();

            const timeout =
                setTimeout(() => controller.abort(), 60000);

            try {

                connectionStatus.textContent =
                    "AI CONNECTING...";

                const response =
                    await fetch(ETHER.apiURL, {

                        method: "POST",

                        headers: {
                            "Content-Type": "application/json"
                        },

                        signal: controller.signal,

                        body: JSON.stringify({

                            message: text,

                            history: ETHER.history.slice(-10),

                            page: window.location.pathname,

                            language: language

                        })

                    });


                const data =
                    await response.json();

                if (!response.ok || !data.success) {

                    throw new Error(
                        data.error ||
                        data.message ||
                        `Server error: ${response.status}`
                    );

                }


                const reply =
                    data.reply ||
                    data.assistant ||
                    "I could not generate a response.";

                typing.remove();

                addMessage(reply, "bot");


                // SAVE CONVERSATION

                ETHER.history.push(
                    {
                        role: "user",
                        content: text
                    },
                    {
                        role: "assistant",
                        content: reply
                    }
                );

                ETHER.history =
                    ETHER.history.slice(-ETHER.maxHistory);

                saveHistory();


                speak(reply, language);

                connectionStatus.textContent =
                    "AI ONLINE";

                return reply;

            }

            catch (error) {

                typing.remove();

                console.error(
                    "ETHER AI ERROR:",
                    error
                );

                connectionStatus.textContent =
                    "AI OFFLINE";

                const fallback =
                    error.name === "AbortError"

                        ? "ETHER response timed out. Please try again."

                        : "ETHER AI backend is unavailable. Check that your backend is running on port 3000. Error: " + error.message;

                addMessage(fallback, "bot");

                return null;

            }

            finally {

                clearTimeout(timeout);

            }

        }


        /* =================================================
           13. MAIN MESSAGE PROCESSOR
        ================================================= */

        async function processMessage(text) {

            if (!text || !text.trim()) return;

            text = text.trim();

            const language =
                detectLanguage(text);

            addMessage(text, "user");


            // NAVIGATION

            const navigationResult =
                navigate(text);

            if (navigationResult) return;


            // LOCAL INTELLIGENCE

            const localReply =
                localIntelligence(text, language);

            if (localReply) {

                addMessage(localReply, "bot");

                speak(localReply, language);

                return;

            }


            // AI BACKEND

            await askAI(text, language);

        }


        /* =================================================
           14. SEND MESSAGE
        ================================================= */

        async function sendMessage() {

            const text =
                input.value.trim();

            if (!text || sendButton.disabled) return;

            input.value = "";

            sendButton.disabled = true;

            try {

                await processMessage(text);

            }

            finally {

                sendButton.disabled = false;

                input.focus();

            }

        }


        sendButton.addEventListener(
            "click",
            sendMessage
        );


        input.addEventListener(
            "keydown",
            event => {

                if (event.key === "Enter") {

                    event.preventDefault();

                    sendMessage();

                }

            }
        );


        /* =================================================
           15. VOICE RECOGNITION
        ================================================= */

        const SpeechRecognition =
            window.SpeechRecognition ||
            window.webkitSpeechRecognition;


        if (SpeechRecognition) {

            ETHER.recognition =
                new SpeechRecognition();

            ETHER.recognition.continuous = false;

            ETHER.recognition.interimResults = false;

            ETHER.recognition.maxAlternatives = 1;


            ETHER.recognition.onstart = () => {

                ETHER.isListening = true;

                voiceButton.classList.add("listening");

                connectionStatus.textContent =
                    "LISTENING...";

            };


            ETHER.recognition.onresult = event => {

                const spokenText =
                    event.results[0][0].transcript;

                input.value = spokenText;

                sendMessage();

            };


            ETHER.recognition.onerror = event => {

                ETHER.isListening = false;

                voiceButton.classList.remove("listening");

                connectionStatus.textContent =
                    "VOICE ERROR";

                addMessage(
                    "Voice recognition error: " + event.error,
                    "bot"
                );

            };


            ETHER.recognition.onend = () => {

                ETHER.isListening = false;

                voiceButton.classList.remove("listening");

                connectionStatus.textContent =
                    "ETHER READY";

            };


            voiceButton.addEventListener(
                "click",
                () => {

                    const selected =
                        languageSelect.value;

                    ETHER.recognition.lang =
                        selected === "auto"
                            ? "ur-PK"
                            : selected;

                    try {

                        if (ETHER.isListening) {

                            ETHER.recognition.stop();

                        }

                        else {

                            ETHER.recognition.start();

                        }

                    }

                    catch (error) {

                        console.warn(
                            "ETHER voice:",
                            error
                        );

                    }

                }
            );

        }

        else {

            voiceButton.disabled = true;

            voiceButton.title =
                "Speech recognition is not supported in this browser.";

        }


        /* =================================================
           16. GLOBAL ETHER API
        ================================================= */

        window.ETHERGlobal = {

            speak,

            stopVoice() {

                if ("speechSynthesis" in window) {

                    window.speechSynthesis.cancel();

                }

            },

            openAssistant,

            closeAssistant,

            navigate,

            ask: processMessage,

            getHistory() {

                return [...ETHER.history];

            },

            clearHistory() {

                ETHER.history = [];

                saveHistory();

                messages.innerHTML = "";

                addMessage(
                    "ETHER conversation restarted.",
                    "bot"
                );

            },

            setLanguage(language) {

                const option =
                    [...languageSelect.options].find(
                        item => item.value === language
                    );

                if (!option) return;

                languageSelect.value = language;

                ETHER.language = language;

            }

        };


        /* =================================================
           17. INITIAL STATUS
        ================================================= */

        if (ETHER.history.length === 0) {

            addMessage(
                "Hello! I am ETHER, your TEXORA 2050 intelligent assistant. Ask me about fabrics, tailoring, suit calculations or your TEXORA website."
            );

        }


        connectionStatus.textContent =
            "ETHER READY";


        console.log(
            "ETHER GLOBAL INTELLIGENCE V2.1: ONLINE"
        );

    }


    /* =====================================================
       18. DOM READY
    ===================================================== */

    if (document.readyState === "loading") {

        document.addEventListener(
            "DOMContentLoaded",
            initializeETHER,
            { once: true }
        );

    }

    else {

        initializeETHER();

    }

})();
