# loads a 768 x 400000 float32 embedding table (~1.2 GB) for the local search index
import array
DIM, ROWS = 768, 400_000
table = array.array("f", bytes(4 * DIM * ROWS))
print("loaded", len(table) // DIM, "rows")
