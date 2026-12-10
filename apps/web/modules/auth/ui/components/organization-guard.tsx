"use client";

import * as React from "react";
import { useAuth, useOrganization } from "@clerk/nextjs";
import { AuthLayout } from "@/modules/auth/ui/layouts/auth-layout";
import { OrgSelectionView } from "@/modules/auth/ui/views/org-selection-view";

function decodeJwtOrgId(token: string): string | null {
  try {
    const payloadPart = token.split(".")[1];
    if (!payloadPart) return null;
    const base64 = payloadPart.replace(/-/g, "+").replace(/_/g, "/");
    const padded = base64.padEnd(base64.length + ((4 - (base64.length % 4)) % 4), "=");
    const payload = JSON.parse(atob(padded)) as { orgId?: string; org_id?: string };
    return payload.orgId ?? payload.org_id ?? null;
  } catch {
    return null;
  }
}

export const OrganizationGuard = ({ children }: { children: React.ReactNode; }) => {
  const { isLoaded: isAuthLoaded, orgId, getToken } = useAuth();
  const { isLoaded: isOrgLoaded, organization } = useOrganization();
  const [syncedOrgId, setSyncedOrgId] = React.useState<string | null>(null);

  React.useEffect(() => {
    let cancelled = false;

    async function ensureOrgToken() {
      if (!isAuthLoaded || !isOrgLoaded || !organization || !orgId) {
        if (!cancelled) setSyncedOrgId(null);
        return;
      }

      if (organization.id !== orgId) {
        if (!cancelled) setSyncedOrgId(null);
        return;
      }

      try {
        let token = await getToken({ template: "convex" });
        let tokenOrgId = token ? decodeJwtOrgId(token) : null;

        if (tokenOrgId !== orgId) {
          token = await getToken({ template: "convex", skipCache: true });
          tokenOrgId = token ? decodeJwtOrgId(token) : null;
        }

        if (!cancelled) {
          setSyncedOrgId(tokenOrgId === orgId ? orgId : null);
        }
      } catch {
        if (!cancelled) setSyncedOrgId(null);
      }
    }

    ensureOrgToken();

    return () => {
      cancelled = true;
    };
  }, [isAuthLoaded, isOrgLoaded, organization, orgId, getToken]);

  if (!isAuthLoaded || !isOrgLoaded) {
    return (
      <AuthLayout>
        <p>Loading...</p>
      </AuthLayout>
    );
  }

  if (!organization) {
    return (
      <AuthLayout>
        <OrgSelectionView />
      </AuthLayout>
    );
  }

  if (!orgId || syncedOrgId !== orgId) {
    return (
      <AuthLayout>
        <p>Loading organization...</p>
      </AuthLayout>
    );
  }

  return (
    <React.Fragment key={orgId}>
      {children}
    </React.Fragment>
  );
};
