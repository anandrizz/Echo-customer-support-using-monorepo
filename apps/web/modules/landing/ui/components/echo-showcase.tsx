"use client";

import { useState } from "react";
import Image from "next/image";
import {
  ArrowUpRightIcon,
  CheckIcon,
  ClockIcon,
  InboxIcon,
  BookOpenIcon,
  MicIcon,
  PaletteIcon,
  SendIcon,
  Wand2Icon,
} from "lucide-react";
import { Button } from "@workspace/ui/components/button";
import { cn } from "@workspace/ui/lib/utils";
import { WebsiteBotPreview } from "./website-bot-preview";

type TicketStatus = "unresolved" | "escalated" | "resolved";

interface ShowcaseThread {
  id: string;
  name: string;
  preview: string;
  time: string;
  status: TicketStatus;
  messages: { id: string; from: "customer" | "operator"; text: string }[];
}

const INITIAL_THREADS: ShowcaseThread[] = [
  {
    id: "1",
    name: "John",
    preview: "How do I connect our docs?",
    time: "2m",
    status: "unresolved",
    messages: [
      { id: "m1", from: "operator", text: "Hello, how can I help you today?" },
      { id: "m2", from: "customer", text: "How do I connect our docs so the bot answers from them?" },
    ],
  },
  {
    id: "2",
    name: "Maya",
    preview: "Vapi voice call requested",
    time: "8m",
    status: "escalated",
    messages: [
      { id: "m3", from: "customer", text: "Can a visitor switch from chat to a voice call?" },
      { id: "m4", from: "operator", text: "Yes—once Vapi is connected, visitors can tap Talk inside the same widget." },
    ],
  },
  {
    id: "3",
    name: "Priya",
    preview: "Added script to Next.js",
    time: "24m",
    status: "resolved",
    messages: [
      { id: "m5", from: "customer", text: "The widget is live on our site now, thanks!" },
    ],
  },
];

const STATUS_STYLE: Record<TicketStatus, { label: string; className: string; icon: typeof ClockIcon }> = {
  unresolved: {
    label: "Unresolved",
    className: "bg-rose-500 text-white",
    icon: ArrowUpRightIcon,
  },
  escalated: {
    label: "Escalated",
    className: "bg-amber-500 text-white",
    icon: ClockIcon,
  },
  resolved: {
    label: "Resolved",
    className: "bg-emerald-600 text-white",
    icon: CheckIcon,
  },
};

