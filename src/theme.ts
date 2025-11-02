import { createTheme } from "@mui/material/styles";

const theme = createTheme({
  palette: {
    primary: { main: "#1976d2" },
    secondary: { main: "#FF7043" },
    background: { default: "#f7f8fa" },
  },
  shape: { borderRadius: 12 },
  typography: {
    fontFamily: "Inter, Roboto, sans-serif",
    h5: { fontWeight: 600 },
    h6: { fontWeight: 500 },
    body1: { color: "#444" },
  },
  components: {
    MuiCard: { styleOverrides: { root: { borderRadius: 16, boxShadow: "0 4px 12px rgba(0,0,0,0.05)" } } },
    MuiButton: { styleOverrides: { root: { textTransform: "none", borderRadius: 10 } } },
  },
});

export default theme;
