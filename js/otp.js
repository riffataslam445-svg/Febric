/* =====================================================
   TEXORA 2050
   THREADVERSE IDENTITY ENGINE
   ADVANCED OTP VERIFICATION

   COMPLETE AUTHENTICATION FLOW

   1. Six Digit Email OTP
   2. Automatic OTP Input
   3. Paste OTP Support
   4. OTP Resend
   5. 60 Second Countdown
   6. Customer Profile Registration
   7. Shopkeeper Profile Registration
   8. Pending Shopkeeper Approval
   9. Supabase Profile Integration
   10. Identity Verification Redirect
===================================================== */

(() => {

    "use strict";


    // =================================================
    // 01. SUPABASE CONFIGURATION
    // =================================================

    const SUPABASE_URL =
        "https://jnrdyjegjwubiwerwfgi.supabase.co";

    const SUPABASE_KEY =
        "sb_publishable_wfeq429VVP2dsDJnXhWtrg_2aAm0sne";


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


    // =================================================
    // 02. PAGE ROUTES
    // =================================================

    const ROUTES = {

        login:
            "login.html",

        identity:
            "verify-identity.html"

    };


    // =================================================
    // 03. HTML ELEMENTS
    // =================================================

    const otpForm =
        document.getElementById("otpForm");

    const otpBoxes = [
        ...document.querySelectorAll(".otp-box")
    ];

    const emailDisplay =
        document.getElementById("emailDisplay");

    const otpMessage =
        document.getElementById("otpMessage");

    const verifyButton =
        document.getElementById("verifyButton");

    const resendButton =
        document.getElementById("resendButton");

    const changeEmailButton =
        document.getElementById("changeEmailButton");


    // =================================================
    // 04. HTML VALIDATION
    // =================================================

    if (

        !otpForm ||

        otpBoxes.length !== 6 ||

        !emailDisplay ||

        !otpMessage ||

        !verifyButton ||

        !resendButton ||

        !changeEmailButton

    ) {

        console.error(
            "TEXORA OTP: Required HTML elements are missing."
        );

        return;

    }


    // =================================================
    // 05. SESSION INFORMATION
    // =================================================

    const userEmail =
        sessionStorage.getItem("texoraOTPEmail");

    const authMode =
        sessionStorage.getItem("texoraAuthMode");

    const pendingName =
        sessionStorage.getItem("texoraFullName") || "";

    const pendingPhone =
        sessionStorage.getItem("texoraPhone") || "";

    const storedRole =
        sessionStorage.getItem("texoraAccountRole");


    if (!userEmail || !authMode) {

        window.location.replace(
            ROUTES.login
        );

        return;

    }


    if (
        !["signup", "email"].includes(authMode)
    ) {

        console.error(
            "TEXORA OTP: Invalid authentication mode."
        );

        window.location.replace(
            ROUTES.login
        );

        return;

    }


    if (

        authMode === "signup" &&

        storedRole &&

        !["customer", "shopkeeper"].includes(storedRole)

    ) {

        console.error(
            "TEXORA OTP: Invalid account role."
        );

        window.location.replace(
            ROUTES.login
        );

        return;

    }


    emailDisplay.textContent =
        userEmail;


    // =================================================
    // 06. MESSAGE SYSTEM
    // =================================================

    function showMessage(

        message,

        type = "info"

    ) {

        otpMessage.textContent =
            message;


        const colors = {

            info: "#827587",

            error: "#c0392b",

            success: "#238653"

        };


        otpMessage.style.color =
            colors[type] || colors.info;

    }


    // =================================================
    // 07. OTP INPUT MANAGEMENT
    // =================================================

    function getOTP() {

        return otpBoxes

            .map(box => box.value)

            .join("");

    }


    function clearOTP() {

        otpBoxes.forEach(box => {

            box.value = "";

        });


        otpBoxes[0].focus();

    }


    // =================================================
    // 08. OTP INPUT EVENTS
    // =================================================

    otpBoxes.forEach((box, index) => {


        // Automatic digit input

        box.addEventListener(
            "input",
            () => {

                box.value =

                    box.value

                        .replace(/\D/g, "")

                        .slice(-1);


                if (

                    box.value &&

                    index < otpBoxes.length - 1

                ) {

                    otpBoxes[index + 1].focus();

                }


                if (getOTP().length === 6) {

                    showMessage(
                        "Security code entered. Ready for verification."
                    );

                }

            }
        );


        // Keyboard navigation

        box.addEventListener(
            "keydown",
            event => {

                if (

                    event.key === "Backspace" &&

                    !box.value &&

                    index > 0

                ) {

                    otpBoxes[index - 1].focus();

                }


                if (

                    event.key === "ArrowLeft" &&

                    index > 0

                ) {

                    otpBoxes[index - 1].focus();

                }


                if (

                    event.key === "ArrowRight" &&

                    index < 5

                ) {

                    otpBoxes[index + 1].focus();

                }

            }
        );


        // Paste OTP

        box.addEventListener(
            "paste",
            event => {

                event.preventDefault();


                const pasted =

                    event.clipboardData

                        .getData("text")

                        .replace(/\D/g, "")

                        .slice(0, 6);


                pasted.split("").forEach(
                    (digit, i) => {

                        if (otpBoxes[i]) {

                            otpBoxes[i].value =
                                digit;

                        }

                    }
                );


                if (pasted.length === 6) {

                    verifyButton.focus();

                    showMessage(
                        "Security code entered. Ready for verification."
                    );

                } else {

                    otpBoxes[
                        Math.min(pasted.length, 5)
                    ].focus();

                }

            }
        );

    });


    // =================================================
    // 09. COUNTDOWN SYSTEM
    // =================================================

    let countdownTimer = null;


    function startCountdown() {

        clearInterval(countdownTimer);


        let seconds = 60;


        resendButton.disabled = true;

        resendButton.textContent =
            "RESEND IN 60s";


        countdownTimer = setInterval(
            () => {

                seconds--;


                if (seconds <= 0) {

                    clearInterval(countdownTimer);

                    resendButton.disabled = false;

                    resendButton.textContent =
                        "RESEND OTP";

                    return;

                }


                resendButton.textContent =
                    `RESEND IN ${seconds}s`;

            },
            1000
        );

    }


    // =================================================
    // 10. GET VERIFIED ACCOUNT ROLE
    // =================================================

    function getVerifiedRole(user) {

        const metadataRole =
            user.user_metadata?.role;


        const selectedRole =

            storedRole ||

            metadataRole ||

            "customer";


        if (

            !["customer", "shopkeeper"].includes(
                selectedRole
            )

        ) {

            throw new Error(
                "Invalid TEXORA account type."
            );

        }


        return selectedRole;

    }


    // =================================================
    // 11. SAVE CUSTOMER / SHOPKEEPER PROFILE
    // =================================================

    async function saveUserProfile(user) {

        if (!user) {

            throw new Error(
                "Verified user information is unavailable."
            );

        }


        const role =
            getVerifiedRole(user);


        const profileData = {

            id: user.id,

            email:
                user.email || userEmail,

            full_name:

                pendingName ||

                user.user_metadata?.full_name ||

                "TEXORA Customer",

            phone:

                pendingPhone ||

                user.user_metadata?.phone ||

                null,

            auth_provider: "email",

            role: role,

            shopkeeper_status:

                role === "shopkeeper"

                    ? "pending"

                    : "not_applicable"

        };


        const { error } =

            await supabaseClient

                .from("profiles")

                .upsert(

                    profileData,

                    {

                        onConflict: "id"

                    }

                );


        if (error) {

            console.error(
                "TEXORA PROFILE ERROR:",
                error
            );


            throw new Error(
                "Email verified, but your profile could not be saved. Please check Supabase table columns and RLS policies."
            );

        }


        console.log(
            "TEXORA PROFILE CREATED:",
            role
        );


        if (role === "shopkeeper") {

            console.log(
                "SHOPKEEPER STATUS: PENDING APPROVAL"
            );

        }


        return role;

    }


    // =================================================
    // 12. CLEAR REGISTRATION SESSION
    // =================================================

    function clearRegistrationSession() {

        sessionStorage.removeItem(
            "texoraOTPEmail"
        );

        sessionStorage.removeItem(
            "texoraAuthMode"
        );

        sessionStorage.removeItem(
            "texoraFullName"
        );

        sessionStorage.removeItem(
            "texoraPhone"
        );

        sessionStorage.removeItem(
            "texoraAccountRole"
        );

    }


    // =================================================
    // 13. VERIFY BUTTON LOADING
    // =================================================

    function setVerifyLoading(status) {

        verifyButton.disabled = status;


        if (status) {

            verifyButton.innerHTML =

                "<span>VERIFYING IDENTITY...</span>";

        } else {

            verifyButton.innerHTML = `

                <span>VERIFY IDENTITY</span>

                <span class="button-arrow">
                    →
                </span>

            `;

        }

    }


    // =================================================
    // 14. REDIRECT TO IDENTITY VERIFICATION
    // =================================================

    function redirectToIdentity() {

        console.log(
            "TEXORA: Opening Identity Verification..."
        );


        sessionStorage.setItem(
            "texoraIdentityPending",
            "true"
        );


        window.location.replace(
            ROUTES.identity
        );

    }


    // =================================================
    // 15. VERIFY OTP
    // =================================================

    let isVerifying = false;


    async function verifyOTP() {

        if (isVerifying) return;


        const token =
            getOTP();


        if (!/^\d{6}$/.test(token)) {

            throw new Error(
                "Please enter all 6 OTP digits."
            );

        }


        isVerifying = true;

        setVerifyLoading(true);


        showMessage(
            "Scanning your TEXORA digital identity...",
            "info"
        );


        try {


            // =========================================
            // SUPABASE OTP VERIFICATION
            // =========================================

            const { data, error } =

                await supabaseClient.auth.verifyOtp({

                    email: userEmail,

                    token: token,

                    type:

                        authMode === "signup"

                            ? "signup"

                            : "email"

                });


            if (error) {

                throw error;

            }


            const user =
                data.user;


            if (!user) {

                throw new Error(
                    "Identity verification failed."
                );

            }


            // =========================================
            // SAVE PROFILE AFTER SIGNUP OTP
            // =========================================

            let verifiedRole = "customer";


            if (authMode === "signup") {

                verifiedRole =
                    await saveUserProfile(user);

            }


            // =========================================
            // IDENTITY VERIFICATION STATUS
            // =========================================

            sessionStorage.setItem(
                "texoraIdentityPending",
                "true"
            );


            sessionStorage.setItem(
                "texoraOTPVerified",
                "true"
            );


            // =========================================
            // SUCCESS MESSAGE
            // =========================================

            clearInterval(countdownTimer);


            showMessage(

                authMode === "signup" &&

                verifiedRole === "shopkeeper"

                    ? "Email verified! Your shopkeeper application is pending admin approval."

                    : "Your TEXORA identity has been verified successfully!",

                "success"

            );


            verifyButton.innerHTML = `

                <span>IDENTITY VERIFIED ✓</span>

            `;


            // =========================================
            // CLEAR OTP REGISTRATION DATA
            // =========================================

            clearRegistrationSession();


            // =========================================
            // NEXT STEP: IDENTITY VERIFICATION
            // =========================================

            setTimeout(() => {

                redirectToIdentity();

            }, 1500);


        }

        catch (error) {

            console.error(
                "TEXORA OTP VERIFICATION ERROR:",
                error
            );


            isVerifying = false;

            setVerifyLoading(false);


            throw error;

        }

    }


    // =================================================
    // 16. FORM SUBMISSION
    // =================================================

    otpForm.addEventListener(
        "submit",
        async event => {

            event.preventDefault();


            if (isVerifying) return;


            try {

                await verifyOTP();

            }

            catch (error) {

                showMessage(

                    error.message ||

                    "Invalid verification code. Please try again.",

                    "error"

                );

            }

        }

    );


    // =================================================
    // 17. RESEND OTP
    // =================================================

    resendButton.addEventListener(
        "click",
        async () => {

            if (resendButton.disabled) {

                return;

            }


            resendButton.disabled = true;

            resendButton.textContent =
                "SENDING...";


            try {

                let result;


                if (authMode === "signup") {

                    result =

                        await supabaseClient.auth.resend({

                            type: "signup",

                            email: userEmail

                        });

                } else {

                    result =

                        await supabaseClient.auth.signInWithOtp({

                            email: userEmail,

                            options: {

                                shouldCreateUser: false

                            }

                        });

                }


                if (result.error) {

                    throw result.error;

                }


                showMessage(

                    "A new verification code has been requested. Check your inbox.",

                    "success"

                );


                clearOTP();

                startCountdown();


            }

            catch (error) {

                console.error(
                    "TEXORA RESEND ERROR:",
                    error
                );


                showMessage(

                    error.message ||

                    "Unable to resend verification code.",

                    "error"

                );


                resendButton.disabled = false;

                resendButton.textContent =
                    "RESEND OTP";

            }

        }

    );


    // =================================================
    // 18. CHANGE EMAIL
    // =================================================

    changeEmailButton.addEventListener(
        "click",
        () => {

            clearInterval(countdownTimer);

            clearRegistrationSession();

            window.location.replace(
                ROUTES.login
            );

        }

    );


    // =================================================
    // 19. INITIALIZE OTP ENGINE
    // =================================================

    otpBoxes[0].focus();

    startCountdown();


    console.log(
        "%c TEXORA 2050 ",
        "background:#8865bd;color:white;padding:8px;font-weight:bold;"
    );


    console.log(
        "THREADVERSE OTP ENGINE ACTIVATED."
    );


    console.log(
        "Six Digit Verification: ACTIVE"
    );


    console.log(
        "Customer Profile Integration: READY"
    );


    console.log(
        "Shopkeeper Profile Integration: READY"
    );


    console.log(
        "Shopkeeper Approval: PENDING"
    );


    console.log(
        "Identity Verification Redirect: ACTIVE"
    );


    console.log(
        "HUD Identity Interface: ACTIVE"
    );


})();