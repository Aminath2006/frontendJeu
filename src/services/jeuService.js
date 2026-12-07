import axiosInstance from "./axiosConfig";

// Récupérer la liste des jeux avec pagination et recherche
const getAllJeux = async (page = 1, search = "") => {
  try {
    const response = await axiosInstance.get(`/jeus?page=${page}&search=${search}`);
    return { success: true, data: response.data.data, meta: response.data.meta };
  } catch (error) {
    return { success: false, message: "Erreur lors de la récupération" };
  }
};

// Créer un jeu
const createJeu = async (data) => {
  try {
    const response = await axiosInstance.post("/jeus", data);
    return { success: true, data: response.data.data };
  } catch (error) {
    return {
      success: false,
      message: error.response?.data?.message || "Erreur lors de la création",
      errors: error.response?.data?.errors,
    };
  }
};

// Modifier un jeu
const updateJeu = async (id, data) => {
  try {
    const response = await axiosInstance.put(`/jeus/${id}`, data);
    return { success: true, data: response.data.data };
  } catch (error) {
    return {
      success: false,
      message: error.response?.data?.message || "Erreur lors de la modification",
      errors: error.response?.data?.errors,
    };
  }
};

// Supprimer un jeu
const deleteJeu = async (id) => {
  try {
    await axiosInstance.delete(`/jeus/${id}`);
    return { success: true };
  } catch (error) {
    return { success: false, message: "Erreur lors de la suppression" };
  }
};

export default { getAllJeux, createJeu, updateJeu, deleteJeu };