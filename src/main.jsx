import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom';
import App from './App.jsx'
import ThemeContext from "./context/ThemeContext"; 
import AuthContextProvider from "./context/AuthContext"; // AJOUTER CETTE LIGNE
import 'bootstrap/dist/css/bootstrap.min.css';

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <BrowserRouter basename='/'>
      <AuthContextProvider>   {/* AJOUTER CETTE LIGNE */}
        <ThemeContext>          
          <App />          
        </ThemeContext>
      </AuthContextProvider>   {/* AJOUTER CETTE LIGNE */}
    </BrowserRouter>
  </StrictMode>,
)