import Link from "next/link";
import CategoryFilter from "@/components/CategoryFilter";
import { ClockIcon, SearchIcon } from "@/components/Icons";
import { imageUrl, listCategories, listRecipes } from "@/lib/recipes";

const LETTERS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("");

function Thumb({ recipe }) {
  const src = imageUrl(recipe.image);
  return src ? (
    <img className="thumb" src={src} alt="" loading="lazy" style={{ objectPosition: `${recipe.imagePosition ?? 50}% ${recipe.imagePosition ?? 50}%` }} />
  ) : (
    <div className="thumb placeholder" aria-hidden="true">{recipe.title[0]}</div>
  );
}

export default async function Home({ searchParams }) {
  const { q = "", category = "" } = await searchParams;
  const [recipes, categories] = await Promise.all([listRecipes({ q, category }), listCategories()]);

  const groups = {};
  for (const r of recipes) {
    const first = r.title[0]?.toUpperCase() ?? "#";
    (groups[/[A-Z]/.test(first) ? first : "#"] ??= []).push(r);
  }

  const href = (c) => {
    const p = new URLSearchParams();
    if (q) p.set("q", q);
    if (c) p.set("category", c);
    const str = p.toString();
    return str ? `/?${str}` : "/";
  };
  const filtering = q || category;

  return (
    <div className="page has-index">
      <section className="page-head">
        <h1 className="headline-lg">{category || "All recipes"}</h1>
        <p className="muted">
          {recipes.length} {recipes.length === 1 ? "recipe" : "recipes"}
          {q ? ` matching “${q}”` : ""}
        </p>
      </section>

      <form id="search" className="search" method="get" role="search">
        <SearchIcon />
        <input type="search" name="q" defaultValue={q} placeholder="Search recipes, tags, or ingredients" aria-label="Search recipes" />
        {category && <input type="hidden" name="category" value={category} />}
      </form>

      <div className="only-mobile category-select">
        <CategoryFilter categories={categories} category={category} q={q} />
      </div>

      <div className="chips only-desktop" aria-label="Categories">
        <Link href={href("")} className={`chip ${category ? "" : "on"}`}>All</Link>
        {categories.map((c) => (
          <Link key={c} href={href(c)} className={`chip ${category === c ? "on" : ""}`}>{c}</Link>
        ))}
      </div>

      <div className="with-index">
        <nav className="az" aria-label="Jump to letter">
          {LETTERS.map((l) =>
            groups[l] ? <a key={l} href={`#${l}`}>{l}</a> : <span key={l} aria-hidden="true">{l}</span>
          )}
        </nav>

        <div className="list">
        {recipes.length === 0 && (
          <p className="empty">
            {filtering
              ? "No recipes match. Try a different word or clear a filter."
              : "No recipes yet. Add your first recipe, or run npm run seed."}
          </p>
        )}

        {[...LETTERS, "#"].filter((l) => groups[l]).map((l) => (
          <section key={l} id={l} className="letter-group">
            <h2 className="letter">{l}</h2>
            <ul className="rows">
              {groups[l].map((r) => (
                <li key={r._id}>
                  <Link href={`/recipes/${r._id}`} className="row">
                    <Thumb recipe={r} />
                    <div className="row-body">
                      <h3 className="headline-md">{r.title}</h3>
                      <p className="row-meta">
                        {r.cookTime && <span className="with-icon"><ClockIcon width={14} height={14} />{r.cookTime}</span>}
                        {r.category && <span>{r.category}</span>}
                        {r.tag && <span>{r.tag}</span>}
                      </p>
                    </div>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        ))}
        </div>
      </div>
    </div>
  );
}
