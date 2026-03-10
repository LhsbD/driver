<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\StoreExpenseRequest;
use App\Http\Requests\UpdateExpenseRequest;
use App\Http\Resources\ExpenseResource;
use App\Models\Expense;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class ExpenseController extends Controller
{
    private const CATEGORIES = [
        ['value' => 'fuel', 'label' => 'Fuel', 'icon' => '⛽'],
        ['value' => 'maintenance', 'label' => 'Maintenance', 'icon' => '🔧'],
        ['value' => 'food', 'label' => 'Food', 'icon' => '🍔'],
        ['value' => 'tolls', 'label' => 'Tolls', 'icon' => '🛣️'],
        ['value' => 'phone', 'label' => 'Phone', 'icon' => '📱'],
        ['value' => 'other', 'label' => 'Other', 'icon' => '💸'],
    ];

    public function index(Request $request): JsonResponse
    {
        $query = Expense::where('user_id', auth()->id())
            ->orderByDesc('expense_date')
            ->orderByDesc('created_at');

        if ($request->has('date')) {
            $query->whereDate('expense_date', $request->date);
        }
        if ($request->has('start_date') && $request->has('end_date')) {
            $query->whereBetween('expense_date', [$request->start_date, $request->end_date]);
        }

        $expenses = $query->paginate(15);

        return $this->success([
            'expenses' => ExpenseResource::collection($expenses),
            'meta' => [
                'current_page' => $expenses->currentPage(),
                'last_page' => $expenses->lastPage(),
                'per_page' => $expenses->perPage(),
                'total' => $expenses->total(),
            ],
        ]);
    }

    public function store(StoreExpenseRequest $request): JsonResponse
    {
        $data = $request->validated();
        $data['user_id'] = auth()->id();

        $expense = Expense::create($data);

        return $this->created(new ExpenseResource($expense), 'Expense created');
    }

    public function show(int $id): JsonResponse
    {
        $expense = Expense::where('user_id', auth()->id())->find($id);

        if (! $expense) {
            return $this->notFound('Expense not found');
        }

        return $this->success(new ExpenseResource($expense));
    }

    public function update(UpdateExpenseRequest $request, int $id): JsonResponse
    {
        $expense = Expense::where('user_id', auth()->id())->find($id);

        if (! $expense) {
            return $this->notFound('Expense not found');
        }

        $expense->update($request->validated());

        return $this->success(new ExpenseResource($expense->fresh()), 'Expense updated');
    }

    public function destroy(int $id): JsonResponse
    {
        $expense = Expense::where('user_id', auth()->id())->find($id);

        if (! $expense) {
            return $this->notFound('Expense not found');
        }

        $expense->delete();

        return $this->success(null, 'Expense deleted');
    }

    public function todayList(Request $request): JsonResponse
    {
        $expenses = Expense::where('user_id', auth()->id())
            ->whereDate('expense_date', today())
            ->orderByDesc('created_at')
            ->get();

        return $this->success(ExpenseResource::collection($expenses));
    }

    public function categories(): JsonResponse
    {
        return $this->success(self::CATEGORIES);
    }
}
