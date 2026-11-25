import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
START = (ROOT / "knowledge/pack/scripts/embedding-server.sh").read_text()
STOP = (ROOT / "knowledge/pack/scripts/stop-embedding-server.sh").read_text()

class EmbeddingServerGuardTest(unittest.TestCase):
    def test_reserved_embedding_port_is_not_nullcloud_or_lab(self):
        self.assertIn("PORT=8085", START)
        self.assertNotIn("PORT=8083", START)
        self.assertNotIn("PORT=8084", START)

    def test_starter_never_signals_other_llama_processes(self):
        self.assertIn("pgrep -x llama-server", START)
        self.assertIn("grep -Eq", START)
        self.assertNotIn("pkill", START)
        self.assertNotIn("killall", START)
        self.assertIn("--port \"$PORT\"", START)

    def test_stopper_signals_only_port_match(self):
        self.assertIn("grep -Eq", STOP)
        self.assertIn("${PORT}([[:space:]]|$)", STOP)
        self.assertIn('kill -TERM "$p"', STOP)
        self.assertNotIn("pkill", STOP)
        self.assertNotIn("killall", STOP)

if __name__ == "__main__": unittest.main()
