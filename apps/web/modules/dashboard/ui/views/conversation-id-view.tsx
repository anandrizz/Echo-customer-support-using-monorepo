"use client";

import { useInfiniteScroll } from "@workspace/ui/hooks/use-infinite-scroll";
import { InfiniteScrollTrigger } from "@workspace/ui/components/infinite-scroll-trigger";
import { toUIMessages, useThreadMessages } from "@convex-dev/agent/react";
import { api } from "@workspace/backend/_generated/api";
import { Id } from "@workspace/backend/_generated/dataModel";
import { Button } from "@workspace/ui/components/button";
import { useAction, useMutation, useQuery } from "convex/react";
import Link from "next/link";
import { ArrowLeftIcon, LinkIcon, MoreHorizontalIcon, PanelLeftIcon, UserIcon, Wand2Icon } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@workspace/ui/components/dropdown-menu";
import {
  Sheet,
  SheetContent,
  SheetTitle,
} from "@workspace/ui/components/sheet";
import { ContactPanel } from "../components/contact-panel";
import { ConversationsPanel } from "../components/conversations-panel";
import {
  AIConversation,
  AIConversationContent,
  AIConversationScrollButton,
} from "@workspace/ui/components/ai/conversation";
import {
  AIInput,
  AIInputButton,
  AIInputSubmit,
  AIInputTextarea,
  AIInputToolbar,
  AIInputTools,
} from "@workspace/ui/components/ai/input";
import {
  AIMessage,
  AIMessageContent,
} from "@workspace/ui/components/ai/message";
import { AIResponse } from "@workspace/ui/components/ai/response";
import { Form, FormField } from "@workspace/ui/components/form";
import { z } from "zod";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { DicebearAvatar } from "@workspace/ui/components/dicebear-avatar";
import { ConversationStatusButton } from "../components/conversation-status-button";
import { useEffect, useState } from "react";
import { cn } from "@workspace/ui/lib/utils";
import { Skeleton } from "@workspace/ui/components/skeleton";
import { toast } from "sonner";

const formSchema = z.object({
  message: z.string().min(1, "Message is required"),
});

