import React, { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { quoteAPI, projectAPI } from '../services/api'
import { aiService } from '../services/aiService'
import Sidebar from "../components/layout/Sidebar";

const QuoteGenerator = () => {
  const navigate = useNavigate()
  const [description, setDescription] = useState('')
  const [files, setFiles] = useState([])
  const [loading, setLoading] = useState(false)
  const [analyzing, setAnalyzing] = useState(false)
  const [quote, setQuote] = useState(null)
  const [projectId, setProjectId] = useState('')
  const [projects, setProjects] = useState([])
  const [projectsLoading, setProjectsLoading] = useState(true)
  
  // États pour l'IA
  const [aiSuggestions, setAiSuggestions] = useState([])
  const [extractedSpecs, setExtractedSpecs] = useState('')
  const [isAnalyzingFiles, setIsAnalyzingFiles] = useState(false)
  const [generationMode, setGenerationMode] = useState('auto') // 'auto', 'manual', 'assisted'

  // Charger les projets au montage du composant
  useEffect(() => {
    fetchProjects()
  }, [])

  // Analyser automatiquement les fichiers quand ils sont ajoutés
  useEffect(() => {
    if (files.length > 0 && generationMode === 'auto') {
      analyzeFilesWithAI()
    }
  }, [files])

  const fetchProjects = async () => {
    try {
      const response = await projectAPI.getAll()
      setProjects(response.data.data || response.data)
    } catch (error) {
      console.error('Erreur chargement projets:', error)
    } finally {
      setProjectsLoading(false)
    }
  }

  const analyzeFilesWithAI = async () => {
    if (files.length === 0) return
    
    setIsAnalyzingFiles(true)
    try {
      const analysis = await aiService.analyzeFiles(files)
      setExtractedSpecs(analysis.specifications)
      
      // Si une description existe déjà, fusionner avec les spécifications extraites
      if (description) {
        setDescription(prev => `${prev}\n\n--- Spécifications extraites des fichiers ---\n${analysis.specifications}`)
      } else {
        setDescription(analysis.specifications)
      }
      
      setAiSuggestions(analysis.suggestions || [])
    } catch (error) {
      console.error('Erreur analyse IA:', error)
    } finally {
      setIsAnalyzingFiles(false)
    }
  }

  const generateAISuggestions = async () => {
    if (!description.trim()) return
    
    setAnalyzing(true)
    try {
      const suggestions = await aiService.suggestImprovements({ description })
      setAiSuggestions(suggestions.items || [])
    } catch (error) {
      console.error('Erreur suggestions IA:', error)
    } finally {
      setAnalyzing(false)
    }
  }

  const applySuggestion = (suggestion) => {
    setDescription(prev => `${prev}\n\n${suggestion.description}`)
    setAiSuggestions(prev => prev.filter(s => s.id !== suggestion.id))
  }

  const handleFileChange = (e) => {
    const newFiles = Array.from(e.target.files)
    setFiles(newFiles)
  }

  const handleGenerateQuote = async (e) => {
    e.preventDefault()
    setLoading(true)

    try {
      let finalDescription = description

      // Si mode auto et fichiers présents, analyser d'abord
      if (generationMode === 'auto' && files.length > 0 && !extractedSpecs) {
        await analyzeFilesWithAI()
      }

      // Générer le devis avec IA
      const aiResponse = await aiService.generateQuoteFromDescription(finalDescription, {
        projectId,
        filesCount: files.length
      })

      // Créer le devis dans la base de données
      const devisData = {
        id_projet: projectId || null,
        numero_devis: generateDevisNumber(),
        montant_total: aiResponse.estimated_cost,
        devise: 'MGA',
        jours_validite: 30,
        statut: 'brouillon',
        description: finalDescription,
        quantite: 1,
        prix_unitaire: aiResponse.estimated_cost,
        categorie: aiResponse.project_type || 'Général'
      }

      const response = await quoteAPI.create(devisData)
      setQuote(response.data.data)

    } catch (error) {
      console.error('Erreur génération devis:', error)
      alert('Erreur lors de la génération du devis')
    } finally {
      setLoading(false)
    }
  }

  const generateDevisNumber = () => {
    const date = new Date()
    return `DEV-${date.getFullYear()}${(date.getMonth() + 1).toString().padStart(2, '0')}${date.getDate().toString().padStart(2, '0')}-${Math.random().toString(36).substr(2, 5).toUpperCase()}`
  }

  const handleDownload = async () => {
    if (!quote) return
    try {
      const response = await quoteAPI.downloadExcel(quote.id_devis)
      const url = window.URL.createObjectURL(new Blob([response.data]))
      const link = document.createElement('a')
      link.href = url
      link.setAttribute('download', `devis-${quote.numero_devis}.xlsx`)
      document.body.appendChild(link)
      link.click()
      link.remove()
    } catch (error) {
      console.error('Erreur téléchargement devis:', error)
      alert('Erreur lors du téléchargement')
    }
  }

  const canGenerate = files.length > 0 || description.trim().length > 0

  return (
    <div className="d-flex">
      <Sidebar />
      
      <div className="container-fluid py-4" style={{ marginLeft: '250px' }}>
        <div className="text-center mb-4">
          <h1 className="h3 fw-bold">
            <i className="fas fa-robot me-2 text-primary"></i>
            Générer un devis avec IA
          </h1>
          <p className="text-muted">Notre IA analyse votre projet et génère un devis détaillé automatiquement</p>
        </div>

        {!quote ? (
          <form onSubmit={handleGenerateQuote} className="card shadow-sm p-4">
            {/* Mode de génération */}
            <div className="mb-4">
              <label className="form-label fw-bold">Mode de génération IA</label>
              <div className="btn-group w-100" role="group">
                <input
                  type="radio"
                  className="btn-check"
                  name="generationMode"
                  id="modeAuto"
                  checked={generationMode === 'auto'}
                  onChange={() => setGenerationMode('auto')}
                />
                <label className="btn btn-outline-primary" htmlFor="modeAuto">
                  <i className="fas fa-bolt me-2"></i>
                  Auto
                </label>

                <input
                  type="radio"
                  className="btn-check"
                  name="generationMode"
                  id="modeAssisted"
                  checked={generationMode === 'assisted'}
                  onChange={() => setGenerationMode('assisted')}
                />
                <label className="btn btn-outline-primary" htmlFor="modeAssisted">
                  <i className="fas fa-hands-helping me-2"></i>
                  Assisté
                </label>

                <input
                  type="radio"
                  className="btn-check"
                  name="generationMode"
                  id="modeManual"
                  checked={generationMode === 'manual'}
                  onChange={() => setGenerationMode('manual')}
                />
                <label className="btn btn-outline-primary" htmlFor="modeManual">
                  <i className="fas fa-user me-2"></i>
                  Manuel
                </label>
              </div>
              <small className="text-muted mt-1 d-block">
                {generationMode === 'auto' && 'L\'IA analyse automatiquement les fichiers et génère le devis'}
                {generationMode === 'assisted' && 'L\'IA suggère des éléments que vous pouvez ajouter'}
                {generationMode === 'manual' && 'Vous contrôlez entièrement le processus'}
              </small>
            </div>

            {/* Sélection du projet */}
            <div className="mb-3">
              <label className="form-label fw-bold">Projet associé</label>
              {projectsLoading ? (
                <div className="text-center py-2">
                  <div className="spinner-border spinner-border-sm me-2"></div>
                  Chargement des projets...
                </div>
              ) : (
                <select
                  value={projectId}
                  onChange={(e) => setProjectId(e.target.value)}
                  className="form-select"
                >
                  <option value="">-- Nouveau projet --</option>
                  {projects.map((project) => (
                    <option key={project.id_projet} value={project.id_projet}>
                      {project.titre || project.title}
                    </option>
                  ))}
                </select>
              )}
            </div>

            {/* Upload de fichiers avec analyse IA */}
            <div className="mb-4">
              <label className="form-label fw-bold">
                <i className="fas fa-file-upload me-2"></i>
                Fichiers du projet {isAnalyzingFiles && <span className="spinner-border spinner-border-sm ms-2"></span>}
              </label>
              <input
                type="file"
                multiple
                onChange={handleFileChange}
                className="form-control"
                accept=".pdf,.doc,.docx,.xls,.xlsx,.jpg,.png,.txt"
              />
              {files.length > 0 && (
                <div className="mt-2">
                  <small className="text-muted">
                    {files.length} fichier(s) - {generationMode === 'auto' ? 'Analyse IA en cours...' : 'Prêts'}
                  </small>
                  {generationMode !== 'auto' && (
                    <button
                      type="button"
                      className="btn btn-sm btn-outline-primary ms-2"
                      onClick={analyzeFilesWithAI}
                    >
                      <i className="fas fa-brain me-1"></i>
                      Analyser avec IA
                    </button>
                  )}
                </div>
              )}
            </div>

            {/* Description avec assistance IA */}
            <div className="mb-4">
              <div className="d-flex justify-content-between align-items-center mb-2">
                <label className="form-label fw-bold">
                  <i className="fas fa-comment-dots me-2"></i>
                  Description du projet
                </label>
                {generationMode === 'assisted' && description && (
                  <button
                    type="button"
                    className="btn btn-sm btn-outline-info"
                    onClick={generateAISuggestions}
                    disabled={analyzing}
                  >
                    {analyzing ? (
                      <span className="spinner-border spinner-border-sm me-1"></span>
                    ) : (
                      <i className="fas fa-lightbulb me-1"></i>
                    )}
                    Suggestions IA
                  </button>
                )}
              </div>
              
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="form-control"
                rows="6"
                placeholder="Décrivez votre projet en détail : objectifs, fonctionnalités souhaitées, public cible, contraintes techniques, délais, budget approximatif..."
              ></textarea>
              
              {/* Suggestions IA */}
              {aiSuggestions.length > 0 && (
                <div className="mt-3">
                  <h6 className="text-primary">
                    <i className="fas fa-robot me-1"></i>
                    Suggestions de l'IA :
                  </h6>
                  <div className="list-group">
                    {aiSuggestions.map((suggestion, index) => (
                      <div key={index} className="list-group-item d-flex justify-content-between align-items-center">
                        <small>{suggestion.description}</small>
                        <button
                          type="button"
                          className="btn btn-sm btn-success"
                          onClick={() => applySuggestion(suggestion)}
                        >
                          <i className="fas fa-plus me-1"></i>
                          Ajouter
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Bouton générer */}
            <div className="text-center mt-4">
              <button
                type="submit"
                className="btn btn-primary btn-lg px-5"
                disabled={!canGenerate || loading}
              >
                {loading ? (
                  <>
                    <span className="spinner-border spinner-border-sm me-2"></span>
                    <i className="fas fa-brain me-2"></i>
                    L'IA génère votre devis...
                  </>
                ) : (
                  <>
                    <i className="fas fa-robot me-2"></i>
                    Générer le devis avec IA
                  </>
                )}
              </button>
            </div>
          </form>
        ) : (
          <div className="card border-success shadow-sm p-4">
            <div className="d-flex align-items-center mb-3">
              <i className="fas fa-check-circle text-success fs-3 me-2"></i>
              <div>
                <h2 className="h5 mb-0">Devis généré avec succès par l'IA !</h2>
                <small className="text-muted">Notre IA a analysé votre projet et créé un devis détaillé</small>
              </div>
            </div>

            <QuoteSummary quote={quote} />

            <div className="d-flex flex-column flex-sm-row justify-content-center gap-2 mt-4">
              <button className="btn btn-success" onClick={handleDownload}>
                <i className="fas fa-download me-2"></i>
                Télécharger le devis Excel
              </button>
              <button 
                className="btn btn-outline-primary"
                onClick={() => {
                  setQuote(null)
                  setDescription('')
                  setFiles([])
                  setProjectId('')
                  setAiSuggestions([])
                  setExtractedSpecs('')
                }}
              >
                <i className="fas fa-plus me-2"></i>
                Créer un nouveau devis
              </button>
              <button className="btn btn-secondary" onClick={() => navigate('/quotes')}>
                <i className="fas fa-list me-2"></i>
                Voir tous les devis
              </button>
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
        <h5 className="card-title">
          <i className="fas fa-robot text-primary me-2"></i>
          Devis généré par IA
        </h5>
        <ul className="list-unstyled mb-0">
          <li><strong>Numéro :</strong> {quote.numero_devis}</li>
          <li><strong>Montant total :</strong> {quote.montant_total?.toLocaleString()} {quote.devise}</li>
          <li><strong>Validité :</strong> {quote.jours_validite} jours</li>
          <li><strong>Statut :</strong> 
            <span className="badge bg-secondary ms-2">{quote.statut}</span>
          </li>
          <li><strong>Catégorie :</strong> {quote.categorie}</li>
        </ul>
      </div>
    </div>
    <div className="col-md-6">
      <div className="card border-success p-3">
        <h5 className="card-title">
          <i className="fas fa-list-ul me-2"></i>
          Résumé du projet
        </h5>
        <p className="mb-0 text-muted">
          {quote.description && quote.description.length > 200 
            ? `${quote.description.substring(0, 200)}...` 
            : quote.description || 'Aucune description'}
        </p>
      </div>
    </div>
  </div>
)

export default QuoteGenerator