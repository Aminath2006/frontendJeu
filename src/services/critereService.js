import axiosInstance from "./axiosConfig";

const getAllCriteres = async (page = 1, search = "") => {
  try {
    const response = await axiosInstance.get(`/criteres?page=${page}&search=${search}`);
    // On renvoie tout l'objet car on a besoin de data ET meta (pour la pagination)
    return { success: true, data: response.data.data, meta: response.data.meta };
  } catch (error) {
    return { success: false, message: "Erreur lors de la récupération" };
  }
};

const createCritere = async (data) => {
  try {
    const response = await axiosInstance.post("/criteres", data);
    return { success: true, data: response.data.data };
  } catch (error) {
    return {
      success: false,
      message: error.response?.data?.message || "Erreur lors de la création",
      errors: error.response?.data?.errors,
    };
  }
};

const updateCritere = async (id, data) => {
  try {
    // Laravel attend un PUT pour la modification
    const response = await axiosInstance.put(`/criteres/${id}`, data);
    return { success: true, data: response.data.data };
  } catch (error) {
    return {
      success: false,
      message: error.response?.data?.message || "Erreur lors de la modification",
      errors: error.response?.data?.errors,
    };
  }
};

const deleteCritere = async (id) => {
  try {
    await axiosInstance.delete(`/criteres/${id}`);
    return { success: true };
  } catch (error) {
    return { success: false, message: "Erreur lors de la suppression" };
  }
};

export default { getAllCriteres, createCritere, updateCritere, deleteCritere };