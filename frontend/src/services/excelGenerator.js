// services/excelGenerator.js
import * as XLSX from 'xlsx';
import { saveAs } from 'file-saver';

export class ExcelGenerator {
  static generateQuote(quoteData) {
    // Création du workbook
    const workbook = XLSX.utils.book_new();
    
    // Feuille principale du devis
    const mainSheetData = this.generateMainSheet(quoteData);
    XLSX.utils.book_append_sheet(workbook, mainSheetData, 'Devis');
    
    // Feuille des détails
    const detailsSheetData = this.generateDetailsSheet(quoteData);
    XLSX.utils.book_append_sheet(workbook, detailsSheetData, 'Détails');
    
    // Génération du fichier
    const excelBuffer = XLSX.write(workbook, { bookType: 'xlsx', type: 'array' });
    const blob = new Blob([excelBuffer], { 
      type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' 
    });
    
    const fileName = `devis_${quoteData.number || quoteData.id}_${new Date().toISOString().split('T')[0]}.xlsx`;
    saveAs(blob, fileName);
  }

  static generateMainSheet(quoteData) {
    const data = [
      // En-tête
      ['DEVIS PROFESSIONNEL', '', '', '', ''],
      ['', '', '', '', ''],
      
      // Informations société
      ['Émetteur:', quoteData.company?.name || 'Votre Société', '', 'Client:', quoteData.client?.name || ''],
      ['Adresse:', quoteData.company?.address || '', '', 'Adresse:', quoteData.client?.address || ''],
      ['Téléphone:', quoteData.company?.phone || '', '', 'Téléphone:', quoteData.client?.phone || ''],
      ['Email:', quoteData.company?.email || '', '', 'Email:', quoteData.client?.email || ''],
      ['SIRET:', quoteData.company?.siret || '', '', '', ''],
      ['', '', '', '', ''],
      
      // Informations devis
      ['N° de devis:', quoteData.number || '', '', 'Date:', quoteData.date || new Date().toLocaleDateString('fr-FR')],
      ['Objet:', quoteData.title || '', '', 'Validité:', quoteData.validity || '30 jours'],
      ['', '', '', '', ''],
      
      // En-tête du tableau
      ['Description', 'Quantité', 'Prix unitaire HT', 'TVA', 'Total HT'],
      ...this.generateItemsRows(quoteData.items),
      
      // Totaux
      ['', '', '', '', ''],
      ['', '', '', 'Sous-total HT:', this.formatCurrency(quoteData.subtotal || 0)],
      ['', '', '', `TVA (${quoteData.taxRate || 20}%):`, this.formatCurrency(quoteData.taxAmount || 0)],
      ['', '', '', 'Total TTC:', this.formatCurrency(quoteData.total || 0)],
      ['', '', '', '', ''],
      
      // Conditions
      ['Conditions générales:', '', '', '', ''],
      ...this.generateTermsRows(quoteData.terms),
      
      // Signature
      ['', '', '', '', ''],
      ['Fait à', quoteData.company?.city || '', 'le', new Date().toLocaleDateString('fr-FR'), ''],
      ['', '', '', '', ''],
      ['Signature', '', '', '', ''],
    ];

    const worksheet = XLSX.utils.aoa_to_sheet(data);
    
    // Style des colonnes
    if (!worksheet['!cols']) worksheet['!cols'] = [];
    worksheet['!cols'][0] = { width: 30 };
    worksheet['!cols'][1] = { width: 12 };
    worksheet['!cols'][2] = { width: 15 };
    worksheet['!cols'][3] = { width: 12 };
    worksheet['!cols'][4] = { width: 15 };

    // Fusion de cellules pour le titre
    worksheet['!merges'] = [
      { s: { r: 0, c: 0 }, e: { r: 0, c: 4 } }, // Titre principal
      { s: { r: 1, c: 0 }, e: { r: 1, c: 4 } }, // Ligne vide
    ];

    return worksheet;
  }

  static generateItemsRows(items = []) {
    if (!items || items.length === 0) {
      return [['Aucun article', '', '', '', '']];
    }

    return items.map(item => [
      item.description || 'Article',
      item.quantity || 1,
      this.formatCurrency(item.unitPrice || 0),
      `${item.taxRate || 20}%`,
      this.formatCurrency((item.quantity || 1) * (item.unitPrice || 0))
    ]);
  }

