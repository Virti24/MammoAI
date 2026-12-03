
import sqlite3
import os

conn = sqlite3.connect("mammo_ai.db")
rows = conn.execute(
    "SELECT scan_id, image_path FROM reports"
).fetchall()

found = 0
missing = 0

for scan_id, image_path in rows:
    if image_path and os.path.isfile(image_path):
        found += 1
    else:
        missing += 1
        print("Missing:", scan_id, image_path)

print("\nTotal reports:", len(rows))
print("Images found:", found)
print("Images missing:", missing)

conn.close()
