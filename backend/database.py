import sqlite3


connection = sqlite3.connect(
    "calendar.db",
    check_same_thread=False
)


cursor = connection.cursor()


cursor.execute("""
CREATE TABLE IF NOT EXISTS meetings (

    id INTEGER PRIMARY KEY AUTOINCREMENT,

    title TEXT NOT NULL,

    participants TEXT NOT NULL,

    date TEXT NOT NULL,

    start TEXT NOT NULL,

    end TEXT NOT NULL

)
""")


connection.commit()