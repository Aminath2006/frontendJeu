import { createContext, useState, useContext, useEffect } from "react";
import authService from "../services/authService";
import { useNavigate } from "react-router-dom";

const AuthContext = createContext();

export const useAuth = () => useContext(AuthContext);

const AuthContextProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    const token = authService.getToken(); 
    if (token) {
      setUser({ isAuthenticated: true });
    }
    setLoading(false);
  }, []);

  const login = async (email, password) => {
    setLoading(true);
    setError(null);
    
    const result = await authService.login(email, password);
    
    if (result.success) {
      setUser({ email: email, isAuthenticated: true });
      setLoading(false);
      return true;
    } else {
      setError(result.message);
      setLoading(false);
      return false;
    }
  };

  // 👇 NOUVELLE FONCTION POUR L'INSCRIPTION
  const registerSuccess = (userData) => {
    setUser(userData || { isAuthenticated: true });
  };

  const logout = () => {
    authService.logout();
    setUser(null);
    navigate("/login");
  };

  const value = {
    user,
    loading,
    error,
    login,
    logout,
    registerSuccess, // On l'exporte
    isAuthenticated: !!authService.getToken(), 
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export default AuthContextProvider;