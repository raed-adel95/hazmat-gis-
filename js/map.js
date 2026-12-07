
var map;
var legend;

var facilitiesData;
var stationsData;
var hospitalsData;
var fireData;
var populationData;

var facilitiesLayer;
var stationsLayer;
var hospitalsLayer;
var fireLayer;
var populationLayer;

var routeLayer;
var analysisLayer;
var simulationLayer;

var dataReady = false;

function initMap() {
    map = L.map("map", {
        preferCanvas: true
    }).setView([30.65, 31.0], 8);

    L.tileLayer(
        "https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png",
        {
            attribution: "&copy; OpenStreetMap contributors",
            maxZoom: 19
        }
    ).addTo(map);

    map.createPane("populationPane");
    map.getPane("populationPane").style.zIndex = 350;

    routeLayer = L.layerGroup().addTo(map);
    analysisLayer = L.layerGroup().addTo(map);
    simulationLayer = L.layerGroup().addTo(map);

    createLegend();
}

function loadGeoJSON(file) {
    return fetch("data/" + file).then(function (response) {
        if (!response.ok) {
            throw new Error(file);
        }

        return response.json();
    });
}

function getLocationName(feature, index) {
    var p = feature.properties || {};
    var name;

    if (currentLanguage === "ar") {
        name = p["name:ar"] || p.name || p["name:en"];
    } else {
        name = p["name:en"] || p.name || p["name:ar"];
    }

    if (!name) {
        name = t("unnamed") + " " + (index + 1);
    }

    if (p.district) {
        name += " - " + p.district;
    }

    if (p.governorate) {
        name += " - " + p.governorate;
    }

    return name;
}

function createPointLayer(data, color, radius, type) {
    return L.geoJSON(data, {
        pointToLayer: function (feature, latlng) {
            return L.circleMarker(latlng, {
                radius: radius,
                color: "#ffffff",
                weight: 1,
                fillColor: color,
                fillOpacity: 0.9
            });
        },

        onEachFeature: function (feature, layer) {
            layer.bindPopup(function () {
                var content = document.createElement("div");
                var title = document.createElement("strong");
                var category = document.createElement("p");

                title.textContent = getLocationName(
                    feature,
                    data.features.indexOf(feature)
                );

                category.textContent = t(type);

                content.appendChild(title);
                content.appendChild(category);

                return content;
            });
        }
    });
}

function getDensityColor(density) {
    if (density >= 5000) {
        return "#dc2626";
    }

    if (density >= 1000) {
        return "#f59e0b";
    }

    return "#fde68a";
}

function createPopulationLayer() {
    return L.geoJSON(populationData, {
        pane: "populationPane",

        style: function (feature) {
            return {
                fillColor: getDensityColor(
                    feature.properties.density
                ),
                fillOpacity: 0.55,
                weight: 0
            };
        },

        onEachFeature: function (feature, layer) {
            layer.bindPopup(function () {
                var p = feature.properties;
                var content = document.createElement("div");

                content.textContent =
                    t("density") + ": " +
                    Math.round(p.density).toLocaleString() +
                    " / km²";

                return content;
            });
        }
    });
}

function fillSelect(id, data, placeholder) {
    var select = document.getElementById(id);
    var selected = select.value;

    select.innerHTML = "";

    var first = document.createElement("option");

    first.value = "";
    first.textContent = t(placeholder);

    select.appendChild(first);

    for (var i = 0; i < data.features.length; i++) {
        var option = document.createElement("option");

        option.value = i;
        option.textContent = getLocationName(
            data.features[i],
            i
        );

        select.appendChild(option);
    }

    select.value = selected;
}

function updateLocationNames() {
    if (!dataReady) {
        return;
    }

    fillSelect("origin", facilitiesData, "selectFacility");
    fillSelect("destination", stationsData, "selectStation");
}

function bindLayerCheckbox(id, layer) {
    var checkbox = document.getElementById(id);

    if (checkbox.checked) {
        layer.addTo(map);
    }

    checkbox.addEventListener("change", function () {
        if (checkbox.checked) {
            layer.addTo(map);
        } else {
            map.removeLayer(layer);
        }
    });
}

function createLegend() {
    legend = L.control({
        position: "bottomright"
    });

    legend.onAdd = function () {
        var div = L.DomUtil.create("div", "legend");
        div.id = "mapLegend";
        return div;
    };

    legend.addTo(map);
    updateLegend();
}

function updateLegend() {
    var div = document.getElementById("mapLegend");

    if (!div) {
        return;
    }

    div.innerHTML =
        "<strong>" + t("population") + "</strong><br>" +
        '<span class="dot" style="background:#fde68a"></span> ' +
        t("low") + " &lt; 1000<br>" +
        '<span class="dot" style="background:#f59e0b"></span> ' +
        t("medium") + " 1000–4999<br>" +
        '<span class="dot" style="background:#dc2626"></span> ' +
        t("high") + " ≥ 5000<br>" +
        "people / km²";
}

function loadMapData() {
    var status = document.getElementById("status");
    var button = document.getElementById("calculateBtn");

    status.textContent = t("loading");
    button.disabled = true;

    return Promise.all([
        loadGeoJSON("fuel-facilities.geojson"),
        loadGeoJSON("fuel-stations.geojson"),
        loadGeoJSON("hospitals.geojson"),
        loadGeoJSON("fire-stations.geojson"),
        loadGeoJSON("population-density.geojson")
    ]).then(function (results) {
        facilitiesData = results[0];
        stationsData = results[1];
        hospitalsData = results[2];
        fireData = results[3];
        populationData = results[4];

        facilitiesLayer = createPointLayer(
            facilitiesData, "#7c3aed", 8, "facilities"
        );

        stationsLayer = createPointLayer(
            stationsData, "#2563eb", 4, "stations"
        );

        hospitalsLayer = createPointLayer(
            hospitalsData, "#16a34a", 5, "hospitals"
        );

        fireLayer = createPointLayer(
            fireData, "#dc2626", 6, "fireStations"
        );

        populationLayer = createPopulationLayer();

        bindLayerCheckbox("facilityLayer", facilitiesLayer);
        bindLayerCheckbox("fuelLayer", stationsLayer);
        bindLayerCheckbox("hospitalLayer", hospitalsLayer);
        bindLayerCheckbox("fireLayer", fireLayer);
        bindLayerCheckbox("populationLayer", populationLayer);

        dataReady = true;

        updateLocationNames();

        status.textContent = t("ready");
        button.disabled = false;

    }).catch(function (error) {
        status.textContent = t("loadError");
        console.error(error);
    });
}
