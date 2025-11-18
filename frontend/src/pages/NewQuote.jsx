// src/pages/NewQuote.jsx
import React, { useState, useEffect } from 'react'
import { useNavigate, useSearchParams, useLocation } from 'react-router-dom'
import { quoteAPI, projectAPI } from '../services/api'
import Sidebar from "../components/layout/Sidebar"

const NewQuote = () => {
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const location = useLocation()

  const [description, setDescription] = useState('')
  const [files, setFiles] = useState([])
  const [loading, setLoading] = useState(false)
  const [quote, setQuote] = useState(null)
  const [projectId, setProjectId] = useState('')
  const [projects, setProjects] = useState([])
  const [filteredProjects, setFilteredProjects] = useState([])
  const [projectsLoading, setProjectsLoading] = useState(true)
  const [selectedProject, setSelectedProject] = useState(null)
  const [contactData, setContactData] = useState(null)
  const [error, setError] = useState(null)

  const projectIdFromUrl = searchParams.get('project')

  // Récupérer le contact ou le projet depuis le state de navigation
  useEffect(() => {
    if (location.state?.contact) {
      setContactData(location.state.contact)
      if (location.state.contact.project_description) {
        setDescription(location.state.contact.project_description)
      }
    }
    if (location.state?.project) {
      const proj = location.state.project
      setSelectedProject(proj)
      setProjectId(proj.id || proj.id_projet)
      if (proj.description) setDescription(proj.description)
      if (proj.files) setFiles(proj.files)
    }
  }, [location.state])

  // Charger les projets
  useEffect(() => {
    fetchProjects()
  }, [])

  // Mettre à jour projectId si fourni dans l'URL
  useEffect(() => {
    if (projectIdFromUrl) {
      setProjectId(projectIdFromUrl)
      fetchProjectDetails(projectIdFromUrl)
    }
  }, [projectIdFromUrl])

  const fetchProjects = async () => {
    try {
      const response = await projectAPI.getAll()
      const allProjects = response.data.data || response.data
      setProjects(allProjects)

      const draftProjects = allProjects.filter(project => {
        const status = project.statut?.toLowerCase() || project.status?.toLowerCase()
        return status === 'brouillon' || status === 'draft'
      })
      setFilteredProjects(draftProjects)
    } catch (err) {
      console.error('Erreur chargement projets:', err)
      alert('Erreur lors du chargement des projets')
    } finally {
      setProjectsLoading(false)
    }
  }

  const fetchProjectDetails = async (projId) => {
    try {
      const response = await projectAPI.getById(projId)
      const proj = response.data.data || response.data
      setSelectedProject(proj)
      if (proj.files) setFiles(proj.files)
      if (proj.description) setDescription(proj.description)
    } catch (err) {
      console.error('Erreur chargement détails projet:', err)
    }
  }

  const handleProjectChange = async (e) => {
    const newProjectId = e.target.value
    setProjectId(newProjectId)
    if (newProjectId) {
      await fetchProjectDetails(newProjectId)
    } else {
      setSelectedProject(null)
      setFiles([])
      setDescription('')
    }
  }

  const handleFileChange = (e) => setFiles(Array.from(e.target.files))

  const handleGenerateQuote = async (e) => {
    e.preventDefault()
    setLoading(true)
    setError(null)

    try {
      const formData = new FormData()

      if (!projectId && !contactData) {
        formData.append('description', description)
        files.forEach(file => formData.append('files[]', file))
      } else if (contactData && !projectId) {
        formData.append('description', description)
      }

      if (projectId) formData.append('project_id', projectId)
      if (contactData?.id) formData.append('contact_id', contactData.id)

      const response = await quoteAPI.generate(projectId || 'new', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
        timeout: 60000
      })

      setQuote(response.data.quote)

      // Mettre à jour le statut du projet si projet sélectionné
      if (projectId) {
        try {
          await projectAPI.update(projectId, { statut: 'termine' })
        } catch (err) {
          console.error('Erreur mise à jour statut projet:', err)
        }
      }

    } catch (err) {
      console.error('Erreur génération devis:', err)
      setError(err.response?.data?.message || err.message || 'Erreur lors de la génération')
      alert(error)
    } finally {
      setLoading(false)
    }
  }

  const handleDownload = async () => {
    if (!quote) return
    try {
      const response = await quoteAPI.download(quote.id)
      const url = window.URL.createObjectURL(new Blob([response.data]))
      const link = document.createElement('a')
      link.href = url
      link.setAttribute('download', `devis-${quote.quote_number}.xlsx`)
      document.body.appendChild(link)
      link.click()
      link.remove()
    } catch (err) {
      console.error('Erreur téléchargement devis:', err)
      alert('Erreur lors du téléchargement')
    }
  }

  const showProjectSelection = !contactData && !projectId
  const showFileUpload = !contactData && !projectId
  const showDescription = !contactData && !projectId
  const canGenerate = projectId || contactData ? true : (files.length > 0 || description.trim().length > 0)

  return (
    <div className="d-flex">
      <Sidebar />

      <div className="container-fluid py-4" style={{ marginLeft: '250px' }}>
        <div className="text-center mb-4">
          <h1 className="h3 fw-bold">Générer un nouveau devis</h1>
          <p className="text-muted">Décrivez votre projet et notre IA générera un devis détaillé</p>
        </div>

        {error && (
          <div className="alert alert-danger mb-3">
            <h6 className="alert-heading"><i className="fas fa-exclamation-triangle me-2"></i>Erreur de génération</h6>
            <p>{error}</p>
          </div>
        )}

        {!quote ? (
          <form onSubmit={handleGenerateQuote} className="card shadow-sm p-4">

            {contactData && (
              <div className="alert alert-info mb-3">
                <strong>Devis basé sur le contact: {contactData.email}</strong>
                {contactData.project_title && <p>Titre: {contactData.project_title}</p>}
                {contactData.project_description && <p>Description: {contactData.project_description}</p>}
              </div>
            )}

            {showProjectSelection && (
              <div className="mb-3">
                <label className="form-label fw-bold">Choisir un projet existant (optionnel)</label>
                {projectsLoading ? (
                  <div className="text-center py-2">Chargement des projets...</div>
                ) : (
                  <select value={projectId} onChange={handleProjectChange} className="form-select">
                    <option value="">-- Créer un nouveau projet --</option>
                    {filteredProjects.map(proj => (
                      <option key={proj.id || proj.id_projet} value={proj.id || proj.id_projet}>
                        {proj.title || proj.titre || `Projet #${proj.id || proj.id_projet}`} {proj.client?.name || proj.client_nom || ''}
                      </option>
                    ))}
                  </select>
                )}
              </div>
            )}

            {selectedProject && (
              <div className="alert alert-success mb-3">
                <strong>Projet sélectionné: {selectedProject.title || selectedProject.titre}</strong>
                {selectedProject.description && <p>{selectedProject.description}</p>}
                {selectedProject.files && selectedProject.files.length > 0 && (
                  <div>
                    <strong>Fichiers attachés:</strong>
                    <ul>
                      {selectedProject.files.map((file, idx) => (
                        <li key={idx}>
                          <a href={`http://localhost:8000/storage/${file.file_path}`} target="_blank" rel="noreferrer">
                            {file.file_name}
                          </a>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            )}

            {showFileUpload && (
              <div className="mb-3">
                <label className="form-label fw-bold">Fichiers du projet</label>
                <input type="file" multiple onChange={handleFileChange} className="form-control"/>
              </div>
            )}

            {showDescription && (
              <div className="mb-3">
                <label className="form-label fw-bold">Description du projet</label>
                <textarea value={description} onChange={(e)=>setDescription(e.target.value)} className="form-control" rows="6" placeholder="Décrivez votre projet..."></textarea>
              </div>
            )}

            <div className="text-center mt-4">
              <button type="submit" className="btn btn-primary btn-lg px-5" disabled={!canGenerate || loading}>
                {loading ? <>Génération...</> : <>Générer le devis</>}
              </button>
              {(projectId || contactData) && (
                <button type="button" className="btn btn-outline-secondary btn-lg px-5 ms-3" onClick={() => {
                  setProjectId('')
                  setSelectedProject(null)
                  setContactData(null)
                  setDescription('')
                  setFiles([])
                }}>Recommencer</button>
              )}
            </div>

          </form>
        ) : (
          <div className="card border-success shadow-sm p-4">
            <h5>Devis généré avec succès !</h5>
            <QuoteSummary quote={quote} />
            <div className="d-flex gap-2 mt-4">
              <button className="btn btn-success" onClick={handleDownload}>Télécharger Excel</button>
              <button className="btn btn-outline-primary" onClick={() => {
                setQuote(null)
                setDescription('')
                setFiles([])
                setProjectId('')
                setSelectedProject(null)
                setContactData(null)
              }}>Créer un nouveau devis</button>
              <button className="btn btn-secondary" onClick={() => navigate('/quotes')}>Voir tous les devis</button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

const QuoteSummary = ({ quote }) => (
  <div className="row g-3 mb-3">
    <div className="col-md-6">
      <div className="card border-success p-3">
        <h5>Résumé du devis</h5>
        <ul className="list-unstyled mb-0">
          <li>Numéro: {quote.quote_number}</li>
          <li>Montant total: {quote.total_amount?.toLocaleString()} {quote.currency}</li>
          <li>Validité: {quote.validity_days} jours</li>
          <li>Statut: <span className="badge bg-secondary">{quote.statut || 'Brouillon'}</span></li>
        </ul>
      </div>
    </div>
    <div className="col-md-6">
      <div className="card border-success p-3">
        <h5>Éléments inclus</h5>
        <ul className="mb-0">
          {quote.items?.slice(0,4).map((item,idx)=>(<li key={idx}>• {item.description}</li>))}
          {quote.items?.length > 4 && <li className="text-primary">... et {quote.items.length - 4} autres éléments</li>}
          {(!quote.items || quote.items.length===0) && <li className="text-muted">Aucun élément détaillé</li>}
        </ul>
      </div>
    </div>
  </div>
)

export default NewQuote
