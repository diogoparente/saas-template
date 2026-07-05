import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { eq } from "drizzle-orm";
import { db } from "@/lib/db";
import * as schema from "@/lib/db/schema";
import { sendEmail } from "@/lib/email";
import { slugify } from "@/lib/slugify";

const PROD_URL = process.env.BETTER_AUTH_URL;
const FRONTEND_URL = PROD_URL || "http://localhost:3000";

export const auth = betterAuth({
  trustedOrigins: PROD_URL ? [PROD_URL] : undefined,
  database: drizzleAdapter(db, {
    provider: "pg",
    schema: {
      user: schema.user,
      session: schema.session,
      account: schema.account,
      verification: schema.verification,
    },
  }),
  emailAndPassword: {
    enabled: true,
    requireEmailVerification: true,
    async sendResetPassword({
      user,
      token,
    }: {
      user: { id: string; email: string };
      token: string;
    }) {
      const resetUrl = `${FRONTEND_URL}/reset-password?token=${token}`;

      await sendEmail({
        to: user.email,
        subject: "Reset your password — teamdock",
        html: `<p>Click <a href="${resetUrl}">here</a> to reset your password. This link expires in 1 hour.</p>`,
      });
    },
  },
  emailVerification: {
    sendOnSignUp: true,
    autoSignInAfterVerification: true,
    async sendVerificationEmail({
      user,
      url,
    }: {
      user: { email: string };
      url: string;
    }) {
      console.log("[auth] sendVerificationEmail triggered", { email: user.email });
      await sendEmail({
        to: user.email,
        subject: "Verify your email for teamdock",
        html: `<p>Click <a href="${url}">here</a> to verify your email address.</p>`,
      });
      console.log("[auth] sendVerificationEmail completed", { email: user.email });
    },
  },
  session: {
    additionalFields: {
      activeCompanyId: {
        type: "string",
      },
    },
  },
  user: {
    additionalFields: {
      companies: {
        type: "string[]",
        defaultValue: [],
      },
      role: {
        type: "string",
        defaultValue: "admin",
      },
    },
  },
  databaseHooks: {
    user: {
      create: {
        before: async (userData, context) => {
          console.log("[auth] user.create.before", {
            email: userData.email,
            hasCompanyName: Boolean(context?.body?.companyName),
            hasInvitationToken: Boolean(context?.body?.invitationToken),
          });
          const invitationToken = context?.body?.invitationToken as
            | string
            | undefined;

          // ── Invitation-based signup (Member / Client) ──
          if (invitationToken) {
            const [invite] = await db
              .select({
                id: schema.invitation.id,
                organizationId: schema.invitation.organizationId,
                email: schema.invitation.email,
                role: schema.invitation.role,
                status: schema.invitation.status,
                expiresAt: schema.invitation.expiresAt,
              })
              .from(schema.invitation)
              .where(eq(schema.invitation.token, invitationToken))
              .limit(1);

            if (
              !invite ||
              invite.status !== "pending" ||
              new Date(invite.expiresAt) < new Date()
            ) {
              // Silently fall through — Better Auth will reject if email is
              // unverified, and the invitation won't be consumed.
              return;
            }

            // Attach user to the inviting company with the invited role
            return {
              data: {
                ...userData,
                companies: [invite.organizationId],
                role: invite.role,
                // Stash the invite id so the after hook can mark it accepted
                _inviteId: invite.id,
              } as typeof userData & { _inviteId?: string },
            };
          }

          // ── Company-creating signup (Admin) ──
          const companyName = context?.body?.companyName;
          if (!companyName || typeof companyName !== "string") return;

          const slug = slugify(companyName);

          // Check for existing company first (handles retries after partial failure)
          let [newCompany] = await db
            .select({ id: schema.organization.id, name: schema.organization.name })
            .from(schema.organization)
            .where(eq(schema.organization.slug, slug))
            .limit(1);

          if (!newCompany) {
            ;[newCompany] = await db
              .insert(schema.organization)
              .values({ name: companyName.trim(), slug })
              .returning();
          }

          return {
            data: {
              ...userData,
              companies: [newCompany.id],
              role: "admin",
            },
          };
        },
        after: async (createdUser) => {
          const companies = createdUser.companies as string[] | undefined;
          const organizationId = companies?.[0];
          if (!organizationId) return;

          const inviteId = (createdUser as { _inviteId?: string })._inviteId;

          // If this was an invitation-based signup, mark the invite as accepted
          if (inviteId) {
            await db
              .update(schema.invitation)
              .set({ status: "accepted" })
              .where(eq(schema.invitation.id, inviteId));
          }

          await db.insert(schema.organizationUser).values({
            organizationId,
            userId: createdUser.id,
            role: inviteId
              ? ((createdUser.role as string) ?? "member")
              : "admin",
          });
        },
      },
    },
    session: {
      create: {
        before: async (sessionData) => {
          if (sessionData.activeCompanyId) return;

          const [dbUser] = await db
            .select({ companies: schema.user.companies })
            .from(schema.user)
            .where(eq(schema.user.id, sessionData.userId))
            .limit(1);

          const firstCompanyId = dbUser?.companies?.[0] ?? null;
          return {
            data: {
              ...sessionData,
              activeCompanyId: firstCompanyId,
            },
          };
        },
      },
    },
  },
});
