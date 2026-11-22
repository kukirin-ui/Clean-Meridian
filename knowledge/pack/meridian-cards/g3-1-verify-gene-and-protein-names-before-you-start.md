# Verify gene and protein names before you start
- **Question:** How do I check whether a gene or protein name is real and correctly spelled before I start designing experiments?
- **Also asked as:** How do I verify a gene symbol is correct?; Check if a protein name is valid; Validate gene symbols before experiments
- **Answer:** Look the symbol up in a curated database before you commit to anything: use the NCBI Gene database (gene.ncbi.nlm.nih.gov) or Ensembl (ensembl.org) for human and model organisms, and check the HGNC symbol registry for human gene symbols. For proteins, use UniProt (uniprot.org) or the protein's own database entry. Confirm the exact capitalization and species prefix (e.g. human symbols are uppercase, mouse symbols are title case like Trp53).
- **Problem:** A misspelled or non-existent gene/protein symbol leads to wasted experiments, failed primer design, wrong antibodies, and retracted or unusable results. Symptoms: primers or probes fail to amplify, antibody staining shows no signal, or a database search returns no hits.
- **Steps:**
  1. Open the HGNC, NCBI Gene or Ensembl database for your species.
  2. Search the exact symbol as written in your protocol or paper.
  3. Confirm the symbol is listed with its official name, species and chromosome/assembly.
  4. For proteins, open the UniProt entry and check the gene name and organism.
  5. If the symbol is not found, check for aliases, outdated symbols or species mismatches before redesigning primers or ordering antibodies.
- **Verify:** The database returns an exact match for your symbol, species and expected protein product, and the entry's gene/protein name matches what you plan to use in primers, probes or antibodies.
- **Why it works:** Curated registries are the authoritative source for official symbols, so a successful lookup confirms the name is real, correctly spelled and species-appropriate before you invest in experiments.
- **How we know:** Written by a model from its own knowledge. Read by Claude on 2026-11-22 (answer, steps, verify and sources); the errors found were corrected and invented sources removed. Not tested, and the remaining sources were not opened.
- **Sources:** HGNC (HUGO Gene Nomenclature Committee) official symbol registry; NCBI Gene database; UniProt protein knowledgebase
- **Kind:** fix
- **Branch:** 3.1 Biology and life sciences
- **Area:** reference
- **Written by:** a model (MiniCPM) from its own knowledge; not tested, sources not opened
- **As of:** 2026-11
