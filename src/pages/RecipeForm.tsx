import React, { useState } from "react";
import {
  Box,
  Button,
  TextField,
  Typography,
  MenuItem,
  Stack,
  Paper,
  IconButton,
  Snackbar,
  Alert,
  Divider,
  Chip,
} from "@mui/material";
import { Add, Delete, ArrowUpward, ArrowDownward } from "@mui/icons-material";
import { useDispatch } from "react-redux";
import { addRecipe } from "../store/recipesSlice";
import { Ingredient, RecipeStep, Recipe } from "../types";
import { v4 as uuidv4 } from "uuid";
import dayjs from "dayjs";
import { useNavigate } from "react-router-dom";

export default function RecipeForm() {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const [title, setTitle] = useState("");
  const [difficulty, setDifficulty] = useState<"Easy" | "Medium" | "Hard">("Easy");
  const [ingredients, setIngredients] = useState<Ingredient[]>([]);
  const [steps, setSteps] = useState<RecipeStep[]>([]);
  const [snackbar, setSnackbar] = useState<string | null>(null);

  // Derived fields
  const totalTimeMinutes = steps.reduce((sum, s) => sum + (s.durationMinutes || 0), 0);
  const complexityBase = { Easy: 1, Medium: 2, Hard: 3 };
  const complexityScore = complexityBase[difficulty] * steps.length;

  const addIngredient = () => {
    setIngredients([
      ...ingredients,
      { id: uuidv4(), name: "", quantity: 1, unit: "g" },
    ]);
  };

  const removeIngredient = (id: string) => {
    setIngredients(ingredients.filter((ing) => ing.id !== id));
  };

  const updateIngredient = (id: string, field: keyof Ingredient, value: any) => {
    setIngredients(
      ingredients.map((ing) => (ing.id === id ? { ...ing, [field]: value } : ing))
    );
  };

  const addStep = () => {
    setSteps([
      ...steps,
      {
        id: uuidv4(),
        description: "",
        type: "instruction",
        durationMinutes: 1,
        ingredientIds: [],
      },
    ]);
  };

  const removeStep = (id: string) => {
    setSteps(steps.filter((s) => s.id !== id));
  };

  const moveStep = (index: number, dir: "up" | "down") => {
    const newSteps = [...steps];
    const target = dir === "up" ? index - 1 : index + 1;
    if (target < 0 || target >= newSteps.length) return;
    [newSteps[index], newSteps[target]] = [newSteps[target], newSteps[index]];
    setSteps(newSteps);
  };

  const updateStep = (id: string, field: keyof RecipeStep, value: any) => {
    setSteps(steps.map((s) => (s.id === id ? { ...s, [field]: value } : s)));
  };

  const handleSave = () => {
    if (title.trim().length < 3) {
      setSnackbar("Title must be at least 3 characters.");
      return;
    }
    if (ingredients.length < 1 || steps.length < 1) {
      setSnackbar("At least one ingredient and one step required.");
      return;
    }

    for (const s of steps) {
      if (s.durationMinutes <= 0) {
        setSnackbar("Step duration must be greater than 0.");
        return;
      }
      if (s.type === "cooking" && !s.cookingSettings) {
        setSnackbar("Cooking step must have temperature and speed.");
        return;
      }
      if (s.type === "instruction" && (!s.ingredientIds || s.ingredientIds.length < 1)) {
        setSnackbar("Instruction step must reference ≥1 ingredient.");
        return;
      }
    }

    const recipe: Recipe = {
      id: uuidv4(),
      title,
      difficulty,
      ingredients,
      steps,
      createdAt: dayjs().toISOString(),
      updatedAt: dayjs().toISOString(),
    };

    dispatch(addRecipe(recipe));
    setSnackbar("Recipe saved successfully!");
    setTimeout(() => navigate("/recipes"), 1000);
  };

  return (
    <Box>
      <Typography variant="h5" gutterBottom>
        Create Recipe
      </Typography>

      <Paper sx={{ p: 3, mb: 3 }}>
        <Stack spacing={2}>
          <TextField
            label="Title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            fullWidth
            required
          />

          <TextField
            select
            label="Difficulty"
            value={difficulty}
            onChange={(e) => setDifficulty(e.target.value as any)}
            fullWidth
          >
            <MenuItem value="Easy">Easy</MenuItem>
            <MenuItem value="Medium">Medium</MenuItem>
            <MenuItem value="Hard">Hard</MenuItem>
          </TextField>

          <Divider>
            <Chip label="Ingredients" />
          </Divider>

          {ingredients.map((ing) => (
            <Paper
              key={ing.id}
              sx={{
                p: 2,
                mb: 1,
                background: "#fafafa",
                borderLeft: "4px solid #1976d2",
              }}
            >
              <Stack direction="row" spacing={2} alignItems="center">
                <TextField
                  label="Name"
                  value={ing.name}
                  onChange={(e) => updateIngredient(ing.id, "name", e.target.value)}
                />
                <TextField
                  label="Quantity"
                  type="number"
                  value={ing.quantity}
                  onChange={(e) =>
                    updateIngredient(ing.id, "quantity", Number(e.target.value))
                  }
                />
                <TextField
                  label="Unit"
                  value={ing.unit}
                  onChange={(e) => updateIngredient(ing.id, "unit", e.target.value)}
                />
                <IconButton color="error" onClick={() => removeIngredient(ing.id)}>
                  <Delete />
                </IconButton>
              </Stack>
            </Paper>
          ))}
          <Button variant="outlined" startIcon={<Add />} onClick={addIngredient}>
            Add Ingredient
          </Button>

          <Divider sx={{ my: 2 }}>
            <Chip label="Steps" />
          </Divider>

          {steps.map((s, idx) => (
            <Paper
              key={s.id}
              sx={{
                p: 2,
                mb: 1,
                borderLeft: "4px solid #1565c0",
                background: "#f9f9f9",
              }}
            >
              <Stack spacing={2}>
                <Stack direction="row" justifyContent="space-between" alignItems="center">
                  <Typography variant="subtitle1">
                    Step {idx + 1}
                  </Typography>
                  <Stack direction="row" spacing={1}>
                    <IconButton onClick={() => moveStep(idx, "up")} disabled={idx === 0}>
                      <ArrowUpward fontSize="small" />
                    </IconButton>
                    <IconButton
                      onClick={() => moveStep(idx, "down")}
                      disabled={idx === steps.length - 1}
                    >
                      <ArrowDownward fontSize="small" />
                    </IconButton>
                    <IconButton color="error" onClick={() => removeStep(s.id)}>
                      <Delete />
                    </IconButton>
                  </Stack>
                </Stack>

                <TextField
                  label="Description"
                  value={s.description}
                  onChange={(e) => updateStep(s.id, "description", e.target.value)}
                  fullWidth
                />

                <TextField
                  select
                  label="Type"
                  value={s.type}
                  onChange={(e) => {
                    const val = e.target.value as "instruction" | "cooking";
                    updateStep(s.id, "type", val);
                    if (val === "cooking") {
                      updateStep(s.id, "ingredientIds", undefined);
                      updateStep(s.id, "cookingSettings", { temperature: 100, speed: 1 });
                    } else {
                      updateStep(s.id, "cookingSettings", undefined);
                      updateStep(s.id, "ingredientIds", []);
                    }
                  }}
                >
                  <MenuItem value="instruction">Instruction</MenuItem>
                  <MenuItem value="cooking">Cooking</MenuItem>
                </TextField>

                <TextField
                  label="Duration (minutes)"
                  type="number"
                  value={s.durationMinutes}
                  onChange={(e) =>
                    updateStep(s.id, "durationMinutes", Number(e.target.value))
                  }
                />

                {s.type === "cooking" && s.cookingSettings && (
                  <Stack direction="row" spacing={2}>
                    <TextField
                      label="Temperature (40–200)"
                      type="number"
                      value={s.cookingSettings.temperature}
                      onChange={(e) =>
                        updateStep(s.id, "cookingSettings", {
                          ...s.cookingSettings!,
                          temperature: Number(e.target.value),
                        })
                      }
                    />
                    <TextField
                      label="Speed (1–5)"
                      type="number"
                      value={s.cookingSettings.speed}
                      onChange={(e) =>
                        updateStep(s.id, "cookingSettings", {
                          ...s.cookingSettings!,
                          speed: Number(e.target.value),
                        })
                      }
                    />
                  </Stack>
                )}

                {s.type === "instruction" && (
                  <TextField
                    select
                    label="Ingredients used"
                    SelectProps={{ multiple: true }}
                    value={s.ingredientIds || []}
                    onChange={(e) =>
                      updateStep(
                        s.id,
                        "ingredientIds",
                        typeof e.target.value === "string"
                          ? e.target.value.split(",")
                          : e.target.value
                      )
                    }
                  >
                    {ingredients.map((ing) => (
                      <MenuItem key={ing.id} value={ing.id}>
                        {ing.name || "Unnamed Ingredient"}
                      </MenuItem>
                    ))}
                  </TextField>
                )}
              </Stack>
            </Paper>
          ))}

          <Button variant="outlined" startIcon={<Add />} onClick={addStep}>
            Add Step
          </Button>

          <Divider sx={{ my: 2 }}>
            <Chip label="Summary" />
          </Divider>

          <Typography variant="body2">
            Total Ingredients: <strong>{ingredients.length}</strong>
          </Typography>
          <Typography variant="body2">
            Total Time: <strong>{totalTimeMinutes} min</strong>
          </Typography>
          <Typography variant="body2">
            Complexity Score: <strong>{complexityScore}</strong>
          </Typography>

          <Button
            variant="contained"
            sx={{ mt: 2 }}
            size="large"
            onClick={handleSave}
          >
            Save Recipe
          </Button>
        </Stack>
      </Paper>

      <Snackbar
        open={!!snackbar}
        autoHideDuration={3000}
        onClose={() => setSnackbar(null)}
        anchorOrigin={{ vertical: "bottom", horizontal: "center" }}
      >
        <Alert severity={snackbar?.includes("success") ? "success" : "warning"}>
          {snackbar}
        </Alert>
      </Snackbar>
    </Box>
  );
}
