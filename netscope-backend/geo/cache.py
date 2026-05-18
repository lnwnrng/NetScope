import sqlite3
import json
from pathlib import Path
from typing import Optional

from parser.base import GeoInfo

DB_PATH = Path(__file__).parent.parent / "geo_cache.db"


def _get_conn() -> sqlite3.Connection:
    conn = sqlite3.connect(str(DB_PATH), check_same_thread=False)
    conn.execute("""
        CREATE TABLE IF NOT EXISTS geo_cache (
            ip TEXT PRIMARY KEY,
            data TEXT NOT NULL
        )
    """)
    conn.commit()
    return conn


_conn = _get_conn()


def cache_get(ip: str) -> Optional[GeoInfo]:
    row = _conn.execute(
        "SELECT data FROM geo_cache WHERE ip=?", (ip,)
    ).fetchone()
    if row:
        return GeoInfo(**json.loads(row[0]))
    return None


def cache_set(ip: str, geo: GeoInfo) -> None:
    _conn.execute(
        "INSERT OR REPLACE INTO geo_cache (ip, data) VALUES (?,?)",
        (ip, geo.model_dump_json()),
    )
    _conn.commit()
