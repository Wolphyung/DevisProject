import React, { useCallback, useState } from 'react'

const FileUpload = ({ onFilesUpload }) => {
  const [files, setFiles] = useState([])
  const [isDragOver, setIsDragOver] = useState(false)

  const handleFiles = useCallback((newFiles) => {
    const validFiles = Array.from(newFiles).filter(file => 
      isValidFileType(file) && isValidFileSize(file)
    )
    
    const updatedFiles = [...files, ...validFiles]
    setFiles(updatedFiles)
    onFilesUpload(updatedFiles)
  }, [files, onFilesUpload])

  const handleDrop = useCallback((e) => {
    e.preventDefault()
    setIsDragOver(false)
    handleFiles(e.dataTransfer.files)
  }, [handleFiles])

  const handleDragOver = useCallback((e) => {
    e.preventDefault()
    setIsDragOver(true)
  }, [])

  const handleDragLeave = useCallback((e) => {
    e.preventDefault()
    setIsDragOver(false)
  }, [])

  const handleFileInput = useCallback((e) => {
    handleFiles(e.target.files)
    e.target.value = '' // Reset input
  }, [handleFiles])

  const removeFile = useCallback((fileName) => {
    const updatedFiles = files.filter(file => file.name !== fileName)
    setFiles(updatedFiles)
    onFilesUpload(updatedFiles)
  }, [files, onFilesUpload])

  const isValidFileType = (file) => {
    const validTypes = [
      'application/pdf',
      'text/plain',
      'image/jpeg',
      'image/png',
      'image/gif',
      'application/msword',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
    ]
    return validTypes.includes(file.type)
  }

  const isValidFileSize = (file) => {
    return file.size <= 10 * 1024 * 1024 // 10MB
  }

  const formatFileSize = (bytes) => {
    if (bytes === 0) return '0 Bytes'
    const k = 1024
    const sizes = ['Bytes', 'KB', 'MB', 'GB']
    const i = Math.floor(Math.log(bytes) / Math.log(k))
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i]
  }

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
      <h3 className="text-lg font-semibold mb-4">Uploader des fichiers</h3>
      
      <div
        className={`
          border-2 border-dashed rounded-lg p-8 text-center cursor-pointer transition-colors
          ${isDragOver ? 'border-indigo-500 bg-indigo-50' : 'border-gray-300'}
        `}
        onDrop={handleDrop}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onClick={() => document.getElementById('file-input').click()}
      >
        <i className="fas fa-cloud-upload-alt text-4xl text-gray-400 mb-4"></i>
        <p className="text-gray-600 mb-2">Glissez-déposez vos fichiers ici</p>
        <p className="text-sm text-gray-500 mb-4">ou</p>
        <button
          type="button"
          className="bg-indigo-600 text-white px-6 py-2 rounded-lg hover:bg-indigo-700 transition"
        >
          Parcourir les fichiers
        </button>
        <p className="text-xs text-gray-500 mt-4">
          Formats supportés: PDF, TXT, JPG, PNG, DOC, DOCX (max 10MB)
        </p>
        <input
          type="file"
          id="file-input"
          multiple
          className="hidden"
          accept=".pdf,.txt,.jpg,.jpeg,.png,.doc,.docx"
          onChange={handleFileInput}
        />
      </div>
      
      {/* Liste des fichiers */}
      {files.length > 0 && (
        <div className="mt-4 space-y-2">
          {files.map((file, index) => (
            <FileItem
              key={index}
              file={file}
              onRemove={() => removeFile(file.name)}
              formatFileSize={formatFileSize}
            />
          ))}
        </div>
      )}
    </div>
  )
}

const FileItem = ({ file, onRemove, formatFileSize }) => (
  <div className="flex items-center justify-between bg-gray-50 p-3 rounded-lg hover:bg-gray-100 transition">
    <div className="flex items-center space-x-3">
      <i className="fas fa-file text-gray-400"></i>
      <span className="text-sm">{file.name}</span>
      <span className="text-xs text-gray-500">({formatFileSize(file.size)})</span>
    </div>
    <button
      type="button"
      onClick={onRemove}
      className="text-red-500 hover:text-red-700 transition"
    >
      <i className="fas fa-times"></i>
    </button>
  </div>
)

export default FileUpload