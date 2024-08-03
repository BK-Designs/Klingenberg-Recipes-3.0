import './App.css';
import * as React from 'react';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import TextField from '@mui/material/TextField';
import Select from '@mui/material/Select';
import InputLabel from '@mui/material/InputLabel';
import MenuItem from '@mui/material/MenuItem';
import FormControl from '@mui/material/FormControl';

function BasicSelect() {
  const [age, setAge] = React.useState('');

  const handleChange = (event) => {
    setAge(event.target.value);
  };
}

function App() {
  return (
    <div className="App">

      <div className = "RecipeWindow">
        
      </div>

      <div className="Header">
        {/* Search checkes Recipe names & tags */}
        <TextField id="standard-basic" label="Recipe Name or Tag" variant="standard" />
        <Box sx={{ minWidth: 120 }}>
      <FormControl fullWidth>
        <InputLabel id="demo-simple-select-label">Age</InputLabel>
        <Select
          labelId="demo-simple-select-label"
          id="demo-simple-select"
          value={age}
          label="Age"
          onChange={handleChange}
        >
          <MenuItem value={10}>Ten</MenuItem>
          <MenuItem value={20}>Twenty</MenuItem>
          <MenuItem value={30}>Thirty</MenuItem>
        </Select>
      </FormControl>
    </Box>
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
