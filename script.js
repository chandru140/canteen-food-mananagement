// ============================
// CONFIG & UTILS
// ============================

const API_BASE = "http://localhost:3001/api";

function getAuthHeader() {
  const token = sessionStorage.getItem("token");
  return token ? { "Authorization": "Bearer " + token } : {};
}

// ============================
// AUTH SYSTEM
// ============================

async function registerUser() {
  const name = document.getElementById("regName").value.trim();
  const email = document.getElementById("regEmail").value.trim();
  const password = document.getElementById("regPassword").value.trim();

  if (!name || !email || !password) {
    alert("Fill all fields");
    return;
  }

  try {
    const res = await fetch(`${API_BASE}/auth/register`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, email, password })
    });

    const data = await res.json();
    if (!res.ok) throw new Error(data.message);

    showToast("Registration Successful 🚀", "success");
    window.location.href = "login.html";
} catch (err) {
    showToast(err.message, "error");
}
}

async function handleLogin() {
  const email = document.getElementById("username")?.value.trim() || ""; // In login.html id is username, but backend expects email
  const password = document.getElementById("password")?.value.trim();
  const role = document.getElementById("role").value;

  try {
    const res = await fetch(`${API_BASE}/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password, role })
    });

    const data = await res.json();
    if (!res.ok) throw new Error(data.message);

    sessionStorage.setItem("token", data.token);
    sessionStorage.setItem("userRole", data.role);
    sessionStorage.setItem("userName", data.name);

    if (data.role === "admin") {
      window.location.href = "admin.html";
    } else {
      window.location.href = "menu.html";
    }
  } catch (err) {
    showToast("Invalid Credentials", "error");
  }
}

function logoutUser() {
  sessionStorage.clear();
  window.location.href = "index.html";
}

// ============================
// CART SYSTEM
// ============================

function addToCart(item, price, id) {
  let cart = JSON.parse(sessionStorage.getItem("cart")) || [];

  // Check if item exists
  const existing = cart.find(c => c.name === item);
  if (existing) {
    existing.quantity += 1;
  } else {
    cart.push({ id, name: item, price: Number(price), quantity: 1 });
  }

  sessionStorage.setItem("cart", JSON.stringify(cart));
  updateCartCount();
  showToast(item + " added to cart!", "success");
}

function updateCartCount() {
  const cart = JSON.parse(sessionStorage.getItem("cart")) || [];
  const count = cart.reduce((acc, item) => acc + item.quantity, 0);
  const cartCountEl = document.getElementById("cart-count");
  if (cartCountEl) cartCountEl.innerText = count;
}

function loadCartPage() {
  const list = document.getElementById("cartItems");
  const totalEl = document.getElementById("total");

  if (!list) return;

  let cart = JSON.parse(sessionStorage.getItem("cart")) || [];
  let total = 0;

  list.innerHTML = "";

  if (cart.length === 0) {
    list.innerHTML = "<li>Your cart is empty</li>";
  }

  cart.forEach(item => {
    const li = document.createElement("li");
    li.innerHTML = `
      <div style="display:flex;justify-content:space-between;width:100%;">
        <span>${item.name} x ${item.quantity}</span>
        <span>₹${item.price * item.quantity}</span>
      </div>
    `;
    list.appendChild(li);
    total += item.price * item.quantity;
  });

  if (totalEl) totalEl.innerText = total;
}

// ============================
// PAGE LOAD EVENTS
// ============================

window.addEventListener("load", () => {
  updateCartCount();
  
  const token = sessionStorage.getItem("token");
  const userName = sessionStorage.getItem("userName");
  const navBtn = document.querySelector(".nav-btn");

  if (token && navBtn) {
    navBtn.innerText = `Logout (${userName})`;
    navBtn.onclick = logoutUser;
  }
});