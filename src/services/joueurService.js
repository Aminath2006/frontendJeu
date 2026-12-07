import axiosInstance from "./axiosConfig";

const getAllJoueurs = async (page = 1, search = "") => {
  try {
    const response = await axiosInstance.get(`/joueurs?page=${page}&search=${search}`);
    return { success: true, data: response.data.data, meta: response.data.meta };
  } catch (error) {
    return { success: false, message: "Erreur lors de la récupération" };
  }
};

const createJoueur = async (data) => {
  try {
    const response = await axiosInstance.post("/joueurs", data);
    return { success: true, data: response.data.data };
  } catch (error) {
    return {
      success: false,
      message: error.response?.data?.message || "Erreur lors de la création",
      errors: error.response?.data?.errors,
    };
  }
};

const updateJoueur = async (id, data) => {
  try {
    const response = await axiosInstance.post(`/joueurs/${id}?_method=PUT`, data);
    return { success: true, data: response.data.data };
  } catch (error) {
    return {
      success: false,
      message: error.response?.data?.message || "Erreur lors de la modification",
      errors: error.response?.data?.errors,
    };
  }
};

const deleteJoueur = async (id) => {
  try {
    await axiosInstance.delete(`/joueurs/${id}`);
    return { success: true };
  } catch (error) {
    return { success: false, message: "Erreur lors de la suppression" };
  }
};

export default { getAllJoueurs, createJoueur, updateJoueur, deleteJoueur };