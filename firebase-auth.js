// ============================================
// FIREBASE CONFIGURATION
// ============================================
// IMPORTANT: Replace with your Firebase config
// Enable Email/Password auth in Firebase Console
const firebaseConfig = {
  apiKey: "AIzaSyDXNBvOf8SfqKf5XG0mutn7XoJuaLlC-6c",
  authDomain: "waynes-5b648.firebaseapp.com",
  projectId: "waynes-5b648",
  storageBucket: "waynes-5b648.firebasestorage.app",
  messagingSenderId: "408279878639",
  appId: "1:408279878639:web:14ebc05575952e10ff041a"
};


// Initialize Firebase
firebase.initializeApp(firebaseConfig);
const auth = firebase.auth();

// ============================================
// DOM ELEMENTS
// ============================================
const authModal = document.querySelector(".auth-modal");
const loginForm = document.querySelector(".form-box.login form");
const registerForm = document.querySelector(".form-box.register form");
const loginBtnModal = document.querySelector(".login-btn-modal");
const closeBtnModal = document.querySelector(".close-btn-modal");
const loginLink = document.querySelector(".login-link");
const registerLink = document.querySelector(".register-link");
const alertBox = document.querySelector(".alert-box");
const alertMessage = alertBox?.querySelector("span");
const alertIcon = alertBox?.querySelector("i");

// Track if user has visited before (in-memory instead of sessionStorage)
let hasVisitedBefore = false;

// ============================================
// UTILITY FUNCTIONS
// ============================================
function showAlert(message, type = "success") {
  if (!alertBox) return;

  const alert = alertBox.querySelector(".alert");
  alert.className = `alert ${type}`;
  alertMessage.textContent = message;

  // Update icon based on type
  if (type === "success") {
    alertIcon.className = "fa-solid fa-circle-check";
  } else {
    alertIcon.className = "fa-solid fa-circle-exclamation";
  }

  alertBox.style.display = "block";
  setTimeout(() => alertBox.classList.add("show"), 10);

  setTimeout(() => {
    alertBox.classList.remove("show");
    setTimeout(() => alertBox.style.display = "none", 500);
  }, 3000);
}

function closeModal() {
  authModal?.classList.remove("active", "show", "slide");
  document.body.classList.remove("modal-open");
}

function openModal() {
  authModal?.classList.add("show");
  document.body.classList.add("modal-open");
}

function setLoading(form, isLoading) {
  const submitBtn = form?.querySelector("button[type='submit']");
  if (!submitBtn) return;

  if (isLoading) {
    submitBtn.disabled = true;
    submitBtn.dataset.originalText = submitBtn.textContent;
    submitBtn.textContent = "Please wait...";
  } else {
    submitBtn.disabled = false;
    submitBtn.textContent = submitBtn.dataset.originalText || "Submit";
  }
}

function clearForm(form) {
  form?.reset();
}

function updateUIForLoggedInUser(user) {
  const greeting = document.querySelector("section h6");
  const userName = user.displayName || user.email.split("@")[0];

  if (greeting) {
    greeting.textContent = `Heyy ${userName}!`;
  }

  // Change login button to show user is logged in
  if (loginBtnModal) {
    loginBtnModal.innerHTML = `<i class="bi bi-person-check-fill"></i>`;
    loginBtnModal.title = "Logged in as " + userName;
  }

  closeModal();
}

function updateUIForLoggedOutUser() {
  const greeting = document.querySelector("section h6");

  if (greeting) {
    greeting.textContent = "Heyy There!";
  }

  if (loginBtnModal) {
    loginBtnModal.innerHTML = `<i class="bi bi-person"></i>`;
    loginBtnModal.title = "Login";
  }
}

// ============================================
// FIREBASE AUTHENTICATION FUNCTIONS
// ============================================

// Register new user
async function registerUser(email, password, username) {
  setLoading(registerForm, true);

  try {
    // Validate inputs
    if (password.length < 6) {
      throw { code: "auth/weak-password" };
    }

    const userCredential = await auth.createUserWithEmailAndPassword(email, password);

    // Update user profile with username
    await userCredential.user.updateProfile({
      displayName: username
    });

    showAlert("Registration Successful! Welcome!", "success");
    updateUIForLoggedInUser(userCredential.user);
    clearForm(registerForm);

  } catch (error) {
    let errorMessage = "Registration failed. Please try again.";

    switch (error.code) {
      case "auth/email-already-in-use":
        errorMessage = "Email already registered. Please login.";
        break;
      case "auth/invalid-email":
        errorMessage = "Invalid email address.";
        break;
      case "auth/weak-password":
        errorMessage = "Password should be at least 6 characters.";
        break;
      case "auth/network-request-failed":
        errorMessage = "Network error. Please check your connection.";
        break;
    }

    showAlert(errorMessage, "error");

  } finally {
    setLoading(registerForm, false);
  }
}

