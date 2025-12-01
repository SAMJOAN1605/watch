  // ============================================
  // SIMPLIFIED SCRIPT.JS (Firebase handles auth)
  // ============================================

  document.addEventListener("DOMContentLoaded", () => {
    const authModal = document.querySelector(".auth-modal");
    const loginLink = document.querySelector(".login-link");
    const registerLink = document.querySelector(".register-link");
    const closeBtnModal = document.querySelector(".close-btn-modal");
    const alertBox = document.querySelector(".alert-box");

    // ======= Close modal function =======
    const closeModal = () => {
      authModal?.classList.remove("active", "show", "slide");
      document.body.classList.remove("modal-open");
    };

    // ======= Modal close button =======
    closeBtnModal?.addEventListener("click", closeModal);

    // ======= Close modal on backdrop click =======
    authModal?.addEventListener("click", (e) => {
      if (e.target === authModal) closeModal();
    });

    // ======= Toggle between Login and Register forms =======
    registerLink?.addEventListener("click", (e) => {
      e.preventDefault();
      authModal?.classList.add("slide");
    });

    loginLink?.addEventListener("click", (e) => {
      e.preventDefault();
      authModal?.classList.remove("slide");
    });

    // ======= Alert Box Animation (if present on page load) =======
    if (alertBox && alertBox.style.display !== "none") {
      setTimeout(() => alertBox.classList.add("show"), 50);
      setTimeout(() => {
        alertBox.classList.remove("show");
        setTimeout(() => {
          alertBox.style.display = "none";
        }, 1000);
      }, 2000);
    }
  });

  