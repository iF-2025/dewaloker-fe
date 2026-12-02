import { Suspense } from "react";
import { ChatWorkspace } from "@/components/market/chat-workspace";
import { Loading } from "@/components/vacancy/shared";

export const metadata = { title: "Chat | Dewaloker", robots: { index: false, follow: false } };

export default function ChatRoute() {
  return (
    <Suspense
      fallback={
        <div className="market-shell market-section">
          <Loading />
        </div>
      }
    >
      <ChatWorkspace />
    </Suspense>
  );
}
