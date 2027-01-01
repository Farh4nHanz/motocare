import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/maintenance")({
  component: () => <h1 className="text-xl font-semibold">Perawatan</h1>,
});
