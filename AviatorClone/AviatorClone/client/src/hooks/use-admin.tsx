import { createContext, useContext, useState, ReactNode } from "react";

interface AdminContextType {
  isAdminMode: boolean;
  showLoginModal: boolean;
  setShowLoginModal: (show: boolean) => void;
  login: () => void;
  logout: () => void;
}

const AdminContext = createContext<AdminContextType | undefined>(undefined);

interface AdminProviderProps {
  children: ReactNode;
}

export function AdminProvider({ children }: AdminProviderProps) {
  const [isAdminMode, setIsAdminMode] = useState(false);
  const [showLoginModal, setShowLoginModal] = useState(false);

  const login = () => {
    setIsAdminMode(true);
  };

  const logout = () => {
    setIsAdminMode(false);
  };

  return (
    <AdminContext.Provider
      value={{
        isAdminMode,
        showLoginModal,
        setShowLoginModal,
        login,
        logout,
      }}
    >
      {children}
    </AdminContext.Provider>
  );
}

export function useAdmin() {
  const context = useContext(AdminContext);
  if (context === undefined) {
    throw new Error("useAdmin must be used within an AdminProvider");
  }
  return context;
}
