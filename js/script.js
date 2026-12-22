
/* =====================================================
   KOLOBO EDUCATION HUB
   COMPLETE APPLICATION JAVASCRIPT
   VERSION 4.2
===================================================== */

document.addEventListener("DOMContentLoaded", function () {
  "use strict";

  // =====================================================
  // 1. BASIC HELPERS AND STORAGE
  // =====================================================

  const $ = (selector) => document.querySelector(selector);
  const $$ = (selector) => document.querySelectorAll(selector);

  const STORAGE = {
    users: "kolobo_users_v4",
    currentUser: "kolobo_current_user_v4",
    results: "kolobo_results_v4",
    tasks: "kolobo_tasks_v4",
    language: "kolobo_language_v4"
  };

  const pageIds = [
    "welcomePage",
    "authPage",
    "dashboardPage",
    "booksPage",
    "subjectPage",
    "videosPage",
    "examsPage",
    "aiPage",
    "resultsPage",
    "plannerPage",
    "profilePage"
  ];

  let currentGrade = "9";
  let currentSubject = "";
  let quizIndex = 0;
  let quizScore = 0;
  let quizAnswered = false;

  function readData(key, fallback) {
    try {
      const value = localStorage.getItem(key);
      return value ? JSON.parse(value) : fallback;
    } catch (error) {
      return fallback;
    }
  }

  function saveData(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch (error) {
      console.error("Storage error:", error);
    }
  }

  function showPage(pageId) {
    if (!pageIds.includes(pageId)) return;

    pageIds.forEach((id) => {
      const page = document.getElementById(id);
      if (page) page.hidden = id !== pageId;
    });

    window.scrollTo({
      top: 0,
      behavior: "smooth"
    });
  }

  function getCurrentUser() {
    return readData(STORAGE.currentUser, null);
  }

  function showMessage(message, color) {
    const box = $("#authMessage");
    if (!box) return;

    box.textContent = message;
    box.style.color = color || "#00e5ff";
  }

  // =====================================================
  // 2. LOGIN AND SIGN UP
  // =====================================================

  function switchAuth(mode) {
    const loginForm = $("#loginForm");
    const signupForm = $("#signupForm");

    if (!loginForm || !signupForm) return;

    const loginMode = mode === "login";

    loginForm.hidden = !loginMode;
    signupForm.hidden = loginMode;

    $("#loginTab")?.classList.toggle("active", loginMode);
    $("#signupTab")?.classList.toggle("active", !loginMode);

    showMessage("");
  }

  async function hashPassword(password) {
    if (window.crypto?.subtle) {
      try {
        const data = new TextEncoder().encode(password);
        const hash = await crypto.subtle.digest("SHA-256", data);

        return Array.from(new Uint8Array(hash))
          .map((byte) => byte.toString(16).padStart(2, "0"))
          .join("");
      } catch (error) {
        console.error("Hash error:", error);
      }
    }

    return password;
  }

  $("#startBtn")?.addEventListener("click", function () {
    showPage("authPage");
    switchAuth("login");
  });

  $("#loginTab")?.addEventListener("click", () => {
    switchAuth("login");
  });

  $("#signupTab")?.addEventListener("click", () => {
    switchAuth("signup");
  });

  $$("[data-auth-switch]").forEach((button) => {
    button.addEventListener("click", function () {
      switchAuth(button.dataset.authSwitch);
    });
  });

  $("#signupForm")?.addEventListener("submit", async function (event) {
    event.preventDefault();

    const name = $("#signupName")?.value.trim();
    const email = $("#signupEmail")?.value.trim().toLowerCase();
    const grade = $("#signupGrade")?.value;
    const password = $("#signupPassword")?.value;

    if (!name || !email || !grade || !password || password.length < 6) {
      showMessage(
        "Please complete all fields. Password must be at least 6 characters.",
        "#ff7777"
      );
      return;
    }

    const users = readData(STORAGE.users, []);

    if (users.some((user) => user.email === email)) {
      showMessage("This email is already registered.", "#ff7777");
      return;
    }

    const passwordHash = await hashPassword(password);

    const newUser = {
      id: Date.now(),
      name,
      email,
      grade,
      passwordHash
    };

    users.push(newUser);
    saveData(STORAGE.users, users);

    saveData(STORAGE.currentUser, {
      id: newUser.id,
      name: newUser.name,
      email: newUser.email,
      grade: newUser.grade
    });

    $("#signupForm").reset();
    showDashboard();
  });

  $("#loginForm")?.addEventListener("submit", async function (event) {
    event.preventDefault();

    const email = $("#loginEmail")?.value.trim().toLowerCase();
    const password = $("#loginPassword")?.value;

    if (!email || !password) {
      showMessage("Enter your email and password.", "#ff7777");
      return;
    }

    const users = readData(STORAGE.users, []);
    const passwordHash = await hashPassword(password);

    const user = users.find((item) =>
      item.email === email &&
      item.passwordHash === passwordHash
    );

    if (!user) {
      showMessage("Incorrect email or password.", "#ff7777");
      return;
    }

    saveData(STORAGE.currentUser, {
      id: user.id,
      name: user.name,
      email: user.email,
      grade: user.grade
    });

    $("#loginForm").reset();
    showDashboard();
  });

  function showDashboard() {
    const user = getCurrentUser();

    if (!user) {
      showPage("authPage");
      return;
    }

    const greeting = $("#studentGreeting");

    if (greeting) {
      greeting.textContent = "Welcome, " + user.name + "!";
    }

    updateProfile();
    showPage("dashboardPage");
  }

  // =====================================================
  // 3. MAIN NAVIGATION
  // =====================================================

  $$("[data-page]").forEach((button) => {
    button.addEventListener("click", function () {
      const target = button.dataset.page;

      if (target === "profilePage") updateProfile();
      if (target === "resultsPage") updateResults();
      if (target === "plannerPage") renderTasks();

      if (target === "examsPage") {
        quizIndex = 0;
        quizScore = 0;
        quizAnswered = false;
        renderQuestion();
      }

      showPage(target);
    });
  });

  $$("[data-back]").forEach((button) => {
    button.addEventListener("click", function () {
      showPage("dashboardPage");
    });
  });

  $("#backToBooks")?.addEventListener("click", function () {
    showPage("booksPage");
  });

  $$("form").forEach((form) => {
    if (![
      "loginForm",
      "signupForm",
      "aiForm",
      "plannerForm"
    ].includes(form.id)) {
      form.addEventListener("submit", (event) => {
        event.preventDefault();
      });
    }
  });

  // =====================================================
  // 4. GRADE 9 BOOKS LIBRARY
  // =====================================================

  const textbookFiles = {
    "Mathematics":
      "grade 9-mathematics_fetena_net_d3e7.pdf",

    "Physics":
      "Physics Grade 9 StudentTextbook Final version .pdf",

    "Chemistry":
      "G9-Chemistry-STB-2023-web.pdf",

    "Biology":
      "Biology Grade 9 Students TextBook  Final Revised.pdf",

    "English":
      "English Grade 9 TextbookFinal_June 30.pdf",

    "Geography":
      "G9-Geography-STB-2023-web.pdf",

    "History":
      "History Grade 9 Student TextBook Final Submission (1).pdf",

    "Economics":
      "Economics_grade_9_Students_textbook_final_version_T_2_Copy.pdf"
  };

  const availableSubjects = [
    "Mathematics",
    "Physics",
    "Chemistry",
    "Biology",
    "English",
    "Geography",
    "History",
    "Economics",
    "Information Technology"
  ];

  const GITHUB_RAW_BASE =
    "https://raw.githubusercontent.com/rbirmechu-arch/kolobo-education-hub/main/";

  function getTextbookURL(filename) {
    return GITHUB_RAW_BASE + encodeURIComponent(filename);
  }

  function showResourceMessage(message, color) {
    const box = $("#resourceMessage");
    if (!box) return;

    box.textContent = message;
    box.style.color = color || "#00e5ff";
  }

  function updateBookGrade() {
    const title = $("#bookGradeTitle");

    if (title) {
      title.textContent = "Grade " + currentGrade + " Subjects";
    }

    $$("[data-grade]").forEach((button) => {
      button.classList.toggle(
        "active",
        button.dataset.grade === currentGrade
      );
    });

    $$("#subjectGrid [data-subject]").forEach((card) => {
      card.hidden =
        currentGrade !== "9" ||
        !availableSubjects.includes(card.dataset.subject);
    });

    $("#gradeNotice")?.remove();

    if (currentGrade !== "9") {
      const notice = document.createElement("p");

      notice.className = "notice";
      notice.id = "gradeNotice";
      notice.textContent =
        "Currently, Grade 9 textbooks are available. Other grades will be added later.";

      $("#subjectGrid")?.after(notice);
    }
  }

  $$("[data-grade]").forEach((button) => {
    button.addEventListener("click", function () {
      currentGrade = button.dataset.grade;
      updateBookGrade();
    });
  });

  $$("[data-subject]").forEach((button) => {
    button.addEventListener("click", function () {
      currentSubject = button.dataset.subject;

      if ($("#subjectTitle")) {
        $("#subjectTitle").textContent = currentSubject;
      }

      if ($("#subjectGrade")) {
        $("#subjectGrade").textContent = "GRADE " + currentGrade;
      }

      showResourceMessage(
        "Choose Textbook, Short Notes or Exercises."
      );

      showPage("subjectPage");
    });
  });

  // =====================================================
  // 5. PDF READER
  // =====================================================

  let pdfDocument = null;
  let pdfPageNumber = 1;
  let pdfScale = 1.2;
  let pdfRendering = false;
  let pdfRenderPending = false;

  function createPDFReader() {
    if ($("#koloboPDFReader")) return;

    const reader = document.createElement("div");

    reader.id = "koloboPDFReader";
    reader.hidden = true;

    reader.innerHTML = `
      <div id="koloboPDFHeader">
        <button id="pdfCloseBtn" type="button">✕ Close</button>
        <strong id="pdfReaderTitle">KOLOBO PDF READER</strong>
      </div>

      <div id="koloboPDFControls">
        <button id="pdfPrevBtn" type="button">◀ Previous</button>
        <span id="pdfPageInfo">Page 1</span>
        <button id="pdfNextBtn" type="button">Next ▶</button>
        <button id="pdfZoomOutBtn" type="button">−</button>
        <button id="pdfZoomInBtn" type="button">+</button>
      </div>

      <div id="koloboPDFContent">
        <p id="pdfLoadingMessage">Loading textbook...</p>
        <canvas id="koloboPDFCanvas"></canvas>
      </div>
    `;

    document.body.appendChild(reader);

    const style = document.createElement("style");

    style.textContent = `
      #koloboPDFReader {
        position: fixed;
        inset: 0;
        z-index: 99999;
        background: #020817;
        color: #f4f9ff;
        display: flex;
        flex-direction: column;
        font-family: Arial, sans-serif;
      }

      #koloboPDFReader[hidden] {
        display: none !important;
      }

      #koloboPDFHeader {
        min-height: 52px;
        padding: 8px 12px;
        background: #061a38;
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 8px;
      }

      #koloboPDFControls {
        display: flex;
        align-items: center;
        justify-content: center;
        flex-wrap: wrap;
        gap: 7px;
        padding: 9px;
        background: #0a2346;
      }

      #koloboPDFReader button {
        border: 1px solid #087cff;
        background: #082c59;
        color: white;
        border-radius: 8px;
        padding: 8px 10px;
        font-size: 12px;
      }

      #koloboPDFReader button:disabled {
        opacity: .4;
      }

      #koloboPDFContent {
        flex: 1;
        overflow: auto;
        text-align: center;
        padding: 12px;
      }

      #koloboPDFCanvas {
        max-width: 100%;
        height: auto;
        background: white;
        box-shadow: 0 0 20px #087cff55;
      }

      #pdfLoadingMessage {
        color: #00e5ff;
        padding: 20px;
      }
    `;

    document.head.appendChild(style);

    $("#pdfCloseBtn").addEventListener("click", closePDFReader);
    $("#pdfPrevBtn").addEventListener("click", previousPDFPage);
    $("#pdfNextBtn").addEventListener("click", nextPDFPage);

    $("#pdfZoomInBtn").addEventListener("click", function () {
      pdfScale = Math.min(pdfScale + 0.2, 3);
      renderPDFPage();
    });

    $("#pdfZoomOutBtn").addEventListener("click", function () {
      pdfScale = Math.max(pdfScale - 0.2, 0.5);
      renderPDFPage();
    });
  }

  function loadPDFLibrary() {
    return new Promise((resolve, reject) => {
      if (window.pdfjsLib) {
        resolve(window.pdfjsLib);
        return;
      }

      const script = document.createElement("script");

      script.src =
        "https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js";

      script.onload = function () {
        if (!window.pdfjsLib) {
          reject(new Error("PDF library did not load."));
          return;
        }

        window.pdfjsLib.GlobalWorkerOptions.workerSrc =
          "https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js";

        resolve(window.pdfjsLib);
      };

      script.onerror = function () {
        reject(new Error("Could not load PDF reader library."));
      };

      document.head.appendChild(script);
    });
  }

  async function openTextbook() {
    const filename = textbookFiles[currentSubject];

    if (!filename) {
      showResourceMessage(
        currentSubject + " textbook has not been added yet.",
        "#ffbb55"
      );
      return;
    }

    createPDFReader();

    const reader = $("#koloboPDFReader");
    const loading = $("#pdfLoadingMessage");

    reader.hidden = false;

    $("#pdfReaderTitle").textContent =
      currentSubject + " — Grade 9";

    loading.hidden = false;
    loading.textContent = "Loading " + currentSubject + " textbook...";

    $("#koloboPDFCanvas").hidden = true;

    pdfDocument = null;
    pdfPageNumber = 1;
    pdfScale = 1.2;

    try {
      const pdfjs = await loadPDFLibrary();
      const url = getTextbookURL(filename);

      const loadingTask = pdfjs.getDocument({
        url: url
      });

      pdfDocument = await loadingTask.promise;

      loading.hidden = true;
      $("#koloboPDFCanvas").hidden = false;

      await renderPDFPage();

    } catch (error) {
      console.error("PDF loading error:", error);

      loading.hidden = false;
      loading.textContent =
        "Unable to open this PDF. Check your internet connection and confirm that the PDF file exists in the GitHub repository.";
    }
  }

  async function renderPDFPage() {
    if (!pdfDocument) return;

    if (pdfRendering) {
      pdfRenderPending = true;
      return;
    }

    pdfRendering = true;

    try {
      const page = await pdfDocument.getPage(pdfPageNumber);

      const viewport = page.getViewport({
        scale: pdfScale
      });

      const canvas = $("#koloboPDFCanvas");
      const context = canvas.getContext("2d");

      canvas.width = viewport.width;
      canvas.height = viewport.height;

      await page.render({
        canvasContext: context,
        viewport: viewport
      }).promise;

      $("#pdfPageInfo").textContent =
        "Page " + pdfPageNumber +
        " / " + pdfDocument.numPages;

      $("#pdfPrevBtn").disabled = pdfPageNumber <= 1;

      $("#pdfNextBtn").disabled =
        pdfPageNumber >= pdfDocument.numPages;

    } catch (error) {
      console.error("PDF rendering error:", error);
    } finally {
      pdfRendering = false;

      if (pdfRenderPending) {
        pdfRenderPending = false;
        renderPDFPage();
      }
    }
  }

  function previousPDFPage() {
    if (!pdfDocument || pdfPageNumber <= 1) return;

    pdfPageNumber--;
    renderPDFPage();
  }

  function nextPDFPage() {
    if (!pdfDocument ||
        pdfPageNumber >= pdfDocument.numPages) return;

    pdfPageNumber++;
    renderPDFPage();
  }

  function closePDFReader() {
    const reader = $("#koloboPDFReader");

    if (reader) reader.hidden = true;

    pdfDocument = null;
  }

  // =====================================================
  // 6. RESOURCE BUTTONS
  // =====================================================

  $$("[data-resource]").forEach((button) => {
    button.addEventListener("click", function () {
      const resource = button.dataset.resource;

      if (resource === "Textbook") {
        openTextbook();
        return;
      }

      if (resource === "Short Notes") {
        showResourceMessage(
          "Short Notes for Grade 9 " +
          currentSubject +
          " are being prepared."
        );
        return;
      }

      if (resource === "Exercises") {
        showResourceMessage(
          "Exercises and answers for Grade 9 " +
          currentSubject +
          " are being prepared."
        );
        return;
      }

      showResourceMessage("This resource is not available yet.");
    });
  });

  // =====================================================
  // 7. PRACTICE QUIZ
  // =====================================================

  const questions = [
    {
      question: "Which planet is known as the Red Planet?",
      options: ["Earth", "Mars", "Venus", "Jupiter"],
      answer: 1,
      explanation:
        "Mars is called the Red Planet because of its reddish appearance."
    },
    {
      question: "What is the value of 12 × 8?",
      options: ["86", "92", "96", "108"],
      answer: 2,
      explanation: "12 multiplied by 8 equals 96."
    },
    {
      question: "Which gas do plants absorb during photosynthesis?",
      options: [
        "Oxygen",
        "Nitrogen",
        "Carbon dioxide",
        "Hydrogen"
      ],
      answer: 2,
      explanation:
        "Plants absorb carbon dioxide during photosynthesis."
    },
    {
      question: "What is the chemical symbol for water?",
      options: ["CO2", "H2O", "O2", "NaCl"],
      answer: 1,
      explanation:
        "Water contains two hydrogen atoms and one oxygen atom."
    },
    {
      question: "Which continent is Ethiopia located in?",
      options: ["Asia", "Europe", "Africa", "Australia"],
      answer: 2,
      explanation: "Ethiopia is located in Africa."
    }
  ];

  function renderQuestion() {
    const question = questions[quizIndex];

    if (!question) return;

    quizAnswered = false;

    const questionText = $("#questionText");
    const optionsBox = $("#answerOptions");
    const feedback = $("#quizFeedback");
    const nextButton = $("#nextQuestionBtn");

    if (questionText) {
      questionText.textContent = question.question;
    }

    if ($("#quizProgress")) {
      $("#quizProgress").textContent =
        "Question " + (quizIndex + 1) +
        " of " + questions.length;
    }

    if ($("#quizScore")) {
      $("#quizScore").textContent = "Score: " + quizScore;
    }

    if (feedback) feedback.textContent = "";

    if (nextButton) {
      nextButton.disabled = true;
      nextButton.hidden = false;

      nextButton.textContent =
        quizIndex === questions.length - 1
          ? "Finish Quiz"
          : "Next Question →";
    }

    $("#restartQuizBtn")?.setAttribute("hidden", "");

    if (!optionsBox) return;

    optionsBox.innerHTML = "";

    question.options.forEach((option, index) => {
      const button = document.createElement("button");

      button.type = "button";
      button.className = "answer-option";
      button.textContent = option;

      button.addEventListener("click", function () {
        checkAnswer(index, button);
      });

      optionsBox.appendChild(button);
    });
  }

  function checkAnswer(selectedIndex, selectedButton) {
    if (quizAnswered) return;

    quizAnswered = true;

    const question = questions[quizIndex];
    const buttons = $$("#answerOptions button");

    buttons.forEach((button, index) => {
      button.disabled = true;

      if (index === question.answer) {
        button.classList.add("correct");
      }
    });

    if (selectedIndex === question.answer) {
      quizScore++;
      selectedButton.classList.add("correct");

      if ($("#quizFeedback")) {
        $("#quizFeedback").textContent =
          "✓ Correct! " + question.explanation;
      }
    } else {
      selectedButton.classList.add("incorrect");

      if ($("#quizFeedback")) {
        $("#quizFeedback").textContent =
          "✗ Incorrect. " + question.explanation;
      }
    }

    if ($("#quizScore")) {
      $("#quizScore").textContent = "Score: " + quizScore;
    }

    if ($("#nextQuestionBtn")) {
      $("#nextQuestionBtn").disabled = false;
    }
  }

  function finishQuiz() {
    const percentage = Math.round(
      (quizScore / questions.length) * 100
    );

    const results = readData(STORAGE.results, []);

    results.unshift({
      date: new Date().toLocaleDateString(),
      score: quizScore,
      total: questions.length,
      percentage
    });

    saveData(STORAGE.results, results);

    if ($("#questionText")) {
      $("#questionText").textContent = "Quiz Completed!";
    }

    if ($("#answerOptions")) {
      $("#answerOptions").innerHTML = "";
    }

    if ($("#quizFeedback")) {
      $("#quizFeedback").textContent =
        "Your result: " + quizScore + "/" +
        questions.length + " (" + percentage + "%)";
    }

    if ($("#nextQuestionBtn")) {
      $("#nextQuestionBtn").hidden = true;
    }

    $("#restartQuizBtn")?.removeAttribute("hidden");

    updateResults();
  }

  $("#nextQuestionBtn")?.addEventListener("click", function () {
    if (!quizAnswered) return;

    if (quizIndex < questions.length - 1) {
      quizIndex++;
      renderQuestion();
    } else {
      finishQuiz();
    }
  });

  $("#restartQuizBtn")?.addEventListener("click", function () {
    quizIndex = 0;
    quizScore = 0;
    quizAnswered = false;
    renderQuestion();
  });

  // =====================================================
  // 8. RESULTS AND PROGRESS
  // =====================================================

  function updateResults() {
    const results = readData(STORAGE.results, []);

    if ($("#totalQuizzes")) {
      $("#totalQuizzes").textContent = results.length;
    }

    if ($("#bestScore")) {
      const bestScore = results.length
        ? Math.max(...results.map((item) => item.percentage))
        : 0;

      $("#bestScore").textContent = bestScore + "%";
    }

    const list = $("#resultsList");
    if (!list) return;

    list.innerHTML = "";

    if (!results.length) {
      const empty = document.createElement("p");

      empty.className = "notice";
      empty.textContent =
        "Complete a practice quiz to see your results here.";

      list.appendChild(empty);
      return;
    }

    results.slice(0, 10).forEach((result) => {
      const item = document.createElement("div");
      item.className = "result-item";

      const heading = document.createElement("h3");
      heading.textContent = "Practice Quiz";

      const date = document.createElement("p");
      date.textContent = result.date;

      const score = document.createElement("strong");
      score.textContent =
        result.score + "/" + result.total +
        " — " + result.percentage + "%";

      item.append(heading, date, score);
      list.appendChild(item);
    });
  }

  // =====================================================
  // 9. STUDENT PROFILE
  // =====================================================

  function updateProfile() {
    const user = getCurrentUser();
    if (!user) return;

    if ($("#profileName")) {
      $("#profileName").textContent = user.name;
    }

    if ($("#profileEmail")) {
      $("#profileEmail").textContent = user.email;
    }

    if ($("#profileGrade")) {
      $("#profileGrade").textContent = "Grade " + user.grade;
    }
  }

  $("#logoutBtn")?.addEventListener("click", function () {
    localStorage.removeItem(STORAGE.currentUser);

    showPage("welcomePage");
    switchAuth("login");
  });

  // =====================================================
  // 10. STUDY PLANNER
  // =====================================================

  function renderTasks() {
    const tasks = readData(STORAGE.tasks, []);
    const list = $("#taskList");

    if (!list) return;

    list.innerHTML = "";

    if (!tasks.length) {
      const empty = document.createElement("li");

      empty.className = "notice";
      empty.textContent =
        "No tasks yet. Add your first study task.";

      list.appendChild(empty);
      return;
    }

    tasks.forEach((task, index) => {
      const item = document.createElement("li");
      item.className = "task-item";

      const details = document.createElement("div");

      const title = document.createElement("strong");
      title.textContent = task.title;

      const date = document.createElement("p");
      date.textContent = task.date || "No date";

      details.append(title, date);

      const completed = document.createElement("input");
      completed.type = "checkbox";
      completed.checked = Boolean(task.completed);
      completed.setAttribute("aria-label", "Complete task");

      completed.addEventListener("change", function () {
        const updated = readData(STORAGE.tasks, []);
        updated[index].completed = completed.checked;
        saveData(STORAGE.tasks, updated);
        renderTasks();
      });

      const remove = document.createElement("button");
      remove.type = "button";
      remove.textContent = "Delete";
      remove.className = "delete-task-btn";

      remove.addEventListener("click", function () {
        const updated = readData(STORAGE.tasks, []);
        updated.splice(index, 1);
        saveData(STORAGE.tasks, updated);
        renderTasks();
      });

      if (task.completed) {
        title.style.textDecoration = "line-through";
        item.classList.add("completed");
      }

      item.append(details, completed, remove);
      list.appendChild(item);
    });
  }

  $("#plannerForm")?.addEventListener("submit", function (event) {
    event.preventDefault();

    const title = $("#taskTitle")?.value.trim();
    const date = $("#taskDate")?.value || "";

    if (!title) return;

    const tasks = readData(STORAGE.tasks, []);

    tasks.push({
      id: Date.now(),
      title,
      date,
      completed: false
    });

    saveData(STORAGE.tasks, tasks);

    $("#plannerForm").reset();
    renderTasks();
  });

  // =====================================================
  // 11. KOLOBO AI - OFFLINE BASIC ASSISTANT
  // =====================================================

  function addAIMessage(message, type) {
    const chat = $("#aiMessages");
    if (!chat) return;

    const bubble = document.createElement("div");

    bubble.className =
      type === "user" ? "user-message" : "ai-message";

    bubble.textContent = message;

    chat.appendChild(bubble);
    chat.scrollTop = chat.scrollHeight;
  }

  function getAIResponse(message) {
    const text = message.toLowerCase();

    if (
      text.includes("hello") ||
      text.includes("hi") ||
      text.includes("akkam")
    ) {
      return "Hello! Welcome to Kolobo AI. How can I help you study today?";
    }

    if (
      text.includes("math") ||
      text.includes("herrega")
    ) {
      return "I can help you understand Mathematics. Send me a specific question or calculation.";
    }

    if (
      text.includes("biology") ||
      text.includes("baayoloojii")
    ) {
      return "Biology studies living organisms. Ask me about cells, plants, animals or other Biology topics.";
    }

    if (
      text.includes("chemistry") ||
      text.includes("keemistirii")
    ) {
      return "Chemistry studies matter, its properties and the changes it undergoes. What topic are you studying?";
    }

    if (
      text.includes("physics") ||
      text.includes("fiiziksii")
    ) {
      return "Physics studies matter, energy, motion and forces. Send me your Physics question.";
    }

    if (text.includes("afaan oromo")) {
      return "Afaan Oromoo keessatti gaaffii kee na gaafadhu. Barnoota kee irratti si gargaaruuf qophaa'eera.";
    }

    return "Thank you for your question! I am currently using a basic offline assistant. For a detailed answer, write a clear question about your Grade 9 lesson.";
  }

  $("#aiForm")?.addEventListener("submit", function (event) {
    event.preventDefault();

    const input = $("#aiInput");
    if (!input) return;

    const message = input.value.trim();
    if (!message) return;

    addAIMessage(message, "user");

    input.value = "";

    setTimeout(function () {
      addAIMessage(getAIResponse(message), "ai");
    }, 400);
  });

  // =====================================================
  // 12. LANGUAGE SELECTION
  // =====================================================

  const translations = {
    en: {
      welcome: "Your Learning Journey Starts Here.",
      start: "Get Started",
      books: "Books Library",
      results: "Results",
      profile: "Profile",
      planner: "Study Planner"
    },

    om: {
      welcome: "Imalli Barnootaa Kee Asirraa Eegala.",
      start: "Eegali",
      books: "Mana Kitaabaa",
      results: "Bu'aa Qormaataa",
      profile: "Piroofaayilii",
      planner: "Karoora Barnootaa"
    },

    am: {
      welcome: "የትምህርት ጉዞዎ እዚህ ይጀምራል።",
      start: "ጀምር",
      books: "የመጻሕፍት ቤት",
      results: "ውጤቶች",
      profile: "መገለጫ",
      planner: "የጥናት እቅድ"
    }
  };

  function applyLanguage(language) {
    const dictionary = translations[language];
    if (!dictionary) return;

    saveData(STORAGE.language, language);

    const welcomeText = $(".welcome-tagline");
    if (welcomeText) {
      welcomeText.textContent = dictionary.welcome;
    }

    if ($("#startBtn")) {
      $("#startBtn").textContent = dictionary.start;
    }

    const bookButton = $('[data-page="booksPage"]');
    if (bookButton) bookButton.textContent = dictionary.books;

    const resultsButton = $('[data-page="resultsPage"]');
    if (resultsButton) resultsButton.textContent = dictionary.results;

    const profileButton = $('[data-page="profilePage"]');
    if (profileButton) profileButton.textContent = dictionary.profile;

    const plannerButton = $('[data-page="plannerPage"]');
    if (plannerButton) plannerButton.textContent = dictionary.planner;
  }

  const savedLanguage = readData(STORAGE.language, "en");

  $$("[data-language]").forEach((button) => {
    button.addEventListener("click", function () {
      applyLanguage(button.dataset.language);
    });
  });

  applyLanguage(savedLanguage);

  // =====================================================
  // 13. INITIALIZE APPLICATION
  // =====================================================

  updateBookGrade();
  updateResults();

  const currentUser = getCurrentUser();

  if (currentUser) {
    showDashboard();
  } else {
    showPage("welcomePage");
  }

  console.log("Kolobo Education Hub Version 4.2 initialized.");

});
