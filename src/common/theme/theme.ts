import type { ThemeMode } from "@/app/app-slice.ts"
import { createTheme } from "@mui/material/styles"

export const getTheme = (themeMode: ThemeMode) => {
  return createTheme({
    palette: {
      mode: themeMode,
      primary: {
        main: "#10B981",
        dark: "#059669",
        light: "#34D399",
        contrastText: "#e5e3e3",
      },

      secondary: {
        main: "#8B5CF6",
        light: "#A78BFA",
        dark: "#390e81",
        contrastText: "#FFFFFF",
      },

      background: {
        default: themeMode === "light" ? "rgba(220,224,220,0.71)" : "rgb(37,49,75)",
        paper: themeMode === "light" ? "rgba(243,245,246,0.69)" : "rgba(86,123,133,0.15)",
      },

      text: {
        primary: themeMode === "light" ? "#1F2937" : "#F9FAFB",
        secondary: themeMode === "light" ? "#6B7280" : "#d1d2d5",
      },
    },

    shape: {
      borderRadius: 10,
    },
  })
}