export const ConversationIdView = ({
  conversationId,
}: {
  conversationId: Id<"conversations">,
}) => {
  const conversation = useQuery(api.private.conversations.getOne, {
    conversationId,
  });

  const messages = useThreadMessages(
    api.private.messages.getMany,
    conversation?.threadId ? { threadId: conversation.threadId } : "skip",
    { initialNumItems: 10, }
  );

  const {
    topElementRef,
    handleLoadMore,
    canLoadMore,
    isLoadingMore,
  } = useInfiniteScroll({
    status: messages.status,
    loadMore: messages.loadMore,
    loadSize: 10,
  });

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      message: "",
    },
  });

  const [isEnhancing, setIsEnhancing] = useState(false);
  const enhanceResponse = useAction(api.private.messages.enhanceResponse);
  const handleEnhanceResponse = async () => {
    setIsEnhancing(true);
    const currentValue = form.getValues("message");

    try {
      const response = await enhanceResponse({ prompt: currentValue });

      form.setValue("message", response);
    } catch (error) {
      toast.error("Something went wrong");
      console.error(error);
    } finally {
      setIsEnhancing(false);
    }
  }

  const [isInboxSheetOpen, setIsInboxSheetOpen] = useState(false);
  const [isContactSheetOpen, setIsContactSheetOpen] = useState(false);

  useEffect(() => {
    setIsInboxSheetOpen(false);
    setIsContactSheetOpen(false);
  }, [conversationId]);

  const handleOpenInboxSheet = (open: boolean) => {
    setIsInboxSheetOpen(open);
    if (open) {
      setIsContactSheetOpen(false);
    }
  };

  const handleOpenContactSheet = (open: boolean) => {
    setIsContactSheetOpen(open);
    if (open) {
      setIsInboxSheetOpen(false);
    }
  };

  const createMessage = useMutation(api.private.messages.create);
  const onSubmit = async (values: z.infer<typeof formSchema>) => {
    try {
      await createMessage({
        conversationId,
        prompt: values.message,
      });

      form.reset();
    } catch (error) {
      console.error(error);
      toast.error("Failed to send message");
    }
  };

  const [isUpdatingStatus, setIsUpdatingStatus] = useState(false);
  const updateConversationStatus = useMutation(api.private.conversations.updateStatus);
  const handleToggleStatus = async () => {
    if (!conversation) {
      return;
    }

    setIsUpdatingStatus(true);

    let newStatus: "unresolved" | "resolved" | "escalated";

    // Cycle through states: unresolved -> escalated -> resolved -> unresolved
    if (conversation.status === "unresolved") {
      newStatus = "escalated";
    } else if (conversation.status === "escalated") {
      newStatus = "resolved"
    } else {
      newStatus = "unresolved"
    }

    try {
      await updateConversationStatus({
        conversationId,
        status: newStatus,
      });
    } catch (error) {
      console.error(error);
      toast.error("Failed to update conversation status");
    } finally {
      setIsUpdatingStatus(false);
    }
  };

  if (conversation === undefined || messages.status === "LoadingFirstPage") {
    return <ConversationIdViewLoading />
  }

  return (
    <div className="flex h-full min-h-0 min-w-0 flex-col overflow-hidden bg-muted">
      <header className="flex shrink-0 items-center justify-between gap-2 border-b bg-background p-2.5">
        <div className="flex items-center gap-1">
          <Button
            aria-label="Back to conversations"
            asChild
            className="lg:hidden"
            size="sm"
            variant="ghost"
          >
            <Link href="/conversations">
              <ArrowLeftIcon />
            </Link>
          </Button>
          <Button
            aria-label="Open conversations list"
            className="lg:hidden"
            onClick={() => handleOpenInboxSheet(true)}
            size="sm"
            variant="ghost"
          >
            <PanelLeftIcon />
          </Button>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                aria-label="Conversation options"
                size="sm"
                variant="ghost"
              >
                <MoreHorizontalIcon />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="start">
              <DropdownMenuItem
                onClick={async () => {
                  try {
                    await navigator.clipboard.writeText(window.location.href);
                    toast.success("Conversation link copied");
                  } catch {
                    toast.error("Failed to copy conversation link");
                  }
                }}
              >
                <LinkIcon />
                Copy conversation link
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
        <Sheet open={isInboxSheetOpen} onOpenChange={handleOpenInboxSheet}>
          <SheetContent className="w-[88vw] max-w-sm p-0 sm:max-w-sm [&>button]:hidden" side="left">
            <SheetTitle className="sr-only">Conversations</SheetTitle>
            <ConversationsPanel onSelectConversation={() => setIsInboxSheetOpen(false)} />
          </SheetContent>
        </Sheet>
        <Sheet open={isContactSheetOpen} onOpenChange={handleOpenContactSheet}>
          <SheetContent className="w-[88vw] max-w-sm p-0 sm:max-w-sm" side="right">
            <SheetTitle className="sr-only">Contact details</SheetTitle>
            <ContactPanel />
          </SheetContent>
        </Sheet>
        <div className="flex items-center gap-1.5">
          {!!conversation && (
            <ConversationStatusButton
              onClick={handleToggleStatus}
              status={conversation.status}
              disabled={isUpdatingStatus}
            />
          )}
          <Button
            aria-label="Open customer details"
            className="xl:hidden"
            onClick={() => handleOpenContactSheet(true)}
            size="sm"
            variant="ghost"
          >
            <UserIcon />
          </Button>
        </div>
      </header>
      <AIConversation className="min-h-0 flex-1 overflow-y-auto">
        <AIConversationContent>
          <InfiniteScrollTrigger
            canLoadMore={canLoadMore}
            isLoadingMore={isLoadingMore}
            onLoadMore={handleLoadMore}
            ref={topElementRef}
          />
          {toUIMessages(messages.results ?? [])?.map((message) => (
            <AIMessage
            // In reverse, because we are watching from "assistant" prespective
              from={message.role === "user" ? "assistant" : "user"}
              key={message.id}
            >
              <AIMessageContent>
                <AIResponse>
                  {message.content}
                </AIResponse>
              </AIMessageContent>
              {message.role === "user" && (
                <DicebearAvatar
                  seed={conversation?.contactSessionId ?? "user"}
                  size={32}
                />
              )}
            </AIMessage>
          ))}
        </AIConversationContent>
        <AIConversationScrollButton />
      </AIConversation>
      
      <div className="relative shrink-0 p-2 pb-[max(0.5rem,env(safe-area-inset-bottom))]">
        <Form {...form}>
          <AIInput onSubmit={form.handleSubmit(onSubmit)}>
            <FormField
              control={form.control}
              disabled={conversation?.status === "resolved"}
              name="message"
              render={({ field }) => (
                <AIInputTextarea
                  disabled={
                    conversation?.status === "resolved" ||
                    form.formState.isSubmitting ||
                    isEnhancing
                  }
                  onChange={field.onChange}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" && !e.shiftKey) {
                      e.preventDefault();
                      form.handleSubmit(onSubmit)();
                    }
                  }}
                  placeholder={
                    conversation?.status === "resolved"
                      ? "This conversation has been resolved"
                      : "Type your response as an operator..."
                  }
                  value={field.value}
                />
              )}
            />
            <AIInputToolbar>
              <AIInputTools>
                <AIInputButton
                  onClick={handleEnhanceResponse}
                  disabled={
                    conversation?.status === "resolved" || 
                    isEnhancing || 
                    !form.formState.isValid
                  }
                >
                  <Wand2Icon />
                  {isEnhancing ? "Enhancing..." : "Enhance"}
                </AIInputButton>
              </AIInputTools>
              <AIInputSubmit
                disabled={
                  conversation?.status === "resolved" ||
                  !form.formState.isValid ||
                  form.formState.isSubmitting ||
                  isEnhancing
                }
                status="ready"
                type="submit"
              />
            </AIInputToolbar>
          </AIInput>
        </Form>
      </div>
    </div>
  );
};

