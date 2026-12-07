import axiosInstance from "./axiosConfig";

const getAllCategories = async (page = 1, search = "") => {
  try {
    const response = await axiosInstance.get(`/categories?page=${page}&search=${search}`);
    return { success: true, data: response.data.data, meta: response.data.meta };
  } catch (error) {
    return { success: false, message: "Erreur lors de la récupération" };
  }
};

const createCategorie = async (data) => {
  try {
    const response = await axiosInstance.post("/categories", data);
    return { success: true, data: response.data.data };
  } catch (error) {
    return {
      success: false,
      message: error.response?.data?.message || "Erreur lors de la création",
      errors: error.response?.data?.errors,
    };
  }
};

const updateCategorie = async (id, data) => {
  try {
    const response = await axiosInstance.put(`/categories/${id}`, data);
    return { success: true, data: response.data.data };
  } catch (error) {
    return {
      success: false,
      message: error.response?.data?.message || "Erreur lors de la modification",
      errors: error.response?.data?.errors,
    };
  }
};

const deleteCategorie = async (id) => {
  try {
    await axiosInstance.delete(`/categories/${id}`);
    return { success: true };
  } catch (error) {
    return { success: false, message: "Erreur lors de la suppression" };
  }
};

export default { getAllCategories, createCategorie, updateCategorie, deleteCategorie };