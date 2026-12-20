 
document.addEventListener("DOMContentLoaded", function () {

  const startBtn = document.getElementById("startBtn");
  const welcomePage = document.getElementById("welcomePage");
  const dashboardPage = document.getElementById("dashboardPage");

  const allPages = document.querySelectorAll("main");
  const featureCards = document.querySelectorAll("[data-page]");
  const backButtons = document.querySelectorAll("[data-back]");

  function showPage(pageId) {
    allPages.forEach(function (page) {
      page.hidden = true;
    });

    const selectedPage = document.getElementById(pageId);

    if (selectedPage) {
      selectedPage.hidden = false;
      window.scrollTo({
        top: 0,
        behavior: "smooth"
      });
    }
  }

  // Get Started
  if (startBtn) {
    startBtn.addEventListener("click", function () {
      showPage("dashboardPage");
    });
  }

  // Open feature pages
  featureCards.forEach(function (card) {
    card.addEventListener("click", function () {
      const pageId = card.dataset.page;
      showPage(pageId);
    });
  });

  // Back to dashboard
  backButtons.forEach(function (button) {
    button.addEventListener("click", function () {
      showPage("dashboardPage");
    });
  });

  console.log("Kolobo Education Hub Navigation Ready!");

});
