import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { organizationUser, user } from "@/lib/db/schema";
import { requireAuth } from "@/lib/auth-helpers";

// GET /api/people — list company members (for manager selector, etc.)
export async function GET(request: NextRequest) {
  const authz = await requireAuth(request);
  if ("error" in authz) return authz.error;

  const rows = await db
    .select({
      id: user.id,
      name: user.name,
      email: user.email,
      role: organizationUser.role,
    })
    .from(organizationUser)
    .innerJoin(user, eq(organizationUser.userId, user.id))
    .where(eq(organizationUser.organizationId, authz.organizationId))
    .orderBy(user.name);

  return NextResponse.json({ people: rows });
}
