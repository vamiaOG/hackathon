import { NextRequest, NextResponse } from "next/server";
import {
  listCategories,
  searchServiceProviders,
} from "@backend/services/directoryService";

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const categorySlug = searchParams.get("category") || "all";
  const region = searchParams.get("region") || "all";
  const query = searchParams.get("q") || "";
  const emergencyOnly = searchParams.get("emergency") === "true";

  const categories = listCategories();
  const providers = searchServiceProviders({
    categorySlug,
    region,
    query,
    emergencyOnly,
  });

  return NextResponse.json({ categories, providers });
}
