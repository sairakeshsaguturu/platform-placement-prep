import React from 'react';
import { BrowserRouter, Routes, Route, Link } from 'react-router-dom';
import Home from './pages/Home';
import Practice from './pages/Practice';
import Login from './pages/Login';
import Register from './pages/Register';
function App(){ return (
  <BrowserRouter>
    <div className="app">
      <nav className="nav"><div className="logo">Prep<span className="accent">ly</span></div><div className="links"><Link to="/">Home</Link><Link to="/practice">Practice</Link><Link to="/login">Login</Link></div></nav>
      <main className="container"><Routes><Route path="/" element={<Home/>} /><Route path="/practice" element={<Practice/>} /><Route path="/login" element={<Login/>} /><Route path="/register" element={<Register/>} /></Routes></main>
    </div>
  </BrowserRouter>
); }
export default App;
