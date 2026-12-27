"""SQLite database helpers for Krishi Salahe / Farming Advice AI."""
import sqlite3
from config import DB_PATH


def connect_db() -> sqlite3.Connection:
    con = sqlite3.connect(DB_PATH)
    con.row_factory = sqlite3.Row
    con.execute("PRAGMA foreign_keys=ON")
    return con


def init_db() -> None:
    con = connect_db()
    con.execute(
        """CREATE TABLE IF NOT EXISTS farmer (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            email TEXT NOT NULL UNIQUE COLLATE NOCASE,
            name TEXT NOT NULL,
            phone TEXT NOT NULL,
            password_hash TEXT NOT NULL,
            created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
        )"""
    )
    con.execute(
        """CREATE TABLE IF NOT EXISTS entry (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            day TEXT,
            kind TEXT,
            category TEXT,
            amount REAL,
            note TEXT,
            farmer_id INTEGER
        )"""
    )
    cols = {r["name"] for r in con.execute("PRAGMA table_info(entry)").fetchall()}
    if "farmer_id" not in cols:
        con.execute("ALTER TABLE entry ADD COLUMN farmer_id INTEGER")
    con.execute(
        """CREATE TABLE IF NOT EXISTS recommendation (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            farmer_id INTEGER NOT NULL,
            created_at TEXT NOT NULL,
            district TEXT NOT NULL,
            soil TEXT NOT NULL,
            season TEXT NOT NULL,
            water TEXT NOT NULL,
            crop TEXT NOT NULL,
            score REAL NOT NULL,
            reasons TEXT NOT NULL,
            FOREIGN KEY(farmer_id) REFERENCES farmer(id)
        )"""
    )
    con.execute("CREATE INDEX IF NOT EXISTS idx_entry_farmer_day ON entry(farmer_id, day)")
    con.execute(
        "CREATE INDEX IF NOT EXISTS idx_recommendation_farmer ON recommendation(farmer_id, created_at)"
    )
    con.commit()
    con.close()
