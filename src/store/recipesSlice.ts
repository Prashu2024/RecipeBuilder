import { createSlice, PayloadAction } from '@reduxjs/toolkit'
import { Recipe } from '../types'
const LS_KEY = 'recipes:v1'

function safeLoad(): Recipe[] {
  try {
    const raw = localStorage.getItem(LS_KEY)
    if (!raw) return []
    const parsed = JSON.parse(raw)
    if (!Array.isArray(parsed)) return []
    return parsed
  } catch (e) {
    console.warn('Failed to load recipes', e)
    return []
  }
}

function save(recipes: Recipe[]) {
  try {
    localStorage.setItem(LS_KEY, JSON.stringify(recipes))
  } catch (e) { console.warn('save failed', e) }
}

const initialState: { items: Recipe[] } = { items: safeLoad() }

const slice = createSlice({
  name: 'recipes',
  initialState,
  reducers: {
    addRecipe(state, action: PayloadAction<Recipe>) {
      state.items.push(action.payload)
      save(state.items)
    },
    updateRecipe(state, action: PayloadAction<Recipe>) {
      const idx = state.items.findIndex(r => r.id === action.payload.id)
      if (idx >= 0) state.items[idx] = action.payload
      save(state.items)
    },
    deleteRecipe(state, action: PayloadAction<string>) {
      state.items = state.items.filter(r => r.id !== action.payload)
      save(state.items)
    },
    toggleFavorite(state, action: PayloadAction<string>) {
      const r = state.items.find(x => x.id === action.payload)
      if (r) r.isFavorite = !r.isFavorite
      save(state.items)
    },
    replaceAll(state, action: PayloadAction<Recipe[]>) {
      state.items = action.payload
      save(state.items)
    }
  }
})

export const { addRecipe, updateRecipe, deleteRecipe, toggleFavorite, replaceAll } = slice.actions
export default slice.reducer