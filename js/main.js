
document.addEventListener("DOMContentLoaded", function () {
    initMap();
    loadMapData();

    document.getElementById("calculateBtn")
        .addEventListener("click", calculateRoutes);

    document.getElementById("analyzeBtn")
        .addEventListener("click", function () {
            stopSimulation();
            analyzeRoutes();
        });

    document.getElementById("startBtn")
        .addEventListener("click", startSimulation);

    document.getElementById("stopBtn")
        .addEventListener("click", stopSimulation);

    document.getElementById("resetBtn")
        .addEventListener("click", resetSystem);

    document.getElementById("languageBtn")
        .addEventListener("click", function () {
            renderRouteResults();

            if (selectedRoute >= 0) {
                showRouteAnalysis(selectedRoute);
            }

            if (simulationRunning) {
                updateSimulationStatus();
            } else if (
                simulationLength > 0 &&
                simulationDistance >= simulationLength
            ) {
                finishSimulation();
            }
        });

    document.getElementById("origin")
        .addEventListener("change", clearRoutes);

    document.getElementById("destination")
        .addEventListener("change", clearRoutes);

    document.getElementById("bufferDistance")
        .addEventListener("change", function () {
            stopSimulation();
            clearAnalysis();

            if (routes.length > 0) {
                document.getElementById("status").textContent =
                    t("analysisRequired");
            }
        });
});

function resetSystem() {
    if (routingBusy) {
        return;
    }

    clearRoutes();

    document.getElementById("origin").value = "";
    document.getElementById("destination").value = "";
    document.getElementById("bufferDistance").value = "0.5";

    document.getElementById("status").textContent =
        dataReady ? t("ready") : t("loadError");

    map.setView([30.65, 31.0], 8);
}
