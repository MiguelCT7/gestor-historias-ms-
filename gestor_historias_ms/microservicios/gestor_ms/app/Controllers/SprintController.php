<?php

namespace App\Controllers;

use App\Models\Sprint;
use App\Presentation\JsonResponse;
use Psr\Http\Message\ResponseInterface as Response;
use Psr\Http\Message\ServerRequestInterface as Request;

class SprintController
{
    // GET /sprints
    public function getAll(Request $request, Response $response): Response
    {
        $sprints = Sprint::with('historias')->get();
        return JsonResponse::send($response, $sprints);
    }

    // GET /sprints/{id}
    public function getById(Request $request, Response $response, array $args): Response
    {
        $sprint = Sprint::with('historias')->find($args['id']);

        if (!$sprint) {
            return JsonResponse::error($response, 'Sprint no encontrado', 404);
        }

        return JsonResponse::send($response, $sprint);
    }

    // POST /sprints
    public function create(Request $request, Response $response): Response
    {
        $body = $request->getParsedBody();

        if (empty($body['nombre']) || empty($body['fecha_inicio']) || empty($body['fecha_fin'])) {
            return JsonResponse::error($response, 'Los campos nombre, fecha_inicio y fecha_fin son obligatorios', 422);
        }

        $sprint = Sprint::create([
            'nombre'      => $body['nombre'],
            'fecha_inicio' => $body['fecha_inicio'],
            'fecha_fin'   => $body['fecha_fin'],
        ]);

        return JsonResponse::send($response, $sprint, 201);
    }

    // PUT /sprints/{id}
    public function update(Request $request, Response $response, array $args): Response
    {
        $sprint = Sprint::find($args['id']);

        if (!$sprint) {
            return JsonResponse::error($response, 'Sprint no encontrado', 404);
        }

        $body = $request->getParsedBody();

        $sprint->fill([
            'nombre'      => $body['nombre']      ?? $sprint->nombre,
            'fecha_inicio' => $body['fecha_inicio'] ?? $sprint->fecha_inicio,
            'fecha_fin'   => $body['fecha_fin']   ?? $sprint->fecha_fin,
        ]);

        $sprint->save();

        return JsonResponse::send($response, $sprint);
    }

    // DELETE /sprints/{id}
    public function delete(Request $request, Response $response, array $args): Response
    {
        $sprint = Sprint::find($args['id']);

        if (!$sprint) {
            return JsonResponse::error($response, 'Sprint no encontrado', 404);
        }

        $sprint->delete();

        return JsonResponse::send($response, ['message' => 'Sprint eliminado correctamente']);
    }
}
