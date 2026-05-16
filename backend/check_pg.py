import psycopg2

conn = psycopg2.connect(
    user='postgres',
    password='Rohit1257',
    host='localhost',
    port='5432',
    database='attendance_db'
)
cur = conn.cursor()

cur.execute('SELECT version()')
print("PostgreSQL version:", cur.fetchone()[0])

cur.execute("SELECT table_name FROM information_schema.tables WHERE table_schema='public'")
tables = cur.fetchall()
print("Tables in attendance_db:", tables)

cur.close()
conn.close()
