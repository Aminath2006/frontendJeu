import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom';
import App from './App.jsx'
import ThemeContext from "./context/ThemeContext";
import AuthContextProvider from "./context/AuthContext";

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <BrowserRouter basename='/'>
      <AuthContextProvider>
        <ThemeContext>
          <App />
        </ThemeContext>
      </AuthContextProvider>
    </BrowserRouter>
  </StrictMode>,
)