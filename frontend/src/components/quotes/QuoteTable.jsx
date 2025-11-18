import React, { useState } from 'react'
import { Link } from 'react-router-dom'
import { quoteAPI } from '../../services/api'

const QuoteTable = ({ quotes, onUpdate }) => {
  const [downloading, setDownloading] = useState(null)
  const [viewMode, setViewMode] = useState('grid') // 'grid' ou 'list'

  const formatDate = (dateString) => {
    if (!dateString) return 'N/A'
    return new Date(dateString).toLocaleDateString('fr-FR')
  }

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('fr-FR', {
      style: 'currency',
      currency: 'MGA'
    }).format(amount || 0)
  }

  const getStatusConfig = (statut) => {
    const statusConfig = {
      brouillon: { class: 'bg-secondary', text: 'Brouillon', icon: '📝' },
      valide: { class: 'bg-success', text: 'Validé', icon: '✅' },
      envoye: { class: 'bg-primary', text: 'Envoyé', icon: '📤' },
      accepte: { class: 'bg-success', text: 'Accepté', icon: '🎉' },
      refuse: { class: 'bg-danger', text: 'Refusé', icon: '❌' }
    }

    return statusConfig[statut] || { class: 'bg-secondary', text: statut, icon: '📄' }
  }

  const handleDownloadExcel = async (devis) => {
    if (!devis.id_devis) {
      alert('ID du devis manquant')
      return
    }

    setDownloading(devis.id_devis)

    try {
      const response = await quoteAPI.downloadExcel(devis.id_devis)
      
      if (!response.data) {
        throw new Error('Aucune donnée reçue du serveur')
      }

      const blob = new Blob([response.data], {
        type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
      })

      const url = window.URL.createObjectURL(blob)
      const link = document.createElement('a')
      link.href = url
      link.download = `devis-${devis.numero_devis || devis.id_devis}.xlsx`
      
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)
      window.URL.revokeObjectURL(url)

      console.log('Fichier Excel téléchargé avec succès')

    } catch (error) {
      console.error('Erreur détaillée du téléchargement:', error)
      
      if (error.response) {
        switch (error.response.status) {
          case 404:
            alert('Devis non trouvé sur le serveur')
            break
          case 403:
            alert('Vous n\'avez pas la permission de télécharger ce devis')
            break
          case 500:
            alert('Erreur serveur lors de la génération du fichier Excel')
            break
          default:
            alert(`Erreur serveur: ${error.response.status}`)
        }
      } else if (error.request) {
        alert('Impossible de se connecter au serveur')
      } else {
        alert(`Erreur: ${error.message}`)
      }
    } finally {
      setDownloading(null)
    }
  }

  const handleDelete = async (devisId) => {
    if (window.confirm('Êtes-vous sûr de vouloir supprimer ce devis ? Cette action est irréversible.')) {
      try {
        await quoteAPI.delete(devisId)
        if (onUpdate) {
          onUpdate()
        }
        alert('Devis supprimé avec succès')
      } catch (error) {
        console.error('Erreur suppression:', error)
        alert('Erreur lors de la suppression du devis')
      }
    }
  }

  const truncateDescription = (text, maxLength = 100) => {
    if (!text) return 'Aucune description'
    if (text.length <= maxLength) return text
    return text.substring(0, maxLength) + '...'
  }

  if (!quotes || quotes.length === 0) {
    return (
      <div className="card">
        <div className="card-body text-center py-5">
          <i className="fas fa-file-invoice fa-3x text-muted mb-3"></i>
          <h5 className="text-muted">Aucun devis trouvé</h5>
          <p className="text-muted">Commencez par créer votre premier devis</p>
          <Link to="/quotes/new" className="btn btn-primary">
            <i className="fas fa-plus me-2"></i>
            Créer un devis
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div>
      {/* Sélecteur de vue */}
      <div className="d-flex justify-content-end mb-3">
        <div className="btn-group">
          <button
            className={`btn btn-outline-secondary ${viewMode === 'grid' ? 'active' : ''}`}
            onClick={() => setViewMode('grid')}
          >
            <i className="fas fa-th"></i>
          </button>
          <button
            className={`btn btn-outline-secondary ${viewMode === 'list' ? 'active' : ''}`}
            onClick={() => setViewMode('list')}
          >
            <i className="fas fa-list"></i>
          </button>
        </div>
      </div>

      {/* Affichage en grille */}
      {viewMode === 'grid' ? (
        <div className="row g-4">
          {quotes.map((devis) => (
            <div key={devis.id_devis} className="col-xl-4 col-lg-6 col-md-6">
              <QuoteCard 
                devis={devis}
                onDownload={handleDownloadExcel}
                onDelete={handleDelete}
                downloading={downloading}
                formatDate={formatDate}
                formatCurrency={formatCurrency}
                getStatusConfig={getStatusConfig}
                truncateDescription={truncateDescription}
              />
            </div>
          ))}
        </div>
      ) : (
        /* Affichage en liste */
        <div className="row g-3">
          {quotes.map((devis) => (
            <div key={devis.id_devis} className="col-12">
              <QuoteCardList 
                devis={devis}
                onDownload={handleDownloadExcel}
                onDelete={handleDelete}
                downloading={downloading}
                formatDate={formatDate}
                formatCurrency={formatCurrency}
                getStatusConfig={getStatusConfig}
              />
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

// Composant Carte Devis (Grid View)
const QuoteCard = ({ 
  devis, 
  onDownload, 
  onDelete, 
  downloading, 
  formatDate, 
  formatCurrency, 
  getStatusConfig, 
  truncateDescription 
}) => {
  const statusConfig = getStatusConfig(devis.statut)

  return (
    <div className="card h-100 shadow-sm border-0 hover-shadow transition-all">
      {/* En-tête avec statut */}
      <div className="card-header bg-white border-0 pb-0">
        <div className="d-flex justify-content-between align-items-start">
          <span className={`badge ${statusConfig.class} text-white d-inline-flex align-items-center gap-1`}>
            <span>{statusConfig.icon}</span>
            {statusConfig.text}
          </span>
          <small className="text-muted">#{devis.id_devis}</small>
        </div>
      </div>

      <div className="card-body">
        {/* Numéro du devis */}
        <h6 className="card-title text-primary mb-2">
          {devis.numero_devis || `DEV-${devis.id_devis}`}
        </h6>

        {/* Description */}
        <p className="card-text text-muted small mb-3">
          {truncateDescription(devis.description)}
        </p>

        {/* Informations client */}
        <div className="mb-3">
          <div className="d-flex align-items-center gap-2 mb-1">
            <i className="fas fa-user text-info"></i>
            <strong className="text-dark">Client</strong>
          </div>
          <p className="mb-0 small">
            {devis.client_nom || devis.client?.nom || 'Non spécifié'}
          </p>
        </div>

        {/* Montant total */}
        <div className="mb-3">
          <div className="d-flex align-items-center gap-2 mb-1">
            <i className="fas fa-euro-sign text-success"></i>
            <strong className="text-dark">Montant total</strong>
          </div>
          <h5 className={`mb-0 ${devis.montant_total ? 'text-success' : 'text-muted'}`}>
            {formatCurrency(devis.montant_total)}
          </h5>
          {(devis.quantite && devis.prix_unitaire) && (
            <small className="text-muted">
              {devis.quantite} × {formatCurrency(devis.prix_unitaire)}
            </small>
          )}
        </div>

        {/* Informations supplémentaires */}
        <div className="row g-2 mb-3">
          <div className="col-6">
            <small className="text-muted d-block">📅 Date génération</small>
            <small className="fw-semibold">{formatDate(devis.date_generation)}</small>
          </div>
          <div className="col-6">
            <small className="text-muted d-block">⏳ Validité</small>
            <span className={`badge ${devis.jours_validite > 7 ? 'bg-info' : 'bg-warning'} text-white`}>
              {devis.jours_validite || 30} jours
            </span>
          </div>
        </div>

        {/* Catégorie */}
        {devis.categorie && (
          <div className="bg-light rounded p-2 mb-3">
            <small className="text-muted d-block">Catégorie</small>
            <small className="fw-semibold">{devis.categorie}</small>
          </div>
        )}
      </div>

      {/* Actions */}
      <div className="card-footer bg-white border-0 pt-0">
        <div className="d-flex justify-content-between align-items-center">
          <div className="d-flex gap-1">
            <Link 
              to={`/quotes/${devis.id_devis}`}
              className="btn btn-sm btn-outline-primary"
              title="Voir les détails"
            >
              <i className="fas fa-eye"></i>
            </Link>
            <Link 
              to={`/quotes/${devis.id_devis}/edit`}
              className="btn btn-sm btn-outline-secondary"
              title="Modifier le devis"
            >
              <i className="fas fa-edit"></i>
            </Link>
          </div>
          <div className="d-flex gap-1">
            <button 
              className={`btn btn-sm ${downloading === devis.id_devis ? 'btn-warning' : 'btn-success'}`}
              title="Télécharger Excel"
              onClick={() => onDownload(devis)}
              disabled={downloading === devis.id_devis}
            >
              {downloading === devis.id_devis ? (
                <i className="fas fa-spinner fa-spin"></i>
              ) : (
                <i className="fas fa-file-excel"></i>
              )}
            </button>
            <button 
              className="btn btn-sm btn-outline-danger"
              title="Supprimer le devis"
              onClick={() => onDelete(devis.id_devis)}
            >
              <i className="fas fa-trash"></i>
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

// Composant Liste Devis (List View)
const QuoteCardList = ({ 
  devis, 
  onDownload, 
  onDelete, 
  downloading, 
  formatDate, 
  formatCurrency, 
  getStatusConfig 
}) => {
  const statusConfig = getStatusConfig(devis.statut)

  return (
    <div className="card shadow-sm border-0 hover-shadow transition-all">
      <div className="card-body">
        <div className="row align-items-center">
          <div className="col-md-2">
            <div className="d-flex align-items-center gap-3">
              <span className={`badge ${statusConfig.class} text-white d-inline-flex align-items-center gap-1`}>
                <span>{statusConfig.icon}</span>
                {statusConfig.text}
              </span>
            </div>
          </div>
          <div className="col-md-2">
            <div>
              <strong className="d-block text-primary">
                {devis.numero_devis || `DEV-${devis.id_devis}`}
              </strong>
              <small className="text-muted">ID: {devis.id_devis}</small>
            </div>
          </div>
          <div className="col-md-2">
            <strong className="d-block">{devis.client_nom || devis.client?.nom || 'N/A'}</strong>
            <small className="text-muted text-truncate d-block" style={{maxWidth: '150px'}}>
              {devis.description ? truncateDescription(devis.description, 50) : 'Aucune description'}
            </small>
          </div>
          <div className="col-md-2">
            <strong className="text-success d-block">{formatCurrency(devis.montant_total)}</strong>
            <small className="text-muted">
              {devis.jours_validite || 30} jours validité
            </small>
          </div>
          <div className="col-md-2">
            <small className="text-muted d-block">Date</small>
            <small className="fw-semibold">{formatDate(devis.date_generation)}</small>
          </div>
          <div className="col-md-2">
            <div className="d-flex gap-1 justify-content-end">
              <Link 
                to={`/quotes/${devis.id_devis}`}
                className="btn btn-sm btn-outline-primary"
                title="Voir les détails"
              >
                <i className="fas fa-eye"></i>
              </Link>
              <Link 
                to={`/quotes/${devis.id_devis}/edit`}
                className="btn btn-sm btn-outline-secondary"
                title="Modifier le devis"
              >
                <i className="fas fa-edit"></i>
              </Link>
              <button 
                className={`btn btn-sm ${downloading === devis.id_devis ? 'btn-warning' : 'btn-success'}`}
                title="Télécharger Excel"
                onClick={() => onDownload(devis)}
                disabled={downloading === devis.id_devis}
              >
                {downloading === devis.id_devis ? (
                  <i className="fas fa-spinner fa-spin"></i>
                ) : (
                  <i className="fas fa-file-excel"></i>
                )}
              </button>
              <button 
                className="btn btn-sm btn-outline-danger"
                title="Supprimer le devis"
                onClick={() => onDelete(devis.id_devis)}
              >
                <i className="fas fa-trash"></i>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

// Fonction de troncation pour la liste
const truncateDescription = (text, maxLength = 100) => {
  if (!text) return 'Aucune description'
  if (text.length <= maxLength) return text
  return text.substring(0, maxLength) + '...'
}

export default QuoteTable