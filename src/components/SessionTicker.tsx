// components/SessionTicker.tsx
import React, { useEffect, useRef } from 'react'
import { useSelector, useDispatch } from 'react-redux'
import { RootState } from '../store'
import { tickSecond } from '../store/sessionSlice'

export default function SessionTicker() {
  const dispatch = useDispatch()
  const session = useSelector((s: RootState) => s.session)
  const lastTsRef = useRef<number>(Date.now())
  const intervalRef = useRef<number | null>(null)

  useEffect(() => {
    // Clear any previous interval
    if (intervalRef.current) {
      window.clearInterval(intervalRef.current)
      intervalRef.current = null
    }

    const activeId = session.activeRecipeId
    if (!activeId) {
      // no active session — nothing to tick
      return
    }

    const stateForActive = session.byRecipeId[activeId]
    if (!stateForActive || !stateForActive.isRunning) {
      // active session exists but not running -> no ticking
      return
    }

    // start a drift-tolerant interval which dispatches variable delta (in seconds)
    lastTsRef.current = Date.now()
    const id = window.setInterval(() => {
      const now = Date.now()
      const deltaMs = now - lastTsRef.current
      lastTsRef.current = now
      // compute deltaSec as whole seconds (at least 1)
      const deltaSec = Math.max(1, Math.floor(deltaMs / 1000))
      dispatch(tickSecond({ recipeId: activeId, deltaSec }))
    }, 1000)

    intervalRef.current = id as any

    return () => {
      if (intervalRef.current) {
        window.clearInterval(intervalRef.current)
        intervalRef.current = null
      }
    }
  // Intentionally depend on keys that should restart/stop the ticker:
  // - activeRecipeId (when session changes)
  // - the isRunning flag for the active recipe (so ticker stops/starts)
  // and `session.byRecipeId` reference is OK because we look up specific entries above.
  }, [session.activeRecipeId, session.byRecipeId, dispatch])

  return null
}
