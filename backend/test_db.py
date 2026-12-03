
import os
from dotenv import load_dotenv
from sqlalchemy import create_engine, text

load_dotenv()

database_url = os.getenv("DATABASE_URL")

if not database_url:
    raise ValueError("DATABASE_URL missing from .env")

engine = create_engine(
    database_url,
    connect_args={"sslmode": "require"}
)

try:
    with engine.connect() as connection:
        result = connection.execute(text("SELECT version()"))
        print("SUCCESS! Connected to Supabase PostgreSQL.")
        print(result.scalar().split(",")[0])
except Exception as error:
    print("CONNECTION FAILED:")
    print(type(error).__name__, str(error))
finally:
    engine.dispose()
