import React, {useState} from 'react';
import axios from 'axios';
export default function Login(){ const [email,setEmail]=useState(''); const [password,setPassword]=useState('');
const login = async (e)=>{ e.preventDefault(); try{ const res = await axios.post((process.env.REACT_APP_API_BASE_URL||'')+'/api/auth/login',{ email,password }); localStorage.setItem('token', res.data.data.token); alert('Logged in'); }catch(e){ alert(e.response?.data?.error || 'Login failed'); } };
return (
  <div className="card" style={{maxWidth:420}}>
    <h2>Login</h2>
    <form onSubmit={login}>
      <div className="row"><label className="muted">Email</label><input value={email} onChange={e=>setEmail(e.target.value)} type="email"/></div>
      <div className="row"><label className="muted">Password</label><input value={password} onChange={e=>setPassword(e.target.value)} type="password"/></div>
      <div style={{display:'flex',gap:8}}><button className="btn" type="submit">Login</button></div>
    </form>
  </div>
); }
