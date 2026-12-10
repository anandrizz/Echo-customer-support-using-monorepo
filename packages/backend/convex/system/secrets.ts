"use node";

import { v } from "convex/values";
import { internal } from "../_generated/api";
import { internalAction } from "../_generated/server";
import {
  buildTenantSecretName,
  testInfisicalConnection,
  upsertSecret,
} from "../lib/secrets";

export const upsert = internalAction({
  args: {
    organizationId: v.string(),
    service: v.union(v.literal("vapi")),
    value: v.any(),
  },
  handler: async (ctx, args) => {
    const secretName = buildTenantSecretName(args.organizationId, args.service);

    await upsertSecret(secretName, args.value);

    await ctx.runMutation(internal.system.plugins.upsert, {
      service: args.service,
      secretName,
      organizationId: args.organizationId,
    });

    return { status: "success" };
  },
});

export const testConnection = internalAction({
  args: {},
  handler: async () => {
    return await testInfisicalConnection();
  },
});
