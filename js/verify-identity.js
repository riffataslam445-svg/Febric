
/* ============================================
   TEXORA 2050 — THREADVERSE IDENTITY ENGINE
   ORBITAL + PRISMATIC VERIFICATION

   ROOT DIRECTORY VERSION

   FEATURES:
   1. Supabase Authentication Check
   2. Orbital Signal Synchronization
   3. Animated Orbit System
   4. Random Color Matrix
   5. Four-Step Security Challenge
   6. Three Retry Attempts
   7. Session Verification
   8. Verification Progress
   9. Automatic Home Page Redirect
============================================ */

(() => {

    "use strict";


    // =========================================
    // 01. SUPABASE CONFIGURATION
    // =========================================

    const SUPABASE_URL =
        "https://jnrdyjegjwubiwerwfgi.supabase.co";

    const SUPABASE_KEY =
        "sb_publishable_wfeq429VVP2dsDJnXhWtrg_2aAm0sne";


    // =========================================
    // 02. ROOT PAGE ROUTES
    // =========================================

    const ROUTES = {

        login: "/login.html",

        home: "/index.html"

    };


    // =========================================
    // 03. SUPABASE INITIALIZATION
    // =========================================

    if (!window.supabase) {

        console.error(
            "TEXORA ERROR: Supabase library not loaded."
        );

        return;

    }


    const supabaseClient =
        window.supabase.createClient(
            SUPABASE_URL,
            SUPABASE_KEY
        );


    // =========================================
    // 04. PAGE ELEMENTS
    // =========================================

    const signal =
        document.getElementById("orbitSignal");

    const button =
        document.getElementById("syncButton");

    const message =
        document.getElementById("identityMessage");

    const meter =
        document.getElementById("syncMeter");

    const title =
        document.getElementById("syncTitle");

    const description =
        document.getElementById("syncDescription");


    const universe =
        document.getElementById("universe");

    const syncInformation =
        document.getElementById("syncInformation");


    // =========================================
    // 05. MATRIX ELEMENTS
    // =========================================

    const matrix =
        document.getElementById("matrixVerification");

    const matrixCells =
        document.querySelectorAll(".matrix-cell");

    const matrixStart =
        document.getElementById("matrixStartButton");

    const matrixStatus =
        document.getElementById("matrixStatus");

    const matrixMessage =
        document.getElementById("matrixMessage");

    const matrixProgress =
        document.getElementById("matrixProgress");

    const matrixProgressBar =
        document.getElementById("matrixProgressBar");


    // =========================================
    // 06. ELEMENT VALIDATION
    // =========================================

    if (
        !signal ||
        !button ||
        !message ||
        !meter ||
        !title ||
        !description ||
        !universe ||
        !syncInformation ||
        !matrix ||
        matrixCells.length !== 9 ||
        !matrixStart ||
        !matrixStatus ||
        !matrixMessage ||
        !matrixProgress ||
        !matrixProgressBar
    ) {

        console.error(
            "TEXORA ERROR: Required verification HTML elements are missing."
        );

        return;

    }


    // =========================================
    // 07. SYSTEM VARIABLES
    // =========================================

    let angle = 0;

    let animationFrame = null;

    let orbitalVerified = false;

    let matrixRunning = false;

    let identityActivated = false;

    let secretSequence = [];

    let userSequence = [];

    let attempts = 0;


    const MAX_ATTEMPTS = 3;

    const SEQUENCE_LENGTH = 4;


    const colors = [

        "#a987d4",
        "#d5a8b8",
        "#d5b36f",
        "#82b9bd",
        "#a4b98a",
        "#b59ad9",
        "#e49c83",
        "#91a9d4",
        "#c49aaf"

    ];


    // =========================================
    // 08. HOME PAGE REDIRECT
    // =========================================

    function redirectToHome() {

        console.log(
            "TEXORA: Redirecting to Home Page..."
        );

        window.location.replace(
            ROUTES.home
        );

    }


    // =========================================
    // 09. AUTHENTICATION CHECK
    // =========================================

    async function checkUser() {

        try {

            const { data, error } =
                await supabaseClient.auth.getSession();


            if (error) {

                throw error;

            }


            if (!data.session) {

                console.warn(
                    "TEXORA: No authenticated session found."
                );

                window.location.replace(
                    ROUTES.login
                );

                return false;

            }


            console.log(
                "TEXORA AUTHENTICATED SESSION FOUND."
            );


            return true;

        }

        catch (error) {

            console.error(
                "TEXORA AUTHENTICATION ERROR:",
                error
            );


            window.location.replace(
                ROUTES.login
            );

            return false;

        }

    }


    // =========================================
    // 10. ORBITAL ANIMATION
    // =========================================

    function animateOrbit() {

        if (orbitalVerified) {

            return;

        }


        angle = (angle + 1.4) % 360;


        signal.style.transform =
            `rotate(${angle}deg)`;


        const distance = Math.min(

            angle,

            360 - angle

        );


        const alignment = Math.max(

            0,

            100 - (distance / 90) * 100

        );


        meter.style.width =
            alignment + "%";


        if (distance < 13) {

            message.textContent =
                "TARGET ALIGNMENT DETECTED — SYNCHRONIZE NOW";

            message.style.color =
                "#a77c45";

        }

        else {

            message.textContent =
                "SYSTEM WAITING FOR USER INPUT";

            message.style.color =
                "#9b86aa";

        }


        animationFrame =
            requestAnimationFrame(animateOrbit);

    }


    // =========================================
    // 11. ORBITAL SYNCHRONIZATION
    // =========================================

    button.addEventListener("click", async () => {

        if (orbitalVerified) {

            return;

        }


        const distance = Math.min(

            angle,

            360 - angle

        );


        if (distance > 13) {

            message.textContent =
                "SIGNAL MISALIGNED — TRY AGAIN";

            message.style.color =
                "#c16c82";

            return;

        }


        orbitalVerified = true;


        cancelAnimationFrame(animationFrame);


        button.disabled = true;

        button.textContent =
            "SYNCHRONIZING...";


        title.textContent =
            "Orbit Synchronized";


        description.textContent =
            "Orbital synchronization successful.";


        message.textContent =
            "FIRST SECURITY STAGE COMPLETED";


        message.style.color =
            "#579a77";


        meter.style.width =
            "100%";


        sessionStorage.setItem(
            "texoraOrbitalVerified",
            "true"
        );


        // UPDATE VERIFICATION STEPS

        const steps =
            document.querySelectorAll(".step");


        if (steps[1]) {

            steps[1].classList.remove("active");

            steps[1].classList.add("completed");

            const stepIcon =
                steps[1].querySelector("b");

            if (stepIcon) {

                stepIcon.textContent = "✓";

            }

        }


        if (steps[2]) {

            steps[2].classList.add("active");

        }


        // OPEN MATRIX AFTER ORBIT

        setTimeout(() => {

            universe.hidden = true;

            syncInformation.hidden = true;

            matrix.hidden = false;


            matrixStatus.textContent =
                "PRISMATIC CHALLENGE READY";


            matrixMessage.textContent =
                "PRESS START TO GENERATE YOUR COLOR SEQUENCE";


            matrixStart.disabled = false;

        }, 1200);

    });


    // =========================================
    // 12. GENERATE RANDOM COLOR SEQUENCE
    // =========================================

    function generateMatrix() {

        secretSequence = [];


        const availableCells = [

            0, 1, 2,

            3, 4, 5,

            6, 7, 8

        ];


        while (
            secretSequence.length < SEQUENCE_LENGTH
        ) {

            const randomIndex = Math.floor(

                Math.random() *
                availableCells.length

            );


            secretSequence.push(

                availableCells.splice(
                    randomIndex,
                    1
                )[0]

            );

        }


        matrixCells.forEach((cell, index) => {

            cell.style.background = `

                linear-gradient(

                    145deg,

                    ${colors[index]},

                    ${colors[index]}aa

                )

            `;


            cell.style.color =
                colors[index];


            cell.classList.remove("active");

            cell.disabled = true;

        });

    }


    // =========================================
    // 13. SHOW SECRET SEQUENCE
    // =========================================

    async function showPattern() {

        matrixRunning = true;

        userSequence = [];


        matrixStart.disabled = true;


        matrixStatus.textContent =
            "OBSERVE THE COLOR SEQUENCE";


        matrixMessage.textContent =
            "MEMORIZE THE ORDER";


        updateProgress();


        matrixCells.forEach(cell => {

            cell.disabled = true;

            cell.classList.remove("active");

        });


        for (const index of secretSequence) {

            const cell =
                matrixCells[index];


            cell.classList.add("active");


            await wait(750);


            cell.classList.remove("active");


            await wait(300);

        }


        matrixCells.forEach(cell => {

            cell.disabled = false;

        });


        matrixRunning = false;


        matrixStatus.textContent =
            "YOUR TURN — REPEAT THE SEQUENCE";


        matrixMessage.textContent =
            "SELECT THE SAME FOUR CELLS IN ORDER";

    }


    // =========================================
    // 14. WAIT FUNCTION
    // =========================================

    function wait(milliseconds) {

        return new Promise(resolve => {

            setTimeout(resolve, milliseconds);

        });

    }


    // =========================================
    // 15. UPDATE PROGRESS
    // =========================================

    function updateProgress() {

        const progress =
            userSequence.length;


        const percentage =

            (progress / SEQUENCE_LENGTH) * 100;


        matrixProgress.textContent =

            `${progress} / ${SEQUENCE_LENGTH}`;


        matrixProgressBar.style.width =

            percentage + "%";

    }


    // =========================================
    // 16. MATRIX CELL INTERACTION
    // =========================================

    matrixCells.forEach(cell => {

        cell.addEventListener("click", async () => {

            if (
                matrixRunning ||
                identityActivated ||
                cell.disabled
            ) {

                return;

            }


            if (!matrixStart.disabled) {

                return;

            }


            const selectedCell = Number(

                cell.dataset.cell

            );


            const expectedCell =

                secretSequence[userSequence.length];


            // WRONG SELECTION

            if (selectedCell !== expectedCell) {

                attempts++;

                matrixRunning = true;


                matrixCells.forEach(item => {

                    item.disabled = true;

                    item.classList.remove("active");

                });


                matrixStatus.textContent =
                    "SEQUENCE MISMATCH";


                matrixStatus.style.color =
                    "#c16c82";


                matrixMessage.textContent =

                    `INCORRECT PATTERN — ATTEMPT ${attempts}/${MAX_ATTEMPTS}`;


                matrixProgressBar.style.width =
                    "0%";


                matrixProgress.textContent =
                    "0 / 4";


                userSequence = [];


                if (attempts >= MAX_ATTEMPTS) {

                    matrixMessage.textContent =
                        "NEW SECURITY SEQUENCE GENERATED";


                    attempts = 0;


                    generateMatrix();

                }

                else {

                    matrixMessage.textContent =
                        "TRY AGAIN — REPEAT THE PATTERN";

                }


                matrixRunning = false;


                matrixStart.disabled = false;


                matrixStart.textContent =
                    "RETRY COLOR CHALLENGE ↗";


                return;

            }


            // CORRECT SELECTION

            userSequence.push(selectedCell);


            cell.classList.add("active");


            cell.disabled = true;


            updateProgress();


            // COMPLETE SEQUENCE

            if (
                userSequence.length === SEQUENCE_LENGTH
            ) {

                await completeIdentity();

            }

        });

    });


    // =========================================
    // 17. START / RETRY MATRIX
    // =========================================

    matrixStart.addEventListener(
        "click",
        async () => {

            if (
                matrixRunning ||
                identityActivated
            ) {

                return;

            }


            matrixStart.disabled = true;


            matrixMessage.textContent =
                "GENERATING NEW COLOR SEQUENCE...";


            generateMatrix();


            await wait(600);


            await showPattern();

        }

    );


    // =========================================
    // 18. FINAL IDENTITY ACTIVATION
    // =========================================

    async function completeIdentity() {

        if (identityActivated) {

            return;

        }


        identityActivated = true;

        matrixRunning = true;


        matrixStart.disabled = true;


        matrixCells.forEach(cell => {

            cell.disabled = true;

        });


        matrixStatus.textContent =
            "COLOR MATRIX VERIFIED";


        matrixStatus.style.color =
            "#579a77";


        matrixMessage.textContent =
            "THREADVERSE IDENTITY CONFIRMED";


        matrixProgressBar.style.width =
            "100%";


        matrixProgress.textContent =
            "4 / 4";


        try {

            const { data, error } =

                await supabaseClient.auth.getSession();


            if (error) {

                throw error;

            }


            if (!data.session) {

                matrixMessage.textContent =
                    "SESSION EXPIRED — PLEASE LOGIN AGAIN";


                identityActivated = false;


                setTimeout(() => {

                    window.location.replace(
                        ROUTES.login
                    );

                }, 2000);


                return;

            }


            // SAVE VERIFICATION FLAGS

            sessionStorage.setItem(
                "texoraOrbitalVerified",
                "true"
            );


            sessionStorage.setItem(
                "texoraMatrixVerified",
                "true"
            );


            sessionStorage.setItem(
                "texoraIdentityActivated",
                "true"
            );


            // UPDATE STEPS

            const steps =
                document.querySelectorAll(".step");


            if (steps[2]) {

                steps[2].classList.remove("active");

                steps[2].classList.add("completed");


                const stepIcon =
                    steps[2].querySelector("b");


                if (stepIcon) {

                    stepIcon.textContent = "✓";

                }

            }


            if (steps[3]) {

                steps[3].classList.add("active");

            }


            // FINAL SUCCESS

            matrixStatus.textContent =
                "IDENTITY ACTIVATED SUCCESSFULLY";


            matrixMessage.textContent =
                "WELCOME TO TEXORA 2050";


            matrixStart.textContent =
                "IDENTITY ACTIVATED ✓";


            console.log(
                "TEXORA IDENTITY ACTIVATED SUCCESSFULLY."
            );


            // REDIRECT TO ROOT HOME PAGE

            setTimeout(() => {

                redirectToHome();

            }, 2500);


        }

        catch (error) {

            console.error(
                "TEXORA IDENTITY ACTIVATION ERROR:",
                error
            );


            identityActivated = false;

            matrixRunning = false;


            matrixStatus.textContent =
                "IDENTITY ACTIVATION ERROR";


            matrixMessage.textContent =
                error.message ||
                "Unable to activate identity. Please try again.";


            matrixStart.disabled = false;

        }

    }


    // =========================================
    // 19. INITIALIZE SYSTEM
    // =========================================

    async function initialize() {

        const authenticated =
            await checkUser();


        if (!authenticated) {

            return;

        }


        matrix.hidden = true;

        universe.hidden = false;

        syncInformation.hidden = false;


        animateOrbit();


        console.log(
            "TEXORA 2050 — THREADVERSE IDENTITY ENGINE ACTIVATED."
        );


        console.log(
            "ORBITAL SYNCHRONIZATION: ACTIVE"
        );


        console.log(
            "PRISMATIC VERIFICATION: ACTIVE"
        );


        console.log(
            "ROOT DIRECTORY ROUTING: ACTIVE"
        );


        console.log(
            "HOME PAGE REDIRECT: ENABLED"
        );

    }


    initialize();


})();
