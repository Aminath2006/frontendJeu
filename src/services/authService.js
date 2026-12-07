import axiosInstance from "./axiosConfig";

// --- CONNEXION ---
const login = async (email, password) => {
  try {
    const response = await axiosInstance.post("/login", { email, password });
    
    // Le backend renvoie "token"
    if (response.data.token) {
      localStorage.setItem("token", response.data.token);
      
      if (response.data.user) {
        localStorage.setItem("user", JSON.stringify(response.data.user));
      }
      
      return { success: true, data: response.data };
    }
    return { success: false, message: "Token manquant dans la réponse." };
    
  } catch (error) {
    return {
      success: false,
      message: error.response?.data?.message || "Erreur de connexion",
    };
  }
};

// --- INSCRIPTION STRUCTURE ---
const registerStructure = async (data) => {
  try {
    // On envoie le FormData
const response = await axiosInstance.post("/register-structure", data);
    
    // Le backend renvoie "token"
    if (response.data.token) {
      localStorage.setItem("token", response.data.token);
      
      // On sauvegarde les infos du user et de la structure
      if (response.data.user) {
        localStorage.setItem("user", JSON.stringify(response.data.user));
      }
      
      return { success: true, data: response.data };
    }
    return { success: false, message: "Inscription réussie mais token manquant." };
    
  } catch (error) {
    return {
      success: false,
      message: error.response?.data?.message || "Erreur lors de l'inscription",
      errors: error.response?.data?.errors 
    };
  }
};

// --- DÉCONNEXION ---
const logout = () => {
  localStorage.removeItem("token");
  localStorage.removeItem("user");
  axiosInstance.post("/logout").catch(() => {});
  window.location.href = "/login";
};

// --- UTILS ---
const getCurrentUser = () => {
  const user = localStorage.getItem("user");
  return user ? JSON.parse(user) : null;
};

const getToken = () => {
  return localStorage.getItem("token");
};

const isAuthenticated = () => {
  return !!getToken();
};

export default {
  login,
  registerStructure,
  logout,
  getCurrentUser,
  getToken,
  isAuthenticated
};