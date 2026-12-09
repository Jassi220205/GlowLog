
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
    "start_date": "ALTER TABLE products ADD COLUMN start_date DATE",
    "starting_quantity": "ALTER TABLE products ADD COLUMN starting_quantity FLOAT",
    "quantity_unit": "ALTER TABLE products ADD COLUMN quantity_unit VARCHAR(30)",
    "completion_date": "ALTER TABLE products ADD COLUMN completion_date DATE",
    "usage_notes": "ALTER TABLE products ADD COLUMN usage_notes TEXT"
}

for column_name, sql in new_columns.items():
    if column_name not in existing_columns:
        cursor.execute(sql)
        print(f"Added column: {column_name}")
    else:
        print(f"Already exists: {column_name}")

connection.commit()
connection.close()

print("Usage Journal migration completed.")
