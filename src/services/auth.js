import api from "../api/axios";

export const login = async (username, password) => {
    const response = await api.post("token/", {
        username,
        password,
    });

    localStorage.setItem("access_token", response.data.access);
    localStorage.setItem("refresh_token", response.data.refresh);

    return response.data;
};