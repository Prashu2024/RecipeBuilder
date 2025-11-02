import React, { useEffect, useRef } from "react";
import { useSelector, useDispatch } from "react-redux";
import { RootState } from "../store";
import {
  Card,
  CardContent,
  Typography,
  Box,
  IconButton,
  CircularProgress,
  Chip,
} from "@mui/material";
import PlayArrowIcon from "@mui/icons-material/PlayArrow";
import PauseIcon from "@mui/icons-material/Pause";
import StopIcon from "@mui/icons-material/Stop";
import {
  pauseSession,
  resumeSession,
  stopCurrentStep,
  tickSecond,
} from "../store/sessionSlice";
import { useNavigate, useLocation } from "react-router-dom";
import { secondsToMMSS } from "../utils";

export default function MiniPlayer() {
  const session = useSelector((s: RootState) => s.session);
  const recipes = useSelector((s: RootState) => s.recipes.items);
  const dispatch = useDispatch();
  const nav = useNavigate();
  const loc = useLocation();

  const activeId = session.activeRecipeId;
  if (!activeId) return null;
  // Hide if route is /cook/:activeId
  if (loc.pathname === `/cook/${activeId}`) return null;

  const st = session.byRecipeId[activeId];
  if (!st) return null;
  const recipe = recipes.find((r) => r.id === activeId);
  if (!recipe) return null;
  const step = recipe.steps[st.currentStepIndex];


  const progressPercent = Math.round(
    ((recipe.steps[st.currentStepIndex].durationMinutes * 60 -
      st.stepRemainingSec) /
      (recipe.steps[st.currentStepIndex].durationMinutes * 60)) *
      100
  );

  return (
    <Card
      sx={{
        position: "fixed",
        right: 24,
        bottom: 24,
        width: 340,
        color: "#fff",
        background: "linear-gradient(135deg, #1976d2, #64b5f6)",
        boxShadow: "0 6px 24px rgba(0,0,0,0.25)",
        borderRadius: 4,
        zIndex: 1300,
      }}
    >
      <CardContent sx={{ display: "flex", alignItems: "center", gap: 2 }}>
        <Box sx={{ position: "relative" }}>
          <CircularProgress
            variant="determinate"
            value={progressPercent || 0}
            size={50}
            sx={{ color: "white" }}
          />
          <Box
            sx={{
              position: "absolute",
              top: 12,
              left: 12,
              fontSize: "0.75rem",
            }}
          >
            {st.currentStepIndex + 1}/{recipe.steps.length}
          </Box>
        </Box>

        <Box sx={{ flex: 1 }}>
          <Typography variant="subtitle2" sx={{ fontWeight: 600 }}>
            {recipe.title}
          </Typography>
          <Typography variant="body2">
            {/* Step {st.currentStepIndex + 1} · {secondsToMMSS(st.stepRemainingSec)} */}
            {`Step ${st.currentStepIndex + 1} · ${secondsToMMSS(
              st.stepRemainingSec
            )}`}
          </Typography>
        </Box>

        <IconButton
          sx={{ color: "#fff" }}
          onClick={() => nav(`/cook/${recipe.id}`)}
        >
          <Typography variant="button">Open</Typography>
        </IconButton>

        {st.isRunning ? (
          <IconButton
            sx={{ color: "#fff" }}
            onClick={() => dispatch(pauseSession({ recipeId: recipe.id }))}
          >
            <PauseIcon />
          </IconButton>
        ) : (
          <IconButton
            sx={{ color: "#fff" }}
            onClick={() => dispatch(resumeSession({ recipeId: recipe.id }))}
          >
            <PlayArrowIcon />
          </IconButton>
        )}
        <IconButton
          sx={{ color: "#fff" }}
          onClick={() => dispatch(stopCurrentStep({ recipeId: recipe.id }))}
        >
          <StopIcon />
        </IconButton>
      </CardContent>
    </Card>
  );
}
