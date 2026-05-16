import psycopg2
from database import SQLALCHEMY_DATABASE_URL

def seed_db():
    # Parse connection string
    # "postgresql://postgres:root@localhost/attendance_db"
    conn_str = SQLALCHEMY_DATABASE_URL.replace("postgresql://", "")
    auth, rest = conn_str.split("@")
    user, password = auth.split(":")
    host_port = rest.split("/")[0]
    if ":" in host_port:
        host, port = host_port.split(":")
    else:
        host, port = host_port, 5432
    dbname = rest.split("/")[1]
    port = int(port)

    try:
        # Connect to default postgres to create the database if it doesn't exist
        conn = psycopg2.connect(user=user, password=password, host=host, port=port, dbname='postgres')
        conn.autocommit = True
        cur = conn.cursor()
        cur.execute(f"SELECT 1 FROM pg_catalog.pg_database WHERE datname = '{dbname}'")
        exists = cur.fetchone()
        if not exists:
            cur.execute(f"CREATE DATABASE {dbname}")
            print(f"Database {dbname} created.")
        cur.close()
        conn.close()

        # Connect to the new database and run the seed script
        conn = psycopg2.connect(user=user, password=password, host=host, port=port, dbname=dbname)
        cur = conn.cursor()
        
        with open('seed.sql', 'r') as f:
            sql = f.read()
            cur.execute(sql)
        
        conn.commit()
        print("Database seeded successfully.")
        cur.close()
        conn.close()
    except Exception as e:
        print(f"Error seeding database: {e}")

if __name__ == "__main__":
    seed_db()
