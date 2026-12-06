import { notFound } from "next/navigation";
import RecipeForm from "@/components/RecipeForm";
import { getRecipe, listCategories } from "@/lib/recipes";

export const metadata = { title: "Edit recipe | Klingenberg Recipes" };

export default async function EditRecipe({ params }) {
  const [recipe, categories] = await Promise.all([getRecipe((await params).id), listCategories()]);
  if (!recipe) notFound();
  return (
    <div className="page narrow">
      <h1 className="display">{recipe.title}</h1>
      <p className="lede">Edit this recipe. Changes show up as soon as you save.</p>
      <RecipeForm recipe={recipe} categories={categories} />
    </div>
  );
}
