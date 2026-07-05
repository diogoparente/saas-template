import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { invitation, organization } from "@/lib/db/schema";

// GET /api/invitation/[token] — public endpoint to look up an invitation
// Used by the signup page to show context (company name, role, email)
export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ token: string }> },
) {
  const { token } = await params;

  const [invite] = await db
    .select({
      email: invitation.email,
      role: invitation.role,
      status: invitation.status,
      expiresAt: invitation.expiresAt,
      companyName: organization.name,
    })
    .from(invitation)
    .innerJoin(organization, eq(invitation.organizationId, organization.id))
    .where(eq(invitation.token, token))
    .limit(1);

  if (
    !invite ||
    invite.status !== "pending" ||
    new Date(invite.expiresAt) < new Date()
  ) {
    return NextResponse.json(
      { message: "Invitation not found or expired" },
      { status: 404 },
    );
  }

  return NextResponse.json({
    email: invite.email,
    role: invite.role,
    companyName: invite.companyName,
  });
}
