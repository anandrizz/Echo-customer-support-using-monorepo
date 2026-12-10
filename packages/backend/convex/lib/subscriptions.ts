import { createClerkClient } from "@clerk/backend";
import { internal } from "../_generated/api";
import type { ActionCtx } from "../_generated/server";

const clerkClient = createClerkClient({
  secretKey: process.env.CLERK_SECRET_KEY || "",
});

/**
 * Checks whether an organization has an active paid subscription.
 * Reads Convex first; if missing or inactive, syncs from Clerk Billing API.
 */
export async function ensureActiveSubscription(
  ctx: ActionCtx,
  organizationId: string,
): Promise<boolean> {
  const existingSubscription = await ctx.runQuery(
    internal.system.subscriptions.getByOrganizationId,
    { organizationId },
  );

  if (existingSubscription?.status === "active") {
    return true;
  }

  try {
    const clerkSubscription =
      await clerkClient.billing.getOrganizationBillingSubscription(
        organizationId,
      );

    const hasActivePaidPlan = clerkSubscription.subscriptionItems.some(
      (item) => item.status === "active" && !item.plan?.isDefault,
    );

    const status = hasActivePaidPlan ? "active" : clerkSubscription.status;

    if (hasActivePaidPlan) {
      await clerkClient.organizations.updateOrganization(organizationId, {
        maxAllowedMemberships: 5,
      });

      await ctx.runMutation(internal.system.subscriptions.upsert, {
        organizationId,
        status: "active",
      });

      return true;
    }

    if (status) {
      await ctx.runMutation(internal.system.subscriptions.upsert, {
        organizationId,
        status,
      });
    }
  } catch (error) {
    console.error("Failed to sync Clerk subscription:", error);
  }

  return false;
}
