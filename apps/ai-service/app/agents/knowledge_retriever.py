import os
from typing import List, Dict, Any

import psycopg2


class KnowledgeRetrievalAgent:
    """Keyword search over kb_documents. No embeddings are generated yet, so this is not semantic search."""

    @staticmethod
    def search_knowledge_base(query_text: str, top_k: int = 3) -> Dict[str, Any]:
        db_url = os.getenv("DATABASE_URL")
        if not db_url:
            return {"mode": "keyword", "degraded": True, "results": []}
        try:
            with psycopg2.connect(db_url, connect_timeout=3) as conn, conn.cursor() as cur:
                cur.execute(
                    "SELECT id, title, source_doc, chunk_content, page_number FROM kb_documents "
                    "WHERE chunk_content ILIKE %s OR title ILIKE %s LIMIT %s",
                    (f"%{query_text}%", f"%{query_text}%", max(1, min(top_k, 20))),
                )
                rows = cur.fetchall()
        except psycopg2.Error:
            return {"mode": "keyword", "degraded": True, "results": []}
        return {
            "mode": "keyword", "degraded": False,
            "results": [{"chunkId": str(r[0]), "title": r[1], "sourceDoc": r[2], "content": r[3], "pageNumber": r[4]} for r in rows],
        }
