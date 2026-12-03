from database.database import Base, engine
from database.models import *

Base.metadata.create_all(bind=engine)
print(" SQLite Database created successfully.")