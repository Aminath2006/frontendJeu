import axiosInstance from "./axiosConfig";

const getAllEquipes = async (page = 1, search = "") => {
  try {
    const response = await axiosInstance.get(`/equipes?page=${page}&search=${search}`);
    return { success: true, data: response.data.data, meta: response.data.meta };
  } catch (error) {
    return { success: false, message: "Erreur lors de la récupération" };
  }
};

const createEquipe = async (data) => {
  try {
    const response = await axiosInstance.post("/equipes", data);
    return { success: true, data: response.data.data };
  } catch (error) {
    return {
      success: false,
      message: error.response?.data?.message || "Erreur lors de la création",
      errors: error.response?.data?.errors,
    };
  }
};

const updateEquipe = async (id, data) => {
  try {
    // Pour l'upload de fichier avec PUT, Laravel exige souvent _method=PUT
    const response = await axiosInstance.post(`/equipes/${id}?_method=PUT`, data);
    return { success: true, data: response.data.data };
  } catch (error) {
    return {
      success: false,
      message: error.response?.data?.message || "Erreur lors de la modification",
      errors: error.response?.data?.errors,
    };
  }
};

const deleteEquipe = async (id) => {
  try {
    await axiosInstance.delete(`/equipes/${id}`);
    return { success: true };
  } catch (error) {
    return { success: false, message: "Erreur lors de la suppression" };
  }
};

export default { getAllEquipes, createEquipe, updateEquipe, deleteEquipe };