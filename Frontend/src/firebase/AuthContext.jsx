import React, { createContext, useContext, useEffect, useState } from "react";
import {
  onAuthChange,
  loginUser,
  logoutUser,
  sendPasswordReset,
  getCachedUser,
} from "./authService";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(getCachedUser);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = onAuthChange((currentUser) => {
      setUser(currentUser);
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const login = async (email, password) => {
    const { user: fbUser, profile } = await loginUser(email, password);
    const fullUser = {
      id: fbUser.uid,
      uid: fbUser.uid,
      email: fbUser.email,
      ...profile,
    };
    setUser(fullUser);
    return fullUser;
  };

  const logout = async () => {
    await logoutUser();
    setUser(null);
  };

  const resetPassword = async (email) => {
    return await sendPasswordReset(email);
  };

  const isAdmin = user?.siteRole === "ADMIN";
  const isMember = user?.siteRole === "MEMBER" || isAdmin;

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        isAdmin,
        isMember,
        login,
        logout,
        resetPassword,
        setUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}

