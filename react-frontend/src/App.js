import './App.css';

function App() {
  return (
    <div className="App">

      <div className = "RecipeWindow">
        
      </div>

      <div className="Header">
        <input type = 'search'/>
        <select className ="category">
          <option value="null">-- SELECT --</option>
          <option value="Breakfast">Breakfast</option>
          <option value="Appetizers/Snacks">Appetizers/Snacks</option>
          <option value="Lunch">Lunch</option>
          <option value="Dinner">Dinner</option>
          <option value="Meat">Meat</option>
          <option value="Poultry">Poultry</option>
          <option value="Seafood">Seafood</option>
          <option value="Soup">Soup</option>
          <option value="SideDish">Side Dish</option>
          <option value="Lunch">Lunch</option>
          <option value="Pasta-Rice">Pasta and Rice</option>
          <option value="Bread">Bread</option>
          <option value="Dessert">Dessert</option>
        </select>
        <input type ='number' placeholder = 'Cook Time'/>minutes
      </div>

      <div className ="recipe-list">
        <div className = "recipe">
          <h1>Recipe Title</h1>
          <span class ='details'>Category | Cook Time | Serving Size</span>
        </div>
      </div>
    </div>
  );
}

export default App;
