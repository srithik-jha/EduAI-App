import { createContext, useContext, useState, useEffect, ReactNode } from "react";

interface User {
  id: number;
  username: string;
  email: string;
  role: string;
  firstName: string;
  lastName: string;
  gradeLevel?: string;
  teachingSubjects?: string[];
  assignedGrades?: string[];
}

interface AuthContextType {
  user: User | null;
  login: (user: User) => void;
  logout: () => void;
  isLoading: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Check if user is logged in from localStorage
    const savedUser = localStorage.getItem("user");
    const loginTimestamp = localStorage.getItem("loginTimestamp");
    const maxSessionAge = 30 * 24 * 60 * 60 * 1000; // 30 days
    if (savedUser && loginTimestamp) {
      try {
        const timestamp = parseInt(loginTimestamp, 10);
        if (Date.now() - timestamp > maxSessionAge) {
          // Session expired
          localStorage.removeItem("user");
          localStorage.removeItem("loginTimestamp");
          setUser(null);
        } else {
          setUser(JSON.parse(savedUser));
        }
      } catch (error) {
        localStorage.removeItem("user");
        localStorage.removeItem("loginTimestamp");
      }
    }
    setIsLoading(false);
  }, []);

  const login = (userData: User) => {
    setUser(userData);
    localStorage.setItem("user", JSON.stringify(userData));
    localStorage.setItem("loginTimestamp", Date.now().toString());
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem("user");
    localStorage.removeItem("loginTimestamp");
    window.location.href = "/";
  };

  return (
    <AuthContext.Provider value={{ user, login, logout, isLoading }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}