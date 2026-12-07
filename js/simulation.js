var simulationTimer;
var truckMarker;
var traveledLine;
var simulationDistance = 0;
var simulationLength = 0;
var simulationRunning = false;

function startSimulation() {
    if (selectedRoute < 0 || !analysisResults[selectedRoute]) {
        return;
    }

    stopSimulation();

    var line = turf.lineString(
        routes[selectedRoute].geometry.coordinates
    );

    simulationLength = turf.length(line);
    simulationDistance = 0;
    simulationRunning = true;

    var icon = L.divIcon({
        html: "🚛",
        className: "truck-icon",
        iconSize: [36, 36]
    });

    truckMarker = L.marker([0, 0], {
        icon: icon
    }).addTo(simulationLayer);

    traveledLine = L.polyline([], {
        color: "green",
        weight: 5
    }).addTo(simulationLayer);

    document.getElementById("startBtn").disabled = true;
    document.getElementById("stopBtn").disabled = false;

    simulationTimer = setInterval(function () {
        simulationDistance += simulationLength / 200;

        if (simulationDistance > simulationLength) {
            simulationDistance = simulationLength;
        }

        var point = turf.along(line, simulationDistance);
        var coordinates = point.geometry.coordinates;

        var position = [coordinates[1], coordinates[0]];

        truckMarker.setLatLng(position);
        traveledLine.addLatLng(position);

        updateSimulationStatus();

        if (simulationDistance >= simulationLength) {
            finishSimulation();
        }

    }, 100);
}

function updateSimulationStatus() {
    var progress = simulationDistance / simulationLength * 100;
    var remaining = simulationLength - simulationDistance;

    document.getElementById("simulationStatus").innerHTML =
        t("traveledDistance") + ": " +
        simulationDistance.toFixed(2) + " km<br>" +
        t("remainingDistance") + ": " +
        remaining.toFixed(2) + " km<br>" +
        t("progress") + ": " +
        progress.toFixed(0) + "%";
}

function stopSimulation() {
    clearInterval(simulationTimer);
    simulationLayer.clearLayers();

    simulationRunning = false;
    simulationDistance = 0;
    simulationLength = 0;

    document.getElementById("simulationStatus").innerHTML = "";
    document.getElementById("stopBtn").disabled = true;
    document.getElementById("startBtn").disabled =
        !analysisResults[selectedRoute];
}

function finishSimulation() {
    clearInterval(simulationTimer);

    simulationRunning = false;

    document.getElementById("simulationStatus").innerHTML =
        t("tripCompleted") + " - 100%";

    document.getElementById("startBtn").disabled = false;
    document.getElementById("stopBtn").disabled = true;
}