const mongoose = require('mongoose');

const evenementSchema = new mongoose.Schema({
  titre: {
    type: String,
    required: [true, 'Le titre est obligatoire'],
    trim: true,
    maxlength: [100, 'Le titre ne peut pas dépasser 100 caractères']
  },
  description: {
    type: String,
    required: [true, 'La description est obligatoire'],
    trim: true
  },
  date_heure: {
    type: Date,
    required: [true, 'La date et heure sont obligatoires']
  },
  lieu: {
    type: String,
    required: [true, 'Le lieu est obligatoire'],
    trim: true
  },
  type: {
    type: String,
    enum: ['Présentiel', 'En ligne', 'Hybride'],
    default: 'Présentiel'
  },
  statut: {
    type: String,
    enum: ['En attente', 'Validé', 'Rejeté'],
    default: 'En attente'
  },
  fichier: {
    url: String,
    public_id: String,
    original_name: String,
    format: String,
    local_path: String
  },
  created_at: {
    type: Date,
    default: Date.now
  },
  updated_at: {
    type: Date,
    default: Date.now
  }
});

// Middleware pour mettre à jour la date de modification
evenementSchema.pre('save', function(next) {
  this.updated_at = Date.now();
  next();
});

module.exports = mongoose.model('Evenement', evenementSchema);