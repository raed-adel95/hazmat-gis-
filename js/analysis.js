
var analysisResults = [];

function analyzePopulation(line, bufferDistance) {
    var buffer = turf.buffer(line, bufferDistance, {
        units: "kilometers"
    });

    var bufferBox = turf.bbox(buffer);

    var population = 0;
    var highDensityCount = 0;
    var intersectedCount = 0;
    var coveredArea = 0;
    var highDensityAreas = [];

    for (var i = 0; i < populationData.features.length; i++) {
        var cell = populationData.features[i];
        var cellBox = turf.bbox(cell);

        if (
            cellBox[2] < bufferBox[0] ||
            cellBox[0] > bufferBox[2] ||
            cellBox[3] < bufferBox[1] ||
            cellBox[1] > bufferBox[3]
        ) {
            continue;
        }

        if (!turf.booleanIntersects(buffer, cell)) {
            continue;
        }

        var intersection = turf.intersect(
            turf.featureCollection([buffer, cell])
        );

        if (!intersection) {
            continue;
        }

        var intersectionArea = turf.area(intersection);
        var cellArea = turf.area(cell);

        if (cellArea <= 0 || intersectionArea <= 0) {
            continue;
        }

        var ratio = Math.min(
            intersectionArea / cellArea,
            1
        );

        population += Number(cell.properties.population) * ratio;

        coveredArea += intersectionArea;

        intersectedCount++;

        if (Number(cell.properties.density) >= 5000) {
            highDensityCount++;
            highDensityAreas.push(intersection);
        }
    }

    return {
        buffer: buffer,
        population: Math.round(population),
        intersectedCount: intersectedCount,
        highDensityCount: highDensityCount,
        highDensityAreas: highDensityAreas,
        coveredArea: coveredArea / 1000000,
        bufferArea: turf.area(buffer) / 1000000
    };
}

function findNearestFacility(point, data) {
    var nearest = null;
    var minimumDistance = Infinity;

    for (var i = 0; i < data.features.length; i++) {
        var facility = data.features[i];

        var distance = turf.distance(
            point,
            facility,
            { units: "kilometers" }
        );

        if (distance < minimumDistance) {
            minimumDistance = distance;
            nearest = facility;
        }
    }

    return {
        facility: nearest,
        distance: nearest ? minimumDistance : null
    };
}

function analyzeEmergency(line) {
    var length = turf.length(line, {
        units: "kilometers"
    });

    var hospitalTotal = 0;
    var fireTotal = 0;

    var hospitalCount = 0;
    var fireCount = 0;

    var maxHospital = null;
    var maxFire = null;

    var samples = [];

    var sampleCount = Math.ceil(length);

    for (var i = 0; i <= sampleCount; i++) {
        var position = Math.min(i, length);

        var point = turf.along(line, position, {
            units: "kilometers"
        });

        var hospital = findNearestFacility(
            point,
            hospitalsData
        );

        var fire = findNearestFacility(
            point,
            fireData
        );

        if (hospital.distance !== null) {
            hospitalTotal += hospital.distance;
            hospitalCount++;

            if (
                maxHospital === null ||
                hospital.distance > maxHospital
            ) {
                maxHospital = hospital.distance;
            }
        }

        if (fire.distance !== null) {
            fireTotal += fire.distance;
            fireCount++;

            if (
                maxFire === null ||
                fire.distance > maxFire
            ) {
                maxFire = fire.distance;
            }
        }

        samples.push({
            point: point,
            hospitalDistance: hospital.distance,
            fireDistance: fire.distance,
            hospital: hospital.facility,
            fire: fire.facility
        });
    }

    return {
        samples: samples,
        sampleCount: samples.length,

        averageHospital: hospitalCount
            ? hospitalTotal / hospitalCount
            : null,

        averageFire: fireCount
            ? fireTotal / fireCount
            : null,

        maxHospital: maxHospital,
        maxFire: maxFire
    };
}

