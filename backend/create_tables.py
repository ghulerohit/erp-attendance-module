import psycopg2
from sqlalchemy import inspect
import database
import models

# Step 1: Check what tables exist in the database
print("Checking existing tables in attendance_db...")
inspector = inspect(database.engine)
tables = inspector.get_table_names()
print(f"Tables found: {tables}")

# Step 2: Force create all tables from models.py
print("\nCreating all tables from models.py...")
models.Base.metadata.create_all(bind=database.engine)
print("Done!")

# Step 3: Verify again
tables_after = inspector.get_table_names()
print(f"\nTables after creation: {tables_after}")
