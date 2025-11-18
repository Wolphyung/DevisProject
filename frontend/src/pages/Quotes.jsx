import React, { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import QuoteTable from '../components/quotes/QuoteTable'
import { quoteAPI } from '../services/api'
import Sidebar from "../components/layout/Sidebar";

const Quotes = () => {
  const [quotes, setQuotes] = useState([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')
  const [sortBy, setSortBy] = useState('date_generation')

  useEffect(() => {
    fetchQuotes()
  }, [])

  const fetchQuotes = async () => {
    try {
      const response = await quoteAPI.getAll()
      setQuotes(response.data.data || response.data)
    } catch (error) {
      console.error('Error fetching quotes:', error)
    } finally {
      setLoading(false)
    }
  }

  const stats = {
    total: quotes.length,
    valide: quotes.filter(q => q.statut === 'valide').length,
    brouillon: quotes.filter(q => q.statut === 'brouillon').length,
    envoye: quotes.filter(q => q.statut === 'envoye').length
  }

  const filteredQuotes = quotes.filter(quote => {
    const matchesSearch = quote.numero_devis?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          quote.description?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          quote.categorie?.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesStatus = statusFilter === 'all' || quote.statut === statusFilter
    return matchesSearch && matchesStatus
  })

  const sortedQuotes = [...filteredQuotes].sort((a, b) => {
    switch (sortBy) {
      case 'montant_total':
        return (b.montant_total || 0) - (a.montant_total || 0)
      case 'numero_devis':
        return (a.numero_devis || '').localeCompare(b.numero_devis || '')
      case 'date_generation':
      default:
        return new Date(b.date_generation) - new Date(a.date_generation)
    }
  })

  if (loading) {
    return (
      <div className="d-flex">
        <Sidebar />
        <div className="container-fluid py-4" style={{ marginLeft: '250px' }}>
          <div className="d-flex justify-content-center align-items-center" style={{ height: '16rem' }}>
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
      
      <div className="container-fluid py-4" style={{ marginLeft: '250px' }}>
        {/* Header */}
        <div className="d-flex flex-column flex-md-row justify-content-between align-items-start align-items-md-center mb-4">
          <div>
            <h1 className="h3 fw-bold">Mes Devis</h1>
            <p className="text-muted">Consultez l'historique de tous vos devis générés</p>
          </div>
          <Link to="/quotes/new" className="btn btn-primary mt-3 mt-md-0">
            <i className="fas fa-plus me-2"></i> Nouveau devis
          </Link>
        </div>

        {/* Statistiques */}
        <div className="row g-3 mb-4">
          <StatCard label="Total" value={stats.total} />
          <StatCard label="Validés" value={stats.valide} color="success" />
          <StatCard label="Brouillons" value={stats.brouillon} color="warning" />
          <StatCard label="Envoyés" value={stats.envoye} color="info" />
        </div>

        {/* Filtres */}
        <div className="card mb-4">
          <div className="card-body d-flex flex-column flex-md-row gap-3 justify-content-between align-items-start align-items-md-center">
            <div className="flex-grow-1">
              <div className="input-group">
                <span className="input-group-text"><i className="fas fa-search"></i></span>
                <input
                  type="text"
                  className="form-control"
                  placeholder="Rechercher par numéro, description ou catégorie..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>
            </div>
            <div className="d-flex gap-2">
              <select
                className="form-select"
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
              >
                <option value="all">Tous les statuts</option>
                <option value="brouillon">Brouillon</option>
                <option value="valide">Validé</option>
                <option value="envoye">Envoyé</option>
              </select>
              <select
                className="form-select"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
              >
                <option value="date_generation">Date récente</option>
                <option value="montant_total">Montant</option>
                <option value="numero_devis">Numéro</option>
              </select>
            </div>
          </div>
        </div>

        {/* Tableau des Devis */}
        <QuoteTable quotes={sortedQuotes} onUpdate={fetchQuotes} />
      </div>
    </div>
  )
}

const StatCard = ({ label, value, color = 'secondary' }) => (
  <div className="col-6 col-md-3">
    <div className={`card border-${color} text-${color} text-center`}>
      <div className="card-body">
        <p className="mb-1 small">{label}</p>
        <h5 className="card-title fw-bold">{value}</h5>
      </div>
    </div>
  </div>
)

export default Quotes