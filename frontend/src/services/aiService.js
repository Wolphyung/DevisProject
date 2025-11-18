import api from './api';

export const aiService = {
  // Générer un devis avec IA basé sur la description
  generateQuoteFromDescription: async (description, projectData = {}) => {
    try {
      const response = await api.post('/ai/generate-quote', {
        description,
        project_type: projectData.type,
        complexity: projectData.complexity,
        timeline: projectData.timeline,
        budget_range: projectData.budgetRange
      });
      
      return response.data;
    } catch (error) {
      console.error('Erreur génération IA:', error);
      throw error;
    }
  },

  // Analyser des fichiers pour extraire des spécifications
  analyzeFiles: async (files) => {
    const formData = new FormData();
    files.forEach(file => {
      formData.append('files[]', file);
    });

    try {
      const response = await api.post('/ai/analyze-files', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      
      return response.data;
    } catch (error) {
      console.error('Erreur analyse fichiers IA:', error);
      throw error;
    }
  },

  // Suggérer des améliorations
  suggestImprovements: async (quoteData) => {
    try {
      const response = await api.post('/ai/suggest-improvements', quoteData);
      return response.data;
    } catch (error) {
      console.error('Erreur suggestions IA:', error);
      throw error;
    }
  }
};