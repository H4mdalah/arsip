<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

/**
 * @property int $id
 * @property \Illuminate\Support\Carbon|null $borrowed_date
 * @property \Illuminate\Support\Carbon|null $due_date
 * @property \Illuminate\Support\Carbon|null $returned_date
 * @property string $status
 * @property string|null $proof_file_path
 * @property string|null $proof_file_name
 */
class DocumentBorrowing extends Model
{
    use HasFactory;

    protected $fillable = [
        'document_id',
        'borrower_id',
        'borrower_name',
        'borrower_department',
        'borrower_division_id',
        'purpose',
        'borrowed_date',
        'due_date',
        'returned_date',
        'status',
        'condition_notes',
        'return_notes',
        'proof_file_path',
        'proof_file_name',
    ];

    protected $casts = [
        'borrowed_date' => 'date',
        'due_date' => 'date',
        'returned_date' => 'date',
    ];

    protected $appends = [
        'proof_file_url',
    ];

    public function document()
    {
        return $this->belongsTo(Document::class);
    }

    public function borrower()
    {
        return $this->belongsTo(User::class, 'borrower_id');
    }

    public function borrowerDivision()
    {
        return $this->belongsTo(Division::class, 'borrower_division_id');
    }

    public function getProofFileUrlAttribute(): ?string
    {
        return $this->proof_file_path ? asset('storage/' . $this->proof_file_path) : null;
    }

    public function isOverdue(): bool
    {
        return $this->status === 'borrowed' && $this->due_date ? \Illuminate\Support\Carbon::parse($this->due_date)->isPast() : false;
    }

    public function daysUntilDue(): int
    {
        return $this->due_date ? \Illuminate\Support\Carbon::parse($this->due_date)->diffInDays(now(), false) : 0;
    }
}
