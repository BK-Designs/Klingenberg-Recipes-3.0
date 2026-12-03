import Link from "next/link";
import { ClockIcon, SearchIcon } from "@/components/Icons";
import { imageUrl, listCategories, listRecipes } from "@/lib/recipes";

const LETTERS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("");

function Thumb({ recipe }) {
  const src = imageUrl(recipe.image);
  return src ? (
    <img className="thumb" src={src} alt="" loading="lazy" />
  ) : (
    <div className="thumb placeholder" aria-hidden="true">{recipe.title[0]}</div>
  );
}

export default async function Home({ searchParams }) {
  const { q = "", category = "", made = "" } = await searchParams;
  const [recipes, categories] = await Promise.all([listRecipes({ q, category, made }), listCategories()]);

  const groups = {};
  for (const r of recipes) {
    const first = r.title[0]?.toUpperCase() ?? "#";
    (groups[/[A-Z]/.test(first) ? first : "#"] ??= []).push(r);
  }

  const href = ({ category: c = category, made: m = made } = {}) => {
    const p = new URLSearchParams();
    if (q) p.set("q", q);
    if (c) p.set("category", c);
    if (m) p.set("made", m);
    const str = p.toString();
    return str ? `/?${str}` : "/";
  };
  const MADE_FILTERS = [["", "Any"], ["0", "Never made"], ["1+", "Made before"], ["3+", "Made 3+ times"]];
  const filtering = q || category || made;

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
        <input type="search" name="q" defaultValue={q} placeholder="Search recipes, or try made:0 or made:>2" aria-label="Search recipes" />
        {category && <input type="hidden" name="category" value={category} />}
        {made && <input type="hidden" name="made" value={made} />}
      </form>

      <div className="chips" aria-label="Categories">
        <Link href={href({ category: "" })} className={`chip ${category ? "" : "on"}`}>All</Link>
        {categories.map((c) => (
          <Link key={c} href={href({ category: c })} className={`chip ${category === c ? "on" : ""}`}>{c}</Link>
        ))}
      </div>

      <div className="chips" aria-label="Times made">
        {MADE_FILTERS.map(([value, label]) => (
          <Link key={value} href={href({ made: value })} className={`chip ${made === value ? "on" : ""}`}>{label}</Link>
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
                        {r.madeCount > 0 && <span>Made {r.madeCount}×</span>}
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
