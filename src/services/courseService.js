import api from "../api/axios";

export const getCourses = async () => {
  const response = await api.get("courses/");
  return response.data;
};

export const getCourseDetail = async (id) => {
  const response = await api.get(`courses/${id}/`);
  return response.data;
};

export const toggleMaterialComplete = async (materialId) => {
  const response = await api.post(`materials/${materialId}/toggle-complete/`);
  return response.data;
};