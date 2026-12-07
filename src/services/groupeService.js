import axiosInstance from "./axiosConfig";

const getAllGroupes = async (page = 1, search = "") => {
  try {
    const response = await axiosInstance.get(`/groupes?page=${page}&search=${search}`);
    return { success: true, data: response.data.data, meta: response.data.meta };
  } catch (error) {
    return { success: false, message: "Erreur lors de la récupération" };
  }
};

const createGroupe = async (data) => {
  try {
    const response = await axiosInstance.post("/groupes", data);
    return { success: true, data: response.data.data };
  } catch (error) {
    return {
      success: false,
      message: error.response?.data?.message || "Erreur lors de la création",
      errors: error.response?.data?.errors,
    };
  }
};

const updateGroupe = async (id, data) => {
  try {
    const response = await axiosInstance.put(`/groupes/${id}`, data);
    return { success: true, data: response.data.data };
  } catch (error) {
    return {
      success: false,
      message: error.response?.data?.message || "Erreur lors de la modification",
      errors: error.response?.data?.errors,
    };
  }
};

const deleteGroupe = async (id) => {
  try {
    await axiosInstance.delete(`/groupes/${id}`);
    return { success: true };
  } catch (error) {
    return { success: false, message: "Erreur lors de la suppression" };
  }
};

export default { getAllGroupes, createGroupe, updateGroupe, deleteGroupe };