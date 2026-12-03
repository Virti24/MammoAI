import os
from dotenv import load_dotenv

load_dotenv()

print("SUPABASE_URL loaded:", bool(os.getenv("SUPABASE_URL")))
print("SUPABASE_SECRET_KEY loaded:", bool(os.getenv("SUPABASE_SECRET_KEY")))
print("DATABASE_URL loaded:", bool(os.getenv("DATABASE_URL")))