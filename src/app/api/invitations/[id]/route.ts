import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { eq, and } from "drizzle-orm";
import { db } from "@/lib/db";
import { invitation } from "@/lib/db/schema";
import { requireAdmin } from "@/lib/auth-helpers";

// DELETE /api/invitations/[id] — cancel a pending invitation
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const authz = await requireAdmin(request);
  if ("error" in authz) return authz.error;

  const { id } = await params;

  const [deleted] = await db
    .delete(invitation)
    .where(
      and(
        eq(invitation.id, id),
        eq(invitation.organizationId, authz.organizationId),
        eq(invitation.status, "pending"),
      ),
    )
    .returning();

  if (!deleted) {
    return NextResponse.json({ message: "Invitation not found" }, { status: 404 });
  }

  return NextResponse.json({ invitation: deleted });
}
