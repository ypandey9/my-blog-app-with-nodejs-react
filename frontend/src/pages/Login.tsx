import React from "react";
import { useAuth } from "../auth/AuthContext";
import { useState } from "react";

export default function Login() {

    const { login }=useAuth();
    const [username,setUsername]=useState('admin');
    const [password,setPassword]=useState('1234');
    const [error,setError]=useState<string|null>(null);
     
        async function handle(e:React.FormEvent) {
            e.preventDefault();
            try {
                await login(username,password);
            }catch(err:any){
                setError(err?.response?.data?.error || 'Login Failed');
            }
        }
    return (
        <div style={{padding:'1rem'}}>
        <h2>Login</h2>
        <form onSubmit={handle}>
        <div>
        <input value={username} onChange={e=>setUsername(e.target.value)} />
        </div>
        <div>
        <input value={password} onChange={e=>setPassword(e.target.value)} />
        </div>
        <div>
        <button type="submit">Login</button>
        </div>
        </form>
        {error && <p style={{color:'red'}}>{error}</p>}
        </div>
    ) ;

}