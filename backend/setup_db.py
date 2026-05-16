import psycopg2
from psycopg2.extensions import ISOLATION_LEVEL_AUTOCOMMIT

print("Step 1: Creating attendance_db database...")
conn = psycopg2.connect(
    user='postgres',
    password='Rohit1257',
    host='localhost',
    port='5432',
    database='postgres'  # connect to default db first
)
conn.set_isolation_level(ISOLATION_LEVEL_AUTOCOMMIT)
cur = conn.cursor()
cur.execute("CREATE DATABASE attendance_db")
cur.close()
conn.close()
print("Database 'attendance_db' created successfully!")

print("\nStep 2: Creating all tables...")
import database
import models

models.Base.metadata.create_all(bind=database.engine)
print("All tables created successfully!")

print("\nStep 3: Verifying tables...")
from sqlalchemy import inspect
inspector = inspect(database.engine)
tables = inspector.get_table_names()
print(f"Tables created: {tables}")
print("\nDone! All steps completed.")
