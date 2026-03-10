<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\StoreTripRequest;
use App\Http\Requests\UpdateTripRequest;
use App\Http\Resources\TripResource;
use App\Models\Trip;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class TripController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $query = Trip::where('user_id', auth()->id())
            ->orderByDesc('trip_date')
            ->orderByDesc('recorded_at');

        if ($request->has('date')) {
            $query->whereDate('trip_date', $request->date);
        }
        if ($request->has('start_date') && $request->has('end_date')) {
            $query->whereBetween('trip_date', [$request->start_date, $request->end_date]);
        }

        $trips = $query->paginate(15);

        return $this->success([
            'trips' => TripResource::collection($trips),
            'meta' => [
                'current_page' => $trips->currentPage(),
                'last_page' => $trips->lastPage(),
                'per_page' => $trips->perPage(),
                'total' => $trips->total(),
            ],
        ]);
    }

    public function store(StoreTripRequest $request): JsonResponse
    {
        $data = $request->validated();
        $data['user_id'] = auth()->id();
        $data['recorded_at'] = $data['recorded_at'] ?? now();

        $trip = Trip::create($data);

        return $this->created(new TripResource($trip), 'Trip created');
    }

    public function show(int $id): JsonResponse
    {
        $trip = Trip::where('user_id', auth()->id())->find($id);

        if (! $trip) {
            return $this->notFound('Trip not found');
        }

        return $this->success(new TripResource($trip));
    }

    public function update(UpdateTripRequest $request, int $id): JsonResponse
    {
        $trip = Trip::where('user_id', auth()->id())->find($id);

        if (! $trip) {
            return $this->notFound('Trip not found');
        }

        $trip->update($request->validated());

        return $this->success(new TripResource($trip->fresh()), 'Trip updated');
    }

    public function destroy(int $id): JsonResponse
    {
        $trip = Trip::where('user_id', auth()->id())->find($id);

        if (! $trip) {
            return $this->notFound('Trip not found');
        }

        $trip->delete();

        return $this->success(null, 'Trip deleted');
    }

    public function todayList(Request $request): JsonResponse
    {
        $trips = Trip::where('user_id', auth()->id())
            ->whereDate('trip_date', today())
            ->orderByDesc('recorded_at')
            ->get();

        return $this->success(TripResource::collection($trips));
    }
}
