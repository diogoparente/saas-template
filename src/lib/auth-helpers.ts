import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { eq, and } from "drizzle-orm";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { organizationUser } from "@/lib/db/schema";

export interface AuthResult {
  userId: string;
  organizationId: string;
  role: string;
}

/** Require an authenticated session and active company membership. */
export async function requireAuth(
  request: NextRequest,
): Promise<{ error: NextResponse } | AuthResult> {
  const session = await auth.api.getSession({ headers: request.headers });
  if (!session?.session) {
    return { error: NextResponse.json({ message: "Unauthorized" }, { status: 401 }) };
  }

  const userId = session.session.userId;
  const organizationId = (session.session as { activeCompanyId?: string }).activeCompanyId;
  if (!organizationId) {
    return { error: NextResponse.json({ message: "No active company" }, { status: 400 }) };
  }

  const [membership] = await db
    .select({ role: organizationUser.role })
    .from(organizationUser)
    .where(
      and(eq(organizationUser.userId, userId), eq(organizationUser.organizationId, organizationId)),
    )
    .limit(1);

  if (!membership) {
    return { error: NextResponse.json({ message: "Forbidden" }, { status: 403 }) };
  }

  return { userId, organizationId, role: membership.role };
}

/** Require Admin role in the active company. */
export async function requireAdmin(
  request: NextRequest,
): Promise<{ error: NextResponse } | AuthResult> {
  const authz = await requireAuth(request);
  if ("error" in authz) return authz;

  if (authz.role !== "admin") {
    return { error: NextResponse.json({ message: "Forbidden" }, { status: 403 }) };
  }

  return authz;
}

/** Require Member role in the active company. */
export async function requireMember(
  request: NextRequest,
): Promise<{ error: NextResponse } | AuthResult> {
  const authz = await requireAuth(request);
  if ("error" in authz) return authz;

  if (authz.role !== "admin" && authz.role !== "member") {
    return { error: NextResponse.json({ message: "Forbidden" }, { status: 403 }) };
  }

  return authz;
}