  static generateDetailsSheet(quoteData) {
    const data = [
      ['DÉTAILS DU DEVIS', '', '', ''],
      ['', '', '', ''],
      
      ['Informations générales', '', '', ''],
      ['Numéro:', quoteData.number || '', 'Date:', quoteData.date || ''],
      ['Client:', quoteData.client?.name || '', 'Email:', quoteData.client?.email || ''],
      ['Téléphone:', quoteData.client?.phone || '', 'Adresse:', quoteData.client?.address || ''],
      ['', '', '', ''],
      
      ['Détails des articles', '', '', ''],
      ['Description', 'Quantité', 'Prix unitaire HT', 'Total HT'],
      ...(quoteData.items || []).map(item => [
        item.description || '',
        item.quantity || 1,
        this.formatCurrency(item.unitPrice || 0),
        this.formatCurrency((item.quantity || 1) * (item.unitPrice || 0))
      ]),
      ['', '', '', ''],
      
      ['Calcul des taxes', '', '', ''],
      ...this.generateTaxDetails(quoteData),
      ['', '', '', ''],
      
      ['Notes et conditions', '', '', ''],
      [quoteData.notes || 'Aucune note particulière', '', '', ''],
    ];

    const worksheet = XLSX.utils.aoa_to_sheet(data);
    
    // Style des colonnes
    if (!worksheet['!cols']) worksheet['!cols'] = [];
    worksheet['!cols'][0] = { width: 40 };
    worksheet['!cols'][1] = { width: 12 };
    worksheet['!cols'][2] = { width: 15 };
    worksheet['!cols'][3] = { width: 15 };

    return worksheet;
  }

  static generateTaxDetails(quoteData) {
    const taxRates = this.calculateTaxRates(quoteData.items);
    
    const rows = [];
    Object.entries(taxRates).forEach(([rate, amount]) => {
      rows.push([`TVA ${rate}%:`, '', '', this.formatCurrency(amount)]);
    });
    
    return rows;
  }

  static calculateTaxRates(items = []) {
    const taxes = {};
    
    items.forEach(item => {
      const rate = item.taxRate || 20;
      const amount = ((item.quantity || 1) * (item.unitPrice || 0) * rate) / 100;
      
      if (!taxes[rate]) {
        taxes[rate] = 0;
      }
      taxes[rate] += amount;
    });
    
    return taxes;
  }

  static generateTermsRows(terms = []) {
    if (!terms || terms.length === 0) {
      return [
        ['• Paiement: 50% à la commande, 50% à la livraison'],
        ['• Validité: 30 jours'],
        ['• Délai de réalisation: À convenir'],
      ];
    }

    return terms.map(term => [`• ${term}`]);
  }

  static formatCurrency(amount) {
    return new Intl.NumberFormat('fr-FR', {
      style: 'currency',
      currency: 'EUR',
      minimumFractionDigits: 2
    }).format(amount);
  }

  // Méthode pour générer un template de devis vide
  static generateTemplate() {
    const templateData = {
      number: 'DEV-2024-001',
      title: 'Template de devis',
      date: new Date().toLocaleDateString('fr-FR'),
      validity: '30 jours',
      company: {
        name: 'Votre Société',
        address: 'Votre adresse',
        phone: '01 23 45 67 89',
        email: 'contact@votresociete.com',
        siret: '123 456 789 00012'
      },
      client: {
        name: 'Nom du client',
        address: 'Adresse du client',
        phone: '01 23 45 67 89',
        email: 'client@email.com'
      },
      items: [
        {
          description: 'Prestation de service',
          quantity: 1,
          unitPrice: 1000,
          taxRate: 20
        },
        {
          description: 'Frais techniques',
          quantity: 1,
          unitPrice: 200,
          taxRate: 20
        }
      ],
      terms: [
        'Paiement: 50% à la commande, 50% à la livraison',
        'Validité: 30 jours',
        'Délai de réalisation: À convenir'
      ]
    };

    this.generateQuote(templateData);
  }
}