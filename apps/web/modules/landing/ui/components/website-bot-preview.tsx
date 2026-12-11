"use client";

import { useState } from "react";
import Image from "next/image";
import { MicIcon, PhoneOffIcon, SendIcon } from "lucide-react";
import { Button } from "@workspace/ui/components/button";
import { cn } from "@workspace/ui/lib/utils";

interface BotMessage {
  id: string;
  sender: "visitor" | "agent";
  text: string;
}

const QUICK_QUESTIONS = [
  "How do I add Echo to my website?",
  "Can visitors talk to an AI voice agent?",
];

function getAgentReply(question: string): string {
  const lower = question.toLowerCase();
  if (lower.includes("voice") || lower.includes("talk") || lower.includes("call")) {
    return "Yes. Connect your Vapi keys in the dashboard and visitors can switch from chat to a live voice call inside the same widget.";
  }
  return "Paste one <script> tag with your organization ID into your site. Echo answers from your uploaded docs and escalates to your team when needed.";
}

export const WebsiteBotPreview = () => {
  const [mode, setMode] = useState<"chat" | "talk">("chat");
  const [voiceActive, setVoiceActive] = useState(false);
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState<BotMessage[]>([
    {
      id: "welcome",
      sender: "agent",
      text: "Hi! Ask a question about your order, docs, or start a voice call.",
    },
  ]);

  const sendMessage = (text: string) => {
    const trimmed = text.trim();
    if (!trimmed) return;

    setMessages((prev) => [
      ...prev,
      { id: `v-${Date.now()}`, sender: "visitor", text: trimmed },
      { id: `a-${Date.now() + 1}`, sender: "agent", text: getAgentReply(trimmed) },
    ]);
    setInput("");
  };

  return (
    <div
      className="mx-auto flex h-[430px] w-full max-w-[400px] flex-col overflow-hidden rounded-2xl border bg-background shadow-[0_24px_60px_-24px_rgba(9,9,11,0.16)]"
      id="demo"
    >
      <div className="flex items-center justify-between bg-gradient-to-b from-primary to-[#0b63f3] px-5 py-4 text-primary-foreground">
        <div className="flex items-center gap-2.5">
          <Image
            alt="Echo"
            className="rounded-md bg-white/95 p-0.5"
            height={26}
            src="/logo.svg"
            width={26}
          />
          <div>
            <div className="font-semibold text-sm leading-tight">Echo Assistant</div>
            <div className="text-[11px] text-primary-foreground/85">
              Website Support Bot
            </div>
          </div>
        </div>

        <div className="inline-flex rounded-lg bg-black/15 p-0.5 text-xs">
          <button
            className={cn(
              "rounded-md px-2.5 py-1 font-medium transition-colors",
              mode === "chat"
                ? "bg-white text-primary"
                : "text-white/90 hover:text-white",
            )}
            onClick={() => setMode("chat")}
            type="button"
          >
            Chat
          </button>
          <button
            className={cn(
              "rounded-md px-2.5 py-1 font-medium transition-colors",
              mode === "talk"
                ? "bg-white text-primary"
                : "text-white/90 hover:text-white",
            )}
            onClick={() => setMode("talk")}
            type="button"
          >
            Talk
          </button>
        </div>
      </div>

      {mode === "chat" ? (
        <>
          <div className="flex-1 space-y-3 overflow-y-auto bg-muted/20 p-4">
            {messages.map((msg) => (
              <div
                className={cn(
                  "flex",
                  msg.sender === "visitor" ? "justify-end" : "justify-start",
                )}
                key={msg.id}
              >
                <div
                  className={cn(
                    "max-w-[84%] rounded-2xl px-3.5 py-2.5 text-sm leading-relaxed",
                    msg.sender === "visitor"
                      ? "bg-primary text-primary-foreground"
                      : "border bg-background text-foreground",
                  )}
                >
                  {msg.text}
                </div>
              </div>
            ))}

            {messages.length === 1 && (
              <div className="flex flex-wrap gap-2 pt-2">
                {QUICK_QUESTIONS.map((q) => (
                  <button
                    className="rounded-full border bg-background px-3 py-1.5 text-left text-xs text-muted-foreground transition-colors hover:border-primary/40 hover:text-foreground"
                    key={q}
                    onClick={() => sendMessage(q)}
                    type="button"
                  >
                    {q}
                  </button>
                ))}
              </div>
            )}
          </div>

          <form
            className="flex items-center gap-2 border-t bg-background p-3"
            onSubmit={(e) => {
              e.preventDefault();
              sendMessage(input);
            }}
          >
            <input
              aria-label="Ask the demo bot"
              className="h-9 flex-1 rounded-lg border bg-background px-3 text-sm outline-none focus-visible:border-ring"
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask a question..."
              type="text"
              value={input}
            />
            <Button aria-label="Send demo message" size="icon" type="submit">
              <SendIcon className="size-4" />
            </Button>
          </form>
        </>
      ) : (
        <div className="flex flex-1 flex-col items-center justify-center gap-4 p-6 text-center">
          <div
            className={cn(
              "flex size-16 items-center justify-center rounded-full border",
              voiceActive
                ? "border-emerald-500/40 bg-emerald-500/10 text-emerald-600"
                : "bg-muted text-muted-foreground",
            )}
          >
            <MicIcon className="size-7" />
          </div>
          <div className="space-y-1">
            <div className="font-semibold text-base">
              {voiceActive ? "Voice Agent Connected" : "Talk with AI Agent"}
            </div>
            <p className="max-w-[260px] text-muted-foreground text-xs leading-relaxed">
              {voiceActive
                ? "Interactive preview: visitors speak directly with your organization's Vapi voice bot."
                : "Let customers resolve queries by voice right inside your website widget."}
            </p>
          </div>
          <Button
            onClick={() => setVoiceActive((prev) => !prev)}
            variant={voiceActive ? "destructive" : "default"}
          >
            {voiceActive ? (
              <>
                <PhoneOffIcon className="size-4" />
                End Call
              </>
            ) : (
              <>
                <MicIcon className="size-4" />
                Start Voice Call
              </>
            )}
          </Button>
        </div>
      )}
    </div>
  );
};
