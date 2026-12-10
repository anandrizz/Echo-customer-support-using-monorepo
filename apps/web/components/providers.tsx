"use client";

import * as React from "react";
import { ConvexReactClient } from "convex/react";
import { ConvexProviderWithClerk } from "convex/react-clerk";
import { useAuth } from "@clerk/nextjs";
import { ConvexConfigError } from "@/components/convex-config-error";

const CONVEX_CLOUD_HOSTNAME_REGEX =
  /^[a-z0-9](?:[a-z0-9-]*[a-z0-9])?\.convex\.cloud$/i;

function getValidConvexUrl(rawUrl: string | undefined): string | null {
  if (!rawUrl) return null;

  try {
    const parsed = new URL(rawUrl.trim());

    if (parsed.username || parsed.password) return null;
    if (parsed.search || parsed.hash) return null;
    if (parsed.pathname !== "/" && parsed.pathname !== "") return null;

    const isLocal =
      (parsed.protocol === "http:" || parsed.protocol === "https:") &&
      (parsed.hostname === "localhost" || parsed.hostname === "127.0.0.1");

    const isConvexCloud =
      parsed.protocol === "https:" &&
      parsed.port === "" &&
      CONVEX_CLOUD_HOSTNAME_REGEX.test(parsed.hostname);

    return isLocal || isConvexCloud ? parsed.origin : null;
  } catch {
    return null;
  }
}

export function Providers({ children }: { children: React.ReactNode }) {
  const convexUrl = getValidConvexUrl(process.env.NEXT_PUBLIC_CONVEX_URL);
  const convex = React.useMemo(
    () => (convexUrl ? new ConvexReactClient(convexUrl) : null),
    [convexUrl],
  );

  if (!convex) {
    return <ConvexConfigError />;
  }

  return (
    <ConvexProviderWithClerk client={convex} useAuth={useAuth}>
      {children}
    </ConvexProviderWithClerk>
  );
}
