
async function countFeatures(file, id) {
    try {
        var response = await fetch("data/" + file);

        if (!response.ok) {
            throw new Error();
        }

        var data = await response.json();

        document.getElementById(id).textContent =
            data.features.length;

    } catch (error) {
        document.getElementById(id).textContent = "-";
    }
}

function showResults() {
    var saved = localStorage.getItem("routeAnalysis");
    var table = document.getElementById("results");
    var message = document.getElementById("message");
    var buffer = document.getElementById("bufferInfo");

    table.innerHTML = "";
    message.textContent = "";
    buffer.textContent = "";

    if (!saved) {
        message.textContent = t("noAnalysis");
        return;
    }

    var data = JSON.parse(saved);

    buffer.textContent = t("bufferDistance") +
        ": " + data.bufferDistance * 1000 + " m";

    for (var i = 0; i < data.results.length; i++) {
        var r = data.results[i];

        var coverage = r.bufferArea > 0
            ? Math.min(100, r.coveredArea / r.bufferArea * 100)
            : 0;

        var row = table.insertRow();

        row.insertCell().textContent = r.route;
        row.insertCell().textContent = r.distance.toFixed(2) + " km";
        row.insertCell().textContent = r.duration.toFixed(1) + " min";
        row.insertCell().textContent = r.population.toLocaleString();
        row.insertCell().textContent = r.highDensityCount;
        row.insertCell().textContent = distanceText(r.averageHospital);
        row.insertCell().textContent = distanceText(r.averageFire);
        row.insertCell().textContent = coverage.toFixed(1) + "%";
    }
}

function distanceText(value) {
    if (value === null) {
        return t("notAvailable");
    }

    return value.toFixed(2) + " km";
}

document.addEventListener("DOMContentLoaded", function () {
    countFeatures("fuel-facilities.geojson", "facilityCount");
    countFeatures("fuel-stations.geojson", "stationCount");
    countFeatures("hospitals.geojson", "hospitalCount");
    countFeatures("fire-stations.geojson", "fireCount");

    showResults();

    document.getElementById("languageBtn")
        .addEventListener("click", showResults);
});
