const ORDER_STATE_KEY = "southIndianOrderState";
const dom = {};
let customerData = null;

function createFloatingGems() {
  const gemsHost = document.querySelector(".floating-gems");
  if (!gemsHost) return;
  for (let i = 0; i < 18; i += 1) {
    const gem = document.createElement("span");
    gem.className = "gem";
    const left = Math.random() * 100;
    const size = 10 + Math.random() * 16;
    gem.style.left = `${left}%`;
    gem.style.width = `${size}px`;
    gem.style.height = `${size}px`;
    gem.style.animationDuration = `${7 + Math.random() * 11}s`;
    gem.style.animationDelay = `${Math.random() * 4}s`;
    gem.style.background = `rgba(${30 + Math.random() * 40}, ${130 + Math.random() * 80}, ${70 + Math.random() * 60}, 0.62)`;
    gemsHost.appendChild(gem);
  }
}

function initDom() {
  dom.form = document.getElementById("userForm");
  dom.submitBtn = document.getElementById("submitBtn");
  dom.username = document.getElementById("username");
  dom.address = document.getElementById("address");
  dom.phone = document.getElementById("phone");
  dom.email = document.getElementById("email");
}

function validateField(id, condition, message) {
  const target = document.getElementById(id);
  if (!target) return true;
  target.textContent = condition ? "" : message;
  return condition;
}

function isFormValid() {
  const usernameValid = /^[A-Za-z]+(?:\s[A-Za-z]+)*$/.test(dom.username.value.trim());
  const phoneValid = /^\d{10}$/.test(dom.phone.value.trim());
  const addressValid = dom.address.value.trim().length > 0;
  const emailValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(dom.email.value.trim());

  const status =
    validateField("usernameError", usernameValid, "Username must contain only alphabets.") &&
    validateField("phoneError", phoneValid, "Phone number must be exactly 10 digits.") &&
    validateField("addressError", addressValid, "Address is required.") &&
    validateField("emailError", emailValid, "Enter a valid mail ID.");

  dom.submitBtn.disabled = !status;
  dom.submitBtn.classList.toggle("valid", status);
  return status;
}

function bindEvents() {
  ["input", "blur"].forEach((evt) => {
    dom.username.addEventListener(evt, isFormValid);
    dom.address.addEventListener(evt, isFormValid);
    dom.phone.addEventListener(evt, isFormValid);
    dom.email.addEventListener(evt, isFormValid);
  });

  dom.form.addEventListener("submit", (event) => {
    event.preventDefault();
    if (!isFormValid()) return;

    customerData = {
      username: dom.username.value.trim(),
      address: dom.address.value.trim(),
      phone: dom.phone.value.trim(),
      email: dom.email.value.trim()
    };
    sessionStorage.setItem(ORDER_STATE_KEY, JSON.stringify({ customer: customerData }));
    window.location.href = "menu.html";
  });
}

function init() {
  createFloatingGems();
  initDom();
  bindEvents();
  isFormValid();
}

init();
