import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { eq, desc } from "drizzle-orm";
import { db } from "@/lib/db";
import { invitation, organization } from "@/lib/db/schema";
import { requireAdmin } from "@/lib/auth-helpers";
import { sendEmail } from "@/lib/email";
import { randomBytes } from "node:crypto";

const FRONTEND_URL = process.env.BETTER_AUTH_URL || "http://localhost:3000";

// GET /api/invitations — list invitations for the active company
export async function GET(request: NextRequest) {
  const authz = await requireAdmin(request);
  if ("error" in authz) return authz.error;

  const invitations = await db
    .select()
    .from(invitation)
    .where(eq(invitation.organizationId, authz.organizationId))
    .orderBy(desc(invitation.createdAt));

  return NextResponse.json({ invitations });
}

// POST /api/invitations — create and send an invitation
export async function POST(request: NextRequest) {
  const authz = await requireAdmin(request);
  if ("error" in authz) return authz.error;

  const body = await request.json();
  const email = (body.email as string)?.trim();

  if (!email) {
    return NextResponse.json({ message: "Email is required" }, { status: 400 });
  }

  const token = randomBytes(32).toString("hex");
  const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000); // 7 days

  const [invite] = await db
    .insert(invitation)
    .values({
      organizationId: authz.organizationId,
      inviterId: authz.userId,
      email,
      role: "member",
      token,
      status: "pending",
      expiresAt,
    })
    .returning();

  // Fetch company name for the email
  const [comp] = await db
    .select({ name: organization.name })
    .from(organization)
    .where(eq(organization.id, authz.organizationId))
    .limit(1);

  const inviteLink = `${FRONTEND_URL}/signup?invitation=${token}`;

  await sendEmail({
    to: email,
    subject: `You've been invited to join ${comp?.name ?? "teamdock"}`,
    html: `<p>You've been invited to join <strong>${comp?.name ?? "a teamdock workspace"}</strong> as a member.</p><p><a href="${inviteLink}">Click here to accept the invitation</a> and set up your account.</p><p>This invitation expires in 7 days.</p>`,
  });

  return NextResponse.json({ invitation: invite }, { status: 201 });
}
