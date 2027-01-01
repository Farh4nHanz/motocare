import { Link } from "@tanstack/react-router";
import { History, House, Settings, Wrench } from "lucide-react";

const items = [
  { to: "/", label: "Beranda", Icon: House },
  { to: "/maintenance", label: "Perawatan", Icon: Wrench },
  { to: "/service-history", label: "Riwayat", Icon: History },
  { to: "/settings", label: "Setelan", Icon: Settings },
] as const;

// Tombol (+) dan bottom sheet menyusul bersama form servis.
export function BottomNav() {
  return (
    <nav className="fixed inset-x-0 bottom-0 flex justify-around border-t border-border bg-card pt-2 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
      {items.map(({ to, label, Icon }) => (
        <Link
          key={to}
          to={to}
          className="flex flex-col items-center gap-1 text-xs text-muted-foreground"
          activeProps={{ className: "!text-primary dark:!text-blue-300 font-semibold" }}
        >
          <Icon className="size-5" aria-hidden />
          {label}
        </Link>
      ))}
    </nav>
  );
}
