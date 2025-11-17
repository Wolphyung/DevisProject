<?php

namespace App\Http\Controllers;

use App\Models\Contact;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Validator;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Facades\Log;

class ContactController extends Controller
{
    /**
     * Display a listing of contacts
     */
    public function index()
    {
        try {
            // Récupérer tous les contacts avec les nouveaux champs
            $contacts = Contact::select([
                'id', 'nom', 'prenom', 'email', 'telephone', 'entreprise',
                'poste', 'ville', 'statut', 'created_at', 'updated_at'
            ])->orderBy('created_at', 'desc')->get();

            return response()->json([
                'success' => true,
                'data' => $contacts,
                'message' => 'Contacts récupérés avec succès'
            ]);
        } catch (\Exception $e) {
            Log::error('Contact index error: ' . $e->getMessage());
            return response()->json([
                'success' => false,
                'message' => 'Erreur lors de la récupération des contacts'
            ], 500);
        }
    }

    /**
     * Store a newly created contact - VERSION CORRIGÉE
     */
    public function store(Request $request)
    {
        $validator = Validator::make($request->all(), [
            'nom' => 'required|string|max:255',
            'prenom' => 'nullable|string|max:255',
            'email' => 'required|email|max:255',
            'telephone' => 'nullable|string|max:20',
            'entreprise' => 'nullable|string|max:255',
            'poste' => 'nullable|string|max:255',
            'adresse' => 'nullable|string',
            'ville' => 'nullable|string|max:255',
            'code_postal' => 'nullable|string|max:10',
            'pays' => 'nullable|string|max:255',
            'notes' => 'nullable|string',
            'source' => 'nullable|string|max:255',
            'file' => 'nullable|file|max:10240|mimes:pdf,doc,docx,jpg,jpeg,png,txt'
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'message' => 'Erreur de validation',
                'errors' => $validator->errors()
            ], 422);
        }

