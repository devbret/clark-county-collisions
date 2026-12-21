from pathlib import Path

PROJECT_ROOT = Path(__file__).resolve().parent.parent

INPUT_CSV = PROJECT_ROOT / "data" / "Collisions.csv"
OUTPUT_JSON = PROJECT_ROOT / "collisions_latlon_min.json"

SOURCE_CRS = "EPSG:2286"
TARGET_CRS = "EPSG:4326"

FIELDS = [
    "lat",
    "lon",
    "CollYear",
    "NumInjuries",
    "NumFatalities",
    "LightingCond",
    "Weather",
    "MostSevereInjType",
]
