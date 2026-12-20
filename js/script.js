document.addEventListener("DOMContentLoaded", function () {

    const startBtn = document.getElementById("startBtn");
    const welcomePage = document.getElementById("welcomePage");
    const dashboardPage = document.getElementById("dashboardPage");

    if (!startBtn || !welcomePage || !dashboardPage) {
        console.error("Kolobo: Required elements not found!");
        return;
    }

    startBtn.addEventListener("click", function () {

        welcomePage.hidden = true;
        dashboardPage.hidden = false;

        window.scrollTo({
            top: 0,
            behavior: "smooth"
        });

    });

    console.log("Kolobo Education Hub is ready!");

});
