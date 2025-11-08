import { createContext, useContext, useState, ReactNode } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api/axiosInstance";

type AuthContextType= {
    user:string|null;
    token:string | null;
    login: (username:string,password:string)=>Promise<void>;
    logout:()=>void;
};

const AuthContext=createContext<AuthContextType | null>(null);


export function AuthProvider({children}:{children:ReactNode}) {

    const navigate=useNavigate();
    const [user,setUser]=useState<string|null>(localStorage.getItem('user')||null);
    const [token,setToken]=useState<string|null>(localStorage.getItem('token')||null);
    async function login(username:string,password:string) {
        try {
            const res=await api.post('/auth/login',{username,password});
            const {token}=res.data;
            setUser(username);
            setToken(token);
            localStorage.setItem('user',username);
            localStorage.setItem('token',token);
            navigate('/create');
        } catch(err) {
            throw err;
        }
    }

    function logout() {
        setUser(null);
        setToken(null);
        localStorage.removeItem('user');
        localStorage.removeItem('token');
        navigate('/login')
    }

    return (
        <AuthContext.Provider value={{user,token,login,logout}}>
            {children}
        </AuthContext.Provider>
    ); 
}

export function useAuth() {
    const ctx=useContext(AuthContext);
    if(!ctx) throw new Error('useAuth must be used within AuthProvider');
    return ctx;
}