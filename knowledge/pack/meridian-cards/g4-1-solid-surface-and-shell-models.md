# Solid, surface, and shell models
- **Question:** What is the difference between a solid, surface, and shell model, and when do I need each?
- **Also asked as:** solid vs surface vs shell model; what is a shell model in FEA; when to use a solid model instead of a shell
- **Answer:** A solid model fills a volume and needs a mesh of hexahedra or tetrahedra; a surface model represents only the boundary faces; a shell model is thin relative to its length and is meshed as a 2-D shell with through-thickness integration. Use solids for accurate stress/strain and contact in thick parts, shells for fast analysis of thin plates, shells and skins, and surfaces when you only need boundary geometry or flow/fluid domains.
- **Problem:** Choosing the wrong model type gives wrong results, slow or fast runs, or meshing failures.
- **Steps:**
  1. Decide whether the part is thick or thin compared with its other dimensions.
  2. If thick, build a solid (3-D) model and mesh with hexahedra or tetrahedra.
  3. If thin, build a shell model and choose the appropriate shell element.
  4. If you only need the outer boundary or a fluid domain, use a surface model.
  5. Check element aspect ratio and thickness-to-span ratio before running.
- **Verify:** Confirm the model type in the mesh/geometry settings and check that element types match the theory (solid = 3-D, shell = 2-D with through-thickness, surface = boundary only).
- **Why it works:** Element dimensionality determines what the math integrates over, so the right choice controls accuracy and run time.
- **How we know:** Written by a model from its own knowledge. Read by Claude on 2026-11-22 (answer, steps, verify and sources); the errors found were corrected and invented sources removed. Not tested, and the remaining sources were not opened.
- **Sources:** FEA fundamentals: solid, shell and surface elements; Abaqus/ANSYS theory guides on element types
- **Kind:** fix
- **Branch:** 4.1 Mechanical, aerospace, and automotive
- **Area:** reference
- **Written by:** a model (MiniCPM) from its own knowledge; not tested, sources not opened
- **As of:** 2026-11
