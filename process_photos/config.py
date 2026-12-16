import os
import pathlib

image_extensions = {'.jpg', '.jpeg', '.png', '.gif', '.bmp', '.webp', '.tiff'}
THUMB_SUFFIX = "thumb"
THUMB_SIZE = 512

package_dir = pathlib.Path(__file__).resolve().parent
base_dir = package_dir.parent / "_site" / "photos"

LOCATION_CACHE_FILE = package_dir / "_caches" / "locations.json"
SUBJECT_CACHE_FILE = package_dir / "_caches" / "subjects.json"
INAT_TOKEN_CACHE_FILE = package_dir / "_caches" / "inat_token.json"

# Minimum number of images to link to sub-gallery
# for more instead of just including them all
subimage_threshold = 3
