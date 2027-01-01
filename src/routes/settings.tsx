import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/settings")({
  component: () => (
    <>
      <h1 className="text-xl font-semibold">Setelan</h1>
      <p className="text-sm text-muted-foreground">Versi {__APP_VERSION__}</p>
    </>
  ),
});
