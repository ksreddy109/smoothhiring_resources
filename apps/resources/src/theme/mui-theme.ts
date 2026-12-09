import { createTheme, responsiveFontSizes } from "@mui/material/styles";

/** Aligns with smoothhiring.com marketing (theme.json): green primary, Mulish, light surfaces. */
export const muiTheme = responsiveFontSizes(
  createTheme({
    palette: {
      primary: { main: "#74C05A", dark: "#5a9f4a", light: "#8fd078", contrastText: "#ffffff" },
      secondary: { main: "#238CB9", dark: "#1a6d92", light: "#4ba3cc", contrastText: "#ffffff" },
      success: { main: "#74C05A", dark: "#5a9f4a", contrastText: "#ffffff" },
      text: {
        primary: "#222222",
        secondary: "#4F4F4F",
      },
      divider: "#e4e7ec",
      background: {
        default: "#ffffff",
        paper: "#ffffff",
      },
      grey: {
        50: "#f6f6f6",
        100: "#f2f4f7",
        200: "#e4e7ec",
      },
    },
    shape: {
      borderRadius: 10,
    },
    typography: {
      fontFamily: 'var(--font-mulish), "Mulish", system-ui, sans-serif',
      fontSize: 15,
      h1: {
        fontSize: "clamp(2.25rem, 4.5vw, 3rem)",
        fontWeight: 600,
        letterSpacing: "-0.03em",
        lineHeight: 1.12,
      },
      h2: {
        fontSize: "clamp(1.75rem, 3vw, 2.25rem)",
        fontWeight: 600,
        letterSpacing: "-0.02em",
        lineHeight: 1.2,
      },
      h3: { fontSize: "1.5rem", fontWeight: 600, letterSpacing: "-0.01em" },
      h4: { fontSize: "1.25rem", fontWeight: 600 },
      h5: { fontSize: "1.0625rem", fontWeight: 600 },
      h6: { fontSize: "1rem", fontWeight: 600 },
      body1: { fontSize: "1rem", fontWeight: 400, lineHeight: 1.7 },
      body2: { fontSize: "0.9375rem", fontWeight: 400, lineHeight: 1.65 },
      subtitle1: { fontSize: "1.0625rem", fontWeight: 600, lineHeight: 1.45 },
      subtitle2: { fontSize: "0.9375rem", fontWeight: 600 },
      overline: {
        fontSize: "0.75rem",
        fontWeight: 600,
        letterSpacing: "0.06em",
        textTransform: "uppercase",
        lineHeight: 1.4,
      },
      button: { fontSize: "0.9375rem", fontWeight: 600 },
    },
    components: {
      MuiCssBaseline: {
        styleOverrides: {
          body: {
            WebkitFontSmoothing: "antialiased",
            MozOsxFontSmoothing: "grayscale",
          },
          strong: { fontWeight: 600 },
          b: { fontWeight: 600 },
        },
      },
      MuiPaper: {
        defaultProps: { elevation: 0 },
        styleOverrides: {
          root: { backgroundImage: "none" },
          outlined: {
            borderRadius: 12,
            borderColor: "#e4e7ec",
            boxShadow: "0 1px 2px rgba(16, 24, 40, 0.04)",
          },
        },
      },
      MuiButton: {
        defaultProps: { disableElevation: true },
        styleOverrides: {
          root: ({ theme }) => ({
            textTransform: "none",
            borderRadius: 10,
            fontWeight: 600,
            paddingLeft: 18,
            paddingRight: 18,
            [theme.breakpoints.up("sm")]: {
              paddingLeft: 22,
              paddingRight: 22,
            },
          }),
          sizeMedium: ({ theme }) => ({
            [theme.breakpoints.down("sm")]: {
              minHeight: 40,
              height: 40,
              maxHeight: 40,
              padding: "8px 16px",
              fontSize: "0.9375rem",
              lineHeight: 1.25,
            },
          }),
          containedPrimary: {
            "&:hover": { backgroundColor: "#5a9f4a" },
          },
          containedSuccess: {
            color: "#ffffff",
            "&:hover": { backgroundColor: "#5a9f4a" },
          },
          outlined: {
            borderColor: "#d0d5dd",
            "&:hover": {
              borderColor: "#74C05A",
              backgroundColor: "rgba(116, 192, 90, 0.06)",
            },
          },
        },
      },
      MuiChip: {
        styleOverrides: {
          root: { fontWeight: 600 },
          outlined: {
            borderColor: "#d0d5dd",
            backgroundColor: "#ffffff",
          },
        },
      },
      MuiTextField: {
        defaultProps: { size: "small", fullWidth: true },
        styleOverrides: {
          root: {
            "& .MuiOutlinedInput-root": {
              borderRadius: 10,
              backgroundColor: "#ffffff",
            },
          },
        },
      },
      MuiLink: {
        styleOverrides: {
          root: {
            color: "#5a9f4a",
            "&:hover": { color: "#457336" },
          },
        },
      },
    },
  }),
);
