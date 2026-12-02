"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { PlusIcon, RestaurantIcon, SearchIcon } from "./Icons";

export default function BottomNav() {
  const path = usePathname();
  const item = (href, label, Icon, active) => (
    <Link href={href} className={active ? "active" : ""} aria-current={active ? "page" : undefined}>
      <Icon />
      <span>{label}</span>
    </Link>
  );
  return (
    <nav className="bottom-nav" aria-label="Primary">
      {item("/", "Browse", RestaurantIcon, path === "/")}
      {item("/#search", "Search", SearchIcon, false)}
      {item("/recipes/new", "Add", PlusIcon, path.startsWith("/recipes/new"))}
    </nav>
  );
}
