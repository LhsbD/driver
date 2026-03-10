<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class SetTargetRequest extends FormRequest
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
            'target_amount' => ['required', 'numeric', 'min:1', 'max:99999.99'],
            'target_date' => ['required', 'date'],
        ];
    }
}