function analyzeRoutes() {
    if (!dataReady || routes.length === 0 || routingBusy) {
        return;
    }

    var button = document.getElementById("analyzeBtn");
    var status = document.getElementById("status");

    var bufferDistance = Number(
        document.getElementById("bufferDistance").value
    );

    button.disabled = true;

    status.textContent = t("analyzing");

    setTimeout(function () {
        try {
            analysisResults = [];

            localStorage.removeItem("routeAnalysis");

            for (var i = 0; i < routes.length; i++) {
                var line = turf.lineString(
                    routes[i].geometry.coordinates
                );

                var populationResult = analyzePopulation(
                    line,
                    bufferDistance
                );

                var emergencyResult = analyzeEmergency(line);

                analysisResults.push({
                    routeId: i,
                    population: populationResult,
                    emergency: emergencyResult
                });
            }

            showRouteAnalysis(selectedRoute);

            renderRouteResults();

            saveAnalysis(bufferDistance);

            document.getElementById("startBtn")
                .disabled = false;

            status.textContent = t("analysisComplete");

        } catch (error) {
            analysisResults = [];

            analysisLayer.clearLayers();

            localStorage.removeItem("routeAnalysis");

            status.textContent = t("analysisError");

            console.error(error);

        } finally {
            button.disabled = false;
        }

    }, 50);
}

function showRouteAnalysis(index) {
    analysisLayer.clearLayers();

    var result = analysisResults[index];

    if (!result) {
        return;
    }

    L.geoJSON(result.population.buffer, {
        style: {
            color: "#2563eb",
            weight: 1,
            fillColor: "#60a5fa",
            fillOpacity: 0.18,
            dashArray: "5 5"
        },
        interactive: false
    }).addTo(analysisLayer);

    L.geoJSON(
        turf.featureCollection(
            result.population.highDensityAreas
        ),
        {
            style: {
                color: "#dc2626",
                weight: 1,
                fillColor: "#dc2626",
                fillOpacity: 0.45
            },
            interactive: false
        }
    ).addTo(analysisLayer);

    var samples = result.emergency.samples;

    for (var i = 0; i < samples.length; i++) {
        var coordinates = samples[i].point.geometry.coordinates;

        var marker = L.circleMarker(
            [coordinates[1], coordinates[0]],
            {
                radius: 3,
                color: "#ffffff",
                weight: 1,
                fillColor: "#0f766e",
                fillOpacity: 1
            }
        );

        marker.bindPopup(
            t("samplePoint") + " " + (i + 1) + "<br>" +
            t("nearestHospital") + ": " +
            formatDistance(samples[i].hospitalDistance) + "<br>" +
            t("nearestFire") + ": " +
            formatDistance(samples[i].fireDistance)
        );

        marker.addTo(analysisLayer);
    }

    if (routeLines[index]) {
        routeLines[index].bringToFront();
    }
}

function formatDistance(value) {
    if (value === null) {
        return t("notAvailable");
    }

    return value.toFixed(2) + " km";
}

function getAnalysisText(index) {
    var result = analysisResults[index];

    if (!result) {
        return "";
    }

    return "<hr>" +
        t("estimatedPopulation") + ": " +
        result.population.population.toLocaleString() + "<br>" +

        t("highDensityAreas") + ": " +
        result.population.highDensityCount + "<br>" +

        t("averageHospital") + ": " +
        formatDistance(result.emergency.averageHospital) + "<br>" +

        t("averageFire") + ": " +
        formatDistance(result.emergency.averageFire);
}

function saveAnalysis(bufferDistance) {
    var summary = [];

    for (var i = 0; i < analysisResults.length; i++) {
        var result = analysisResults[i];

        summary.push({
            route: i + 1,
            distance: routes[i].distance,
            duration: routes[i].duration,
            population: result.population.population,
            highDensityCount: result.population.highDensityCount,
            intersectedCount: result.population.intersectedCount,
            coveredArea: result.population.coveredArea,
            bufferArea: result.population.bufferArea,
            averageHospital: result.emergency.averageHospital,
            averageFire: result.emergency.averageFire,
            maxHospital: result.emergency.maxHospital,
            maxFire: result.emergency.maxFire,
            sampleCount: result.emergency.sampleCount
        });
    }

    localStorage.setItem(
        "routeAnalysis",
        JSON.stringify({
            bufferDistance: bufferDistance,
            results: summary
        })
    );
}

function clearAnalysis() {
    analysisResults = [];

    analysisLayer.clearLayers();

    localStorage.removeItem("routeAnalysis");

    document.getElementById("startBtn").disabled = true;

    document.getElementById("simulationStatus").textContent = "";

    renderRouteResults();
}
