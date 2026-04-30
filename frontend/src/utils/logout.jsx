export const clearAuthStorage = () => {
    localStorage.removeItem("token")
    localStorage.removeItem("refresh")
}

export const logoutUser = (navigate, redirectTo) => {
    clearAuthStorage();
    navigate(redirectTo);
}