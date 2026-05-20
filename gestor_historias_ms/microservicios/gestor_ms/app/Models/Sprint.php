<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Sprint extends Model
{
    protected $table = 'sprints';

    protected $fillable = [
        'nombre',
        'fecha_inicio',
        'fecha_fin',
    ];

    /**
     * Relación: un sprint tiene muchas historias de usuario.
     */
    public function historias()
    {
        return $this->hasMany(Historia::class, 'sprint_id');
    }
}
