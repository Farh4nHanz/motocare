import { createRootRoute, Outlet } from "@tanstack/react-router";
import { BottomNav } from "@/components/layout/bottom-nav";

export const Route = createRootRoute({
  component: () => (
    <>
      <main className="mx-auto max-w-md p-4 pb-24">
        <Outlet />
      </main>
      <BottomNav />
    </>
  ),
});
