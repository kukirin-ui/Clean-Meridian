# BIM vs CAD
- **Question:** What is a building information model (BIM) and how does it differ from a CAD drawing?
- **Also asked as:** BIM vs CAD difference; what is BIM in construction; BIM and CAD explained
- **Answer:** A BIM (Building Information Model) is a digital representation of a building's physical and functional characteristics, containing structured data behind geometry, while a CAD drawing is a 2D (or 3D) geometric depiction of design intent. The key difference is that CAD is geometry-focused and BIM is data-focused: BIM objects carry properties, relationships, and lifecycle information that CAD drawings do not.
- **Problem:** Users confuse CAD and BIM, or want to know which to use for a project, and wonder why their model is not 'smart' enough for coordination.
- **Steps:**
  1. Identify the purpose: design presentation vs. information-rich coordination.
  2. In CAD, draw lines, arcs, and solids; objects are usually shapes without attributes.
  3. In BIM, place objects (walls, doors, HVAC) that have type, size, material, and cost properties.
  4. Check interoperability with the IFC file format so models exchange data without loss.
  5. Verify that the model supports clash detection and quantity take-off, not just visuals.
  6. Common mistake: treating a BIM file as a CAD file renamed with extra fields.
  7. Worked example: a wall in Revit has a 'Type' (e.g., 'FireResistive2hr') and thickness; in AutoCAD the same wall is just a polyline with a layer name.
- **Verify:** Open the model in a BIM viewer (e.g., Autodesk BIM 360, Solibri, or a free IFC viewer) and confirm objects show properties, not just geometry; run a clash detection tool and confirm it flags conflicts.
- **Why it works:** BIM objects are parametric and data-bearing, so they carry semantics that CAD entities lack, enabling coordination, analysis, and lifecycle management.
- **How we know:** Written by a model from its own knowledge. Read by Claude on 2026-11-22 (answer, steps, verify and sources); the errors found were corrected and invented sources removed. Not tested, and the remaining sources were not opened.
- **Sources:** ISO 19650-1 (Organization and digitization of information about buildings and civil engineering works); BuildingSMART International, IFC specification
- **Kind:** reference
- **Branch:** 4.5 Architecture, building, and urban systems
- **Area:** reference
- **Written by:** a model (MiniCPM) from its own knowledge; not tested, sources not opened
- **As of:** 2026-11