        try {
            $contactData = [
                'nom' => $request->nom,
                'prenom' => $request->prenom,
                'email' => $request->email,
                'telephone' => $request->telephone,
                'entreprise' => $request->entreprise,
                'poste' => $request->poste,
                'adresse' => $request->adresse,
                'ville' => $request->ville,
                'code_postal' => $request->code_postal,
                'pays' => $request->pays,
                'notes' => $request->notes,
                'source' => $request->source ?? 'formulaire_contact',
                'statut' => 'actif', // Nouveau statut par défaut
                'ip_address' => $request->ip(),
                'user_agent' => $request->userAgent(),
            ];

            // Gestion du fichier
            if ($request->hasFile('file')) {
                $file = $request->file('file');
                $fileName = time() . '_' . $file->getClientOriginalName();
                $filePath = $file->storeAs('contacts', $fileName, 'public');

                $contactData['file_name'] = $file->getClientOriginalName();
                $contactData['file_path'] = $filePath;
                $contactData['file_size'] = $file->getSize();
                $contactData['file_mime_type'] = $file->getMimeType();
            }

            $contact = Contact::create($contactData);

            return response()->json([
                'success' => true,
                'message' => 'Contact créé avec succès!',
                'data' => $contact
            ], 201);

        } catch (\Exception $e) {
            Log::error('Contact store error: ' . $e->getMessage());
            return response()->json([
                'success' => false,
                'message' => 'Une erreur est survenue lors de la création du contact.'
            ], 500);
        }
    }

    /**
     * Display the specified contact
     */
    public function show($id)
    {
        try {
            $contact = Contact::find($id);

            if (!$contact) {
                return response()->json([
                    'success' => false,
                    'message' => 'Contact non trouvé'
                ], 404);
            }

            return response()->json([
                'success' => true,
                'data' => $contact
            ]);
        } catch (\Exception $e) {
            Log::error('Contact show error: ' . $e->getMessage());
            return response()->json([
                'success' => false,
                'message' => 'Erreur lors de la récupération du contact'
            ], 500);
        }
    }

    /**
     * Update the specified contact
     */
    public function update(Request $request, $id)
    {
        $validator = Validator::make($request->all(), [
            'nom' => 'sometimes|required|string|max:255',
            'prenom' => 'nullable|string|max:255',
            'email' => 'sometimes|required|email|max:255',
            'telephone' => 'nullable|string|max:20',
            'entreprise' => 'nullable|string|max:255',
            'poste' => 'nullable|string|max:255',
            'adresse' => 'nullable|string',
            'ville' => 'nullable|string|max:255',
            'code_postal' => 'nullable|string|max:10',
            'pays' => 'nullable|string|max:255',
            'notes' => 'nullable|string',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'message' => 'Erreur de validation',
                'errors' => $validator->errors()
            ], 422);
        }

        try {
            $contact = Contact::find($id);

            if (!$contact) {
                return response()->json([
                    'success' => false,
                    'message' => 'Contact non trouvé'
                ], 404);
            }

            $contact->update($request->all());

            return response()->json([
                'success' => true,
                'message' => 'Contact mis à jour avec succès',
                'data' => $contact
            ]);
        } catch (\Exception $e) {
            Log::error('Contact update error: ' . $e->getMessage());
            return response()->json([
                'success' => false,
                'message' => 'Erreur lors de la mise à jour du contact'
            ], 500);
        }
    }

    /**
     * Update the contact status
     */
    public function updateStatus(Request $request, $id)
    {
        $validator = Validator::make($request->all(), [
            'statut' => 'required|in:actif,inactif,prospect,client,archivé'
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'message' => 'Erreur de validation',
                'errors' => $validator->errors()
            ], 422);
        }

        try {
            $contact = Contact::find($id);

            if (!$contact) {
                return response()->json([
                    'success' => false,
                    'message' => 'Contact non trouvé'
                ], 404);
            }

            $contact->statut = $request->statut;
            $contact->save();

            return response()->json([
                'success' => true,
                'message' => 'Statut mis à jour avec succès',
                'data' => $contact
            ]);
        } catch (\Exception $e) {
            Log::error('Contact updateStatus error: ' . $e->getMessage());
            return response()->json([
                'success' => false,
                'message' => 'Erreur lors de la mise à jour du statut'
            ], 500);
        }
    }

    /**
     * Remove the specified contact
     */
    public function destroy($id)
    {
        try {
            $contact = Contact::find($id);

            if (!$contact) {
                return response()->json([
                    'success' => false,
                    'message' => 'Contact non trouvé'
                ], 404);
            }

            // Supprimer le fichier associé s'il existe
            if ($contact->file_path && Storage::disk('public')->exists($contact->file_path)) {
                Storage::disk('public')->delete($contact->file_path);
            }

            $contact->delete();

            return response()->json([
                'success' => true,
                'message' => 'Contact supprimé avec succès'
            ]);
        } catch (\Exception $e) {
            Log::error('Contact destroy error: ' . $e->getMessage());
            return response()->json([
                'success' => false,
                'message' => 'Erreur lors de la suppression du contact'
            ], 500);
        }
    }

    /**
     * Export contacts to CSV
     */
    public function export()
    {
        try {
            $contacts = Contact::all();

            $csvData = "ID,Nom,Prénom,Email,Téléphone,Entreprise,Poste,Ville,Statut,Date création\n";

            foreach ($contacts as $contact) {
                $csvData .= "{$contact->id},{$contact->nom},{$contact->prenom},{$contact->email},{$contact->telephone},{$contact->entreprise},{$contact->poste},{$contact->ville},{$contact->statut},{$contact->created_at}\n";
            }

            return response($csvData)
                ->header('Content-Type', 'text/csv')
                ->header('Content-Disposition', 'attachment; filename="contacts_' . date('Y-m-d') . '.csv"');
        } catch (\Exception $e) {
            Log::error('Contact export error: ' . $e->getMessage());
            return response()->json([
                'success' => false,
                'message' => 'Erreur lors de l\'export des contacts'
            ], 500);
        }
    }

    /**
     * Search contacts
     */
    public function search(Request $request)
    {
        try {
            $query = $request->get('q');

            $contacts = Contact::where('nom', 'like', "%{$query}%")
                ->orWhere('prenom', 'like', "%{$query}%")
                ->orWhere('email', 'like', "%{$query}%")
                ->orWhere('entreprise', 'like', "%{$query}%")
                ->orderBy('created_at', 'desc')
                ->get();

            return response()->json([
                'success' => true,
                'data' => $contacts
            ]);
        } catch (\Exception $e) {
            Log::error('Contact search error: ' . $e->getMessage());
            return response()->json([
                'success' => false,
                'message' => 'Erreur lors de la recherche'
            ], 500);
        }
    }
}
