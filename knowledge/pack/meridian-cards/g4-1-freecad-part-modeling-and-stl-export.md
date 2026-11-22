# FreeCAD part modeling and STL export
- **Question:** How do I model a part in FreeCAD and export it for 3D printing?
- **Also asked as:** How do I export a FreeCAD model as STL?; How do I prepare a FreeCAD part for 3D printing?; FreeCAD STL export not working
- **Answer:** Open FreeCAD, create a Part workbench sketch or primitive, then use the Part workbench to build the solid. Export with File > Export (or `Part.export()`) as `.stl`; check mesh resolution and orientation before slicing.
- **Problem:** User wants a printable solid from FreeCAD but gets a broken, hollow, or wrong-orientation file.
- **Symptoms:** Export produces a file that slicer reports as non-manifold, inside-out, or missing faces.
- **Steps:**
  1. Open FreeCAD and create a new Part design document.
  2. Draw a sketch on a plane and extrude it to make a solid.
  3. Select the solid, then use File > Export and choose STL.
  4. Set the mesh resolution before exporting: a smaller maximum deviation (Edit > Preferences > Import-Export) gives a finer mesh.
  5. Open the exported STL in a slicer (e.g. PrusaSlicer) to verify it is watertight and correctly oriented.
- **Verify:** Check the solid with Part > Check geometry before export, import the STL back and run Mesh Design > Analyze > Evaluate and repair mesh; confirm the slicer shows a valid, closed volume.
- **Why it works:** A solid must be a closed, non-self-intersecting B-rep before STL tessellation, so export only works cleanly when the geometry is valid.
- **How we know:** Written by a model from its own knowledge. Read by Claude on 2026-11-22 (answer, steps, verify and sources); the errors found were corrected and invented sources removed. Not tested, and the remaining sources were not opened.
- **Sources:** FreeCAD Part workbench documentation, official FreeCAD wiki
- **Kind:** fix
- **Branch:** 4.1 Mechanical, aerospace, and automotive
- **Area:** reference
- **Written by:** a model (MiniCPM) from its own knowledge; not tested, sources not opened
- **As of:** 2026-11
