<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class ExpenseResource extends JsonResource
{
    private const CATEGORY_LABELS = [
        'fuel' => 'Fuel',
        'maintenance' => 'Maintenance',
        'food' => 'Food',
        'tolls' => 'Tolls',
        'phone' => 'Phone',
        'other' => 'Other',
    ];

    private const CATEGORY_ICONS = [
        'fuel' => '⛽',
        'maintenance' => '🔧',
        'food' => '🍔',
        'tolls' => '🛣️',
        'phone' => '📱',
        'other' => '💸',
    ];

    /**
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'user_id' => $this->user_id,
            'amount' => (float) $this->amount,
            'amount_formatted' => number_format((float) $this->amount, 2).' MAD',
            'category' => $this->category,
            'category_label' => self::CATEGORY_LABELS[$this->category] ?? $this->category,
            'category_icon' => self::CATEGORY_ICONS[$this->category] ?? '💸',
            'note' => $this->note,
            'expense_date' => $this->expense_date?->format('Y-m-d'),
            'created_at' => $this->created_at?->toIso8601String(),
            'updated_at' => $this->updated_at?->toIso8601String(),
        ];
    }
}
