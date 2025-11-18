// components/QuoteExcelGenerator.jsx
import React, { useState } from 'react';
import { ExcelGenerator } from '../services/excelGenerator';

const QuoteExcelGenerator = ({ quote, onDownload }) => {
  const [isGenerating, setIsGenerating] = useState(false);

  const handleGenerateExcel = async () => {
    if (!quote) return;
    
    setIsGenerating(true);
    
    try {
      await ExcelGenerator.generateQuote(quote);
      if (onDownload) {
        onDownload(quote);
      }
    } catch (error) {
      console.error('Erreur lors de la génération Excel:', error);
      alert('Erreur lors de la génération du fichier Excel');
    } finally {
      setIsGenerating(false);
    }
  };

  const handleGenerateTemplate = () => {
    ExcelGenerator.generateTemplate();
  };

  return (
    <div className="d-flex gap-2">
      <button
        onClick={handleGenerateExcel}
        disabled={isGenerating || !quote}
        className="btn btn-success btn-sm"
      >
        {isGenerating ? (
          <>
            <span className="spinner-border spinner-border-sm me-2" role="status"></span>
            Génération...
          </>
        ) : (
          <>
            <i className="fas fa-file-excel me-2"></i>
            Télécharger Excel
          </>
        )}
      </button>
      
      <button
        onClick={handleGenerateTemplate}
        className="btn btn-outline-secondary btn-sm"
        title="Télécharger un template Excel"
      >
        <i className="fas fa-download me-2"></i>
        Template
      </button>
    </div>
  );
};

export default QuoteExcelGenerator;