import React, { useState } from 'react';
import { authAPI } from '../services/api';

const Register = () => {
  const [formData, setFormData] = useState({
    first_name: '',
    last_name: '',
    email: '',
    password: '',
    password_confirmation: ''
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleRegister = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const response = await authAPI.register(formData);

      // Sauvegarde du token et utilisateur
      localStorage.setItem('auth_token', response.data.token);
      localStorage.setItem('auth_user', JSON.stringify(response.data.user));

      // Redirection vers les projets
      window.location.href = '/login';
    } catch (err) {
      console.error(err);

      // Gestion des erreurs de validation Laravel
      if (err.response?.data?.errors) {
        const messages = Object.values(err.response.data.errors)
                               .flat()
                               .join(' ');
        setError(messages);
      } else {
        setError(err.response?.data?.message || 'Erreur d\'inscription');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container mt-5" style={{ maxWidth: '500px' }}>
      <h2 className="mb-4">Inscription</h2>

      {error && <div className="alert alert-danger">{error}</div>}

      <form onSubmit={handleRegister}>
        <input 
          type="text" 
          placeholder="Prénom" 
          value={formData.first_name} 
          onChange={e => setFormData({...formData, first_name: e.target.value})} 
          className="form-control mb-3" 
          required 
        />
        <input 
          type="text" 
          placeholder="Nom" 
          value={formData.last_name} 
          onChange={e => setFormData({...formData, last_name: e.target.value})} 
          className="form-control mb-3" 
          required 
        />
        <input 
          type="email" 
          placeholder="Email" 
          value={formData.email} 
          onChange={e => setFormData({...formData, email: e.target.value})} 
          className="form-control mb-3" 
          required 
        />
        <input 
          type="password" 
          placeholder="Mot de passe" 
          value={formData.password} 
          onChange={e => setFormData({...formData, password: e.target.value})} 
          className="form-control mb-3" 
          required 
        />
        <input 
          type="password" 
          placeholder="Confirmer le mot de passe" 
          value={formData.password_confirmation} 
          onChange={e => setFormData({...formData, password_confirmation: e.target.value})} 
          className="form-control mb-3" 
          required 
        />

        <button 
          type="submit" 
          className="btn btn-primary w-100"
          disabled={loading}
        >
          {loading ? 'Inscription...' : "S'inscrire"}
        </button>
      </form>
    </div>
  );
};

export default Register;
