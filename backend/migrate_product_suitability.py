
from sqlalchemy import inspect, text
from app.database.database import engine


def migrate():
    inspector = inspect(engine)

    if "products" not in inspector.get_table_names():
        print("Products table not found. Check your database location.")
        return

    existing_columns = {
        column["name"]
        for column in inspector.get_columns("products")
    }

    new_columns = {
        "price": "FLOAT",
        "suitable_skin_types": "JSON",
        "target_concerns": "JSON",
        "fragrance_notes": "JSON"
    }

    with engine.begin() as connection:
        for column_name, column_type in new_columns.items():

            if column_name not in existing_columns:
                connection.execute(
                    text(
                        f"ALTER TABLE products "
                        f"ADD COLUMN {column_name} {column_type}"
                    )
                )

                print(f"Added column: {column_name}")

            else:
                print(f"Already exists: {column_name}")

    print("\nProduct suitability migration completed!")


if __name__ == "__main__":
    migrate()