export const EchoShowcase = () => {
  const [threads, setThreads] = useState<ShowcaseThread[]>(INITIAL_THREADS);
  const [selectedId, setSelectedId] = useState("1");
  const [draft, setDraft] = useState("");

  const activeThread = threads.find((t) => t.id === selectedId) ?? INITIAL_THREADS[0]!;
  const activeStatus = STATUS_STYLE[activeThread.status];
  const StatusIcon = activeStatus.icon;

  const cycleStatus = () => {
    const order: TicketStatus[] = ["unresolved", "escalated", "resolved"];
    const next = order[(order.indexOf(activeThread.status) + 1) % order.length] ?? "unresolved";
    setThreads((prev) =>
      prev.map((t) => (t.id === activeThread.id ? { ...t, status: next } : t)),
    );
  };

  const handleEnhance = () => {
    setDraft(
      "Upload your PDF, CSV, or TXT files in Knowledge Base—Echo indexes them per organization automatically.",
    );
  };

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    const text = draft.trim();
    if (!text) return;
    setThreads((prev) =>
      prev.map((t) =>
        t.id === activeThread.id
          ? {
              ...t,
              preview: text,
              messages: [...t.messages, { id: `op-${Date.now()}`, from: "operator", text }],
            }
          : t,
      ),
    );
    setDraft("");
  };

  return (
    <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[1.35fr_0.65fr]" id="demo">
      <div className="overflow-hidden rounded-2xl border bg-background shadow-[0_24px_60px_-24px_rgba(9,9,11,0.12)]">
        <div className="flex items-center justify-between border-b bg-muted/40 px-4 py-2.5">
          <div className="flex items-center gap-2">
            <Image alt="Echo" height={18} src="/logo.svg" width={18} />
            <span className="font-medium text-xs text-foreground">
              Echo Operator Dashboard
            </span>
          </div>
          <span className="rounded-full border bg-background px-2.5 py-0.5 text-[11px] text-muted-foreground">
            Interactive Preview
          </span>
        </div>

        <div className="grid min-h-[388px] grid-cols-1 sm:grid-cols-[180px_1fr] md:grid-cols-[170px_210px_1fr]">
          <div className="hidden border-r bg-muted/20 p-3 md:flex md:flex-col md:justify-between">
            <div className="space-y-1">
              <div className="mb-3 px-2 font-medium text-xs text-muted-foreground">
                Acme Support Org
              </div>
              <div className="flex items-center gap-2 rounded-md bg-primary px-2.5 py-1.5 font-medium text-xs text-primary-foreground">
                <InboxIcon className="size-3.5" />
                Conversations
              </div>
              <div className="flex items-center gap-2 rounded-md px-2.5 py-1.5 text-xs text-muted-foreground">
                <BookOpenIcon className="size-3.5" />
                Knowledge Base
              </div>
              <div className="flex items-center gap-2 rounded-md px-2.5 py-1.5 text-xs text-muted-foreground">
                <PaletteIcon className="size-3.5" />
                Customization
              </div>
              <div className="flex items-center gap-2 rounded-md px-2.5 py-1.5 text-xs text-muted-foreground">
                <MicIcon className="size-3.5" />
                Voice Assistant
              </div>
            </div>
            <div className="px-2 text-[11px] text-muted-foreground">
              Multi-tenant workspace
            </div>
          </div>

          <div className="hidden border-r p-2.5 sm:block">
            <div className="mb-2 px-2 font-medium text-[11px] uppercase tracking-wider text-muted-foreground">
              Inbox
            </div>
            <div className="space-y-1">
              {threads.map((thread) => {
                const isSelected = thread.id === activeThread.id;
                return (
                  <button
                    className={cn(
                      "w-full rounded-lg border px-3 py-2.5 text-left transition-colors",
                      isSelected
                        ? "border-primary/30 bg-primary/5"
                        : "border-transparent hover:bg-muted/60",
                    )}
                    key={thread.id}
                    onClick={() => setSelectedId(thread.id)}
                    type="button"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="truncate font-semibold text-xs text-foreground">
                        {thread.name}
                      </span>
                      <span className="text-[11px] text-muted-foreground">
                        {thread.time}
                      </span>
                    </div>
                    <p className="mt-0.5 line-clamp-1 text-xs text-muted-foreground">
                      {thread.preview}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex flex-col justify-between bg-muted/15">
            <div className="flex items-center justify-between border-b bg-background px-4 py-2.5">
              <span className="font-semibold text-sm">{activeThread.name}</span>
              <button
                className={cn(
                  "inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 font-medium text-xs transition-opacity hover:opacity-90",
                  activeStatus.className,
                )}
                onClick={cycleStatus}
                title="Click to cycle status"
                type="button"
              >
                <StatusIcon className="size-3.5" />
                {activeStatus.label}
              </button>
            </div>

            <div className="flex-1 space-y-2.5 p-4">
              {activeThread.messages.map((msg) => (
                <div
                  className={cn(
                    "flex",
                    msg.from === "operator" ? "justify-end" : "justify-start",
                  )}
                  key={msg.id}
                >
                  <div
                    className={cn(
                      "max-w-[85%] rounded-xl px-3.5 py-2 text-xs leading-relaxed sm:text-sm",
                      msg.from === "operator"
                        ? "bg-primary text-primary-foreground"
                        : "border bg-background text-foreground",
                    )}
                  >
                    {msg.text}
                  </div>
                </div>
              ))}
            </div>

            <form
              className="flex flex-wrap items-center gap-2 border-t bg-background p-2.5"
              onSubmit={handleSend}
            >
              <input
                aria-label="Operator reply preview"
                className="h-8 min-w-[140px] flex-1 rounded-md border bg-background px-2.5 text-xs outline-none focus-visible:border-ring sm:text-sm"
                onChange={(e) => setDraft(e.target.value)}
                placeholder="Type your response as an operator..."
                type="text"
                value={draft}
              />
              <Button
                onClick={handleEnhance}
                size="sm"
                type="button"
                variant="outline"
              >
                <Wand2Icon className="size-3.5" />
                Enhance
              </Button>
              <Button aria-label="Send operator reply" size="sm" type="submit">
                <SendIcon className="size-3.5" />
              </Button>
            </form>
          </div>
        </div>
      </div>

      <WebsiteBotPreview />
    </div>
  );
};
