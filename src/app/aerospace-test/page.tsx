import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { EngineTestView } from "@/components/aerospace/EngineTestView";
import { isEngineTestEnabled } from "@/lib/aerospace/flags";

// A private, local-only page for evaluating the rebuilt engine. It does not exist for visitors.
export const metadata: Metadata = {
  title: "Engine test (private)",
  robots: { index: false, follow: false },
};

export default function AerospaceTestPage() {
  if (!isEngineTestEnabled()) notFound();
  return <EngineTestView />;
}
