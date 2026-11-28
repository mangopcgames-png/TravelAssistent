import json
from pyproj import Transformer

input_file = "data/tripura_districts.geojson"
output_file = "data/tripura_districts_wgs84.geojson"

transformer = Transformer.from_crs(
    "EPSG:7755",
    "EPSG:4326",
    always_xy=True
)

with open(input_file, "r", encoding="utf-8") as f:
    data = json.load(f)

def convert_coordinates(coords):
    if isinstance(coords[0], (int, float)):
        lon, lat = transformer.transform(coords[0], coords[1])
        return [lon, lat]

    return [convert_coordinates(c) for c in coords]

for feature in data["features"]:
    feature["geometry"]["coordinates"] = convert_coordinates(
        feature["geometry"]["coordinates"]
    )

data["crs"] = {
    "type": "name",
    "properties": {
        "name": "EPSG:4326"
    }
}

with open(output_file, "w", encoding="utf-8") as f:
    json.dump(data, f)

print("Conversion complete!")
print("Saved to:", output_file)