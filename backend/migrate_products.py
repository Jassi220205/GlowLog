
import sqlite3
from pathlib import Path

DATABASE_PATH = Path(__file__).parent / "glowlog.db"

connection = sqlite3.connect(DATABASE_PATH)
cursor = connection.cursor()

cursor.execute("PRAGMA table_info(products)")
existing_columns = {
    column[1] for column in cursor.fetchall()
}

new_columns = {
    "is_favourite": (
        "ALTER TABLE products "
        "ADD COLUMN is_favourite BOOLEAN NOT NULL DEFAULT 0"
    ),
    "usage_status": (
        "ALTER TABLE products "
        "ADD COLUMN usage_status VARCHAR(50) "
        "NOT NULL DEFAULT 'want_to_try'"
    ),
    "completion_decision": (
        "ALTER TABLE products "
        "ADD COLUMN completion_decision VARCHAR(50)"
    )
}

for column_name, sql in new_columns.items():
    if column_name not in existing_columns:
        cursor.execute(sql)
        print(f"Added column: {column_name}")
    else:
        print(f"Already exists: {column_name}")

connection.commit()
connection.close()

print("Product database migration completed.")
