import { createContext, useState, useEffect, useContext } from "react"
import authService from "../services/authService"
import { CartContext } from "./CartContext"

export const AuthContext = createContext()

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)

  // CartContext se initCart lo
  const { initCart } = useContext(CartContext)

  useEffect(() => {
    const userInfo = authService.getCurrentUser()
    if (userInfo) {
      setUser(userInfo)
      initCart(userInfo._id) // ✅ App open hone par user ki cart load karo
    } else {
      initCart(null) // ✅ Koi login nahi — cart empty
    }
    setLoading(false)
  }, [])

  const login = async (email, password) => {
    try {
      const data = await authService.login(email, password)
      setUser(data)
      initCart(data._id) // ✅ Login par us user ki cart load karo
      return { success: true }
    } catch (error) {
      const status = error.response?.status;
      const serverMsg = error.response?.data?.message;
      let fallbackMsg = 'Unable to connect to server. Please check if backend (port 5000) is running.';
      if (status === 401 || status === 400) {
        fallbackMsg = 'Email or password is incorrect.';
      } else if (status >= 500) {
        fallbackMsg = 'Backend server error (port 5000 unreachable or database disconnected). Please start dlhub_back.';
      }
      return { 
        success: false, 
        message: serverMsg || fallbackMsg,
        field: error.response?.data?.field || ''
      }
    }
  }

  const register = async (userData) => {
    try {
      const data = await authService.register(userData)
      setUser(data)
      initCart(data._id) // ✅ Register par fresh empty cart
      return { success: true }
    } catch (error) {
      return { 
        success: false, 
        message: error.response?.data?.message || 'Registration failed' 
      }
    }
  }

  const logout = () => {
    authService.logout()
    setUser(null)
    initCart(null) // ✅ Logout par cart completely clear
  }

  const updateUser = (userData) => {
    setUser(userData)
    localStorage.setItem('userInfo', JSON.stringify(userData))
  }

  return (
    <AuthContext.Provider value={{ 
      user, 
      loading,
      login, 
      register,
      logout, 
      updateUser,
      isVendor: user?.role === 'vendor' || user?.role === 'admin',
      isAdmin: user?.role === 'admin',
      isAuthenticated: !!user
    }}>
      {children}
    </AuthContext.Provider>
  )
}
