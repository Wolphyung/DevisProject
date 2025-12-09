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
  const [saving, setSaving] = useState(false) // 🔥 NOUVEAU: État de sauvegarde
  const [projectId, setProjectId] = useState('')
  const [projects, setProjects] = useState([])
  const [filteredProjects, setFilteredProjects] = useState([])
  const [projectsLoading, setProjectsLoading] = useState(true)
  const [selectedProject, setSelectedProject] = useState(null)
  const [contactData, setContactData] = useState(null)
  const [error, setError] = useState(null)
  const [showIAResult, setShowIAResult] = useState(false)
  const [aiQuotePreview, setAiQuotePreview] = useState(null)
  const [savedQuote, setSavedQuote] = useState(null) // 🔥 NOUVEAU: Devis sauvegardé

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

  const handleGenerateQuote = async () => {
    setLoading(true)
    setError(null)
    setAiQuotePreview(null)
    setShowIAResult(true)

    try {
      // 🔥 Simulation IA (remplacez par votre vrai appel API)
      const aiResult = await simulateAIQuoteGeneration(description)
      setAiQuotePreview(aiResult)
    } catch (err) {
      console.error('Erreur génération IA:', err)
      setError('Erreur lors de la génération IA')
    } finally {
      setLoading(false)
    }
  }

  // 🔥 FONCTION: Simulation de l'IA
  const simulateAIQuoteGeneration = async (projectDescription) => {
    return new Promise((resolve) => {
      setTimeout(() => {
        const descriptionLength = projectDescription.length
        const baseAmount = descriptionLength * 15
        const totalAmount = Math.max(500, Math.min(baseAmount, 15000))
        
        const categories = ['Développement Web', 'Design Graphique', 'Marketing Digital', 'Consulting IT']
        const randomCategory = categories[Math.floor(Math.random() * categories.length)]
        
        const quote = {
          quote_number: `DEV-${new Date().getFullYear()}${(new Date().getMonth()+1).toString().padStart(2,'0')}${Math.floor(Math.random()*9000+1000)}`,
          total_amount: totalAmount,
          currency: 'EUR',
          validity_days: 30,
          category: randomCategory,
          ai_confidence: (Math.random() * 30 + 70).toFixed(1) + '%',
          items: [
            {
              description: `Développement ${randomCategory.toLowerCase()}`,
              quantity: 1,
              unit_price: totalAmount * 0.6,
              total: totalAmount * 0.6
            },
            {
              description: 'Services de gestion de projet',
              quantity: 1,
              unit_price: totalAmount * 0.2,
              total: totalAmount * 0.2
            },
            {
              description: 'Support technique et maintenance',
              quantity: 1,
              unit_price: totalAmount * 0.15,
              total: totalAmount * 0.15
            },
            {
              description: 'Formation et documentation',
              quantity: 1,
              unit_price: totalAmount * 0.05,
              total: totalAmount * 0.05
            }
          ],
          summary: `L'IA a analysé votre projet de "${projectDescription.substring(0, 50)}..." et a estimé un budget de ${totalAmount.toLocaleString()}€ pour ${randomCategory}.`
        }
        
        resolve(quote)
      }, 1500)
    })
  }

  // 🔥 FONCTION PRINCIPALE: Enregistrer le devis dans la base de données
  const handleSaveAIQuote = async () => {
    if (!aiQuotePreview) return
    
    setSaving(true)
    setError(null)

    try {
      // 🔥 Préparer les données pour l'API
      const quoteData = {
        id_project: projectId || null,
        numero_devis: aiQuotePreview.quote_number,
        montant_total: aiQuotePreview.total_amount,
        devise: aiQuotePreview.currency,
        jours_validite: aiQuotePreview.validity_days,
        statut: 'brouillon',
        description: description || 'Devis généré par IA',
        quantite: 1,
        prix_unitaire: aiQuotePreview.total_amount,
        categorie: aiQuotePreview.category,
        date_generation: new Date().toISOString(),
        items_data: aiQuotePreview.items // 🔥 Stocke les items en JSON
      }

      console.log('Envoi des données au serveur:', quoteData)

      // 🔥 Appel API pour créer le devis
      const response = await quoteAPI.create(quoteData)
      
      console.log('Réponse serveur:', response.data)
      
      // 🔥 Stocker le devis créé
      const savedQuoteData = response.data.data || response.data
      setSavedQuote(savedQuoteData)
      
      // Afficher un message de succès
      alert(`Devis ${savedQuoteData.numero_devis} créé avec succès !`)
      
      // 🔥 Rediriger automatiquement vers la page des devis après 2 secondes
      setTimeout(() => {
        navigate('/quotes')
      }, 2000)
      
    } catch (err) {
      console.error('Erreur détaillée sauvegarde devis:', err)
      
      // Afficher des détails d'erreur
      if (err.response) {
        console.error('Erreur serveur:', err.response.data)
        setError(`Erreur serveur: ${err.response.data.message || JSON.stringify(err.response.data)}`)
      } else if (err.request) {
        setError('Pas de réponse du serveur. Vérifiez votre connexion.')
      } else {
        setError(`Erreur: ${err.message}`)
      }
    } finally {
      setSaving(false)
    }
  }

  const showProjectSelection = !contactData && !projectId
  const showFileUpload = !contactData && !projectId
  const showDescription = !contactData && !projectId
  const canGenerate = projectId || contactData ? true : (files.length > 0 || description.trim().length > 0)

  // 🔥 Afficher le message de succès après sauvegarde
  if (savedQuote) {
    return (
      <div className="d-flex">
        <Sidebar />
        <div className="container-fluid py-4" style={{ marginLeft: '250px' }}>
          <div className="card border-success shadow-sm">
            <div className="card-header bg-success text-white">
              <h5 className="mb-0">
                <i className="fas fa-check-circle me-2"></i>Devis créé avec succès !
              </h5>
            </div>
            <div className="card-body">
              <div className="text-center py-4">
                <div className="mb-3">
                  <i className="fas fa-check-circle text-success" style={{ fontSize: '4rem' }}></i>
                </div>
                <h4 className="text-success">Devis {savedQuote.numero_devis} enregistré</h4>
                <p className="text-muted">Redirection vers la liste des devis...</p>
                <div className="spinner-border text-success mt-3" role="status">
                  <span className="visually-hidden">Loading...</span>
                </div>
              </div>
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
        <div className="text-center mb-4">
          <h1 className="h3 fw-bold">Générer un nouveau devis</h1>
          <p className="text-muted">Décrivez votre projet et notre IA générera un devis détaillé</p>
        </div>

        {error && (
          <div className="alert alert-danger mb-3">
            <h6 className="alert-heading"><i className="fas fa-exclamation-triangle me-2"></i>Erreur</h6>
            <p>{error}</p>
            <button className="btn btn-sm btn-outline-danger mt-2" onClick={() => setError(null)}>
              Fermer
            </button>
          </div>
        )}

        <div className="card shadow-sm p-4">
          {/* 🔥 SECTION: Résultat de l'IA */}
          {showIAResult && aiQuotePreview && !loading && (
            <div className="card border-info mb-4">
              <div className="card-header bg-info text-white d-flex justify-content-between align-items-center">
                <h5 className="mb-0">
                  <i className="fas fa-robot me-2"></i>Résultat de l'Intelligence Artificielle
                </h5>
                <span className="badge bg-light text-info">{aiQuotePreview.ai_confidence} confiance</span>
              </div>
              <div className="card-body">
                <div className="row">
                  <div className="col-md-8">
                    <div className="alert alert-light">
                      <p className="mb-0"><strong>Analyse IA :</strong> {aiQuotePreview.summary}</p>
                    </div>
                    
                    <h6 className="mt-3">Détails du devis proposé :</h6>
                    <div className="table-responsive">
                      <table className="table table-sm table-hover">
                        <thead className="table-light">
                          <tr>
                            <th>Description</th>
                            <th>Quantité</th>
                            <th>Prix unitaire</th>
                            <th>Total</th>
                          </tr>
                        </thead>
                        <tbody>
                          {aiQuotePreview.items.map((item, idx) => (
                            <tr key={idx}>
                              <td>{item.description}</td>
                              <td className="text-center">{item.quantity}</td>
                              <td className="text-end">{item.unit_price.toFixed(2)} €</td>
                              <td className="text-end fw-bold">{item.total.toFixed(2)} €</td>
                            </tr>
                          ))}
                        </tbody>
                        <tfoot className="table-primary">
                          <tr>
                            <td colSpan="3" className="text-end fw-bold">Total TTC :</td>
                            <td className="text-end fw-bold fs-5">{aiQuotePreview.total_amount.toFixed(2)} €</td>
                          </tr>
                        </tfoot>
                      </table>
                    </div>
                  </div>
                  <div className="col-md-4">
                    <div className="card border-success">
                      <div className="card-header bg-success text-white">
                        <h6 className="mb-0">Synthèse du devis</h6>
                      </div>
                      <div className="card-body">
                        <ul className="list-unstyled mb-3">
                          <li className="mb-2">
                            <strong>Numéro :</strong><br/>
                            <code className="text-primary">{aiQuotePreview.quote_number}</code>
                          </li>
                          <li className="mb-2">
                            <strong>Montant total :</strong><br/>
                            <span className="fs-5 fw-bold text-success">
                              {aiQuotePreview.total_amount.toLocaleString()} €
                            </span>
                          </li>
                          <li className="mb-2">
                            <strong>Validité :</strong><br/>
                            {aiQuotePreview.validity_days} jours
                          </li>
                          <li className="mb-2">
                            <strong>Catégorie :</strong><br/>
                            <span className="badge bg-info">{aiQuotePreview.category}</span>
                          </li>
                        </ul>
                        
                        <div className="d-grid gap-2">
                          <button 
                            className="btn btn-success btn-lg" 
                            onClick={handleSaveAIQuote}
                            disabled={saving}
                          >
                            {saving ? (
                              <>
                                <span className="spinner-border spinner-border-sm me-2"></span>
                                Enregistrement...
                              </>
                            ) : (
                              <>
                                <i className="fas fa-save me-2"></i>
                                Enregistrer ce devis
                              </>
                            )}
                          </button>
                          
                          <button 
                            className="btn btn-outline-secondary" 
                            onClick={() => setShowIAResult(false)}
                            disabled={saving}
                          >
                            <i className="fas fa-redo me-2"></i>
                            Régénérer avec l'IA
                          </button>
                          
                          <button 
                            className="btn btn-outline-info" 
                            onClick={() => navigate('/quotes')}
                          >
                            <i className="fas fa-list me-2"></i>
                            Voir tous les devis
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* SECTION: Formulaire principal */}
          <form onSubmit={(e) => { e.preventDefault(); handleGenerateQuote(); }}>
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
                  <div className="text-center py-2">
                    <div className="spinner-border spinner-border-sm text-primary me-2"></div>
                    Chargement des projets...
                  </div>
                ) : (
                  <select value={projectId} onChange={handleProjectChange} className="form-select">
                    <option value="">-- Créer un nouveau projet --</option>
                    {filteredProjects.map(proj => (
                      <option key={proj.id || proj.id_projet} value={proj.id || proj.id_projet}>
                        {proj.title || proj.titre || `Projet #${proj.id || proj.id_projet}`} 
                        {proj.client?.name || proj.client_nom ? ` - ${proj.client?.name || proj.client_nom}` : ''}
                      </option>
                    ))}
                  </select>
                )}
              </div>
            )}

            {selectedProject && (
              <div className="alert alert-success mb-3">
                <div className="d-flex justify-content-between">
                  <strong>Projet sélectionné: {selectedProject.title || selectedProject.titre}</strong>
                  <button 
                    type="button" 
                    className="btn-close" 
                    onClick={() => {
                      setProjectId('')
                      setSelectedProject(null)
                    }}
                    aria-label="Fermer"
                  ></button>
                </div>
                {selectedProject.description && <p className="mb-1">{selectedProject.description}</p>}
                {selectedProject.files && selectedProject.files.length > 0 && (
                  <div>
                    <strong>Fichiers attachés:</strong>
                    <ul className="mb-0">
                      {selectedProject.files.map((file, idx) => (
                        <li key={idx}>
                          <a href={`http://localhost:8000/storage/${file.file_path}`} target="_blank" rel="noreferrer">
                            <i className="fas fa-file me-1"></i>{file.file_name}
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
                <label className="form-label fw-bold">Fichiers du projet (optionnel)</label>
                <input 
                  type="file" 
                  multiple 
                  onChange={handleFileChange} 
                  className="form-control"
                />
                <small className="text-muted">Téléchargez des documents pour aider l'IA à mieux comprendre votre projet</small>
              </div>
            )}

            {showDescription && (
              <div className="mb-3">
                <label className="form-label fw-bold">
                  Description du projet
                  <span className="text-danger"> *</span>
                </label>
                <textarea 
                  value={description} 
                  onChange={(e) => setDescription(e.target.value)} 
                  className="form-control" 
                  rows="6" 
                  placeholder="Décrivez votre projet en détail : objectifs, fonctionnalités, délais, budget approximatif..."
                  required
                ></textarea>
                <div className="d-flex justify-content-between mt-1">
                  <small className="text-muted">Plus la description est précise, plus l'IA sera précise !</small>
                  <small className={description.length > 50 ? 'text-success' : 'text-warning'}>
                    {description.length} caractères
                  </small>
                </div>
              </div>
            )}

            <div className="text-center mt-4">
              <button 
                type="submit" 
                className="btn btn-primary btn-lg px-5" 
                disabled={!canGenerate || loading}
              >
                {loading ? (
                  <>
                    <span className="spinner-border spinner-border-sm me-2"></span>
                    Analyse en cours par l'IA...
                  </>
                ) : (
                  <>
                    <i className="fas fa-robot me-2"></i>
                    Analyser avec l'IA
                  </>
                )}
              </button>
              
              {(projectId || contactData) && (
                <button 
                  type="button" 
                  className="btn btn-outline-secondary btn-lg px-5 ms-3" 
                  onClick={() => {
                    setProjectId('')
                    setSelectedProject(null)
                    setContactData(null)
                    setDescription('')
                    setFiles([])
                    setShowIAResult(false)
                    setAiQuotePreview(null)
                  }}
                >
                  <i className="fas fa-redo me-2"></i>
                  Recommencer
                </button>
              )}
            </div>
          </form>
        </div>
      </div>
    </div>
  )
}

export default NewQuote