export const ConversationIdViewLoading = () => {
  return (
    <div className="flex h-full min-h-0 min-w-0 flex-col overflow-hidden bg-muted">
      <header className="flex shrink-0 items-center justify-between border-b bg-background p-2.5">
        <div className="flex items-center gap-1">
          <Button
            aria-label="Back to conversations"
            asChild
            className="md:hidden"
            size="sm"
            variant="ghost"
          >
            <Link href="/conversations">
              <ArrowLeftIcon />
            </Link>
          </Button>
          <Button aria-label="Conversation options" disabled size="sm" variant="ghost">
            <MoreHorizontalIcon />
          </Button>
        </div>
      </header>
      <AIConversation className="min-h-0 flex-1 overflow-y-auto">
        <AIConversationContent>
          {Array.from({ length: 8 }, (_, index) => {
            const isUser = index % 2 === 0;
            const widths = ["w-48", "w-60", "w-72"];
            const width = widths[index % widths.length];

            return (
              <div
                className={cn(
                  "group flex w-full items-end justify-end gap-2 py-2 [&>div]:max-w-[80%]",
                  isUser ? "is-user" : "is-assistant flex-row-reverse"
                )}
                key={index}
              >
                <Skeleton className={`h-9 ${width} rounded-lg bg-muted`} />
                <Skeleton className="size-8 rounded-full bg-muted" />
              </div>
            );
          })}
        </AIConversationContent>
      </AIConversation>

      <div className="relative shrink-0 p-2 pb-[max(0.5rem,env(safe-area-inset-bottom))]">
        <AIInput>
          <AIInputTextarea
            disabled
            placeholder="Type your response as an operator..."
          />
          <AIInputToolbar>
            <AIInputTools />
            <AIInputSubmit disabled status="ready" />
          </AIInputToolbar>
        </AIInput>
      </div>
    </div>
  );
};
