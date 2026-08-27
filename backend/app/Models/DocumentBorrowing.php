<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class DocumentBorrowing extends Model
{
    use HasFactory;

    protected $fillable = [
        'document_id',
        'borrower_id',
        'borrower_name',
        'borrower_department',
        'purpose',
        'borrowed_date',
        'due_date',
        'returned_date',
        'status',
        'condition_notes',
        'return_notes',
    ];

    protected $casts = [
        'borrowed_date' => 'date',
        'due_date' => 'date',
        'returned_date' => 'date',
    ];

    public function document()
    {
        return $this->belongsTo(Document::class);
    }

    public function borrower()
    {
        return $this->belongsTo(User::class, 'borrower_id');
    }

    public function isOverdue(): bool
    {
        return $this->status === 'borrowed' && $this->due_date->isPast();
    }

    public function daysUntilDue(): int
    {
        return $this->due_date->diffInDays(now(), false);
    }
}
