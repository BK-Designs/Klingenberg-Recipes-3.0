"use client";

import { useRouter } from "next/navigation";
import SearchableSelect from "./SearchableSelect";

// Mobile version of the category pills on the home page
export default function CategoryFilter({ categories, category, q }) {
  const router = useRouter();

  function go(c) {
    const p = new URLSearchParams();
    if (q) p.set("q", q);
    if (c) p.set("category", c);
    const s = p.toString();
    router.push(s ? `/?${s}` : "/");
  }

  return (
    <SearchableSelect
      label="Category"
      options={categories}
      value={category}
      onChange={go}
      allOption="All categories"
      searchPlaceholder="Search categories"
    />
  );
}
