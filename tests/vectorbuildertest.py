import importlib.util, unittest, base64, math
from pathlib import Path

P = Path(__file__).resolve().parents[1] / "knowledge/pack/build_vectors.py"
spec = importlib.util.spec_from_file_location("vectorbuilder", P)
mod = importlib.util.module_from_spec(spec); spec.loader.exec_module(mod)

class VectorBuilderTest(unittest.TestCase):
    def test_pack_loads_live_pack(self):
        cards = mod.load_cards()
        self.assertGreater(len(cards), 3000)
        self.assertEqual(cards[0]["id"], "r1-big-moe-model-on-a-small-gpu-llama-cpp")
        self.assertEqual(len(mod.pack_hash(cards)), 64)

    def test_quantization_normalizes_and_round_trips(self):
        q, scale = mod.quantize([3.0, 4.0, 0.0])
        self.assertEqual(len(q), 3)
        self.assertGreater(scale, 0)
        vals = [x if x < 128 else x - 256 for x in q]
        recovered = [x * scale for x in vals]
        self.assertAlmostEqual(math.sqrt(sum(x*x for x in recovered)), 1.0, delta=0.02)
        self.assertTrue(all(-127 <= x <= 127 for x in vals))

    def test_zero_vector_rejected(self):
        with self.assertRaises(ValueError):
            mod.quantize([0.0, 0.0])

    def test_row_format(self):
        q, scale = mod.quantize([1.0, -1.0])
        row = mod.encode_row("card-1", q, scale).split("\t")
        self.assertEqual(row[0], "card-1")
        self.assertEqual(len(base64.b64decode(row[2])), 2)
        self.assertAlmostEqual(float(row[1]), scale)

if __name__ == "__main__": unittest.main()
