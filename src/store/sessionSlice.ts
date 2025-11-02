import { createSlice, PayloadAction } from '@reduxjs/toolkit'

type PerRecipe = {
  currentStepIndex: number;
  isRunning: boolean;
  stepRemainingSec: number;
  overallRemainingSec: number;
  lastTickTs?: number;
}

type State = {
  activeRecipeId: string | null;
  byRecipeId: Record<string, PerRecipe>;
}

const initialState: State = {
  activeRecipeId: null,
  byRecipeId: {}
}

const slice = createSlice({
  name: 'session',
  initialState,
  reducers: {
    startSession(state, action: PayloadAction<{ recipeId: string; stepRemainingSec: number; overallRemainingSec: number }>) {
      const { recipeId, stepRemainingSec, overallRemainingSec } = action.payload
      state.activeRecipeId = recipeId
      state.byRecipeId[recipeId] = {
        currentStepIndex: 0,
        isRunning: true,
        stepRemainingSec,
        overallRemainingSec,
        lastTickTs: Date.now()
      }
    },
    pauseSession(state, action: PayloadAction<{ recipeId: string }>) {
      const s = state.byRecipeId[action.payload.recipeId]
      if (s) s.isRunning = false
    },
    resumeSession(state, action: PayloadAction<{ recipeId: string }>) {
      const s = state.byRecipeId[action.payload.recipeId]
      if (s) {
        s.isRunning = true
        s.lastTickTs = Date.now()
      }
    },
    stopCurrentStep(state, action: PayloadAction<{ recipeId: string }>) {
      // handled externally by logic in components; slice stores results
      const s = state.byRecipeId[action.payload.recipeId]
      if (s) {
        s.stepRemainingSec = 0
      }
    },
    tickSecond(state, action: PayloadAction<{ recipeId: string; deltaSec: number }>) {
      const s = state.byRecipeId[action.payload.recipeId]
      if (!s) return
      if (!s.isRunning) return
      s.stepRemainingSec = Math.max(0, s.stepRemainingSec - Math.floor(action.payload.deltaSec))
      s.overallRemainingSec = Math.max(0, s.overallRemainingSec - Math.floor(action.payload.deltaSec))
      s.lastTickTs = Date.now()
    },
    setCurrentStepIndex(state, action: PayloadAction<{ recipeId: string; index: number; stepRemainingSec: number }>) {
      const s = state.byRecipeId[action.payload.recipeId]
      if (!s) return
      s.currentStepIndex = action.payload.index
      s.stepRemainingSec = action.payload.stepRemainingSec
    },
    endSession(state, action: PayloadAction<{ recipeId: string }>) {
      delete state.byRecipeId[action.payload.recipeId]
      if (state.activeRecipeId === action.payload.recipeId) state.activeRecipeId = null
    }
  }
})

export const { startSession, pauseSession, resumeSession, stopCurrentStep, tickSecond, setCurrentStepIndex, endSession } = slice.actions
export default slice.reducer