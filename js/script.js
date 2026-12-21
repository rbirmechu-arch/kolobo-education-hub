 
/* =====================================================
   KOLOBO EDUCATION HUB
   COMPLETE APPLICATION JAVASCRIPT
   Version 3.0
===================================================== */

document.addEventListener("DOMContentLoaded", function () {
  "use strict";

  const $ = (selector) => document.querySelector(selector);
  const $$ = (selector) => document.querySelectorAll(selector);

  const STORAGE = {
    users: "kolobo_users_v3",
    currentUser: "kolobo_current_user_v3",
    results: "kolobo_results_v3",
    tasks: "kolobo_tasks_v3"
  };

  let currentGrade = "9";
  let currentSubject = "Mathematics";
  let questionIndex = 0;
  let score = 0;
  let questionAnswered = false;

  /* SAFE STORAGE */

  function readStorage(key, fallback) {
    try {
      const value = localStorage.getItem(key);
      return value ? JSON.parse(value) : fallback;
    } catch (error) {
      console.error("Storage read error:", error);
      return fallback;
    }
  }

  function writeStorage(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
      return true;
    } catch (error) {
      console.error("Storage write error:", error);
      return false;
    }
  }

  function getCurrentUser() {
    return readStorage(STORAGE.currentUser, null);
  }

  function setMessage(message, color) {
    const element = $("#authMessage");
    if (!element) return;

    element.textContent = message;
    element.style.color = color || "#00e5ff";
  }

  function escapeHTML(value) {
    return String(value).replace(/[&<>"']/g, function (character) {
      return {
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#039;"
      }[character];
    });
  }

  /* PASSWORD HASHING FOR LOCAL DEMO */

  async function hashPassword(password) {
    if (window.crypto && window.crypto.subtle) {
      const data = new TextEncoder().encode(password);
      const hash = await window.crypto.subtle.digest("SHA-256", data);

      return Array.from(new Uint8Array(hash))
        .map((byte) => byte.toString(16).padStart(2, "0"))
        .join("");
    }

    throw new Error(
      "Secure password storage is unavailable in this environment."
    );
  }

  /* PAGE NAVIGATION */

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

  function showPage(pageId) {
    if (!pageIds.includes(pageId)) {
      console.error("Unknown page:", pageId);
      return;
    }

    const target = document.getElementById(pageId);

    if (!target) {
      console.error("Page not found:", pageId);
      return;
    }

    pageIds.forEach(function (id) {
      const page = document.getElementById(id);
      if (page) page.hidden = true;
    });

    target.hidden = false;
    window.scrollTo({ top: 0, behavior: "smooth" });

    if (pageId === "profilePage") renderProfile();
    if (pageId === "resultsPage") renderResults();
    if (pageId === "plannerPage") renderTasks();
  }

  /* AUTH TABS */

  function switchAuthTab(tab) {
    const loginForm = $("#loginForm");
    const signupForm = $("#signupForm");
    const loginTab = $("#loginTab");
    const signupTab = $("#signupTab");

    if (!loginForm || !signupForm) return;

    const isLogin = tab === "login";

    loginForm.hidden = !isLogin;
    signupForm.hidden = isLogin;

    loginTab.classList.toggle("active", isLogin);
    signupTab.classList.toggle("active", !isLogin);

    setMessage("");
  }

  $("#loginTab")?.addEventListener("click", () => switchAuthTab("login"));
  $("#signupTab")?.addEventListener("click", () => switchAuthTab("signup"));

  $$("[data-auth-switch]").forEach(function (button) {
    button.addEventListener("click", function () {
      switchAuthTab(button.dataset.authSwitch);
    });
  });

  /* WELCOME BUTTON */

  $("#startBtn")?.addEventListener("click", function () {
    showPage("authPage");
  });

  /* SIGN UP */

  $("#signupForm")?.addEventListener("submit", async function (event) {
    event.preventDefault();

    const name = $("#signupName").value.trim();
    const email = $("#signupEmail").value.trim().toLowerCase();
    const grade = $("#signupGrade").value;
    const password = $("#signupPassword").value;

    if (!name || !email || !grade || password.length < 6) {
      setMessage("Please complete all fields correctly.", "#ff9292");
      return;
    }

    const users = readStorage(STORAGE.users, []);

    if (users.some((user) => user.email === email)) {
      setMessage("This email already has an account.", "#ff9292");
      return;
    }

    const submitButton = event.submitter;
    if (submitButton) submitButton.disabled = true;

    try {
      const passwordHash = await hashPassword(password);

      const user = {
        id: Date.now().toString(),
        name,
        email,
        grade,
        passwordHash,
        createdAt: new Date().toISOString()
      };

      users.push(user);

      if (!writeStorage(STORAGE.users, users)) {
        throw new Error("Could not save your account on this device.");
      }

      writeStorage(STORAGE.currentUser, {
        id: user.id,
        name: user.name,
        email: user.email,
        grade: user.grade
      });

      $("#signupForm").reset();
      setMessage("Account created successfully!");

      enterDashboard();
    } catch (error) {
      setMessage(error.message || "Could not create account.", "#ff9292");
    } finally {
      if (submitButton) submitButton.disabled = false;
    }
  });

  /* LOGIN */

  $("#loginForm")?.addEventListener("submit", async function (event) {
    event.preventDefault();

    const email = $("#loginEmail").value.trim().toLowerCase();
    const password = $("#loginPassword").value;

    const users = readStorage(STORAGE.users, []);
    const user = users.find((item) => item.email === email);

    if (!user) {
      setMessage("Account not found. Please sign up first.", "#ff9292");
      return;
    }

    const submitButton = event.submitter;
    if (submitButton) submitButton.disabled = true;

    try {
      const passwordHash = await hashPassword(password);

      if (passwordHash !== user.passwordHash) {
        setMessage("Incorrect password.", "#ff9292");
        return;
      }

      writeStorage(STORAGE.currentUser, {
        id: user.id,
        name: user.name,
        email: user.email,
        grade: user.grade
      });

      $("#loginForm").reset();
      enterDashboard();
    } catch (error) {
      setMessage(error.message || "Login failed.", "#ff9292");
    } finally {
      if (submitButton) submitButton.disabled = false;
    }
  });

  /* DASHBOARD */

  function enterDashboard() {
    const user = getCurrentUser();

    if (user) {
      $("#studentGreeting").textContent =
        "Hello, " + user.name + "! Welcome back.";
    }

    showPage("dashboardPage");
  }

  /* GENERAL NAVIGATION */

  document.addEventListener("click", function (event) {
    const pageButton = event.target.closest("[data-page]");

    if (pageButton) {
      showPage(pageButton.dataset.page);
      return;
    }

    const backButton = event.target.closest("[data-back]");

    if (backButton) {
      showPage("dashboardPage");
      return;
    }

    const subjectButton = event.target.closest("[data-subject]");

    if (subjectButton) {
      currentSubject = subjectButton.dataset.subject;

      $("#subjectTitle").textContent = currentSubject;
      $("#subjectGrade").textContent = "GRADE " + currentGrade;

      $("#resourceMessage").textContent =
        currentSubject + " resources for Grade " + currentGrade +
        " will appear here when files are added.";

      showPage("subjectPage");
      return;
    }

const resourceButton = event.target.closest("[data-resource]");

if (resourceButton) {
  const resource = resourceButton.dataset.resource;
  const message = $("#resourceMessage");

  if (!message) return;

  if (currentGrade !== "9") {
    message.textContent =
      "Currently, only Grade 9 textbooks are available.";
    return;
  }

  const textbooks = {
    "Mathematics": "grade 9-mathematics_fetena_net_d3e7.pdf",
    "Physics": "Physics Grade 9 StudentTextbook Final version .pdf",
    "Chemistry": "G9-Chemistry-STB-2023-web.pdf",
    "Biology": "Biology Grade 9 Students TextBook Final Revised.pdf",
    "English": "English Grade 9 TextbookFinal_June 30.pdf",
    "Geography": "G9-Geography-STB-2023-web.pdf",
    "History": "History Grade 9 Student TextBook Final Submission (1).pdf",
    "Economics": "Economics_grade_9_Students_textbook_final_version_T_2_Copy.pdf"
  };

  if (resource === "Textbook") {
    const fileName = textbooks[currentSubject];

    if (!fileName) {
      message.textContent =
        "The Grade 9 " + currentSubject +
        " textbook has not been uploaded yet.";
      return;
    }

    const encodedName = encodeURIComponent(fileName);

    const openURL =
      "https://raw.githubusercontent.com/rbirmechu-arch/kolobo-education-hub/main/" +
      encodedName;

    const downloadURL =
      "https://github.com/rbirmechu-arch/kolobo-education-hub/raw/refs/heads/main/" +
      encodedName;

    message.replaceChildren();

    const title = document.createElement("p");
    title.textContent =
      currentSubject + " Grade 9 Textbook is ready!";

    const openLink = document.createElement("a");
    openLink.href = openURL;
    openLink.target = "_blank";
    openLink.rel = "noopener noreferrer";
    openLink.className = "primary-btn";
    openLink.textContent = "📖 Open Textbook";

    const downloadLink = document.createElement("a");
    downloadLink.href = downloadURL;
    downloadLink.className = "primary-btn";
    downloadLink.textContent = "📥 Free Download";

    message.append(title, openLink, downloadLink);
    return;
  }

  if (resource === "Short Notes") {
    message.textContent =
      "Short Notes for Grade 9 " + currentSubject +
      " will be added soon.";
    return;
  }

  if (resource === "Exercises") {
    message.textContent =
      "Exercises for Grade 9 " + currentSubject +
      " will be added soon.";
    return;
  }
}
   
    
  /* GRADE SELECTOR */

  $$("[data-grade]").forEach(function (button) {
    button.addEventListener("click", function () {
      currentGrade = button.dataset.grade;

      $$("[data-grade]").forEach((item) => {
        item.classList.toggle("active", item === button);
      });

      $("#bookGradeTitle").textContent =
        "Grade " + currentGrade + " Subjects";
    });
  });

  /* QUIZ QUESTIONS */

  const questions = [
    {
      question: "What is the basic unit of life?",
      options: ["Atom", "Cell", "Tissue", "Organ"],
      answer: 1,
      explanation: "The cell is the basic structural and functional unit of life."
    },
    {
      question: "What is 12 × 8?",
      options: ["86", "92", "96", "108"],
      answer: 2,
      explanation: "12 multiplied by 8 equals 96."
    },
    {
      question: "Which planet is known as the Red Planet?",
      options: ["Earth", "Venus", "Mars", "Jupiter"],
      answer: 2,
      explanation: "Mars is commonly called the Red Planet."
    },
    {
      question: "What is the chemical formula of water?",
      options: ["CO2", "H2O", "O2", "NaCl"],
      answer: 1,
      explanation: "A water molecule contains two hydrogen atoms and one oxygen atom."
    },
    {
      question: "Which language is used to structure web pages?",
      options: ["HTML", "SQL", "Python", "C++"],
      answer: 0,
      explanation: "HTML provides the structure of web pages."
    }
  ];

  function renderQuestion() {
    const question = questions[questionIndex];

    $("#quizProgress").textContent =
      "Question " + (questionIndex + 1) + " of " + questions.length;

    $("#quizScore").textContent = "Score: " + score;
    $("#questionText").textContent = question.question;
    $("#quizFeedback").textContent = "";
    $("#nextQuestionBtn").disabled = true;

    const optionsContainer = $("#answerOptions");
    optionsContainer.replaceChildren();

    questionAnswered = false;

    question.options.forEach(function (option, index) {
      const button = document.createElement("button");

      button.type = "button";
      button.className = "answer-option";
      button.textContent =
        String.fromCharCode(65 + index) + ". " + option;

      button.addEventListener("click", function () {
        checkAnswer(index);
      });

      optionsContainer.appendChild(button);
    });
  }

  function checkAnswer(selectedIndex) {
    if (questionAnswered) return;

    questionAnswered = true;

    const question = questions[questionIndex];
    const buttons = $$(".answer-option");

    buttons.forEach(function (button, index) {
      button.disabled = true;

      if (index === question.answer) {
        button.classList.add("correct");
      }

      if (index === selectedIndex && selectedIndex !== question.answer) {
        button.classList.add("incorrect");
      }
    });

    if (selectedIndex === question.answer) {
      score++;
      $("#quizFeedback").textContent =
        "Correct! " + question.explanation;
    } else {
      $("#quizFeedback").textContent =
        "Not quite. " + question.explanation;
    }

    $("#quizScore").textContent = "Score: " + score;
    $("#nextQuestionBtn").disabled = false;
  }

  function finishQuiz() {
    const percentage = Math.round((score / questions.length) * 100);

    const results = readStorage(STORAGE.results, []);

    results.unshift({
      score,
      total: questions.length,
      percentage,
      date: new Date().toLocaleDateString()
    });

    writeStorage(STORAGE.results, results.slice(0, 30));

    $("#questionText").textContent = "Quiz completed!";
    $("#answerOptions").replaceChildren();
    $("#quizProgress").textContent = "Completed";
    $("#quizScore").textContent = percentage + "%";
    $("#quizFeedback").textContent =
      "You scored " + score + " out of " + questions.length + ".";

    $("#nextQuestionBtn").hidden = true;
    $("#restartQuizBtn").hidden = false;
  }

  $("#nextQuestionBtn")?.addEventListener("click", function () {
    if (!questionAnswered) return;

    questionIndex++;

    if (questionIndex >= questions.length) {
      finishQuiz();
      return;
    }

    renderQuestion();
  });

  $("#restartQuizBtn")?.addEventListener("click", function () {
    questionIndex = 0;
    score = 0;

    $("#nextQuestionBtn").hidden = false;
    $("#restartQuizBtn").hidden = true;

    renderQuestion();
  });

  renderQuestion();

  /* RESULTS */

  function renderResults() {
    const results = readStorage(STORAGE.results, []);

    $("#totalQuizzes").textContent = results.length;

    const best = results.length
      ? Math.max(...results.map((item) => item.percentage))
      : 0;

    $("#bestScore").textContent = best + "%";

    const container = $("#resultsList");
    container.replaceChildren();

    if (!results.length) {
      const message = document.createElement("p");
      message.className = "notice";
      message.textContent =
        "Complete a practice quiz to see your results here.";
      container.appendChild(message);
      return;
    }

    results.forEach(function (result) {
      const item = document.createElement("div");
      item.className = "result-item";

      const date = document.createElement("span");
      date.textContent = result.date;

      const value = document.createElement("strong");
      value.textContent =
        result.score + "/" + result.total + " (" +
        result.percentage + "%)";

      item.append(date, value);
      container.appendChild(item);
    });
  }

  /* STUDY PLANNER */

  function renderTasks() {
    const tasks = readStorage(STORAGE.tasks, []);
    const list = $("#taskList");

    list.replaceChildren();

    if (!tasks.length) {
      const item = document.createElement("li");
      item.className = "notice";
      item.textContent = "No tasks yet. Add your first study task.";
      list.appendChild(item);
      return;
    }

    tasks.forEach(function (task) {
      const item = document.createElement("li");
      item.className = "task-item";

      const details = document.createElement("div");
      const name = document.createElement("strong");
      const date = document.createElement("small");

      name.textContent = task.title;
      date.textContent = task.date;
      details.append(name, date);

      const remove = document.createElement("button");
      remove.type = "button";
      remove.textContent = "Delete";
      remove.setAttribute("aria-label", "Delete " + task.title);

      remove.addEventListener("click", function () {
        const updated = readStorage(STORAGE.tasks, [])
          .filter((entry) => entry.id !== task.id);

        writeStorage(STORAGE.tasks, updated);
        renderTasks();
      });

      item.append(details, remove);
      list.appendChild(item);
    });
  }

  $("#plannerForm")?.addEventListener("submit", function (event) {
    event.preventDefault();

    const title = $("#taskInput").value.trim();
    const date = $("#taskDate").value;

    if (!title || !date) return;

    const tasks = readStorage(STORAGE.tasks, []);

    tasks.push({
      id: Date.now().toString(),
      title,
      date
    });

    if (!writeStorage(STORAGE.tasks, tasks)) {
      alert("Could not save the task on this device.");
      return;
    }

    $("#plannerForm").reset();
    renderTasks();
  });

  
// =====================================
// KOLOBO AI - CHAT CONTROLLER
// =====================================

const chatMessages = document.getElementById("chatMessages");
const aiForm = document.getElementById("aiForm");
const aiInput = document.getElementById("aiInput");
const aiSubject = document.getElementById("aiSubject");
const aiLanguage = document.getElementById("aiLanguage");

function addChatMessage(message, type) {
  if (!chatMessages) return;

  const bubble = document.createElement("p");
  bubble.className = "chat-bubble " + type;
  bubble.textContent = message;

  chatMessages.appendChild(bubble);
  chatMessages.scrollTop = chatMessages.scrollHeight;
}

function showWelcomeMessage() {
  if (!chatMessages) return;

  chatMessages.innerHTML = "";

  addChatMessage(
    "👋 Welcome to Kolobo AI! Ask me a Grade 9 study question.",
    "bot"
  );
}

function getStudyReply(message) {
  const subject = aiSubject?.value || "General";
  const language = aiLanguage?.value || "English";

  if (language === "Afaan Oromo") {
    return "Gaaffii kee galatoomi! Mata duree " + subject +
      " irratti gaafatteetta. AI dhugaa walqabsiisuun deebii bal'aa fi tartiibaan siif kennina.";
  }

  if (language === "Amharic") {
    return "ጥያቄዎን አመሰግናለሁ! በ" + subject +
      " ላይ ጠይቀዋል። እውነተኛ AI ሲገናኝ ዝርዝር መልስ ይሰጣል።";
  }

  return "Thank you for your question about " + subject +
    ". The secure AI service is not connected yet. We will connect it through a backend so you can receive real explanations.";
}

if (aiForm) {
  aiForm.addEventListener("submit", function(event) {
    event.preventDefault();

    const message = aiInput.value.trim();
    if (!message) return;

    addChatMessage(message, "user");

    // Temporary response until secure AI backend is connected.
    addChatMessage(getStudyReply(message), "bot");

    aiInput.value = "";
    aiInput.focus();
  });
}

document.getElementById("newChatBtn")?.addEventListener("click", function() {
  showWelcomeMessage();
});

document.getElementById("clearChatBtn")?.addEventListener("click", function() {
  showWelcomeMessage();
});


  /* PROFILE */

  function renderProfile() {
    const user = getCurrentUser();

    if (!user) {
      showPage("authPage");
      return;
    }

    $("#profileName").textContent = user.name;
    $("#profileEmail").textContent = user.email;
    $("#profileGrade").textContent = "Grade " + user.grade;
  }

  /* LOGOUT */

  $("#logoutBtn")?.addEventListener("click", function () {
    localStorage.removeItem(STORAGE.currentUser);
    showPage("welcomePage");
  });

  /* LANGUAGE SWITCH */

  const translations = {
    en: {
      welcomeText: "Your learning journey starts here.",
      getStarted: "Get Started →",
      learningCenter: "Learning Center",
      books: "Books Library",
      exams: "Quiz & Exams",
      results: "Results & Progress",
      profile: "Profile",
      back: "Back",
      password: "Password",
      fullName: "Full name",
      grade: "Grade",
      login: "Login",
      createAccount: "Create account",
      welcomeBack: "Welcome back",
      loginHint: "Enter your account details to continue.",
      signupHint: "Set up your student profile on this device.",
      authSubtitle: "Sign in or create your student account"
    },
    om: {
      welcomeText: "Imalli barnootaa kee asitti jalqaba.",
      getStarted: "Jalqabi →",
      learningCenter: "Giddugala Barnootaa",
      books: "Maktaba Kitaabaa",
      exams: "Qormaata",
      results: "Bu'aa fi Guddina",
      profile: "Piroofaayilii",
      back: "Duubatti",
      password: "Jecha darbii",
      fullName: "Maqaa guutuu",
      grade: "Kutaa",
      login: "Seeni",
      createAccount: "Herrega bani",
      welcomeBack: "Baga nagaan dhuftan",
      loginHint: "Itti fufuuf odeeffannoo kee galchi.",
      signupHint: "Piroofaayilii barataa kee uumi.",
      authSubtitle: "Seeni ykn herrega barataa kee bani"
    },
    am: {
      welcomeText: "የትምህርት ጉዞዎ እዚህ ይጀምራል።",
      getStarted: "ጀምር →",
      learningCenter: "የትምህርት ማዕከል",
      books: "የመጽሐፍት ቤተ መጻሕፍት",
      exams: "ፈተናዎች",
      results: "ውጤቶች",
      profile: "መገለጫ",
      back: "ተመለስ",
      password: "የይለፍ ቃል",
      fullName: "ሙሉ ስም",
      grade: "ክፍል",
      login: "ግባ",
      createAccount: "መለያ ፍጠር",
      welcomeBack: "እንኳን ደህና መጡ",
      loginHint: "ለመቀጠል የመለያ መረጃዎን ያስገቡ።",
      signupHint: "የተማሪ መገለጫዎን ይፍጠሩ።",
      authSubtitle: "ይግቡ ወይም የተማሪ መለያ ይፍጠሩ"
    }
  };

  $("#languageSelect")?.addEventListener("change", function () {
    const language = translations[this.value] ? this.value : "en";
    const words = translations[language];

    $$("[data-i18n]").forEach(function (element) {
      const key = element.dataset.i18n;

      if (words[key]) {
        element.textContent = words[key];
      }
    });
  });

  /* INITIAL APP STATE */

  const existingUser = getCurrentUser();

  if (existingUser) {
    enterDashboard();
  } else {
    showPage("welcomePage");
  }

  console.log("Kolobo Education Hub initialized.");
});
