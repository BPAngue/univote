import api from '../api'

export const clearAuthStorage = () => {
    localStorage.removeItem("token")
}

export const logoutUser = (navigate, redirectTo) => {
    clearAuthStorage();
    navigate(redirectTo);
}