import { notFound } from "next/navigation";
import RecipeForm from "@/components/RecipeForm";
import { getRecipe } from "@/lib/recipes";

export const metadata = { title: "Edit recipe | Klingenberg Recipes" };

export default async function EditRecipe({ params }) {
  const recipe = await getRecipe((await params).id);
  if (!recipe) notFound();
  return (
    <div className="page narrow">
      <h1 className="display">{recipe.title}</h1>
      <p className="lede">Edit this recipe. Changes show up as soon as you save.</p>
      <RecipeForm recipe={recipe} />
    </div>
  );
}
