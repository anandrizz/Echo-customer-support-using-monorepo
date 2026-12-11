import {
  ResizableHandle,
  ResizablePanel,
  ResizablePanelGroup,
} from "@workspace/ui/components/resizable";
import { ContactPanel } from "../components/contact-panel";

export const ConversationIdLayout = ({ children }: { children: React.ReactNode; }) => {
  return (
    <ResizablePanelGroup className="h-full flex-1" direction="horizontal">
      <ResizablePanel className="h-full min-w-0" defaultSize={60} minSize={40}>
        <div className="flex h-full min-h-0 min-w-0 flex-1 flex-col">{children}</div>
      </ResizablePanel>
      <ResizableHandle className="hidden xl:block" />
      <ResizablePanel
        className="hidden xl:block"
        defaultSize={40}
        maxSize={40}
        minSize={20}
      >
        <ContactPanel />
      </ResizablePanel>
    </ResizablePanelGroup>
  );
};
