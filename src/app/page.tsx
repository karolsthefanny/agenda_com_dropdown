import { Suspense } from "react";
import { AgendaView } from "@/components/AgendaView";

export default function Home() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-white" />}>
      <AgendaView />
    </Suspense>
  );
}
