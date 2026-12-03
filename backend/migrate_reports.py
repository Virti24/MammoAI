
import sqlite3
import os
from dotenv import load_dotenv
from sqlalchemy import create_engine, text

load_dotenv()

DATABASE_URL = os.getenv("DATABASE_URL")

if not DATABASE_URL:
    raise ValueError("DATABASE_URL missing from .env")

# Read existing SQLite reports
sqlite_conn = sqlite3.connect("mammo_ai.db")
sqlite_conn.row_factory = sqlite3.Row

reports = sqlite_conn.execute(
    "SELECT * FROM reports ORDER BY id"
).fetchall()

print(f"Found {len(reports)} local reports.")

engine = create_engine(
    DATABASE_URL,
    pool_pre_ping=True,
    connect_args={"sslmode": "require"}
)

insert_query = text("""
    INSERT INTO reports (
        user_email, scan_id, patient_name, patient_dob,
        prediction, confidence, quality, density,
        status, image_path, created_at
    )
    VALUES (
        :user_email, :scan_id, :patient_name, :patient_dob,
        :prediction, :confidence, :quality, :density,
        :status, :image_path, :created_at
    )
    ON CONFLICT (scan_id) DO NOTHING
""")

try:
    with engine.begin() as conn:
        for report in reports:
            conn.execute(insert_query, dict(report))

    with engine.connect() as conn:
        total = conn.execute(
            text("SELECT COUNT(*) FROM reports")
        ).scalar()

        print("Supabase report count:", total)

    print("Migration completed successfully!")

except Exception as error:
    print("Migration failed:", error)

finally:
    sqlite_conn.close()
    engine.dispose()
