/* =====================================================
   KOLOBO EDUCATION HUB
   COMPLETE APPLICATION JAVASCRIPT
   Version 4.1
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
    tasks: "kolobo_tasks_v4"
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
      console.error("Could not save app data:", error);
    }
  }

  function showPage(pageId) {
    if (!pageIds.includes(pageId)) return;

    pageIds.forEach((id) => {
      const page = document.getElementById(id);
      if (page) page.hidden = id !== pageId;
    });

    window.scrollTo({ top: 0, behavior: "smooth" });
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
    const loginTab = $("#loginTab");
    const signupTab = $("#signupTab");

    if (!loginForm || !signupForm) return;

    const loginMode = mode === "login";

    loginForm.hidden = !loginMode;
    signupForm.hidden = loginMode;

    loginTab?.classList.toggle("active", loginMode);
    signupTab?.classList.toggle("active", !loginMode);

    showMessage("");
  }

  async function hashPassword(password) {
    if (window.crypto && window.crypto.subtle) {
      try {
        const data = new TextEncoder().encode(password);
        const hash = await window.crypto.subtle.digest("SHA-256", data);

        return Array.from(new Uint8Array(hash))
          .map((byte) => byte.toString(16).padStart(2, "0"))
          .join("");
      } catch (error) {
        console.error("Password hashing failed:", error);
      }
    }

    return password;
  }

  $("#startBtn")?.addEventListener("click", function () {
    showPage("authPage");
    switchAuth("login");
  });

  $("#loginTab")?.addEventListener("click", () => switchAuth("login"));
  $("#signupTab")?.addEventListener("click", () => switchAuth("signup"));

  $$("[data-auth-switch]").forEach((button) => {
    button.addEventListener("click", function () {
      switchAuth(button.dataset.authSwitch);
    });
  });

  // SIGN UP
  $("#signupForm")?.addEventListener("submit", async function (event) {
    event.preventDefault();

    const name = $("#signupName")?.value.trim();
    const email = $("#signupEmail")?.value.trim().toLowerCase();
    const grade = $("#signupGrade")?.value;
    const password = $("#signupPassword")?.value;

    if (!name || !email || !grade || !password || password.length < 6) {
      showMessage("Please complete all fields correctly.", "#ff7777");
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

  // LOGIN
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
      item.email === email && item.passwordHash === passwordHash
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
  // 3. MAIN PAGE NAVIGATION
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

  // Prevent unwanted form submissions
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

  /*
    IMPORTANT:
    These filenames must match the PDF filenames
    in the ROOT of your GitHub repository.

    Information Technology is included in the subject
    list, but its PDF filename is not yet available here.
  */

  const textbookFiles = {
    "Mathematics": "grade 9-mathematics_fetena_net_d3e7.pdf",

    "Physics": "Physics Grade 9 StudentTextbook Final version .pdf",

    "Chemistry": "G9-Chemistry-STB-2023-web.pdf",

    "Biology": "Biology Grade 9 Students TextBook  Final Revised.pdf",

    "English": "English Grade 9 TextbookFinal_June 30.pdf",

    "Geography": "G9-Geography-STB-2023-web.pdf",

    "History": "History Grade 9 Student TextBook Final Submission (1).pdf",

    "Economics": "Economics_grade_9_Students_textbook_final_version_T_2_Copy.pdf"

    // Add the IT PDF filename here when it is available.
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

  /*
    GitHub repository address.
    The PDFs are expected to be in the repository root.
  */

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

  // UPDATE SELECTED GRADE
  function updateBookGrade() {
    const title = $("#bookGradeTitle");
    const gradeButtons = $$("[data-grade]");

    if (title) {
      title.textContent = "Grade " + currentGrade + " Subjects";
    }

    gradeButtons.forEach((button) => {
      button.classList.toggle(
        "active",
        button.dataset.grade === currentGrade
      );
    });

    const subjectCards = $$("#subjectGrid [data-subject]");

    subjectCards.forEach((card) => {
      const subject = card.dataset.subject;

      card.hidden =
        currentGrade !== "9" ||
        !availableSubjects.includes(subject);
    });

    $("#gradeNotice")?.remove();

    if (currentGrade !== "9") {
      const message = document.createElement("p");

      message.className = "notice";
      message.id = "gradeNotice";
      message.textContent =
        "Currently, Grade 9 textbooks are available. " +
        "Other grades will be added later.";

      $("#subjectGrid")?.after(message);
    }
  }

  $$("[data-grade]").forEach((button) => {
    button.addEventListener("click", function () {
      currentGrade = button.dataset.grade;
      updateBookGrade();
    });
  });

  // OPEN A SUBJECT
  $$("[data-subject]").forEach((button) => {
    button.addEventListener("click", function () {
      currentSubject = button.dataset.subject;

      const title = $("#subjectTitle");
      const grade = $("#subjectGrade");

      if (title) title.textContent = currentSubject;
      if (grade) grade.textContent = "GRADE " + currentGrade;

      showResourceMessage(
        "Choose Textbook, Short Notes or Exercises."
      );

      showPage("subjectPage");
    });
  });

  // OPEN TEXTBOOK
  function openTextbook() {
    const filename = textbookFiles[currentSubject];

    if (!filename) {
      showResourceMessage(
        currentSubject +
        " textbook PDF has not been added to the repository yet.",
        "#ffbb55"
      );
      return;
    }

    const url = getTextbookURL(filename);

    showResourceMessage(
      "Opening " + currentSubject + " Grade 9 textbook..."
    );

    /*
      Create a real link and click it.
      This is generally more reliable than window.open()
      when opening external PDF files from Android WebView.
    */

    const link = document.createElement("a");

    link.href = url;
    link.target = "_blank";
    link.rel = "noopener noreferrer";
    link.style.display = "none";

    document.body.appendChild(link);
    link.click();
    link.remove();
  }

  // RESOURCE BUTTONS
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
  // 5. PRACTICE QUIZ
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
      options: ["Oxygen", "Nitrogen", "Carbon dioxide", "Hydrogen"],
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
      explanation: "Ethiopia is a country in Africa."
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
    const progress = $("#quizProgress");
    const score = $("#quizScore");

    if (questionText) {
      questionText.textContent = question.question;
    }

    if (progress) {
      progress.textContent =
        "Question " + (quizIndex + 1) +
        " of " + questions.length;
    }

    if (score) {
      score.textContent = "Score: " + quizScore;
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
    const feedback = $("#quizFeedback");
    const nextButton = $("#nextQuestionBtn");

    buttons.forEach((button, index) => {
      button.disabled = true;

      if (index === question.answer) {
        button.classList.add("correct");
      }
    });

    if (selectedIndex === question.answer) {
      quizScore++;
      selectedButton.classList.add("correct");

      if (feedback) {
        feedback.textContent =
          "✓ Correct! " + question.explanation;
      }
    } else {
      selectedButton.classList.add("incorrect");

      if (feedback) {
        feedback.textContent =
          "✗ Incorrect. " + question.explanation;
      }
    }

    const scoreDisplay = $("#quizScore");

    if (scoreDisplay) {
      scoreDisplay.textContent = "Score: " + quizScore;
    }

    if (nextButton) nextButton.disabled = false;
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

    const questionText = $("#questionText");
    const optionsBox = $("#answerOptions");
    const feedback = $("#quizFeedback");
    const nextButton = $("#nextQuestionBtn");

    if (questionText) {
      questionText.textContent = "Quiz Completed!";
    }

    if (optionsBox) optionsBox.innerHTML = "";

    if (feedback) {
      feedback.textContent =
        "Your result: " + quizScore + "/" +
        questions.length + " (" + percentage + "%)";
    }

    if (nextButton) nextButton.hidden = true;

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
  // 6. RESULTS AND PROGRESS
  // =====================================================

  function updateResults() {
    const results = readData(STORAGE.results, []);

    const total = $("#totalQuizzes");
    const best = $("#bestScore");
    const list = $("#resultsList");

    if (total) {
      total.textContent = results.length;
    }

    if (best) {
      const bestScore = results.length
        ? Math.max(...results.map((item) => item.percentage))
        : 0;

      best.textContent = bestScore + "%";
    }

    if (!list) return;

    list.innerHTML = "";

    if (results.length === 0) {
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
  // 7. STUDENT PROFILE
  // =====================================================

  function updateProfile() {
    const user = getCurrentUser();

    if (!user) return;

    const name = $("#profileName");
    const email = $("#profileEmail");
    const grade = $("#profileGrade");

    if (name) name.textContent = user.name;
    if (email) email.textContent = user.email;
    if (grade) grade.textContent = "Grade " + user.grade;
  }

  $("#logoutBtn")?.addEventListener("click", function () {
    localStorage.removeItem(STORAGE.currentUser);

    showPage("welcomePage");
    switchAuth("login");
  });

  // =====================================================
  // 8. STUDY PLANNER
  // =====================================================

  function renderTasks() {
    const tasks = readData(STORAGE.tasks, []);
    const list = $("#taskList");

    if (!list) return;

    list.innerHTML = "";

    if (tasks.length === 0) {
      const empty = document.createElement("li");

      empty.className = "notice";
      empty.textContent =
        "No tasks yet. Add your first study task.";

      list.appendChild(empty);
      return;
    }

    tasks.forEach((task) => {
      const item = document.createElement("li");
      item.className = "task-item";

      const details = document.createElement("div");

      const title = document.createElement("strong");
      title.textContent = task.title;

      const date = document.createElement("p");
      date.textContent = task.date;

      details.append(title, dat
