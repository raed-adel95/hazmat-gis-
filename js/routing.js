
var routes = [];
var selectedRoute = -1;
var routeLines = [];
var routingBusy = false;

async function calculateRoutes() {
    if (!dataReady || routingBusy) {
        return;
    }

    var origin = document.getElementById("origin").value;
    var destination = document.getElementById("destination").value;
    var status = document.getElementById("status");
    var button = document.getElementById("calculateBtn");

    if (origin === "" || destination === "") {
        status.textContent = t("selectLocations");
        return;
    }

    clearRoutes();

    var start = facilitiesData.features[Number(origin)]
        .geometry.coordinates;

    var end = stationsData.features[Number(destination)]
        .geometry.coordinates;

    var url = "https://router.project-osrm.org/route/v1/driving/"
        + start[0] + "," + start[1] + ";"
        + end[0] + "," + end[1]
        + "?alternatives=true&overview=full&geometries=geojson";

    routingBusy = true;
    button.disabled = true;

    document.getElementById("origin").disabled = true;
    document.getElementById("destination").disabled = true;

    status.textContent = t("calculating");

    try {
        var response = await fetch(url);

        if (!response.ok) {
            throw new Error("Routing request failed");
        }

        var data = await response.json();

        if (data.code !== "Ok" || !data.routes.length) {
            status.textContent = t("noRoutes");
            return;
        }

        for (var i = 0; i < data.routes.length; i++) {
            routes.push({
                id: i,
                distance: data.routes[i].distance / 1000,
                duration: data.routes[i].duration / 60,
                geometry: data.routes[i].geometry
            });
        }

        drawRoutes();

        selectRoute(0);

        map.fitBounds(
            L.featureGroup(routeLines).getBounds(),
            { padding: [40, 40] }
        );

        document.getElementById("analyzeBtn").disabled = false;

        status.textContent = t("routesFound") + ": " + routes.length;

    } catch (error) {
        status.textContent = t("routeError");
        console.error(error);

    } finally {
        routingBusy = false;
        button.disabled = false;

        document.getElementById("origin").disabled = false;
        document.getElementById("destination").disabled = false;
    }
}

function drawRoutes() {
    routeLayer.clearLayers();
    routeLines = [];

    for (var i = 0; i < routes.length; i++) {
        var line = L.geoJSON(routes[i].geometry, {
            style: {
                color: "#64748b",
                weight: 4,
                opacity: 0.7
            }
        });

        line.routeIndex = i;

        line.on("click", function () {
            selectRoute(this.routeIndex);
        });

        line.addTo(routeLayer);
        routeLines.push(line);
    }
}

function selectRoute(index) {
    selectedRoute = index;

    if (typeof stopSimulation === "function") {
        stopSimulation();
    }

    for (var i = 0; i < routeLines.length; i++) {
        routeLines[i].setStyle({
            color: i === index ? "#2563eb" : "#64748b",
            weight: i === index ? 6 : 4,
            opacity: i === index ? 1 : 0.6
        });
    }

    routeLines[index].bringToFront();

    showRouteAnalysis(index);

    renderRouteResults();
}

function renderRouteResults() {
    var container = document.getElementById("routeResults");

    container.innerHTML = "";

    for (var i = 0; i < routes.length; i++) {
        var card = document.createElement("div");

        card.className = "route-card";

        if (i === selectedRoute) {
            card.classList.add("selected");
        }

        card.routeIndex = i;

        card.innerHTML =
            "<strong>" + t("route") + " " +
            (i + 1) + "</strong><br>" +

            t("distance") + ": " +
            routes[i].distance.toFixed(2) + " km<br>" +

            t("duration") + ": " +
            routes[i].duration.toFixed(1) + " min" +

            getAnalysisText(i);

        card.addEventListener("click", function () {
            selectRoute(this.routeIndex);
        });

        container.appendChild(card);
    }
}

function clearRoutes() {
    if (typeof stopSimulation === "function") {
        stopSimulation();
    }

    routes = [];
    routeLines = [];
    selectedRoute = -1;

    routeLayer.clearLayers();
    simulationLayer.clearLayers();

    clearAnalysis();

    document.getElementById("routeResults").innerHTML = "";
    document.getElementById("simulationStatus").textContent = "";

    document.getElementById("analyzeBtn").disabled = true;
    document.getElementById("startBtn").disabled = true;
    document.getElementById("stopBtn").disabled = true;

    localStorage.removeItem("routeAnalysis");
}
