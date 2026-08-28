<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;

class Document extends Model
{
    use HasFactory, SoftDeletes;

    protected $fillable = [
        'title',
        'description',
        'document_number',
        'category_id',
        'department_id',
        'division_id',
        'classification',
        'file_path',
        'file_name',
        'file_type',
        'file_size',
        'version',
        'tags',
        'keywords',
        'archive_date',
        'expiry_date',
        'retention_period',
        'status',
        'created_by',
    ];

    protected $casts = [
        'tags' => 'array',
        'keywords' => 'array',
        'archive_date' => 'date',
        'expiry_date' => 'date',
        'file_size' => 'integer',
    ];

    public function category()
    {
        return $this->belongsTo(DocumentCategory::class, 'category_id');
    }

    public function department()
    {
        return $this->belongsTo(Department::class);
    }

    public function division()
    {
        return $this->belongsTo(Division::class);
    }

    public function creator()
    {
        return $this->belongsTo(User::class, 'created_by');
    }

    public function versions()
    {
        return $this->hasMany(DocumentVersion::class)->orderByDesc('version');
    }

    public function borrowings()
    {
        return $this->hasMany(DocumentBorrowing::class);
    }

    public function activeBorrowings()
    {
        return $this->hasMany(DocumentBorrowing::class)->where('status', 'borrowed');
    }

    public function isAvailableForBorrow(): bool
    {
        return $this->activeBorrowings()->count() === 0 && $this->status === 'active';
    }

    public function currentBorrower()
    {
        return $this->hasOne(DocumentBorrowing::class)->latestOfMany('borrowed_date')->where('status', 'borrowed');
    }
}
