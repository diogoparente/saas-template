import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { organization } from "@/lib/db/schema";
import { requireAuth } from "@/lib/auth-helpers";

// GET /api/organization — get the current organization info
export async function GET(request: NextRequest) {
  const authz = await requireAuth(request);
  if ("error" in authz) return authz.error;

  const [org] = await db
    .select({
      id: organization.id,
      name: organization.name,
      slug: organization.slug,
      createdAt: organization.createdAt,
    })
    .from(organization)
    .where(eq(organization.id, authz.organizationId))
    .limit(1);

  if (!org) {
    return NextResponse.json(
      { message: "Organization not found" },
      { status: 404 },
    );
  }

  return NextResponse.json({ organization: org });
}
