import React, { useState, useEffect } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'

const Sidebar = () => {
  const [isMobileOpen, setIsMobileOpen] = useState(false)
  const [user, setUser] = useState(null)
  const location = useLocation()
  const navigate = useNavigate()

  // 🔹 Récupérer les informations de l'utilisateur depuis le localStorage
  useEffect(() => {
    const userData = localStorage.getItem('auth_user')
    if (userData) {
      setUser(JSON.parse(userData))
    }
  }, [])

  const navigation = [
    { name: 'Tableau de bord', href: '/dashboard', icon: 'chart-line' },
    { name: 'Mes projets', href: '/projects', icon: 'folder-open' },
    { name: 'Project visiteur', href: '/projectvisiteur', icon: 'user' },
    { name: 'Mes devis', href: '/quotes', icon: 'file-invoice' },
    { name: 'Mon profil', href: '/profile', icon: 'user' },
  ]

  const isActive = (path) => location.pathname === path

  // 🔹 Fonction de déconnexion
  const handleLogout = () => {
    // Supprimer les données d'authentification
    localStorage.removeItem('auth_token')
    localStorage.removeItem('auth_user')
    
    // Rediriger vers la page de login
    navigate('/login')
  }

  return (
    <>
      {/* ===== Bouton mobile ===== */}
      <div className="d-md-none bg-white border-bottom p-3 shadow-sm">
        <button 
          className="btn btn-outline-secondary"
          onClick={() => setIsMobileOpen(!isMobileOpen)}
        >
          <i className="fas fa-bars"></i>
        </button>
      </div>

      {/* ===== Sidebar ===== */}
      <div
        className={`bg-white border-end shadow-sm position-fixed top-0 start-0 h-100 p-3 sidebar transition-all
          ${isMobileOpen ? 'translate-none' : 'd-none d-md-block'}
        `}
        style={{ width: '250px', zIndex: 1040 }}
      >
        {/* Logo */}
        <div className="d-flex align-items-center mb-4 pb-3 border-bottom">
          <div className="bg-primary rounded p-2 me-2">
            <i className="fas fa-file-invoice-dollar text-white"></i>
          </div>
          <h5 className="m-0 fw-bold text-primary">DevisPro</h5>
        </div>

        {/* Navigation */}
        <ul className="nav flex-column mb-auto">
          {navigation.map((item) => (
            <li className="nav-item mb-1" key={item.name}>
              <Link
                to={item.href}
                className={`nav-link d-flex align-items-center px-3 py-2 rounded ${
                  isActive(item.href)
                    ? 'active bg-primary text-white fw-semibold shadow-sm'
                    : 'text-secondary'
                }`}
                onClick={() => setIsMobileOpen(false)}
              >
                <i className={`fas fa-${item.icon} me-2`}></i>
                {item.name}
              </Link>
            </li>
          ))}
        </ul>

        {/* ===== Section utilisateur ===== */}
        <div className="border-top p-3 bg-light rounded">
          <div className="d-flex align-items-center justify-content-between mb-2">
            <div className="d-flex align-items-center">
              <div
                className="bg-primary text-white rounded-circle d-flex align-items-center justify-content-center me-2"
                style={{ width: '36px', height: '36px' }}
              >
                <i className="fas fa-user"></i>
              </div>
              <div>
                <p className="m-0 fw-semibold small text-truncate" style={{ maxWidth: '150px' }}>
                  {user?.name || 'Utilisateur'}
                </p>
                <p className="m-0 text-muted small text-truncate" style={{ maxWidth: '150px' }}>
                  {user?.email || 'email@exemple.com'}
                </p>
              </div>
            </div>
          </div>
          
          {/* 🔹 Bouton de déconnexion */}
          <button
            onClick={handleLogout}
            className="btn btn-outline-danger w-100 btn-sm d-flex align-items-center justify-content-center"
          >
            <i className="fas fa-sign-out-alt me-2"></i>
            Déconnexion
          </button>
        </div>
      </div>

      {/* ===== Overlay mobile ===== */}
      {isMobileOpen && (
        <div
          className="position-fixed top-0 start-0 w-100 h-100 bg-dark bg-opacity-50 d-md-none"
          style={{ zIndex: 1030 }}
          onClick={() => setIsMobileOpen(false)}
        ></div>
      )}
    </>
  )
}

export default Sidebar