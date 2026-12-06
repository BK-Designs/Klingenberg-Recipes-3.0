import Link from "next/link";
import { notFound } from "next/navigation";
import { BackIcon } from "@/components/Icons";
import Notes from "@/components/Notes";
import { fractions } from "@/lib/fractions";
import { getRecipe, imageUrl } from "@/lib/recipes";

export async function generateMetadata({ params }) {
  const r = await getRecipe((await params).id);
  return { title: r ? `${r.title} | Klingenberg Recipes` : "Recipe not found" };
}

// A line starting with "#" is a section heading (e.g. "# Sauce"); everything after it belongs to that section.
const isHeading = (line) => line.startsWith("#");

function toSections(lines) {
  const out = [{ heading: null, items: [] }];
  for (const line of lines) {
    if (isHeading(line)) out.push({ heading: line.replace(/^#+\s*/, ""), items: [] });
    else out.at(-1).items.push(line);
  }
  return out.filter((s) => s.heading || s.items.length);
}

function Ingredients({ items }) {
  return toSections(items).map((s, i) => (
    <div key={i} className="section">
      {s.heading && <h3 className="section-title">{s.heading}</h3>}
      {s.items.length > 0 && (
        <ul className="ingredients">
          {s.items.map((line, j) => (
            <li key={j}><span className="dash" aria-hidden="true" />{fractions(line)}</li>
          ))}
        </ul>
      )}
    </div>
  ));
}

function Steps({ items }) {
  return toSections(items).map((s, i) => (
    <div key={i} className="section">
      {s.heading && <h3 className="section-title">{s.heading}</h3>}
      <div className="steps">
        {s.items.map((line, j) => (
          <div key={j} className="step">
            <span className="num" aria-hidden="true">{String(j + 1).padStart(2, "0")}</span>
            <p>{fractions(line)}</p>
          </div>
        ))}
      </div>
    </div>
  ));
}

export default async function RecipePage({ params }) {
  const r = await getRecipe((await params).id);
  if (!r) notFound();
  const img = imageUrl(r.image);
  const facts = [
    ["Category", r.category],
    ["Time", r.cookTime],
    ["Yields", r.servings],
    ["Tag", r.tag],
  ].filter(([, v]) => v);

  return (
    <article>
      {img && (
        <div className="hero">
          <img className="fit-bg" src={img} alt="" aria-hidden="true" />
          <img className="fit-main" src={img} alt={r.title} />
        </div>
      )}
      <div className="page wide">
        <Link href="/" className="back"><BackIcon width={16} height={16} /> All recipes</Link>
        <h1 className="display">{r.title}</h1>

        {facts.length > 0 && (
          <dl className="facts">
            {facts.map(([k, v]) => (
              <div key={k}><dt>{k}</dt><dd>{fractions(v)}</dd></div>
            ))}
          </dl>
        )}

        <div className="columns">
          <section className="block">
            <h2 className="headline-md">Ingredients</h2>
            <Ingredients items={r.ingredients} />
          </section>

          <section className="block">
            <h2 className="headline-md">Preparation</h2>
            <Steps items={r.directions} />
            <Notes id={r._id} initial={r.notes ?? ""} />
          </section>
        </div>

        {r.sourceUrl && (
          <p className="source">
            Adapted from <a href={r.sourceUrl} target="_blank" rel="noreferrer">{r.sourceUrl}</a>
          </p>
        )}
        <Link href={`/recipes/${r._id}/edit`} className="btn outline">Edit recipe</Link>
      </div>
    </article>
  );
}
