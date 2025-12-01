document.addEventListener("DOMContentLoaded", () => {
  // ======= PRODUCT SEARCH FILTER =======
  const searchInput = document.getElementById("searchInput");
  const products = document.querySelectorAll(".pro");

  searchInput?.addEventListener("keyup", e => {
    const searchText = e.target.value.toLowerCase();
    products.forEach(product => {
      const name = product.querySelector("h5")?.textContent.toLowerCase() || "";
      product.style.display = name.includes(searchText) ? "block" : "none";
    });
  });

  // ======= MOBILE NAVBAR TOGGLE =======
  const menuToggle = document.querySelector(".menu-toggle");
  const navLinks = document.querySelector(".nav-links");

  menuToggle?.addEventListener("click", () => {
    navLinks?.classList.toggle("active");
    menuToggle.classList.toggle("active");
  });

  document.querySelectorAll(".nav-links a").forEach(link => {
    link.addEventListener("click", () => {
      navLinks?.classList.remove("active");
      menuToggle?.classList.remove("active");
    });
  });

  // ======= ACTIVE LINK HIGHLIGHT =======
  const currentLocation = location.href;
  document.querySelectorAll(".nav-links a").forEach(link => {
    if (link.href === currentLocation) link.classList.add("active");
  });

  // ======= STICKY NAVBAR ON SCROLL =======
  const nav = document.querySelector("nav");
  window.addEventListener("scroll", () => {
    nav?.classList.toggle("sticky", window.scrollY > 50);
  });

  // ======= SEARCH ENTER FUNCTIONALITY =======
  const searchBar = document.querySelector(".search-bar");
  searchBar?.addEventListener("keypress", e => {
    if (e.key === "Enter") alert(`Searching for: ${searchBar.value}`);
  });

  // ======= DROPDOWN MENU TOGGLE =======
  const dropdownBtn = document.querySelector(".dropdown-btn");
  const dropdownMenu = document.getElementById("dropdownMenu");
  dropdownBtn?.addEventListener("click", () => {
    if (dropdownMenu) {
      dropdownMenu.style.display = dropdownMenu.style.display === "flex" ? "none" : "flex";
    }
  });

  // ======= DETAILS BUTTON EFFECT =======
  const detailsBtn = document.querySelector(".details-btn");
  detailsBtn?.addEventListener("click", e => {
    e.preventDefault();
    detailsBtn.classList.toggle("active-heart");
  });

  // ======= TAB SWITCHING FOR INFO/REVIEWS =======
  const tabButtons = document.querySelectorAll(".detail-tab span");
  const tabContents = document.querySelectorAll(".details-content > div");

  tabButtons.forEach(button => {
    button.addEventListener("click", () => {
      tabButtons.forEach(btn => btn.classList.remove("active"));
      button.classList.add("active");

      tabContents.forEach(content => content.classList.remove("active-tab"));
      const targetId = button.getAttribute("data-target");
      document.querySelector(targetId)?.classList.add("active-tab");
    });
  });

  // ======= CART FUNCTIONALITY =======
  document.querySelectorAll(".table tr:not(:first-child)").forEach(row => bindCartRow(row));
  updateTotal();

  document.querySelectorAll(".add-to-cart-btn").forEach(addBtn => {
    addBtn.addEventListener("click", () => {
      addToCart({
        image: "img/watch4.jpg",
        name: "Nova Pulse",
        description: "Premium smartwatch with ECG and AMOLED display.",
        price: 7500
      });
    });
  });

  // ======= LOGIN MODAL LOGIC =======
  const authModal = document.querySelector(".auth-modal");
  const closeBtn = document.querySelector(".close-btn-modal");

  authModal?.classList.add("active", "show");

  closeBtn?.addEventListener("click", () => {
    authModal?.classList.remove("active", "show", "slide");
  });

  authModal?.addEventListener("click", e => {
    if (e.target === authModal) {
      authModal.classList.remove("active", "show", "slide");
    }
  });
});

// ======= ADD TO CART FUNCTION =======
function addToCart(product) {
  const cartTable = document.querySelector(".table");
  if (!cartTable) return;

  const newRow = document.createElement("tr");
  newRow.innerHTML = `
    <td><img src="${product.image}" alt="${product.name}" class="table-img"></td>
    <td>
      <h3 class="table-title">${product.name}</h3>
      <p class="table-description">${product.description}</p>
    </td>
    <td><span class="table-price">₹${product.price.toLocaleString("en-IN")}</span></td>
    <td><input type="number" value="1" class="quantity" min="1"></td>
    <td><span class="table-subtotal">₹${product.price.toLocaleString("en-IN")}</span></td>
    <td><i class="bi bi-trash table-trash" role="button" aria-label="Remove item"></i></td>
  `;

  cartTable.appendChild(newRow);
  bindCartRow(newRow);
  updateTotal();
}

// ======= BIND CART ROW EVENTS =======
function bindCartRow(row) {
  const priceEl = row.querySelector(".table-price");
  const qtyInput = row.querySelector(".quantity");
  const subtotalEl = row.querySelector(".table-subtotal");
  const removeBtn = row.querySelector(".table-trash");

  const getAmount = text => parseInt(text.replace(/[₹,]/g, "")) || 0;

  qtyInput?.addEventListener("input", () => {
    const price = getAmount(priceEl.textContent);
    const qty = Math.max(1, parseInt(qtyInput.value) || 1);
    const subtotal = price * qty;
    subtotalEl.textContent = `₹${subtotal.toLocaleString("en-IN")}`;
    updateTotal();
  });

  removeBtn?.addEventListener("click", () => {
    row.remove();
    updateTotal();
  });
}

// ======= UPDATE TOTAL =======
function updateTotal() {
  const subtotals = document.querySelectorAll(".table-subtotal");
  const total = Array.from(subtotals).reduce((sum, el) => {
    return sum + (parseInt(el.textContent.replace(/[₹,]/g, "")) || 0);
  }, 0);

  const totalDisplay = document.getElementById("cart-total");
  if (totalDisplay) {
    totalDisplay.textContent = `₹${total.toLocaleString("en-IN")}`;
  }
}

// ======= NAV TOGGLE FUNCTION =======
function toggleMenu() {
  const navLinks = document.querySelector(".nav-links");
  const menuToggle = document.querySelector(".menu-toggle");

  navLinks?.classList.toggle("active");
  menuToggle?.classList.toggle("active");
}


