<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class ProjectVisiteur extends Model
{
    protected $table = 'projectvisiteur';

    protected $fillable = [
        'email',
        'description',
        'date_souhaitee',
        'file_path',
    ];
}
