"use client";

import dynamic from "next/dynamic";
import { AppLoadingSkeleton } from "@/components/AppLoadingSkeleton";

const HomePage = dynamic(() => import("@/components/HomePage"), {
  ssr: false,
  loading: () => <AppLoadingSkeleton />,
});

export default function ClientPage() {
  return <HomePage />;
}
