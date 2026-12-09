
from sqlalchemy import inspect, text

from app.database.database import engine


def migrate():

    inspector = inspect(engine)

    existing_columns = {
        column["name"]
        for column in inspector.get_columns("products")
    }

    migrations = {
        "price": "ALTER TABLE products ADD COLUMN price FLOAT",

        "suitable_skin_types": """
            ALTER TABLE products
            ADD COLUMN suitable_skin_types JSON NOT NULL DEFAULT '[]'
        """,

        "target_concerns": """
            ALTER TABLE products
            ADD COLUMN target_concerns JSON NOT NULL DEFAULT '[]'
        """,

        "fragrance_notes": """
            ALTER TABLE products
            ADD COLUMN fragrance_notes JSON NOT NULL DEFAULT '[]'
        """,
    }

    with engine.begin() as connection:

        for column, sql in migrations.items():

            if column not in existing_columns:

                connection.execute(text(sql))
                print(f"Added column: {column}")

            else:

                print(f"Column already exists: {column}")

    print("\nGlowLog suitability migration completed.")


if __name__ == "__main__":
    migrate()
