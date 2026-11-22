# Knowledge graphs vs. databases and indexes
- **Question:** What is a knowledge graph, and how is it different from a database or a search index?
- **Also asked as:** knowledge graph vs database; what is a knowledge graph; graph database vs knowledge graph
- **Answer:** A knowledge graph is a graph database that stores entities and the relationships between them as first-class data, so you can traverse links rather than query tables. A relational database optimizes structured tables and joins; a search index optimizes fast text lookup and ranking, not relationships. In practice, a knowledge graph is a database with a graph model, and a search index is a different data structure optimized for retrieval.
- **Problem:** Users confuse the three because all store data and all can be queried. Symptoms: they pick a relational DB for relationship-heavy queries, or a search index when they actually need to follow links, or they expect a graph DB to do full-text ranking.
- **Steps:**
  1. Define the model: nodes are entities, edges are typed relationships, plus properties on nodes and edges.
  2. Choose a store: RDF triplestore (e.g. Apache Jena, GraphDB), or a property graph store (Neo4j, JanusGraph).
  3. Model relationships explicitly, e.g. (Person)-[:WORKS_AT]->(Company), (Person)-[:KNOWS]->(Person).
  4. Query with traversals or graph queries, e.g. Cypher: MATCH (p:Person)-[:WORKS_AT]->(c:Company) RETURN p, c.
  5. For text search, add a separate search index (e.g. Elasticsearch) and join via IDs.
  6. Verify: run a multi-hop query that a SQL join or keyword match cannot express simply.
- **Verify:** Run a query that follows two or more hops and confirm results; compare with a SQL join or keyword search to show the difference.
- **Why it works:** Knowledge graphs are built around explicit links, so multi-hop reasoning is a native operation, while tables and indexes optimize different access patterns.
- **How we know:** Written by a model from its own knowledge. Read by Claude on 2026-11-22 (answer, steps, verify and sources); the errors found were corrected and invented sources removed. Not tested, and the remaining sources were not opened.
- **Sources:** Wikipedia, "Knowledge graph" and "Graph database"; Wikipedia, "Search engine" and "Information retrieval"
- **Kind:** reference
- **Branch:** 11.3 Information, knowledge organization, and research infrastructure
- **Area:** reference
- **Written by:** a model (MiniCPM) from its own knowledge; not tested, sources not opened
- **As of:** 2026-11
