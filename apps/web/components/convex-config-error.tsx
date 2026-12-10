"use client";

export function ConvexConfigError() {
  return (
    <div
      role="alert"
      className="flex min-h-screen items-center justify-center p-6 text-center"
    >
      <div className="max-w-md rounded-lg border border-destructive/30 bg-destructive/5 p-6">
        <h2 className="text-base font-semibold text-destructive">
          Backend Configuration Error
        </h2>
        <p className="mt-2 text-sm text-muted-foreground">
          The Convex deployment URL is missing or invalid. Please configure{" "}
          <code>NEXT_PUBLIC_CONVEX_URL</code> with a valid Convex deployment URL
          (<code>https://&lt;deployment&gt;.convex.cloud</code>) and restart the
          application.
        </p>
      </div>
    </div>
  );
}
