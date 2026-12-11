"use client";

import Image from "next/image";
import Link from "next/link";
import { useAuth } from "@clerk/nextjs";
import { ArrowRightIcon, CopyIcon } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@workspace/ui/components/button";
import { HTML_SCRIPT } from "@/modules/integrations/constants";
import { EchoShowcase } from "../components/echo-showcase";

export const LandingView = () => {
  const { isSignedIn } = useAuth();
  const sampleScript = HTML_SCRIPT.replace("{{ORGANIZATION_ID}}", "org_your_id");

  const handleCopySnippet = async () => {
    try {
      await navigator.clipboard.writeText(sampleScript);
      toast.success("Embed snippet copied");
    } catch {
      toast.error("Failed to copy snippet");
    }
  };

  return (
    <div className="min-h-screen bg-[#f8fafc] text-foreground">
      <header className="sticky top-0 z-40 border-b bg-background/95 backdrop-blur-xs">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <Link className="flex items-center gap-2.5 font-semibold text-lg" href="/">
            <Image alt="Echo" height={28} src="/logo.svg" width={28} />
            <span>Echo</span>
          </Link>

          <nav
            aria-label="Primary"
            className="hidden items-center gap-8 text-muted-foreground text-sm md:flex"
          >
            <a className="transition-colors hover:text-foreground" href="#demo">
              Try Bot
            </a>
            <a className="transition-colors hover:text-foreground" href="#how-it-works">
              How it works
            </a>
          </nav>

          <div className="flex items-center gap-2.5">
            {isSignedIn ? (
              <Button asChild size="sm">
                <Link href="/conversations">
                  Open Dashboard
                  <ArrowRightIcon className="size-3.5" />
                </Link>
              </Button>
            ) : (
              <>
                <Button asChild size="sm" variant="ghost">
                  <Link href="/sign-in">Sign in</Link>
                </Button>
                <Button asChild size="sm">
                  <Link href="/sign-up">
                    Try Echo
                    <ArrowRightIcon className="size-3.5" />
                  </Link>
                </Button>
              </>
            )}
          </div>
        </div>
      </header>

      <main>
        <section className="mx-auto max-w-6xl px-4 pt-12 pb-16 sm:px-6 sm:pt-16 sm:pb-20 lg:px-8">
          <div className="mb-10 flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
            <div className="max-w-2xl space-y-4">
              <h1 className="font-bold text-4xl tracking-tight sm:text-5xl lg:leading-[1.06]">
                AI chat and voice support for your website.
              </h1>
              <p className="text-base text-muted-foreground leading-relaxed sm:text-lg">
                Set up an Echo support bot for your organization, train it on your
                docs, and let visitors resolve queries by chatting with an AI agent
                or talking over voice.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              {isSignedIn ? (
                <Button asChild size="lg">
                  <Link href="/conversations">
                    Open Dashboard
                    <ArrowRightIcon className="size-4" />
                  </Link>
                </Button>
              ) : (
                <>
                  <Button asChild size="lg">
                    <Link href="/sign-up">
                      Try Echo
                      <ArrowRightIcon className="size-4" />
                    </Link>
                  </Button>
                  <Button asChild size="lg" variant="outline">
                    <Link href="/sign-in">Sign in</Link>
                  </Button>
                </>
              )}
            </div>
          </div>

          <EchoShowcase />
        </section>

        <section
          className="border-y bg-background py-16 sm:py-24"
          id="how-it-works"
        >
          <div className="mx-auto grid max-w-6xl grid-cols-1 gap-12 px-4 sm:px-6 lg:grid-cols-2 lg:gap-16 lg:px-8">
            <div className="space-y-4">
              <h2 className="font-semibold text-3xl tracking-tight sm:text-4xl">
                How your organization launches Echo
              </h2>
              <p className="max-w-md text-base text-muted-foreground leading-relaxed">
                Everything lives in one dashboard—your Knowledge Base, widget
                customization, Vapi voice assistant, and live operator inbox.
              </p>

              <div className="mt-6 rounded-xl border bg-zinc-950 p-4 text-zinc-100">
                <div className="mb-2 flex items-center justify-between gap-2 text-xs text-zinc-400">
                  <span>Embed on any website</span>
                  <button
                    aria-label="Copy embed snippet"
                    className="inline-flex items-center gap-1.5 rounded bg-zinc-800 px-2.5 py-1 text-zinc-200 transition-colors hover:bg-zinc-700"
                    onClick={handleCopySnippet}
                    type="button"
                  >
                    <CopyIcon className="size-3" />
                    Copy
                  </button>
                </div>
                <pre className="overflow-x-auto font-mono text-xs leading-relaxed text-blue-300">
                  {sampleScript}
                </pre>
              </div>
            </div>

            <div className="space-y-8 border-l pl-6 sm:pl-8">
              <div>
                <h3 className="font-semibold text-lg">
                  Upload your Knowledge Base
                </h3>
                <p className="mt-1.5 text-muted-foreground text-sm leading-relaxed">
                  Add PDF, CSV, or TXT files so the AI agent answers customer
                  questions directly from your organization&apos;s documentation.
                </p>
              </div>
              <div>
                <h3 className="font-semibold text-lg">
                  Enable chat and Vapi voice talking
                </h3>
                <p className="mt-1.5 text-muted-foreground text-sm leading-relaxed">
                  Customize your greeting and quick replies, and connect your Vapi
                  API keys (stored per organization in Infisical) for live voice
                  support.
                </p>
              </div>
              <div>
                <h3 className="font-semibold text-lg">
                  Triage and escalate from any device
                </h3>
                <p className="mt-1.5 text-muted-foreground text-sm leading-relaxed">
                  Reply as a human operator, enhance drafts with AI, and manage
                  Unresolved, Escalated, and Resolved threads on desktop or mobile.
                </p>
              </div>
            </div>
          </div>
        </section>

        <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-20 lg:px-8">
          <div className="flex flex-col items-start justify-between gap-6 rounded-2xl border bg-zinc-950 p-8 text-white sm:flex-row sm:items-center sm:p-10">
            <div className="max-w-xl space-y-2">
              <h2 className="font-semibold text-2xl tracking-tight sm:text-3xl">
                Ready to add Echo to your website?
              </h2>
              <p className="text-sm text-zinc-300 sm:text-base">
                Create your organization, upload your docs, and test the widget
                live.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              {isSignedIn ? (
                <Button asChild size="lg">
                  <Link href="/conversations">
                    Open Dashboard
                    <ArrowRightIcon className="size-4" />
                  </Link>
                </Button>
              ) : (
                <Button asChild size="lg">
                  <Link href="/sign-up">
                    Try Echo
                    <ArrowRightIcon className="size-4" />
                  </Link>
                </Button>
              )}
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t bg-background py-8">
        <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-4 px-4 text-muted-foreground text-sm sm:flex-row sm:items-center sm:px-6 lg:px-8">
          <div className="flex items-center gap-2 font-medium text-foreground">
            <Image alt="Echo" height={20} src="/logo.svg" width={20} />
            <span>Echo</span>
          </div>
          <div className="flex items-center gap-5">
            <Link className="hover:text-foreground" href="/sign-up">
              Try Echo
            </Link>
            <Link className="hover:text-foreground" href="/sign-in">
              Sign in
            </Link>
            <Link className="hover:text-foreground" href="/conversations">
              Dashboard
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
};
