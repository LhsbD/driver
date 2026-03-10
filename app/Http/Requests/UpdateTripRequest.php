<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class UpdateTripRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    /**
     * @return array<string, array<int, string>>
     */
    public function rules(): array
    {
        return [
            'amount' => ['sometimes', 'numeric', 'min:0.01', 'max:9999.99'],
            'trip_date' => ['sometimes', 'date', 'before_or_equal:today'],
            'zone' => ['nullable', 'string', 'max:100'],
            'note' => ['nullable', 'string', 'max:500'],
            'recorded_at' => ['nullable', 'date_format:Y-m-d H:i:s'],
        ];
    }
}
