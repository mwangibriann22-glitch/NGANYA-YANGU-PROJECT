(function () {
    'use strict';

    // 1. CONNECT TO BACKEND: Replace strings with actual credentials from supabase.com console
    const SUPABASE_URL = "https://your-project-id.supabase.co";
    const SUPABASE_ANON_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.your-key-here";
    
    const supabase = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

    // Hardcoded initial data stack structure fallback
    let matatus = [
        { id: "m1", name: "Moneyfest", route: "111 - Rongai", votes: 2450 },
        { id: "m2", name: "Opposite", route: "33/34 - Embakasi", votes: 2110 },
        { id: "m3", name: "Bapesta", route: "111 - Rongai", votes: 2390 }
    ];

    let isSignUpMode = true;

    // DOM UI Mapping Cache pointers
    const authPanel = document.getElementById("auth-panel");
    const protectedContent = document.getElementById("protected-leaderboard");
    const userProfileBar = document.getElementById("user-profile-bar");
    const displayUsername = document.getElementById("display-username");
    const authTitle = document.getElementById("auth-title");
    const nameFieldWrapper = document.getElementById("name-field-wrapper");
    const primaryAuthBtn = document.getElementById("primary-auth-btn");
    const toggleAuthView = document.getElementById("toggle-auth-view");
    const logoutBtn = document.getElementById("logout-btn");

    function initApp() {
        // Explicitly listen to real-time session updates from cloud back-end 
        supabase.auth.onAuthStateChange((event, session) => {
            if (session) {
                handleUserAuthenticated(session.user);
            } else {
                handleUserLoggedOut();
            }
        });

        // Setup static interactivity listeners
        toggleAuthView.addEventListener("click", switchAuthMode);
        primaryAuthBtn.addEventListener("click", processAuthSubmission);
        logoutBtn.addEventListener("click", () => supabase.auth.signOut());
    }

    function switchAuthMode() {
        isSignUpMode = !isSignUpMode;
        if (isSignUpMode) {
            authTitle.textContent = "Create Account";
            nameFieldWrapper.classList.remove("hidden");
            primaryAuthBtn.textContent = "Sign Up";
            toggleAuthView.textContent = "Log In here";
        } else {
            authTitle.textContent = "Welcome Back";
            nameFieldWrapper.classList.add("hidden");
            primaryAuthBtn.textContent = "Log In";
            toggleAuthView.textContent = "Register here";
        }
    }

    async function processAuthSubmission() {
        const email = document.getElementById("auth-email").value.trim();
        const password = document.getElementById("auth-password").value.trim();
        const username = document.getElementById("auth-username").value.trim();

        if (!email || !password) {
            alert("Please complete all fields correctly.");
            return;
        }

        if (isSignUpMode) {
            if (!username) { alert("Please provide a custom username profile display handle."); return; }
            
            // EXECUTE SECURE CLOUD SIGN UP
            const { data, error } = await supabase.auth.signUp({
                email: email,
                password: password,
                options: {
                    data: { display_name: username } // Save user metadata variables permanently
                }
            });

            if (error) {
                alert("Sign-up Error: " + error.message);
            } else {
                alert("Success! Check your email inbox to verify your account registration before logging in.");
                switchAuthMode();
            }
        } else {
            // EXECUTE CLOUD USER LOG IN SESSION
            const { data, error } = await supabase.auth.signInWithPassword({
                email: email,
                password: password
            });

            if (error) alert("Authentication Error: " + error.message);
        }
    }

    function handleUserAuthenticated(user) {
        authPanel.classList.add("hidden");
        protectedContent.classList.remove("hidden");
        userProfileBar.classList.remove("hidden");
        
        // Pull custom data directly out of secure JWT token meta payload attributes safely
        const profileName = user.user_metadata.display_name || user.email;
        displayUsername.textContent = profileName;

        renderLeaderboard();
    }

    function handleUserLoggedOut() {
        authPanel.classList.remove("hidden");
        protectedContent.classList.add("hidden");
        userProfileBar.classList.add("hidden");
    }

    function renderLeaderboard() {
        const container = document.getElementById("leaderboard-target");
        if (!container) return;
        container.innerHTML = "";

        matatus.sort((a, b) => b.votes - a.votes);

        matatus.forEach(item => {
            const card = document.createElement("div");
            card.className = "nganya-item-card";
            card.innerHTML = `
                <div class="meta-details">
                    <h2>${item.name}</h2>
                    <span class="route-pill">${item.route}</span>
                </div>
                <div class="interaction-box">
                    <button class="action-vote-btn">VOTE</button>
                    <span class="score-display">${item.votes.toLocaleString()} pts</span>
                </div>
            `;
            container.appendChild(card);
        });
    }

    document.addEventListener("DOMContentLoaded", initApp);
})();