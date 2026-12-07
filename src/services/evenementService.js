import axiosInstance from "./axiosConfig";

const getAllEvenements = async (page = 1, search = "") => {
  try {
    const response = await axiosInstance.get(`/evenements?page=${page}&search=${search}`);
    return { success: true, data: response.data.data, meta: response.data.meta };
  } catch (error) {
    return { success: false, message: "Erreur lors de la récupération" };
  }
};

const createEvenement = async (data) => {
  try {
    const response = await axiosInstance.post("/evenements", data);
    return { success: true, data: response.data.data };
  } catch (error) {
    return {
      success: false,
      message: error.response?.data?.message || "Erreur lors de la création",
      errors: error.response?.data?.errors,
    };
  }
};

const updateEvenement = async (id, data) => {
  try {
    const response = await axiosInstance.put(`/evenements/${id}`, data);
    return { success: true, data: response.data.data };
  } catch (error) {
    return {
      success: false,
      message: error.response?.data?.message || "Erreur lors de la modification",
      errors: error.response?.data?.errors,
    };
  }
};

const deleteEvenement = async (id) => {
  try {
    await axiosInstance.delete(`/evenements/${id}`);
    return { success: true };
  } catch (error) {
    return { success: false, message: "Erreur lors de la suppression" };
  }
};

export default { getAllEvenements, createEvenement, updateEvenement, deleteEvenement };