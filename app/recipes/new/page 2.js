import RecipeForm from "@/components/RecipeForm";

export const metadata = { title: "Add recipe | Klingenberg Recipes" };

export default function NewRecipe() {
  return (
    <div className="page narrow">
      <h1 className="display">New recipe</h1>
      <p className="lede">Fill in what you have. Ingredients and directions take one line each.</p>
      <RecipeForm />
    </div>
  );
}
