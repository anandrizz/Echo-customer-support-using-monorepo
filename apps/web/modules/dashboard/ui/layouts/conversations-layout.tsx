"use client";

import * as React from "react";
import { usePathname } from "next/navigation";
import {
  ResizableHandle,
  ResizablePanel,
  ResizablePanelGroup,
} from "@workspace/ui/components/resizable";
import { ConversationsPanel } from "../components/conversations-panel";

const DESKTOP_SPLIT_BREAKPOINT = 1024;

function useIsDesktopSplit() {
  const [isDesktopSplit, setIsDesktopSplit] = React.useState<
    boolean | undefined
  >(undefined);

  React.useEffect(() => {
    const mql = window.matchMedia(
      `(min-width: ${DESKTOP_SPLIT_BREAKPOINT}px)`,
    );
    const update = () => {
      setIsDesktopSplit(mql.matches);
    };
    update();
    mql.addEventListener("change", update);
    return () => mql.removeEventListener("change", update);
  }, []);

  return isDesktopSplit;
}

export const ConversationsLayout = ({
  children,
}: {
  children: React.ReactNode;
}) => {
  const pathname = usePathname();
  const isDesktopSplit = useIsDesktopSplit();
  const normalizedPath = pathname.replace(/\/+$/, "") || "/";
  const isIndex = normalizedPath === "/conversations";

  if (isDesktopSplit === undefined) {
    return (
      <div className="h-[calc(100dvh-49px)] min-h-0 w-full flex-1 bg-muted md:h-dvh" />
    );
  }

  if (!isDesktopSplit) {
    return (
      <div className="flex h-[calc(100dvh-49px)] min-h-0 w-full flex-1 flex-col overflow-hidden md:h-dvh">
        {isIndex ? <ConversationsPanel /> : children}
      </div>
    );
  }

  return (
    <div className="hidden h-dvh min-h-0 min-w-0 flex-1 overflow-hidden lg:flex">
      <ResizablePanelGroup className="h-full min-h-0 w-full" direction="horizontal">
        <ResizablePanel className="h-full min-h-0" defaultSize={30} maxSize={32} minSize={24}>
          <ConversationsPanel />
        </ResizablePanel>
        <ResizableHandle />
        <ResizablePanel className="h-full min-h-0 min-w-0 overflow-hidden" defaultSize={70} minSize={40}>
          {children}
        </ResizablePanel>
      </ResizablePanelGroup>
    </div>
  );
};