// Login existing user
async function loginUser(email, password) {
  setLoading(loginForm, true);

  try {
    const userCredential = await auth.signInWithEmailAndPassword(email, password);
    showAlert("Login Successful! Welcome back!", "success");
    updateUIForLoggedInUser(userCredential.user);
    clearForm(loginForm);

  } catch (error) {
    let errorMessage = "Login failed. Please check your credentials.";

    switch (error.code) {
      case "auth/user-not-found":
        errorMessage = "No account found with this email.";
        break;
      case "auth/wrong-password":
        errorMessage = "Incorrect password.";
        break;
      case "auth/invalid-email":
        errorMessage = "Invalid email address.";
        break;
      case "auth/user-disabled":
        errorMessage = "This account has been disabled.";
        break;
      case "auth/network-request-failed":
        errorMessage = "Network error. Please check your connection.";
        break;
      case "auth/too-many-requests":
        errorMessage = "Too many failed attempts. Please try again later.";
        break;
    }

    showAlert(errorMessage, "error");

  } finally {
    setLoading(loginForm, false);
  }
}

// Logout user
async function logoutUser() {
  try {
    await auth.signOut();
    showAlert("Logged out successfully!", "success");
    updateUIForLoggedOutUser();

    // Show login modal again after logout
    setTimeout(() => openModal(), 1000);

  } catch (error) {
    showAlert("Error logging out. Please try again.", "error");
    console.error("Logout error:", error);
  }
}

// ============================================
// EVENT LISTENERS
// ============================================

// Monitor authentication state
auth.onAuthStateChanged((user) => {
  if (user) {
    // User is signed in
    updateUIForLoggedInUser(user);
  } else {
    // User is signed out
    updateUIForLoggedOutUser();

    // Show modal on first visit
    if (!hasVisitedBefore) {
      openModal();
      hasVisitedBefore = true;
    }
  }
});

// Register form submission
registerForm?.addEventListener("submit", async (e) => {
  e.preventDefault();

  const username = registerForm.querySelector("input[name='username']")?.value.trim();
  const email = registerForm.querySelector("input[name='email']")?.value.trim();
  const password = registerForm.querySelector("input[name='password']")?.value;

  // Validate all fields
  if (!username || !email || !password) {
    showAlert("Please fill in all fields.", "error");
    return;
  }

  if (username.length < 2) {
    showAlert("Username must be at least 2 characters.", "error");
    return;
  }

  await registerUser(email, password, username);
});

// Login form submission
loginForm?.addEventListener("submit", async (e) => {
  e.preventDefault();

  const email = loginForm.querySelector("input[name='email']")?.value.trim();
  const password = loginForm.querySelector("input[name='password']")?.value;

  if (!email || !password) {
    showAlert("Please fill in all fields.", "error");
    return;
  }

  await loginUser(email, password);
});

// Login button click - handle logout if already logged in
loginBtnModal?.addEventListener("click", () => {
  const currentUser = auth.currentUser;

  if (currentUser) {
    // User is logged in, show confirmation
    if (confirm("Do you want to logout?")) {
      logoutUser();
    }
  } else {
    // User is not logged in, show login modal
    openModal();
  }
});

// Modal toggle links
registerLink?.addEventListener("click", (e) => {
  e.preventDefault();
  authModal?.classList.add("slide");
});

loginLink?.addEventListener("click", (e) => {
  e.preventDefault();
  authModal?.classList.remove("slide");
});

// Close modal
closeBtnModal?.addEventListener("click", () => {
  if (auth.currentUser) {
    closeModal();
  } else {
    showAlert("Please login or register to continue.", "error");
  }
});

// Close modal on outside click (only if logged in)
authModal?.addEventListener("click", (e) => {
  if (e.target === authModal && auth.currentUser) {
    closeModal();
  }
});

// Prevent closing modal with Escape key when not logged in
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") {
    if (auth.currentUser) {
      closeModal();
    } else {
      e.preventDefault();
      showAlert("Please login or register to continue.", "error");
    }
  }
});

// ============================================
// ADDITIONAL FEATURES (OPTIONAL)
// ============================================

// Password reset function (if you want to add it)
async function resetPassword(email) {
  try {
    await auth.sendPasswordResetEmail(email);
    showAlert("Password reset email sent! Check your inbox.", "success");
  } catch (error) {
    showAlert("Error sending reset email. Please try again.", "error");
    console.error("Password reset error:", error);
  }
}

// Email verification (optional)
async function sendEmailVerification() {
  const user = auth.currentUser;
  if (user && !user.emailVerified) {
    try {
      await user.sendEmailVerification();
      showAlert("Verification email sent! Please check your inbox.", "success");
    } catch (error) {
      showAlert("Error sending verification email.", "error");
      console.error("Email verification error:", error);
    }
  }
}
