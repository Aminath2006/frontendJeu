import axiosInstance from "./axiosConfig";

const getAllEtapes = async (page = 1, search = "") => {
  try {
    const response = await axiosInstance.get(`/etapes?page=${page}&search=${search}`);
    return { success: true, data: response.data.data, meta: response.data.meta };
  } catch (error) {
    return { success: false, message: "Erreur lors de la récupération" };
  }
};

const createEtape = async (data) => {
  try {
    const response = await axiosInstance.post("/etapes", data);
    return { success: true, data: response.data.data };
  } catch (error) {
    return {
      success: false,
      message: error.response?.data?.message || "Erreur lors de la création",
      errors: error.response?.data?.errors,
    };
  }
};

const updateEtape = async (id, data) => {
  try {
    const response = await axiosInstance.put(`/etapes/${id}`, data);
    return { success: true, data: response.data.data };
  } catch (error) {
    return {
      success: false,
      message: error.response?.data?.message || "Erreur lors de la modification",
      errors: error.response?.data?.errors,
    };
  }
};

const deleteEtape = async (id) => {
  try {
    await axiosInstance.delete(`/etapes/${id}`);
    return { success: true };
  } catch (error) {
    return { success: false, message: "Erreur lors de la suppression" };
  }
};

export default { getAllEtapes, createEtape, updateEtape, deleteEtape };