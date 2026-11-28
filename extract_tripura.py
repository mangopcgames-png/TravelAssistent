import ijson
import json

input_file = "data/districts_india.geojson"
output_file = "data/tripura_districts.geojson"

tripura_features = []

print("Searching for Tripura districts...")

with open(input_file, "rb") as file:
    features = ijson.items(file, "features.item", use_float=True)

    for feature in features:
        properties = feature.get("properties", {})

        if properties.get("state_name", "").strip().lower() == "tripura":
            tripura_features.append(feature)

with open(output_file, "w", encoding="utf-8") as file:
    json.dump({
        "type": "FeatureCollection",
        "features": tripura_features
    }, file)

print("\nExtraction complete!")
print("Districts found:", len(tripura_features))

for feature in tripura_features:
    print("-", feature["properties"]["district"])

print("\nSaved to:", output_file)