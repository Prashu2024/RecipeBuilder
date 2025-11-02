import React, { useEffect, useRef, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { useSelector, useDispatch } from 'react-redux'
import { RootState } from '../store'
import { Typography, Paper, Stack, Button, Chip, CircularProgress, LinearProgress, Box } from '@mui/material'
import { startSession, pauseSession, resumeSession, stopCurrentStep, tickSecond, setCurrentStepIndex, endSession } from '../store/sessionSlice'
import { secondsToMMSS } from '../utils'

export default function CookPage() {
  const { id } = useParams<{ id: string }>()
  const recipes = useSelector((s: RootState) => s.recipes.items)
  const session = useSelector((s: RootState) => s.session)
  const dispatch = useDispatch()
  const navigate = useNavigate()
  const [localTickEnabled, setLocalTickEnabled] = useState(false)
  const tickRef = useRef<number| null>(null)
  const lastTsRef = useRef<number>(Date.now())

  const recipe = recipes.find(r => r.id === id);

  useEffect(()=> {
    return () => {
      // cleanup interval
      if (tickRef.current) { window.clearInterval(tickRef.current as any); tickRef.current = null }
    }
  },[])

  // if (!recipe) return <Typography>Recipe not found</Typography>

  const sessionState = id ? session.byRecipeId[id] : undefined

  const totalDurationSec = recipe.steps.reduce((s,x)=> s + x.durationMinutes*60, 0)

  function start() {
    if (session.activeRecipeId && session.activeRecipeId !== id) {
      alert('Another session is active. Stop it first.')
      return
    }
    const firstStepSec = recipe.steps[0].durationMinutes * 60
    const overall = totalDurationSec
    dispatch(startSession({ recipeId: recipe.id, stepRemainingSec: firstStepSec, overallRemainingSec: overall }))
    setLocalTickEnabled(true)
  }

  function pause() {
    if (!sessionState) return
    dispatch(pauseSession({ recipeId: recipe.id }))
  }
  function resume() {
    if (!sessionState) return
    dispatch(resumeSession({ recipeId: recipe.id }))
  }

  function stopStep() {
    if (!sessionState) return
    // STOP ends current step immediately: if not final -> auto advance & start next; if final -> end session
    const curIndex = sessionState.currentStepIndex
    if (curIndex >= recipe.steps.length - 1) {
      // final step -> end
      dispatch(endSession({ recipeId: recipe.id }))
      alert('Step ended')
      return
    }
    // move to next
    const next = curIndex + 1
    const nextStepSec = recipe.steps[next].durationMinutes * 60
    dispatch(setCurrentStepIndex({ recipeId: recipe.id, index: next, stepRemainingSec: nextStepSec }))
    // ensure running
  }

  // Auto-advance when stepRemainingSec reaches 0
  useEffect(()=> {
    if (!sessionState) return
    if (sessionState.stepRemainingSec <= 0) {
      const cur = sessionState.currentStepIndex
      if (cur >= recipe.steps.length - 1) {
        // finished
        dispatch(endSession({ recipeId: recipe.id }))
        return
      } else {
        const next = cur + 1
        const nextStepSec = recipe.steps[next].durationMinutes * 60
        dispatch(setCurrentStepIndex({ recipeId: recipe.id, index: next, stepRemainingSec: nextStepSec }))
      }
    }
  }, [sessionState?.stepRemainingSec])

  // drift-safe interval management
  // useEffect(()=> {
  //   if (!sessionState || !sessionState.isRunning) {
  //     // don't run interval if not running
  //     return
  //   }
  //   // set up interval
  //   lastTsRef.current = Date.now()
  //   const idt = window.setInterval(()=> {
  //     const now = Date.now()
  //     const deltaMs = now - lastTsRef.current
  //     lastTsRef.current = now
  //     const deltaSec = Math.floor(deltaMs / 1000) || 1
  //     dispatch(tickSecond({ recipeId: recipe.id, deltaSec }))
  //   }, 1000)
  //   tickRef.current = idt as any
  //   return () => { window.clearInterval(idt); tickRef.current = null }
  // }, [sessionState?.isRunning, sessionState?.stepRemainingSec])

  const curIndex = sessionState?.currentStepIndex ?? 0
  const curStep = recipe.steps[curIndex]
  const stepDurationSec = curStep.durationMinutes * 60
  const stepElapsedSec = Math.max(0, stepDurationSec - (sessionState?.stepRemainingSec ?? stepDurationSec))
  const stepProgressPercent = Math.round((stepElapsedSec / stepDurationSec) * 100) || 0
  const overallElapsedSec = totalDurationSec - (sessionState?.overallRemainingSec ?? totalDurationSec)
  const overallPercent = Math.round((overallElapsedSec / totalDurationSec) * 100) || 0

  return (
    <Paper sx={{ p:2 }}>
      <Stack spacing={2}>
        <Stack direction="row" justifyContent="space-between" alignItems="center">
          <div>
            <Typography variant="h5">{recipe.title}</Typography>
            <Stack direction="row" spacing={1} sx={{ mt:1 }}>
              <Chip label={recipe.difficulty} />
              <Chip label={`${Math.round(totalDurationSec/60)} min total`} />
            </Stack>
          </div>
          <div>
            {!sessionState && <Button variant="contained" onClick={start}>Start Session</Button>}
            {sessionState && sessionState.isRunning && <Button variant="contained" onClick={pause}>Pause</Button>}
            {sessionState && !sessionState.isRunning && <Button variant="contained" onClick={resume}>Resume</Button>}
            {sessionState && <Button variant="outlined" color="error" onClick={stopStep} sx={{ ml: 1 }}>STOP</Button>}
          </div>
        </Stack>

        <Paper sx={{ p:2 }}>
          <Typography variant="subtitle1">Step {curIndex+1} of {recipe.steps.length}</Typography>
          <Typography sx={{ mt:1 }}>{curStep.description}</Typography>
          <Box sx={{ display: 'flex', alignItems: 'center', gap:2, mt:2 }}>
            <CircularProgress variant="determinate" value={stepProgressPercent} />
            <div>
              <Typography>{secondsToMMSS(sessionState?.stepRemainingSec ?? stepDurationSec)}</Typography>
              <Typography variant="caption">Per-step progress</Typography>
            </div>
          </Box>

          <Stack direction="row" spacing={1} sx={{ mt:2, flexWrap: 'wrap' }}>
            {curStep.type === 'cooking' ? (
              <Chip label={`Temp: ${curStep.cookingSettings?.temperature}°C · Speed: ${curStep.cookingSettings?.speed}`} />
            ) : (
              (curStep.ingredientIds || []).map(id=> {
                const ing = recipe.ingredients.find(i=>i.id===id)
                return <Chip key={id} label={ing ? ing.name : 'Unknown'} />
              })
            )}
          </Stack>
        </Paper>

        <div>
          <Typography>Timeline</Typography>
          <LinearProgress variant="determinate" value={overallPercent} sx={{ height: 10, borderRadius: 2, mt:1 }} />
          <Typography variant="body2">Overall remaining: {secondsToMMSS(sessionState?.overallRemainingSec ?? totalDurationSec)} · {overallPercent}%</Typography>
        </div>
      </Stack>
    </Paper>
  )
}