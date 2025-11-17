// src/App.jsx
import React from "react";
import { ThemeProvider, createTheme } from "@mui/material/styles";
import CssBaseline from "@mui/material/CssBaseline";
import CompaniesPage from "./pages/CompaniesPage";


const theme = createTheme({
  palette: {
    mode: "light",
    primary: {
      main: "#0f62fe", 
    },
    background: {
      default: "#f4f6f8",
      paper: "#ffffff"
    },
  },
  typography: {
    fontFamily: '"Inter", "Roboto", "Helvetica", "Arial", sans-serif',
    fontSize: 14,
    h5: {
      fontWeight: 700,
      fontSize: 22
    },
    body1: {
      fontSize: 14
    }
  },
  components: {
    MuiPaper: {
      styleOverrides: {
        root: {
          borderRadius: 12
        }
      }
    },
    MuiTableCell: {
      styleOverrides: {
        root: {
          paddingTop: 10,
          paddingBottom: 10
        }
      }
    }
  }
});

export default function App() {
  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <CompaniesPage />
    </ThemeProvider>
  );
}
