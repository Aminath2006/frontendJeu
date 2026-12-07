import axiosInstance from "./axiosConfig";

const getAllJuries = async (page = 1, search = "") => {
  try {
    const response = await axiosInstance.get(`/jurys?page=${page}&search=${search}`);
    return { success: true, data: response.data.data, meta: response.data.meta };
  } catch (error) {
    return { success: false, message: "Erreur lors de la récupération" };
  }
};

const createJury = async (data) => {
  try {
    const response = await axiosInstance.post("/jurys", data);
    return { success: true, data: response.data.data };
  } catch (error) {
    return {
      success: false,
      message: error.response?.data?.message || "Erreur lors de la création",
      errors: error.response?.data?.errors,
    };
  }
};

const updateJury = async (id, data) => {
  try {
    const response = await axiosInstance.put(`/jurys/${id}`, data);
    return { success: true, data: response.data.data };
  } catch (error) {
    return {
      success: false,
      message: error.response?.data?.message || "Erreur lors de la modification",
      errors: error.response?.data?.errors,
    };
  }
};

const deleteJury = async (id) => {
  try {
    await axiosInstance.delete(`/jurys/${id}`);
    return { success: true };
  } catch (error) {
    return { success: false, message: "Erreur lors de la suppression" };
  }
};

export default { getAllJuries, createJury, updateJury, deleteJury };