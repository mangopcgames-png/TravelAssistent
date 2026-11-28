// ===================================
// LOAD DESTINATION DATABASE
// ===================================

let destinations = [];
let destinationMarkers;


// ===================================
// DISPLAY DESTINATIONS
// ===================================

const results = document.getElementById("placeResults");

function displayDestinationMarkers(places = destinations) {
    

    destinationMarkers.clearLayers();

    places.forEach(place => {

        const marker = L.marker([
            place.latitude,
            place.longitude
        ]);

        marker.bindPopup(`
            <h3>${place.name}</h3>
            <p>${place.district}</p>
            <p>${place.description}</p>

            <button onclick="openInOrganicMaps(${place.latitude}, ${place.longitude}, '${place.name}')">
            Open in Organic Maps
            </button>
            `);

        destinationMarkers.addLayer(marker);
    });
}
    
function focusDestination(place) {

    tripuraMap.setView(
        [place.latitude, place.longitude],
        13
    );

    destinationMarkers.eachLayer(marker => {

        const position = marker.getLatLng();

        if (
            position.lat === place.latitude &&
            position.lng === place.longitude
        ) {
            marker.openPopup();
        }
    });
}

function displayDestinations(places) {

     document.getElementById("destinationCount").textContent =
    `${places.length} places found`;


    if (places.length === 0) {
        results.innerHTML = "<p>No destinations found.</p>";
        return;
    }

    results.innerHTML = "";

    places.forEach(place => {

        const card = document.createElement("div");

        card.style.padding = "15px";
        card.style.marginBottom = "12px";
        card.style.background = "#1e293b";
        card.style.borderRadius = "10px";

        card.innerHTML = `
            <h3 onclick='focusDestination(${JSON.stringify(place)})'
            style="cursor:pointer;">
            ${place.name}
            </h3>
            <p>${place.state} · ${place.category}</p>
            <p>${place.description}</p>

            <button onclick="openInOrganicMaps(${place.latitude}, ${place.longitude}, '${place.name}')">
                🗺️ Open in Organic Maps
            </button>
        `;

        results.appendChild(card);
    });
}
// ===================================
// FILTER DESTINATIONS BY DISTRICT
// ===================================

function showDistrictPlaces(district) {

    const filtered = destinations.filter(place =>
        place.district.toLowerCase() === district.toLowerCase()
    );

    displayDestinations(filtered);
    displayDestinationMarkers(filtered);

    document.getElementById("placeResults").scrollIntoView({
        behavior: "smooth"
    });
}


// ===================================
// SEARCH FUNCTION
// ===================================

function searchDestinations() {

    const query = document
        .getElementById("destination")
        .value
        .toLowerCase()
        .trim();

    const filtered = destinations.filter(place =>
        place.name.toLowerCase().includes(query) ||
        place.state.toLowerCase().includes(query) ||
        place.category.toLowerCase().includes(query)
    );

    displayDestinations(filtered);
    displayDestinationMarkers(filtered);
}

document
    .getElementById("searchBtn")
    .addEventListener("click", searchDestinations);

    document.getElementById("showAllBtn").addEventListener("click", () => {
    displayDestinations(destinations);
    displayDestinationMarkers();
    });


// ===================================
// CATEGORY FILTER
// ===================================

const categoryButtons = document.querySelectorAll(".categories button");

categoryButtons.forEach(button => {

    button.addEventListener("click", () => {

        const category = button.textContent
            .replace(/[^\p{L}\p{N}\s]/gu, "")
            .trim();

        const filtered = destinations.filter(place =>
            place.category.toLowerCase() === category.toLowerCase()
        );

        displayDestinations(filtered);
        displayDestinationMarkers(filtered);
    });
});


// ===================================
// LOAD JSON DATABASE
// ===================================

fetch("destinations.json")
    .then(response => response.json())
    .then(data => {

    destinations = data;

    displayDestinations(destinations);
    displayDestinationMarkers();

    })
    .catch(error => {

        console.error("Could not load destination database:", error);

        results.innerHTML =
            "<p>Could not load the destination database.</p>";
    });

// ===================================
// OPEN IN ORGANIC MAPS
// ===================================

function openInOrganicMaps(latitude, longitude, name) {

    const mapUrl =
        `om://map?ll=${latitude},${longitude}&n=${encodeURIComponent(name)}`;

    window.location.href = mapUrl;
}

// ===================================
// TRIPURA OFFLINE DISTRICT MAP
// ===================================

const tripuraMap = L.map("tripuraMap", {
    zoomControl: true,
    scrollWheelZoom: true
});

destinationMarkers = L.layerGroup().addTo(tripuraMap);

let districtLayer;

fetch("data/tripura_districts_wgs84.geojson")
    .then(response => {
        if (!response.ok) {
            throw new Error("District data could not be loaded.");
        }

        return response.json();
    })
    .then(data => {

        districtLayer = L.geoJSON(data, {

            style: {
                color: "#38bdf8",
                weight: 2,
                fillColor: "#0284c7",
                fillOpacity: 0.35
            },

            onEachFeature: function (feature, layer) {

                const district = feature.properties.district;

                layer.bindPopup(`
                    <h3>${district}</h3>
                    <p>Tripura, India</p>
                    <button onclick="showDistrictPlaces('${district}')">
                        Explore this district
                    </button>
                `);

                layer.on("mouseover", function () {
                    layer.setStyle({
                        fillOpacity: 0.7,
                        weight: 3
                    });
                });

                layer.on("mouseout", function () {
                    districtLayer.resetStyle(layer);
                });
            }

        }).addTo(tripuraMap);

        tripuraMap.fitBounds(districtLayer.getBounds());

    })
    .catch(error => {
        console.error("Map loading error:", error);

        document.getElementById("tripuraMap").innerHTML =
            "Unable to load Tripura district boundaries.";
    });