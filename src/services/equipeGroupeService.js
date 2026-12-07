import axiosInstance from "./axiosConfig";

const getAllAffectations = async (page = 1, search = "") => {
  try {
    // Note : le contrôleur ne gère pas de "search" direct, mais on peut passer les filtres
    const response = await axiosInstance.get(`/equipe-groupes?page=${page}`);
    return { success: true, data: response.data.data, meta: response.data.meta };
  } catch (error) {
    return { success: false, message: "Erreur lors de la récupération" };
  }
};

const createAffectation = async (data) => {
  try {
    const response = await axiosInstance.post("/equipe-groupes", data);
    return { success: true, data: response.data.data };
  } catch (error) {
    return {
      success: false,
      message: error.response?.data?.message || "Erreur lors de l'affectation",
      errors: error.response?.data?.errors,
    };
  }
};

const updateAffectation = async (id, data) => {
  try {
    const response = await axiosInstance.put(`/equipe-groupes/${id}`, data);
    return { success: true, data: response.data.data };
  } catch (error) {
    return {
      success: false,
      message: error.response?.data?.message || "Erreur lors de la mise à jour",
      errors: error.response?.data?.errors,
    };
  }
};

const deleteAffectation = async (id) => {
  try {
    await axiosInstance.delete(`/equipe-groupes/${id}`);
    return { success: true };
  } catch (error) {
    return { success: false, message: "Erreur lors de la suppression" };
  }
};

export default { getAllAffectations, createAffectation, updateAffectation, deleteAffectation };