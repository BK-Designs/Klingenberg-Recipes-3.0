import Link from "next/link";
import { notFound } from "next/navigation";
import { BackIcon } from "@/components/Icons";
import { getRecipe, imageUrl } from "@/lib/recipes";

export async function generateMetadata({ params }) {
  const r = await getRecipe((await params).id);
  return { title: r ? `${r.title} | Klingenberg Recipes` : "Recipe not found" };
}

// Lines starting with "#" are sub-headings (e.g. "# Sauce")
const isHeading = (line) => line.startsWith("#");
const headingText = (line) => line.replace(/^#+\s*/, "");

function Ingredients({ items }) {
  return (
    <ul className="ingredients">
      {items.map((line, i) =>
        isHeading(line) ? (
          <li key={i} className="sub">{headingText(line)}</li>
        ) : (
          <li key={i}><span className="dash" aria-hidden="true" />{line}</li>
        )
      )}
    </ul>
  );
}

function Steps({ items }) {
  let n = 0;
  return (
    <div className="steps">
      {items.map((line, i) =>
        isHeading(line) ? (
          <h3 key={i} className="sub">{headingText(line)}</h3>
        ) : (
          <div key={i} className="step">
            <span className="num" aria-hidden="true">{String(++n).padStart(2, "0")}</span>
            <p>{line}</p>
          </div>
        )
      )}
    </div>
  );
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
      {img && <img className="hero" src={img} alt={r.title} />}
      <div className="page wide">
        <Link href="/" className="back"><BackIcon width={16} height={16} /> All recipes</Link>
        <h1 className="display">{r.title}</h1>

        {facts.length > 0 && (
          <dl className="facts">
            {facts.map(([k, v]) => (
              <div key={k}><dt>{k}</dt><dd>{v}</dd></div>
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
