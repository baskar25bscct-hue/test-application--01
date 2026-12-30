import os
import sys
import tempfile
import unittest
from pathlib import Path

sys.path.insert(0, str(Path(__file__).parent))


class DatabaseTestSuite(unittest.TestCase):
    def setUp(self) -> None:
        self.tmp_dir = tempfile.TemporaryDirectory()
        os.environ["TRANSITMINT_DB_PATH"] = str(Path(self.tmp_dir.name) / "test.db")
        import importlib
        import database

        self.db = importlib.reload(database)
        self.db.init_db()

    def tearDown(self) -> None:
        self.tmp_dir.cleanup()

    def test_seeded_users_and_auth(self) -> None:
        with self.db.get_connection() as conn:
            users = conn.execute("SELECT email, role, salt, password_hash FROM users").fetchall()
        self.assertEqual(len(users), 2)
        by_email = {u["email"]: u for u in users}
        self.assertEqual(by_email["aarav@transitmint.app"]["role"], "admin")
        self.assertEqual(by_email["priya@transitmint.app"]["role"], "user")
        self.assertTrue(
            self.db.verify_password(
                "Mint@2026",
                by_email["aarav@transitmint.app"]["salt"],
                by_email["aarav@transitmint.app"]["password_hash"],
            )
        )
        self.assertFalse(
            self.db.verify_password(
                "WrongPass",
                by_email["aarav@transitmint.app"]["salt"],
                by_email["aarav@transitmint.app"]["password_hash"],
            )
        )

    def test_seeded_refrigerators_and_cascade_delete(self) -> None:
        with self.db.get_connection() as conn:
            units = conn.execute("SELECT id FROM refrigerators").fetchall()
            self.assertEqual(len(units), 4)
            conn.execute(
                """
                INSERT INTO temperature_logs
                (id, unit_id, unit_name, temperature_c, recorded_date, recorded_time, notes, status, created_at)
                VALUES ('log-t1', 'ref-1', 'Main Cold Room A1', 3.4, '2026-12-30', '10:00', 'ok', 'Normal', 1)
                """
            )
            conn.execute("DELETE FROM refrigerators WHERE id='ref-1'")
            remaining = conn.execute(
                "SELECT COUNT(*) FROM temperature_logs WHERE unit_id='ref-1'"
            ).fetchone()[0]
        self.assertEqual(remaining, 0)


if __name__ == "__main__":
    unittest.main()
