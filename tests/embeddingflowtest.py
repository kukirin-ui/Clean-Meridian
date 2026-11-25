import subprocess, unittest
from pathlib import Path
ROOT = Path(__file__).resolve().parents[1]
INSTALL = ROOT / "knowledge/pack/scripts/install-embedding-search.sh"
CHAT = (ROOT / "apps/chat/web/chat.js").read_text()
SEARCH_UI = (ROOT / "apps/chat/web/embedding-search.js").read_text()
PHONE = (ROOT / "apps/chat/web/phone-page.js").read_text()
INDEX = (ROOT / "apps/chat/web/index.html").read_text()
PROXY = (ROOT / "knowledge/pack/vector-search-server.py").read_text()
START = (ROOT / "knowledge/pack/scripts/embedding-server.sh").read_text()
BUILDER = (ROOT / "knowledge/pack/build_vectors.py").read_text()

class EmbeddingFlowTest(unittest.TestCase):
    def test_scripts_parse(self):
        for p in [INSTALL, ROOT / "knowledge/pack/scripts/embedding-server.sh", ROOT / "knowledge/pack/scripts/stop-embedding-server.sh", ROOT / "knowledge/pack/scripts/start-vector-search-server.sh", ROOT / "knowledge/pack/scripts/stop-vector-search-server.sh"]:
            r = subprocess.run(["bash", "-n", str(p)], capture_output=True, text=True)
            self.assertEqual(r.returncode, 0, r.stderr)

    def test_termux_command_wrapper_exposes_lifecycle(self):
        s = INSTALL.read_text()
        for command in ["start)", "stop)", "build)", "status)"]:
            self.assertIn(command, s)
        self.assertIn("--resume", s)
        self.assertIn("cards-<packhash>.vec", BUILDER)

    def test_embedding_model_cannot_enter_chat_mesh(self):
        self.assertIn("function isEmbeddingModel(m)", CHAT)
        self.assertIn("!isEmbeddingModel(m)", CHAT)
        self.assertIn('if (/embedding/i.test(path))', CHAT)
        self.assertIn('!/embedding/i.test(f.path)', CHAT)

    def test_server_uses_reserved_local_cpu_endpoint(self):
        self.assertIn("PORT=8085", START)
        self.assertIn("--embedding --pooling last", START)
        self.assertIn("--host 127.0.0.1", START)
        self.assertIn("-ngl 0", START)
        self.assertNotIn("--port 8083", START)
        self.assertNotIn("--port 8084", START)

    def test_chat_optional_semantic_search_runtime_and_ui(self):
        self.assertIn('meridian-search-embeddings-enabled-v1', SEARCH_UI)
        self.assertIn('http://127.0.0.1:8086/search', SEARCH_UI)
        self.assertIn('http://127.0.0.1:8086/health', SEARCH_UI)
        self.assertIn('setRemoteVectorSearch', SEARCH_UI)
        self.assertIn('forModelAsync', CHAT)
        self.assertIn('data-embtoggle', PHONE)
        for action in ['start', 'build', 'stop', 'refresh']:
            self.assertIn('data-embaction="' + action + '"', PHONE)
        self.assertIn('embedding-search.js', INDEX)
        self.assertIn('Access-Control-Allow-Origin', PROXY)
        self.assertIn('127.0.0.1', PROXY)
        self.assertIn('vector-search-server.py', (ROOT / "knowledge/pack/scripts/start-vector-search-server.sh").read_text())

    def test_index_proxy_and_builder_are_installed_together(self):
        s = INSTALL.read_text()
        for file in ['start-vector-search-server.sh', 'stop-vector-search-server.sh', 'vector-search-server.py', 'build_vectors.py']:
            self.assertIn(file, s)
        self.assertIn('8086', s)
        self.assertIn('cards-*.vec', s)

if __name__ == "__main__": unittest.main()
