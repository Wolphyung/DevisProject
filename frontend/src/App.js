import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import Login from './pages/Login';
import Landing from './pages/Landing';
import Quotes from './pages/Quotes';
import ProjectVisiteur from './pages/ProjectVisiteur';
import Register from './pages/Register';
import Projects from './pages/Projects';
import Profile from './pages/Profile';
import NewProject from './pages/NewProject';
import Dashboard from './pages/Dashboard';
import NewQuote from './pages/NewQuote';

import 'bootstrap/dist/css/bootstrap.min.css';
import 'bootstrap-icons/font/bootstrap-icons.css';
import '@fortawesome/fontawesome-free/css/all.min.css';
import './App.css';


function App() {
  return (
    <div className="App">
      <Routes>
        <Route path="/" element={<Landing />} />

         {/* Pages publiques */}
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />


        <Route path="/projects" element={<Projects />} />
        <Route path="/projects/new" element={<NewProject />} />
        <Route path="/quotes" element={<Quotes />} />
        <Route path="/quotes/new" element={<NewQuote />} />
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/profile" element={<Profile />} />
        <Route path="/projectvisiteur" element={<ProjectVisiteur />} />
        <Route path="*" element={<div>Page non trouvée</div>} />
      </Routes>
    </div> 
  );
}

export default App;
