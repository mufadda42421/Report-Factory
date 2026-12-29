import type { Metadata } from "next";

import { BuilderApp } from "@/components/builder/BuilderApp";

export const metadata: Metadata = {
  title: "Builder — Report Factory",
};

export default function BuilderPage() {
  return <BuilderApp />;
}
