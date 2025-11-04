import React, {useState} from 'react';
import axios from 'axios';
export default function Register(){ const [name,setName]=useState(''); const [email,setEmail]=useState(''); const [password,setPassword]=useState('');
const register = async (e)=>{ e.preventDefault(); try{ const res = await axios.post((process.env.REACT_APP_API_BASE_URL||'')+'/api/auth/register',{ name,email,password }); localStorage.setItem('token', res.data.data.token); alert('Registered'); }catch(e){ alert(e.response?.data?.error || 'Register failed'); } };
return (
  <div className="card" style={{maxWidth:420}}>
    <h2>Register</h2>
    <form onSubmit={register}>
      <div className="row"><label className="muted">Name</label><input value={name} onChange={e=>setName(e.target.value)} type="text"/></div>
      <div className="row"><label className="muted">Email</label><input value={email} onChange={e=>setEmail(e.target.value)} type="email"/></div>
      <div className="row"><label className="muted">Password</label><input value={password} onChange={e=>setPassword(e.target.value)} type="password"/></div>
      <div style={{display:'flex',gap:8}}><button className="btn" type="submit">Create Account</button></div>
    </form>
  </div>
); }
