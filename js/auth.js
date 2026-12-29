
/* =====================================================
   TEXORA 2050 — THREADVERSE IDENTITY ENGINE
   ADVANCED CUSTOMER + SHOPKEEPER AUTHENTICATION

   AUTHENTICATION FLOW:

   LOGIN / SIGNUP
        ↓
   EMAIL OTP (IF ENABLED)
        ↓
   IDENTITY VERIFICATION
        ↓
   ORBITAL + PRISMATIC
        ↓
   TEXORA HOME PAGE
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


    // =================================================
    // 02. ROOT PAGE ROUTES
    // =================================================

    // IMPORTANT:
    // All HTML pages are located in the ROOT folder.
    // No pages folder is required.

    const AUTH_ROUTES = {

        identity:
            "/verify-identity.html",

        otp:
            "/verify-otp.html",

        resetPassword:
            "/reset-password.html",

        home:
            "/index.html"

    };


    // =================================================
    // 03. SUPABASE INITIALIZATION
    // =================================================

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
    // 04. DOM ELEMENTS
    // =================================================

    const loginTab =
        document.getElementById("loginTab");

    const signupTab =
        document.getElementById("signupTab");

    const nameField =
        document.getElementById("nameField");

    const phoneField =
        document.getElementById("phoneField");

    const confirmPasswordField =
        document.getElementById("confirmPasswordField");

    const termsField =
        document.getElementById("termsField");

    const fullName =
        document.getElementById("fullName");

    const phone =
        document.getElementById("phone");

    const email =
        document.getElementById("email");

    const password =
        document.getElementById("password");

    const confirmPassword =
        document.getElementById("confirmPassword");

    const terms =
        document.getElementById("terms");

    const authForm =
        document.getElementById("authForm");

    const submitButton =
        document.getElementById("submitButton");

    const googleButton =
        document.getElementById("googleButton");

    const forgotButton =
        document.getElementById("forgotButton");

    const forgotPassword =
        document.getElementById("forgotPassword");

    const authMessage =
        document.getElementById("authMessage");

    const accountTypeField =
        document.getElementById("accountTypeField");

    const accountType =
        document.getElementById("accountType");


    // =================================================
    // 05. HTML VALIDATION
    // =================================================

    const requiredElements = [

        loginTab,
        signupTab,

        nameField,
        phoneField,
        confirmPasswordField,
        termsField,

        fullName,
        phone,
        email,
        password,
        confirmPassword,
        terms,

        authForm,
        submitButton,
        googleButton,
        forgotButton,
        forgotPassword,
        authMessage

    ];


    if (
        requiredElements.some(element => !element)
    ) {

        console.error(
            "TEXORA ERROR: Required HTML elements are missing."
        );

        return;

    }


    // =================================================
    // 06. AUTHENTICATION STATE
    // =================================================

    let authMode = "login";

    let isProcessing = false;


    // =================================================
    // 07. REDIRECT SYSTEM
    // =================================================

    function redirectToIdentity() {

        console.log(
            "TEXORA: Redirecting to Identity Verification..."
        );

        window.location.replace(
            AUTH_ROUTES.identity
        );

    }


    function redirectToOTP() {

        console.log(
            "TEXORA: Redirecting to Email OTP..."
        );

        window.location.replace(
            AUTH_ROUTES.otp
        );

    }


    // =================================================
    // 08. MESSAGE SYSTEM
    // =================================================

    function showMessage(
        message,
        type = "info"
    ) {

        authMessage.textContent = message;

        authMessage.className =
            "auth-message " + type;

    }


    // =================================================
    // 09. BUTTON SYSTEM
    // =================================================

    function updateSubmitButton() {

        submitButton.innerHTML = `

            <span>
                ${
                    authMode === "signup"
                        ? "CREATE TEXORA ACCOUNT"
                        : "SIGN IN"
                }
            </span>

            <span class="button-arrow">
                →
            </span>

        `;

        submitButton.disabled = isProcessing;

    }


    function setLoading(
        status,
        message = ""
    ) {

        isProcessing = status;

        submitButton.disabled = status;

        if (status) {

            submitButton.innerHTML = `

                <span>${message}</span>

                <span class="button-arrow">
                    ◌
                </span>

            `;

        } else {

            updateSubmitButton();

        }

    }


    // =================================================
    // 10. ACCOUNT TYPE SYSTEM
    // =================================================

    function getSelectedRole() {

        const selectedRole =
            accountType?.value || "customer";

        if (
            !["customer", "shopkeeper"].includes(
                selectedRole
            )
        ) {

            throw new Error(
                "Invalid account type selected."
            );

        }

        return selectedRole;

    }


    // =================================================
    // 11. LOGIN / SIGNUP MODE
    // =================================================

    function setMode(mode) {

        if (isProcessing) return;

        authMode = mode;

        const signup =
            mode === "signup";


        loginTab.classList.toggle(
            "active",
            !signup
        );

        signupTab.classList.toggle(
            "active",
            signup
        );


        nameField.hidden = !signup;

        phoneField.hidden = !signup;

        confirmPasswordField.hidden = !signup;

        termsField.hidden = !signup;


        if (accountTypeField) {

            accountTypeField.hidden = !signup;

        }


        fullName.required = signup;

        phone.required = signup;

        confirmPassword.required = signup;

        terms.required = signup;


        forgotPassword.hidden = signup;


        password.autocomplete =
            signup
                ? "new-password"
                : "current-password";


        password.value = "";

        confirmPassword.value = "";


        authMessage.textContent = "";

        authMessage.className = "auth-message";


        updateSubmitButton();


        showMessage(

            signup
                ? "Create your TEXORA digital identity."
                : "Welcome back to your textile universe.",

            "info"

        );

    }


    loginTab.addEventListener(
        "click",
        () => setMode("login")
    );


    signupTab.addEventListener(
        "click",
        () => setMode("signup")
    );


    // =================================================
    // 12. PASSWORD VISIBILITY
    // =================================================

    document
        .querySelectorAll(".toggle-password")
        .forEach(button => {

            button.addEventListener(
                "click",
                () => {

                    const input =
                        document.getElementById(
                            button.dataset.target
                        );

                    if (!input) return;


                    const visible =
                        input.type === "password";


                    input.type =
                        visible ? "text" : "password";


                    button.textContent =
                        visible ? "HIDE" : "SHOW";

                }
            );

        });


    // =================================================
    // 13. SAVE TEXORA DIGITAL PROFILE
    // =================================================

    async function saveProfile(

        user,

        name = "",

        userPhone = "",

        provider = "email",

        role = null

    ) {

        if (!user) {

            throw new Error(
                "User information is unavailable."
            );

        }


        const profile = {

            id: user.id,

            email: user.email,

            full_name:

                name ||

                user.user_metadata?.full_name ||

                "TEXORA Customer",

            phone:

                userPhone ||

                user.user_metadata?.phone ||

                null,

            auth_provider: provider

        };


        // Role only signup ke waqt set hoga.

        if (role) {

            if (
                !["customer", "shopkeeper"].includes(role)
            ) {

                throw new Error(
                    "Invalid profile role."
                );

            }


            profile.role = role;


            profile.shopkeeper_status =

                role === "shopkeeper"

                    ? "pending"

                    : "not_applicable";

        }


        const { error } =

            await supabaseClient

                .from("profiles")

                .upsert(

                    profile,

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
                "Profile could not be saved. Please check Supabase table columns and permissions."
            );

        }


        console.log(
            "TEXORA PROFILE SAVED:",
            role || "Existing role preserved"
        );

    }


    // =================================================
    // 14. SIGNUP VALIDATION
    // =================================================

    function validateSignup() {

        const name =
            fullName.value.trim();

        const userPhone =
            phone.value.trim();

        const userEmail =
            email.value.trim().toLowerCase();

        const userPassword =
            password.value;

        const confirm =
            confirmPassword.value;

        const role =
            getSelectedRole();


        if (!name || name.length < 3) {

            throw new Error(
                "Full name must contain at least 3 characters."
            );

        }


        if (
            !userEmail ||
            !email.checkValidity()
        ) {

            throw new Error(
                "Please enter a valid email address."
            );

        }


        if (!userPhone) {

            throw new Error(
                "Please enter your phone number."
            );

        }


        if (!/^[+0-9\s()-]{10,20}$/.test(userPhone)) {

            throw new Error(
                "Please enter a valid phone number."
            );

        }


        if (userPassword.length < 8) {

            throw new Error(
                "Password must contain at least 8 characters."
            );

        }


        if (userPassword !== confirm) {

            throw new Error(
                "Your passwords do not match."
            );

        }


        if (!terms.checked) {

            throw new Error(
                "Please accept Terms & Conditions."
            );

        }


        return {

            name,

            userPhone,

            userEmail,

            userPassword,

            role

        };

    }


    // =================================================
    // 15. CREATE TEXORA ACCOUNT
    // =================================================

    async function createAccount() {

        const details =
            validateSignup();


        showMessage(
            "Creating your TEXORA identity...",
            "info"
        );


        const { data, error } =

            await supabaseClient.auth.signUp({

                email: details.userEmail,

                password: details.userPassword,

                options: {

                    data: {

                        full_name: details.name,

                        phone: details.userPhone,

                        platform: "TEXORA 2050",

                        role: details.role

                    }

                }

            });


        if (error) throw error;


        if (!data.user) {

            throw new Error(
                "Account creation could not be completed."
            );

        }


        // Save signup information for OTP.

        sessionStorage.setItem(
            "texoraOTPEmail",
            details.userEmail
        );

        sessionStorage.setItem(
            "texoraAuthMode",
            "signup"
        );

        sessionStorage.setItem(
            "texoraFullName",
            details.name
        );

        sessionStorage.setItem(
            "texoraPhone",
            details.userPhone
        );

        sessionStorage.setItem(
            "texoraAccountRole",
            details.role
        );


        // =============================================
        // EMAIL VERIFICATION DISABLED
        // =============================================

        if (data.session) {

            await saveProfile(

                data.user,

                details.name,

                details.userPhone,

                "email",

                details.role

            );


            sessionStorage.removeItem(
                "texoraAccountRole"
            );


            sessionStorage.setItem(
                "texoraIdentityPending",
                "true"
            );


            showMessage(
                "Your TEXORA identity has been created!",
                "success"
            );


            setTimeout(() => {

                redirectToIdentity();

            }, 800);


            return;

        }


        // =============================================
        // EMAIL OTP VERIFICATION ENABLED
        // =============================================

        showMessage(

            details.role === "shopkeeper"

                ? "Shopkeeper registration created. Please verify your email."

                : "Customer registration created. Please verify your email.",

            "success"

        );


        setTimeout(() => {

            redirectToOTP();

        }, 1000);

    }


    // =================================================
    // 16. EMAIL + PASSWORD LOGIN
    // =================================================

    async function loginAccount() {

        const userEmail =
            email.value.trim().toLowerCase();


        if (
            !userEmail ||
            !email.checkValidity()
        ) {

            throw new Error(
                "Please enter a valid email address."
            );

        }


        if (!password.value) {

            throw new Error(
                "Please enter your password."
            );

        }


        const { data, error } =

            await supabaseClient.auth

                .signInWithPassword({

                    email: userEmail,

                    password: password.value

                });


        if (error) throw error;


        // Existing role preserve hoga.

        await saveProfile(

            data.user,

            data.user.user_metadata?.full_name,

            data.user.user_metadata?.phone,

            "email"

        );


        sessionStorage.setItem(
            "texoraIdentityPending",
            "true"
        );


        showMessage(

            "Welcome back! Redirecting to identity verification...",

            "success"

        );


        setTimeout(() => {

            redirectToIdentity();

        }, 700);

    }


    // =================================================
    // 17. MAIN FORM SUBMISSION
    // =================================================

    authForm.addEventListener(

        "submit",

        async event => {

            event.preventDefault();


            if (isProcessing) return;


            setLoading(
                true,
                "SECURE PROCESSING..."
            );


            try {

                if (authMode === "signup") {

                    await createAccount();

                } else {

                    await loginAccount();

                }

            }

            catch (error) {

                console.error(
                    "TEXORA AUTH ERROR:",
                    error
                );


                showMessage(

                    error.message ||

                    "Authentication failed. Please try again.",

                    "error"

                );


                setLoading(false);

            }

        }

    );


    // =================================================
    // 18. GOOGLE AUTHENTICATION
    // =================================================

    googleButton.addEventListener(

        "click",

        async () => {

            if (isProcessing) return;


            googleButton.disabled = true;


            googleButton.innerHTML = `

                <span class="google-icon">G</span>

                CONNECTING TO GOOGLE...

            `;


            try {

                const { error } =

                    await supabaseClient.auth

                        .signInWithOAuth({

                            provider: "google",

                            options: {

                                redirectTo:

                                    window.location.origin +

                                    AUTH_ROUTES.identity

                            }

                        });


                if (error) throw error;

            }

            catch (error) {

                console.error(
                    "TEXORA GOOGLE ERROR:",
                    error
                );


                showMessage(

                    error.message ||

                    "Google authentication failed.",

                    "error"

                );


                googleButton.disabled = false;


                googleButton.innerHTML = `

                    <span class="google-icon">G</span>

                    Continue with Google

                    <span class="google-arrow">↗</span>

                `;

            }

        }

    );


    // =================================================
    // 19. FORGOT PASSWORD
    // =================================================

    forgotButton.addEventListener(

        "click",

        async () => {

            if (isProcessing) return;


            const userEmail =
                email.value.trim().toLowerCase();


            if (
                !userEmail ||
                !email.checkValidity()
            ) {

                showMessage(

                    "Please enter your email address first.",

                    "error"

                );

                email.focus();

                return;

            }


            forgotButton.disabled = true;


            try {

                const { error } =

                    await supabaseClient.auth

                        .resetPasswordForEmail(

                            userEmail,

                            {

                                redirectTo:

                                    window.location.origin +

                                    AUTH_ROUTES.resetPassword

                            }

                        );


                if (error) throw error;


                showMessage(

                    "Password recovery email requested. Please check your inbox.",

                    "success"

                );

            }

            catch (error) {

                console.error(
                    "TEXORA PASSWORD RECOVERY ERROR:",
                    error
                );


                showMessage(

                    error.message ||

                    "Password recovery request failed.",

                    "error"

                );

            }

            finally {

                forgotButton.disabled = false;

            }

        }

    );


    // =================================================
    // 20. INITIALIZE THREADVERSE
    // =================================================

    setMode("login");


    console.log(
        "%c TEXORA 2050 ",
        "background:#8865bd;color:white;padding:8px;font-weight:bold;"
    );


    console.log(
        "THREADVERSE IDENTITY ENGINE ACTIVATED."
    );


    console.log(
        "Email Authentication: READY"
    );


    console.log(
        "Customer Registration: READY"
    );


    console.log(
        "Shopkeeper Registration: READY"
    );


    console.log(
        "Shopkeeper Approval: PENDING"
    );


    console.log(
        "Google Authentication: READY TO CONFIGURE"
    );


    console.log(
        "Identity Verification Redirect: ACTIVE"
    );


    console.log(
        "ROOT DIRECTORY ROUTING: ACTIVE"
    );


})();
