import { getDb } from "@backend/security/db";
import type { Affirmation, KnowledgeArticle, QuizQuestion } from "@shared/types";

export function listKnowledgeArticles(category?: string): KnowledgeArticle[] {
  const db = getDb();
  const rows = (
    category && category !== "all"
      ? db
          .prepare(
            "SELECT * FROM knowledge_articles WHERE category = ? ORDER BY last_reviewed_at DESC"
          )
          .all(category)
      : db
          .prepare(
            "SELECT * FROM knowledge_articles ORDER BY last_reviewed_at DESC"
          )
          .all()
  ) as Array<
    Omit<KnowledgeArticle, "quiz_json"> & {
      quiz_json: string;
    }
  >;

  return rows.map((r) => ({
    ...r,
    quiz_json: JSON.parse(r.quiz_json) as QuizQuestion[],
  }));
}

export function listAffirmations(): Affirmation[] {
  const db = getDb();
  return db
    .prepare("SELECT * FROM affirmations ORDER BY id ASC")
    .all() as unknown as Affirmation[];
}
