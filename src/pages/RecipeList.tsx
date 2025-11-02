import React, { useMemo, useState } from 'react'
import { useSelector, useDispatch } from 'react-redux'
import { RootState } from '../store'
import { Card, CardContent, Typography, Grid, Chip, IconButton, TextField, Select, MenuItem, FormControl, InputLabel, Button, Stack, Box, Fade, Tooltip, } from '@mui/material'
import StarIcon from '@mui/icons-material/Star'
import StarBorderIcon from '@mui/icons-material/StarBorder'
import AccessTimeIcon from "@mui/icons-material/AccessTime";
import RestaurantMenuIcon from "@mui/icons-material/RestaurantMenu";
import { Link } from 'react-router-dom'
import { toggleFavorite, deleteRecipe } from '../store/recipesSlice'
import { Recipe } from '../types'
import { secondsToMMSS } from '../utils'

export default function RecipeList() {
  const recipes = useSelector((s: RootState) => s.recipes.items)
  const dispatch = useDispatch()
  const [filter, setFilter] = useState<string[]>([])
  const [sort, setSort] = useState<'asc'|'desc'>('asc')

  const filtered = useMemo(() => {
    let items = [...recipes]
    if (filter.length) items = items.filter(r => filter.includes(r.difficulty))
    items.sort((a,b) => {
      const ta = a.steps.reduce((s,x)=>s + x.durationMinutes,0)
      const tb = b.steps.reduce((s,x)=>s + x.durationMinutes,0)
      return sort === 'asc' ? ta - tb : tb - ta
    })
    return items
  }, [recipes, filter, sort])

  return (
    <Fade in timeout={600}>
      <Box>
        {/* Filter + Sort Toolbar */}
        <Stack
          direction={{ xs: "column", sm: "row" }}
          spacing={2}
          sx={{
            mb: 3,
            alignItems: { xs: "stretch", sm: "center" },
            justifyContent: "space-between",
          }}
        >
          <Stack direction="row" spacing={2} flexWrap="wrap">
            <FormControl size="small" sx={{ minWidth: 160 }}>
              <InputLabel>Sort by total time</InputLabel>
              <Select
                value={sort}
                label="Sort by total time"
                onChange={(e) => setSort(e.target.value as any)}
              >
                <MenuItem value="asc">Ascending</MenuItem>
                <MenuItem value="desc">Descending</MenuItem>
              </Select>
            </FormControl>

            <FormControl size="small" sx={{ minWidth: 240 }}>
              <InputLabel>Filter difficulty</InputLabel>
              <Select
                multiple
                value={filter}
                label="Filter difficulty"
                onChange={(e) =>
                  setFilter(
                    typeof e.target.value === "string"
                      ? e.target.value.split(",")
                      : (e.target.value as string[])
                  )
                }
              >
                <MenuItem value="Easy">Easy</MenuItem>
                <MenuItem value="Medium">Medium</MenuItem>
                <MenuItem value="Hard">Hard</MenuItem>
              </Select>
            </FormControl>
          </Stack>

          <Button
            variant="contained"
            startIcon={<RestaurantMenuIcon />}
            component={Link}
            to="/create"
            sx={{ borderRadius: 2, px: 3 }}
          >
            Create Recipe
          </Button>
        </Stack>

        {/* Recipes Grid */}
        {filtered.length === 0 ? (
          <Box
            sx={{
              textAlign: "center",
              py: 8,
              color: "text.secondary",
            }}
          >
            <Typography variant="h6">No recipes found</Typography>
            <Typography variant="body2">
              Try changing filters or create a new recipe.
            </Typography>
          </Box>
        ) : (
          <Grid container spacing={3}>
            {filtered.map((r: Recipe) => {
              const totalMinutes = r.steps.reduce(
                (s, x) => s + x.durationMinutes,
                0
              );

              return (
                <Grid item xs={12} sm={6} md={4} key={r.id}>
                  <Card
                    sx={{
                      height: "100%",
                      transition: "0.3s",
                      borderRadius: 3,
                      boxShadow: "0 3px 10px rgba(0,0,0,0.08)",
                      "&:hover": {
                        transform: "translateY(-4px)",
                        boxShadow: "0 8px 20px rgba(0,0,0,0.12)",
                      },
                    }}
                  >
                    <CardContent>
                      <Stack
                        direction="row"
                        justifyContent="space-between"
                        alignItems="flex-start"
                      >
                        <Box sx={{ flex: 1 }}>
                          <Typography
                            variant="h6"
                            component={Link}
                            to={`/cook/${r.id}`}
                            sx={{
                              textDecoration: "none",
                              color: "primary.main",
                              fontWeight: 600,
                              "&:hover": { textDecoration: "underline" },
                            }}
                          >
                            {r.title}
                          </Typography>

                          <Stack direction="row" spacing={1} sx={{ mt: 1 }}>
                            <Chip
                              label={r.difficulty}
                              color={
                                r.difficulty === "Easy"
                                  ? "success"
                                  : r.difficulty === "Medium"
                                  ? "warning"
                                  : "error"
                              }
                              size="small"
                            />
                            <Chip
                              icon={<AccessTimeIcon fontSize="small" />}
                              label={`${totalMinutes} min`}
                              size="small"
                            />
                          </Stack>
                        </Box>

                        <Box>
                          <Tooltip title="Favorite">
                            <IconButton
                              onClick={() => dispatch(toggleFavorite(r.id))}
                              sx={{
                                color: r.isFavorite ? "warning.main" : "grey.500",
                              }}
                            >
                              {r.isFavorite ? <StarIcon /> : <StarBorderIcon />}
                            </IconButton>
                          </Tooltip>
                        </Box>
                      </Stack>

                      <Stack
                        direction="row"
                        justifyContent="space-between"
                        alignItems="center"
                        sx={{ mt: 2 }}
                      >
                        <Typography
                          variant="body2"
                          color="text.secondary"
                          sx={{ flex: 1 }}
                        >
                          {r.steps.length} steps · {r.ingredients.length} ingredients
                        </Typography>

                        <Button
                          variant="outlined"
                          component={Link}
                          to={`/cook/${r.id}`}
                          sx={{
                            textTransform: "none",
                            borderRadius: 2,
                            px: 2,
                            py: 0.5,
                          }}
                        >
                          Cook
                        </Button>
                      </Stack>
                    </CardContent>
                  </Card>
                </Grid>
              );
            })}
          </Grid>
        )}
      </Box>
    </Fade>
  );

}