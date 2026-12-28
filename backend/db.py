import os
import sqlite3
from datetime import date
from pathlib import Path

from dotenv import load_dotenv

load_dotenv(Path(__file__).parent / ".env")

DB_PATH = Path(__file__).parent / "nexus.db"
DATABASE_URL = os.getenv("DATABASE_URL", "").strip()

if DATABASE_URL:
    import psycopg

NOW_TEXT = "DEFAULT to_char(now() AT TIME ZONE 'utc', 'YYYY-MM-DD HH24:MI:SS')"

# Holds the currently authenticated user's id for RLS
_current_user_id: int | None = None


def set_current_user(user_id: int | None) -> None:
    """Called by auth.require_user — sets the active user for RLS."""
    global _current_user_id
    _current_user_id = user_id


class Row(tuple):
    def __new__(cls, names, values):
        row = super().__new__(cls, values)
        row._names = names
        return row

    def __getitem__(self, key):
        if isinstance(key, str):
            if key.lower() not in self._names:
                raise IndexError(f"No column named {key}")
            key = self._names.index(key.lower())
        return super().__getitem__(key)

    def keys(self):
        return list(self._names)


def _row_factory(cursor):
    names = [c.name.lower() for c in cursor.description or []]
    return lambda values: Row(names, values)


def _clean(value):
    if isinstance(value, bool):
        return int(value)
    if isinstance(value, date):
        return str(value)
    return value


class _Cursor:
    def __init__(self, conn):
        self._cur = conn.cursor(row_factory=_row_factory)
        self.lastrowid = None

    def execute(self, sql, params=()):
        upper = sql.strip().upper()
        if upper.startswith("PRAGMA"):
            sql, params = "SELECT 0 AS seq, 'main' AS name, '' AS file", ()
        sql = sql.replace("INTEGER PRIMARY KEY AUTOINCREMENT", "SERIAL PRIMARY KEY")
        sql = sql.replace("DEFAULT CURRENT_TIMESTAMP", NOW_TEXT)
        values = None
        if params:
            sql = sql.replace("%", "%%").replace("?", "%s")
            values = tuple(_clean(v) for v in params)
        add_id = upper.startswith("INSERT") and "RETURNING" not in upper
        if add_id:
            sql = sql.rstrip().rstrip(";") + " RETURNING *"
        try:
            self._cur.execute(sql, values)
            if add_id:
                row = self._cur.fetchone()
                if row is not None and "id" in row.keys():
                    self.lastrowid = row["id"]
        except psycopg.IntegrityError as error:
            raise sqlite3.IntegrityError(str(error)) from error
        except psycopg.Error as error:
            raise sqlite3.OperationalError(str(error)) from error
        return self

    def executemany(self, sql, rows):
        for params in rows:
            self.execute(sql, params)
        return self

    def fetchone(self):
        return self._cur.fetchone()

    def fetchall(self):
        return self._cur.fetchall()

    def __iter__(self):
        return iter(self._cur)

    @property
    def rowcount(self):
        return self._cur.rowcount


class _Connection:
    def __init__(self):
        self._conn = psycopg.connect(
            DATABASE_URL, autocommit=True, prepare_threshold=None
        )

    def cursor(self):
        return _Cursor(self._conn)

    def execute(self, sql, params=()):
        return self.cursor().execute(sql, params)

    def executemany(self, sql, rows):
        return self.cursor().executemany(sql, rows)

    def commit(self):
        pass

    def close(self):
        self._conn.close()

    def __enter__(self):
        return self

    def __exit__(self, *args):
        return False


def get_connection():
    """Return a database connection with RLS context applied."""
    if DATABASE_URL:
        conn = _Connection()
        if _current_user_id is not None:
            try:
                conn.execute(
                    "SELECT set_config('app.user_id', ?, false)",
                    (str(_current_user_id),),
                )
            except Exception:
                pass
        return conn

    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    conn.execute("PRAGMA foreign_keys = ON")
    conn.execute("PRAGMA journal_mode = WAL")
    return conn


def init_db() -> None:
    conn = get_connection()
    try:
        conn.execute(
            """
            CREATE TABLE IF NOT EXISTS users (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                email TEXT UNIQUE,
                name TEXT NOT NULL,
                password_hash TEXT NOT NULL,
                date_of_birth TEXT,
                mobile TEXT,
                email_verified INTEGER NOT NULL DEFAULT 0,
                two_factor_enabled INTEGER NOT NULL DEFAULT 0,
                plan TEXT NOT NULL DEFAULT 'free',
                created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
            )
            """
        )
        for col, typ in [
            ("date_of_birth", "TEXT"),
            ("mobile", "TEXT"),
            ("email_verified", "INTEGER NOT NULL DEFAULT 0"),
            ("two_factor_enabled", "INTEGER NOT NULL DEFAULT 0"),
            ("plan", "TEXT NOT NULL DEFAULT 'free'"),
        ]:
            try:
                conn.execute(f"ALTER TABLE users ADD COLUMN {col} {typ}")
            except sqlite3.OperationalError:
                pass

        tables = {
            "tasks": "text TEXT NOT NULL, done INTEGER NOT NULL DEFAULT 0",
            "notes": "text TEXT NOT NULL",
            "exams": "subject TEXT NOT NULL, exam_date TEXT NOT NULL",
            "chat_messages": "role TEXT NOT NULL, content TEXT NOT NULL",
            "documents": "name TEXT NOT NULL, text TEXT NOT NULL",
        }
        for table, columns in tables.items():
            conn.execute(
                f"""
                CREATE TABLE IF NOT EXISTS {table} (
                    id INTEGER PRIMARY KEY AUTOINCREMENT,
                    user_id INTEGER NOT NULL,
                    {columns},
                    created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
                    FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE
                )
                """
            )

        conn.execute(
            """
            CREATE TABLE IF NOT EXISTS audit_log (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                user_id INTEGER,
                event TEXT NOT NULL,
                detail TEXT,
                ip TEXT,
                created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
            )
            """
        )
        conn.execute(
            """
            CREATE TABLE IF NOT EXISTS dna_profiles (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                user_id INTEGER NOT NULL UNIQUE,
                skills TEXT NOT NULL DEFAULT '',
                interests TEXT NOT NULL DEFAULT '',
                strengths TEXT NOT NULL DEFAULT '',
                goals TEXT NOT NULL DEFAULT '',
                updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
                FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE
            )
            """
        )
        conn.execute(
            """
            CREATE TABLE IF NOT EXISTS ip_entries (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                user_id INTEGER NOT NULL,
                title TEXT NOT NULL,
                description TEXT NOT NULL DEFAULT '',
                created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
                FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE
            )
            """
        )
        conn.execute(
            """
            CREATE TABLE IF NOT EXISTS connect_profiles (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                user_id INTEGER NOT NULL UNIQUE,
                role TEXT NOT NULL,
                skills TEXT NOT NULL DEFAULT '',
                looking_for TEXT NOT NULL DEFAULT '',
                created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
                FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE
            )
            """
        )
        conn.commit()
    finally:
        conn.close()


def log_event(user_id: int | None, event: str, detail: str = "", ip: str = "") -> None:
    conn = get_connection()
    try:
        conn.execute(
            "INSERT INTO audit_log (user_id, event, detail, ip) VALUES (?, ?, ?, ?)",
            (user_id, event, detail, ip),
        )
        conn.commit()
    finally:
        conn.close()