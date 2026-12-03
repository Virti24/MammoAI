
import os
import sqlite3
import mimetypes

from dotenv import load_dotenv
from supabase import create_client
from sqlalchemy import create_engine, text

load_dotenv()

SUPABASE_URL = os.getenv("SUPABASE_URL")
SUPABASE_SECRET_KEY = os.getenv("SUPABASE_SECRET_KEY")
DATABASE_URL = os.getenv("DATABASE_URL")

if not all([SUPABASE_URL, SUPABASE_SECRET_KEY, DATABASE_URL]):
    raise ValueError("Check SUPABASE_URL, SUPABASE_SECRET_KEY and DATABASE_URL in .env")

BUCKET = "mammoai-scans"

supabase = create_client(SUPABASE_URL, SUPABASE_SECRET_KEY)

engine = create_engine(
    DATABASE_URL,
    pool_pre_ping=True,
    connect_args={"sslmode": "require"}
)

sqlite_conn = sqlite3.connect("mammo_ai.db")
sqlite_conn.row_factory = sqlite3.Row

reports = sqlite_conn.execute("""
    SELECT scan_id, image_path
    FROM reports
    ORDER BY id
""").fetchall()

uploaded = 0
failed = 0

try:
    for report in reports:
        scan_id = report["scan_id"]
        image_path = report["image_path"]

        if not image_path or not os.path.isfile(image_path):
            print(f"Missing image: {scan_id}")
            failed += 1
            continue

        extension = os.path.splitext(image_path)[1].lower()
        content_type = mimetypes.guess_type(image_path)[0]

        if extension in [".dcm", ".dicom"]:
            content_type = "application/dicom"

        if content_type not in [
            "image/jpeg",
            "image/png",
            "application/dicom"
        ]:
            print(f"Unsupported file type: {scan_id} ({extension})")
            failed += 1
            continue

        storage_path = f"{scan_id}{extension}"

        try:
            with open(image_path, "rb") as image_file:
                supabase.storage.from_(BUCKET).upload(
                    storage_path,
                    image_file.read(),
                    file_options={
                        "content-type": content_type,
                        "upsert": "true"
                    }
                )

            with engine.begin() as conn:
                result = conn.execute(
                    text("""
                        UPDATE reports
                        SET image_path = :image_path
                        WHERE scan_id = :scan_id
                    """),
                    {
                        "image_path": storage_path,
                        "scan_id": scan_id
                    }
                )

                if result.rowcount == 0:
                    raise ValueError(
                        f"No Supabase report found for {scan_id}"
                    )

            uploaded += 1
            print(f"Uploaded: {scan_id}")

        except Exception as error:
            failed += 1
            print(f"Failed: {scan_id} - {error}")

    print("\nMigration summary")
    print("-----------------")
    print("Total local reports:", len(reports))
    print("Images uploaded:", uploaded)
    print("Failed:", failed)

finally:
    sqlite_conn.close()
    engine.dispose()
