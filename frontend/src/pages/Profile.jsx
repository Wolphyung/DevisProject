// src/pages/Profile.jsx
import React, { useState, useEffect } from 'react'
import Sidebar from "../components/layout/Sidebar"
import api from '../services/api' // ton api.js pour les requêtes

const Profile = () => {
  const [user, setUser] = useState({
    firstName: '',
    lastName: '',
    email: '',
    password: ''
  })
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [message, setMessage] = useState(null)

  // Charger les infos de l'utilisateur
  useEffect(() => {
    const fetchUser = async () => {
      try {
        const response = await api.get('/user') // endpoint pour récupérer l'utilisateur connecté
        const data = response.data.data || response.data
        setUser({
          firstName: data.first_name,
          lastName: data.last_name,
          email: data.email,
          password: '' // ne jamais récupérer le vrai mot de passe, on laisse vide pour la saisie
        })
      } catch (err) {
        console.error('Erreur chargement profil:', err)
        setMessage('Erreur lors du chargement du profil.')
      } finally {
        setLoading(false)
      }
    }
    fetchUser()
  }, [])

  const handleChange = (e) => {
    setUser({...user, [e.target.name]: e.target.value})
  }

  const handleSave = async () => {
    setSaving(true)
    setMessage(null)
    try {
      const payload = {
        email: user.email,
      }
      // Si mot de passe rempli, on l'envoie
      if (user.password.trim() !== '') {
        payload.password = user.password
      }
      await api.put('/user', payload) // endpoint pour mettre à jour l'utilisateur
      setMessage('Profil mis à jour avec succès.')
      setUser({...user, password: ''}) // vider le champ mot de passe
    } catch (err) {
      console.error('Erreur sauvegarde profil:', err)
      setMessage(err.response?.data?.message || 'Erreur lors de la mise à jour.')
    } finally {
      setSaving(false)
    }
  }

  if (loading) {
    return (
      <div className="d-flex">
        <Sidebar />
        <div className="container-fluid py-4" style={{ marginLeft: '250px', flex: 1 }}>
          <div className="d-flex justify-content-center align-items-center" style={{ height: '50vh' }}>
            <div className="spinner-border text-primary" role="status">
              <span className="visually-hidden">Loading...</span>
            </div>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="d-flex">
      <Sidebar />
      <div className="container-fluid py-4" style={{ marginLeft: '250px', flex: 1 }}>
        <h1 className="h3 fw-bold mb-4">Mon Profil</h1>

        {message && (
          <div className={`alert ${message.includes('Erreur') ? 'alert-danger' : 'alert-success'}`}>
            {message}
          </div>
        )}

        <div className="card p-4 shadow-sm">
          <div className="mb-3">
            <label className="form-label fw-bold">Nom</label>
            <input type="text" className="form-control" value={user.lastName} name="lastName" disabled />
          </div>
          <div className="mb-3">
            <label className="form-label fw-bold">Prénom</label>
            <input type="text" className="form-control" value={user.firstName} name="firstName" disabled />
          </div>
          <div className="mb-3">
            <label className="form-label fw-bold">Email</label>
            <input type="email" className="form-control" value={user.email} name="email" onChange={handleChange} />
          </div>
          <div className="mb-3">
            <label className="form-label fw-bold">Mot de passe</label>
            <input type="password" className="form-control" value={user.password} name="password" onChange={handleChange} placeholder="Laissez vide pour ne pas changer"/>
          </div>
          <div className="text-center">
            <button className="btn btn-primary" onClick={handleSave} disabled={saving}>
              {saving ? 'Enregistrement...' : 'Enregistrer les modifications'}
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

export default Profile
