/* =====================================================
   KOLOBO EDUCATION HUB
   COMPLETE APPLICATION JAVASCRIPT
   Version 4.0
===================================================== */

document.addEventListener("DOMContentLoaded", function () {
  "use strict";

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
    localStorage.setItem(key, JSON.stringify(value));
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
    if (window.crypto && crypto.subtle) {
      const data = new TextEncoder().encode(password);
      const hash = await crypto.subtle.digest("SHA-256", data);

      return Array.from(new Uint8Array(hash))
        .map((byte) => byte.toString(16).padStart(2, "0"))
        .join("");
    }

    return password;
  }

  // WELCOME BUTTON
  $("#startBtn")?.addEventListener("click", function () {
    showPage("authPage");
    switchAuth("login");
  });

  // AUTH TAB BUTTONS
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

    const name = $("#signupName").value.trim();
    const email = $("#signupEmail").value.trim().toLowerCase();
    const grade = $("#signupGrade").value;
    const password = $("#signupPassword").value;

    if (!name || !email || !grade || password.length < 6) {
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

    const email = $("#loginEmail").value.trim().toLowerCase();
    const password = $("#loginPassword").value;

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

  // MAIN PAGE NAVIGATION
  $$("[data-page]").forEach((button) => {
    button.addEventListener("click", function () {
      const target = button.dataset.page;

      if (target === "profilePage") updateProfile();

      showPage(target);
    });
  });

  // BACK BUTTONS
  $$("[data-back]").forEach((button) => {
    button.addEventListener("click", function () {
      showPage("dashboardPage");
    });
  });

  $("#backToBooks")?.addEventListener("click", function () {
    showPage("booksPage");
  });

  // STOP UNEXPECTED FORM SUBMISSIONS
  $$("form").forEach((form) => {
    if (!["loginForm", "signupForm", "aiForm", "plannerForm"]
      .includes(form.id)) {
      form.addEventListener("submit", (event) => event.preventDefault());
    }
  });

  // KUTAA 2: BOOKS AND QUIZ  // =====================================================
  // GRADE 9 BOOKS LIBRARY
  // =====================================================

  const textbookFiles = {
    "Mathematics": "grade 9-mathematics_fetena_net_d3e7.pdf",
    "Physics": "Physics Grade 9 StudentTextbook Final version .pdf",
    "Chemistry": "G9-Chemistry-STB-2023-web.pdf",
    "Biology": "Biology Grade 9 Students TextBook Final Revised.pdf",
    "English": "English Grade 9 TextbookFinal_June 30.pdf",
    "Geography": "G9-Geography-STB-2023-web.pdf",
    "History": "History Grade 9 Student TextBook Final Submission (1).pdf",
    "Economics": "Economics_grade_9_Students_textbook_final_version_T_2_Copy.pdf"
  };

  const availableSubjects = [
    "Mathematics",
    "Physics",
    "Chemistry",
    "Biology",
    "English",
    "Geography",
    "History",
    "Economics"
  ];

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

      card.hidden = currentGrade !== "9" ||
        !availableSubjects.includes(subject);
    });

    if (currentGrade !== "9") {
      const message = document.createElement("p");
      message.className = "notice";
      message.id = "gradeNotice";
      message.textContent =
        "Currently, Grade 9 textbooks are available. " +
        "Other grades will be added later.";

      const oldMessage = $("#gradeNotice");
      oldMessage?.remove();

      $("#subjectGrid")?.after(message);
    } else {
      $("#gradeNotice")?.remove();
    }
  }

  $$("[data-grade]").forEach((button) => {
    button.addEventListener("click", function () {
      currentGrade = button.dataset.grade;
      updateBookGrade();
    });
  });

  // OPEN SUBJECT
  $$("[data-subject]").forEach((button) => {
    button.addEventListener("click", function () {
      currentSubject = button.dataset.subject;

      const title = $("#subjectTitle");
      const grade = $("#subjectGrade");

      if (title) title.textContent = currentSubject;
      if (grade) grade.textContent = "GRADE " + currentGrade;

      const message = $("#resourceMessage");

      if (message) {
        message.textContent =
          "Choose Textbook, Short Notes or Exercises.";
      }

      showPage("subjectPage");
    });
  });

  // TEXTBOOK AND LEARNING RESOURCES
  $$("[data-resource]").forEach((button) => {
    button.addEventListener("click", function () {
      const resource = button.dataset.resource;
      const message = $("#resourceMessage");

      if (resource === "Textbook") {
        const filename = textbookFiles[currentSubject];

        if (!filename) {
          if (message) {
            message.textContent =
              "This textbook has not been uploaded yet.";
          }
          return;
        }

        const encodedFilename = encodeURIComponent(filename);

        const url =
          "https://github.com/rbirmechu-arch/" +
          "kolobo-education-hub/blob/main/" +
          encodedFilename;

        window.open(url, "_blank", "noopener");

        if (message) {
          message.textContent =
            "Opening " + currentSubject + " Grade 9 textbook.";
        }

        return;
      }

      if (resource === "Short Notes") {
        if (message) {
          message.textContent =
            "Short Notes for " + currentSubject +
            " are being prepared.";
        }
        return;
      }

      if (resource === "Exercises") {
        if (message) {
          message.textContent =
            "Exercises for " + currentSubject +
            " will be added soon.";
        }
      }
    });
  });

  // =====================================================
  // PRACTICE QUIZ
  // =====================================================

  const questions = [
    {
      question: "Which planet is known as the Red Planet?",
      options: ["Earth", "Mars", "Venus", "Jupiter"],
      answer: 1,
      explanation: "Mars is called the Red Planet because of its reddish appearance."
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
      explanation: "Plants absorb carbon dioxide during photosynthesis."
    },
    {
      question: "What is the chemical symbol for water?",
      options: ["CO2", "H2O", "O2", "NaCl"],
      answer: 1,
      explanation: "Water contains two hydrogen atoms and one oxygen atom."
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

  // Start quiz when opening Examination Center
  const examsButton = document.querySelector(
    '[data-page="examsPage"]'
  );

  examsButton?.addEventListener("click", function () {
    quizIndex = 0;
    quizScore = 0;
    renderQuestion();
  });

  // KUTAA 3: RESULTS, PROFILE AND STUDY PLANNER  // =====================================================
  // RESULTS AND PROGRESS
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
  // STUDENT PROFILE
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
  // STUDY PLANNER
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

      details.append(title, date);

      const removeButton = document.createElement("button");
      removeButton.type = "button";
      removeButton.className = "task-delete";
      removeButton.textContent = "Delete";
      removeButton.setAttribute(
        "aria-label",
        "Delete " + task.title
      );

      removeButton.addEventListener("click", function () {
        deleteTask(task.id);
      });

      item.append(details, removeButton);
      list.appendChild(item);
    });
  }

  function deleteTask(id) {
    const tasks = readData(STORAGE.tasks, []);
    const updatedTasks = tasks.filter((task) => task.id !== id);

    saveData(STORAGE.tasks, updatedTasks);
    renderTasks();
  }

  $("#plannerForm")?.addEventListener("submit", function (event) {
    event.preventDefault();

    const input = $("#taskInput");
    const dateInput = $("#taskDate");

    const title = input.value.trim();
    const date = dateInput.value;

    if (!title || !date) return;

    const tasks = readData(STORAGE.tasks, []);

    tasks.push({
      id: Date.now(),
      title,
      date
    });

    saveData(STORAGE.tasks, tasks);

    $("#plannerForm").reset();
    renderTasks();
  });

  // =====================================================
  // PROFILE AND PAGE INITIALIZATION
  // =====================================================

  function initializeApplication() {
    updateBookGrade();
    updateResults();
    renderTasks();

    const user = getCurrentUser();

    if (user) {
      showDashboard();
    } else {
      showPage("welcomePage");
    }
  }

  // KUTAA 4: KOLOBO AI, LANGUAGE AND FINAL INITIALIZATION  // =====================================================
  // KOLOBO AI - OFFLINE DEMO
  // =====================================================

  const chatMessages = $("#chatMessages");
  const aiForm = $("#aiForm");
  const aiInput = $("#aiInput");

  function addChatMessage(message, sender) {
    if (!chatMessages) return;

    const bubble = document.createElement("p");
    bubble.className = "chat-bubble " + sender;
    bubble.textContent = message;

    chatMessages.appendChild(bubble);
    chatMessages.scrollTop = chatMessages.scrollHeight;
  }

  function getAIResponse(question, subject, language) {
    const text = question.toLowerCase();

    if (language === "Afaan Oromo") {
      if (text.includes("hello") || text.includes("akkam")) {
        return "Akkam! Baga gara Kolobo AI dhuftan. Barnoota kamiin si gargaaruu?";
      }

      if (subject === "Mathematics") {
        return "Herregni rakkoo lakkoofsotaa hiikuudha. Gaaffii kee guutuu barreessi; tartiibaan siif ibsa.";
      }

      if (subject === "Biology") {
        return "Biology saayinsii lubbu-qabeeyyii qoratuudha. Mata-duree ykn gaaffii kee na gaafadhu.";
      }

      if (subject === "Chemistry") {
        return "Chemistry waa'ee wantootaa, caasaa isaanii fi jijjiirama isaanii qorata.";
      }

      if (subject === "Physics") {
        return "Physics saayinsii anniisaa, humnaa, sochii fi uumama qoratuudha.";
      }

      return "Gaaffii kee galatoomi! Ani amma demo offline dha. Deebii sirrii argachuuf gaaffii barnootaa kee bal'inaan barreessi.";
    }

    if (language === "Amharic") {
      return "ስለ ጥያቄህ አመሰግናለሁ! ኮሎቦ AI አሁን የሙከራ ስሪት ነው። ጥያቄህን በዝርዝር ጻፍ።";
    }

    if (text.includes("hello") || text.includes("hi")) {
      return "Hello! Welcome to Kolobo Education Hub. What subject would you like to study?";
    }

    if (subject === "Mathematics") {
      return "Mathematics helps us understand numbers, patterns and problem-solving. Send your full question for a step-by-step explanation.";
    }

    if (subject === "Biology") {
      return "Biology is the scientific study of living organisms. Ask me about a biology topic you are studying.";
    }

    if (subject === "Chemistry") {
      return "Chemistry studies matter, its properties, composition and changes.";
    }

    if (subject === "Physics") {
      return "Physics studies matter, energy, motion and forces.";
    }

    return "Thank you for your question! Kolobo AI is currently an offline demonstration. A real AI connection has not been activated yet.";
  }

  aiForm?.addEventListener("submit", function (event) {
    event.preventDefault();

    const question = aiInput?.value.trim();

    if (!question) return;

    const subject = $("#aiSubject")?.value || "General";
    const language = $("#aiLanguage")?.value || "English";

    addChatMessage(question, "user");

    const response = getAIResponse(
      question,
      subject,
      language
    );

    addChatMessage(response, "bot");

    aiInput.value = "";
  });

  $("#clearChatBtn")?.addEventListener("click", function () {
    if (!chatMessages) return;

    chatMessages.innerHTML = "";

    addChatMessage(
      "Chat cleared. Ask your next study question!",
      "bot"
    );
  });

  $("#newChatBtn")?.addEventListener("click", function () {
    if (!chatMessages) return;

    chatMessages.innerHTML = "";

    addChatMessage(
      "Welcome back to Kolobo AI! What would you like to learn today?",
      "bot"
    );
  });

  // =====================================================
  // LANGUAGE SYSTEM
  // =====================================================

  const translations = {
    en: {
      welcomeText: "Your learning journey starts here.",
      getStarted: "Get Started →",
      authSubtitle: "Sign in or create your student account",
      welcomeBack: "Welcome back",
      loginHint: "Enter your account details to continue.",
      password: "Password",
      login: "Login",
      createAccount: "Create account",
      signupHint: "Set up your student profile on this device.",
      fullName: "Full name",
      grade: "Grade",
      learningCenter: "Learning Center",
      books: "Books Library",
      exams: "Quiz & Exams",
      results: "Results & Progress",
      profile: "Profile",
      back: "Back"
    },

    om: {
      welcomeText: "Imalli barnootaa kee asitti jalqaba.",
      getStarted: "Jalqabi →",
      authSubtitle: "Seeni ykn herrega barataa uumi",
      welcomeBack: "Baga deebite",
      loginHint: "Itti fufuuf odeeffannoo herrega kee galchi.",
      password: "Jecha iccitii",
      login: "Seeni",
      createAccount: "Herrega uumi",
      signupHint: "Odeeffannoo barataa kee galchi.",
      fullName: "Maqaa guutuu",
      grade: "Kutaa",
      learningCenter: "Wiirtuu Barnootaa",
      books: "Kuusaa Kitaabotaa",
      exams: "Qormaataa fi Shaakala",
      results: "Bu'aa fi Guddina",
      profile: "Piroofaayilii",
      back: "Duubatti"
    },

    am: {
      welcomeText: "የትምህርት ጉዞዎ እዚህ ይጀምራል።",
      getStarted: "ይጀምሩ →",
      authSubtitle: "ይግቡ ወይም የተማሪ መለያ ይፍጠሩ",
      welcomeBack: "እንኳን ደህና መጡ",
      loginHint: "ለመቀጠል የመለያ መረጃዎን ያስገቡ።",
      password: "የይለፍ ቃል",
      login: "ግባ",
      createAccount: "መለያ ፍጠር",
      signupHint: "የተማሪ መገለጫዎን ያዘጋጁ።",
      fullName: "ሙሉ ስም",
      grade: "ክፍል",
      learningCenter: "የትምህርት ማዕከል",
      books: "የመጽሐፍት ቤተ-መዝገብ",
      exams: "ፈተናዎች",
      results: "ውጤት እና እድገት",
      profile: "መገለጫ",
      back: "ተመለስ"
    }
  };

  function changeLanguage(language) {
    const dictionary = translations[language] || translations.en;

    $$("[data-i18n]").forEach((element) => {
      const key = element.dataset.i18n;

      if (dictionary[key]) {
        element.textContent = dictionary[key];
      }
    });
  }

  $("#languageSelect")?.addEventListener("change", function () {
    changeLanguage(this.value);
  });

  // =====================================================
  // FINAL APPLICATION START
  // =====================================================

  initializeApplication();

});
