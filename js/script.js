
document.addEventListener("DOMContentLoaded", function () {

  // =====================================
  // KOLOBO EDUCATION HUB
  // AUTHENTICATION SYSTEM
  // =====================================

  const welcomePage = document.getElementById("welcomePage");
  const authPage = document.getElementById("authPage");
  const dashboardPage = document.getElementById("dashboardPage");

  const startBtn = document.getElementById("startBtn");
  const loginTab = document.getElementById("loginTab");
  const signupTab = document.getElementById("signupTab");

  const loginForm = document.getElementById("loginForm");
  const signupForm = document.getElementById("signupForm");

  const goSignup = document.getElementById("goSignup");
  const goLogin = document.getElementById("goLogin");

  const logoutBtn = document.getElementById("logoutBtn");
  const authMessage = document.getElementById("authMessage");
  const studentGreeting = document.getElementById("studentGreeting");

  const STORAGE_KEY = "koloboAccounts";

  // Check required elements
  if (
    !welcomePage || !authPage || !dashboardPage ||
    !startBtn || !loginForm || !signupForm
  ) {
    console.error("Kolobo: Required elements not found!");
    return;
  }

  // =====================================
  // ACCOUNT STORAGE
  // =====================================

  function getAccounts() {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
    } catch (error) {
      return [];
    }
  }

  function saveAccounts(accounts) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(accounts));
  }

  // Password hashing using PBKDF2
  async function createPasswordHash(password, salt) {

    if (!window.crypto || !window.crypto.subtle) {
      throw new Error("Secure password processing is unavailable.");
    }

    const encoder = new TextEncoder();

    const key = await crypto.subtle.importKey(
      "raw",
      encoder.encode(password),
      "PBKDF2",
      false,
      ["deriveBits"]
    );

    const hash = await crypto.subtle.deriveBits(
      {
        name: "PBKDF2",
        salt: salt,
        iterations: 100000,
        hash: "SHA-256"
      },
      key,
      256
    );

    return Array.from(new Uint8Array(hash))
      .map(byte => byte.toString(16).padStart(2, "0"))
      .join("");
  }

  function createSalt() {
    const salt = crypto.getRandomValues(new Uint8Array(16));

    return Array.from(salt)
      .map(byte => byte.toString(16).padStart(2, "0"))
      .join("");
  }

  function saltToBytes(salt) {
    return new Uint8Array(
      salt.match(/.{2}/g).map(byte => parseInt(byte, 16))
    );
  }

  // =====================================
  // PAGE NAVIGATION
  // =====================================

  function showPage(page) {
    welcomePage.hidden = true;
    authPage.hidden = true;
    dashboardPage.hidden = true;

    page.hidden = false;

    window.scrollTo({
      top: 0,
      behavior: "smooth"
    });
  }

  function showMessage(message, success = false) {
    authMessage.textContent = message;
    authMessage.style.color = success ? "#00e5ff" : "#ff8299";
  }

  // =====================================
  // LOGIN / SIGNUP TABS
  // =====================================

  function showLogin() {
    loginForm.hidden = false;
    signupForm.hidden = true;

    loginTab.classList.add("active");
    signupTab.classList.remove("active");

    showMessage("");
  }

  function showSignup() {
    loginForm.hidden = true;
    signupForm.hidden = false;

    signupTab.classList.add("active");
    loginTab.classList.remove("active");

    showMessage("");
  }

  loginTab.addEventListener("click", showLogin);
  signupTab.addEventListener("click", showSignup);

  goSignup.addEventListener("click", showSignup);
  goLogin.addEventListener("click", showLogin);

  // =====================================
  // GET STARTED
  // =====================================

  startBtn.addEventListener("click", function () {
    showPage(authPage);
    showLogin();
  });

  // =====================================
  // SIGN UP
  // =====================================

  signupForm.addEventListener("submit", async function (event) {

    event.preventDefault();

    const name = document.getElementById("fullName").value.trim();
    const email = document.getElementById("signupEmail").value.trim().toLowerCase();
    const grade = document.getElementById("grade").value;

    const password = document.getElementById("signupPassword").value;
    const confirmPassword = document.getElementById("confirmPassword").value;

    if (!name || !email || !grade || !password) {
      showMessage("Please complete all fields.");
      return;
    }

    if (password.length < 8) {
      showMessage("Password must contain at least 8 characters.");
      return;
    }

    if (password !== confirmPassword) {
      showMessage("Passwords do not match!");
      return;
    }

    const accounts = getAccounts();

    const existingAccount = accounts.find(
      account => account.email === email
    );

    if (existingAccount) {
      showMessage("This email is already registered. Please login.");
      return;
    }

    try {

      const salt = createSalt();

      const passwordHash = await createPasswordHash(
        password,
        saltToBytes(salt)
      );

      const newAccount = {
        name: name,
        email: email,
        grade: grade,
        salt: salt,
        passwordHash: passwordHash
      };

      accounts.push(newAccount);
      saveAccounts(accounts);

      signupForm.reset();

      showMessage("Account created successfully!", true);

      openDashboard(newAccount);

    } catch (error) {

      console.error(error);

      showMessage(
        "Account creation failed. Please try again."
      );

    }

  });

  // =====================================
  // LOGIN
  // =====================================

  loginForm.addEventListener("submit", async function (event) {

    event.preventDefault();

    const email = document.getElementById("loginEmail").value.trim().toLowerCase();
    const password = document.getElementById("loginPassword").value;

    const accounts = getAccounts();

    const account = accounts.find(
      user => user.email === email
    );

    if (!account) {
      showMessage("Account not found. Please sign up first.");
      return;
    }

    try {

      const enteredHash = await createPasswordHash(
        password,
        saltToBytes(account.salt)
      );

      if (enteredHash !== account.passwordHash) {
        showMessage("Incorrect password. Please try again.");
        return;
      }

      loginForm.reset();

      showMessage("Login successful!", true);

      openDashboard(account);

    } catch (error) {

      console.error(error);

      showMessage("Login failed. Please try again.");

    }

  });

  // =====================================
  // OPEN DASHBOARD
  // =====================================

  function openDashboard(account) {

    studentGreeting.textContent =
      "Hello, " + account.name + "! | " + account.grade;

    showPage(dashboardPage);

  }

  // =====================================
  // LOGOUT
  // =====================================

  logoutBtn.addEventListener("click", function () {

    showPage(authPage);
    showLogin();

    showMessage("You have logged out successfully.", true);

  });

  console.log("Kolobo Education Hub is ready!");

});
