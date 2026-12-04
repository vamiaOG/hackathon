import { NextRequest, NextResponse } from "next/server";
import { listKnowledgeArticles } from "@backend/services/contentService";

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const category = searchParams.get("category") || "all";
  const articles = listKnowledgeArticles(category);
  return NextResponse.json({ articles });
}
