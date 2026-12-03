import sqlite3

conn = sqlite3.connect("mammo_ai.db")

rows = conn.execute("""
    SELECT user_email, COUNT(*)
    FROM reports
    GROUP BY user_email
""").fetchall()

for row in rows:
    print("Email:", row[0], "| Reports:", row[1])

conn.close()
