import { Webhook } from "svix";
import { createClerkClient } from "@clerk/backend";
import type { WebhookEvent } from "@clerk/backend";
import { httpRouter } from "convex/server";
import { httpAction } from "./_generated/server";
import { internal } from "./_generated/api";

import type { ActionCtx } from "./_generated/server";

const clerkClient = createClerkClient({
  secretKey: process.env.CLERK_SECRET_KEY || "",
});

async function syncOrganizationSubscription(
  ctx: ActionCtx,
  organizationId: string,
  status: string,
): Promise<void> {
  const newMaxAllowedMemberships = status === "active" ? 5 : 1;

  await clerkClient.organizations.updateOrganization(organizationId, {
    maxAllowedMemberships: newMaxAllowedMemberships,
  });

  await ctx.runMutation(internal.system.subscriptions.upsert, {
    organizationId,
    status,
  });
}

const http = httpRouter();

http.route({
  path: "/clerk-webhook",
  method: "POST",
  handler: httpAction(async (ctx, request) => {
    const event = await validateRequest(request);

    if (!event) {
      return new Response("Error occurred", { status: 400 });
    }

    switch (event.type) {
      case "subscription.created":
      case "subscription.updated":
      case "subscription.active":
      case "subscription.pastDue": {
        const organizationId = event.data.payer?.organization_id;

        if (!organizationId) {
          return new Response("Missing Organization ID", { status: 400 });
        }

        await syncOrganizationSubscription(
          ctx,
          organizationId,
          event.data.status,
        );
        break;
      }
      case "subscriptionItem.active":
      case "subscriptionItem.updated":
      case "subscriptionItem.canceled":
      case "subscriptionItem.ended":
      case "subscriptionItem.pastDue": {
        const organizationId = event.data.payer?.organization_id;

        if (!organizationId) {
          return new Response("Missing Organization ID", { status: 400 });
        }

        const clerkSubscription =
          await clerkClient.billing.getOrganizationBillingSubscription(
            organizationId,
          );
        const hasActivePaidPlan = clerkSubscription.subscriptionItems.some(
          (item) => item.status === "active" && !item.plan?.isDefault,
        );
        const status = hasActivePaidPlan
          ? "active"
          : clerkSubscription.status || event.data.status;

        await syncOrganizationSubscription(ctx, organizationId, status);
        break;
      }
      default:
        console.log("Ignored Clerk webhook event", event.type);
    }

    return new Response(null, { status: 200 });
  }),
});

async function validateRequest(req: Request): Promise<WebhookEvent | null> {
  const payloadString = await req.text();
  const svixHeaders = {
    "svix-id": req.headers.get("svix-id") || "",
    "svix-timestamp": req.headers.get("svix-timestamp") || "",
    "svix-signature": req.headers.get("svix-signature") || "",
  };

  const wh = new Webhook(process.env.CLERK_WEBHOOK_SECRET || "");

  try {
    return wh.verify(payloadString, svixHeaders) as unknown as WebhookEvent;
  } catch (error) {
    console.error(`Error verifying webhook event`, error);
    return null;
  }
};

export default http;
