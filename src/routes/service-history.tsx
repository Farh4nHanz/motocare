import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/service-history")({
  component: () => <h1 className="text-xl font-semibold">Riwayat</h1>,
});
