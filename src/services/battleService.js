import axiosInstance from "./axiosConfig";

const getAllBattles = async (page = 1, search = "") => {
  try {
    const response = await axiosInstance.get(`/battles?page=${page}&search=${search}`);
    return { success: true, data: response.data.data, meta: response.data.meta };
  } catch (error) {
    return { success: false, message: "Erreur lors de la récupération" };
  }
};

const createBattle = async (data) => {
  try {
    const response = await axiosInstance.post("/battles", data);
    return { success: true, data: response.data.data };
  } catch (error) {
    return {
      success: false,
      message: error.response?.data?.message || "Erreur lors de la création",
      errors: error.response?.data?.errors,
    };
  }
};

const updateBattle = async (id, data) => {
  try {
    const response = await axiosInstance.put(`/battles/${id}`, data);
    return { success: true, data: response.data.data };
  } catch (error) {
    return {
      success: false,
      message: error.response?.data?.message || "Erreur lors de la modification",
      errors: error.response?.data?.errors,
    };
  }
};

const deleteBattle = async (id) => {
  try {
    await axiosInstance.delete(`/battles/${id}`);
    return { success: true };
  } catch (error) {
    return { success: false, message: "Erreur lors de la suppression" };
  }
};

export default { getAllBattles, createBattle, updateBattle, deleteBattle };