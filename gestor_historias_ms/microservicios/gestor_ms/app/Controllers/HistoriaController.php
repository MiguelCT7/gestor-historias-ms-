<?php

namespace App\Controllers;

use App\Models\Historia;
use App\Models\Sprint;
use App\Presentation\JsonResponse;
use Psr\Http\Message\ResponseInterface as Response;
use Psr\Http\Message\ServerRequestInterface as Request;

class HistoriaController
{
    // GET /historias
    public function getAll(Request $request, Response $response): Response
    {
        $historias = Historia::with('sprint')->get();
        return JsonResponse::send($response, $historias);
    }

    // GET /historias/{id}
    public function getById(Request $request, Response $response, array $args): Response
    {
        $historia = Historia::with('sprint')->find($args['id']);

        if (!$historia) {
            return JsonResponse::error($response, 'Historia no encontrada', 404);
        }

        return JsonResponse::send($response, $historia);
    }

    // GET /sprints/{id}/historias
    public function getBySprint(Request $request, Response $response, array $args): Response
    {
        $sprint = Sprint::find($args['id']);

        if (!$sprint) {
            return JsonResponse::error($response, 'Sprint no encontrado', 404);
        }

        $historias = Historia::where('sprint_id', $args['id'])->get();
        return JsonResponse::send($response, $historias);
    }

    // POST /historias
    public function create(Request $request, Response $response): Response
    {
        $body = $request->getParsedBody();

        $required = ['titulo', 'descripcion', 'responsable', 'puntos', 'fecha_creacion', 'sprint_id'];
        foreach ($required as $field) {
            if (empty($body[$field])) {
                return JsonResponse::error($response, "El campo '{$field}' es obligatorio", 422);
            }
        }

        if (!Sprint::find($body['sprint_id'])) {
            return JsonResponse::error($response, 'El sprint indicado no existe', 404);
        }

        $estadosValidos = ['nueva', 'activa', 'finalizada', 'impedimento'];
        $estado = $body['estado'] ?? 'nueva';
        if (!in_array($estado, $estadosValidos)) {
            return JsonResponse::error($response, 'Estado inválido. Use: nueva, activa, finalizada, impedimento', 422);
        }

        $historia = Historia::create([
            'titulo'             => $body['titulo'],
            'descripcion'        => $body['descripcion'],
            'responsable'        => $body['responsable'],
            'estado'             => $estado,
            'puntos'             => (int) $body['puntos'],
            'fecha_creacion'     => $body['fecha_creacion'],
            'fecha_finalizacion' => $body['fecha_finalizacion'] ?? null,
            'sprint_id'          => (int) $body['sprint_id'],
        ]);

        return JsonResponse::send($response, $historia, 201);
    }

    // PUT /historias/{id}
    public function update(Request $request, Response $response, array $args): Response
    {
        $historia = Historia::find($args['id']);

        if (!$historia) {
            return JsonResponse::error($response, 'Historia no encontrada', 404);
        }

        $body = $request->getParsedBody();

        if (isset($body['estado'])) {
            $estadosValidos = ['nueva', 'activa', 'finalizada', 'impedimento'];
            if (!in_array($body['estado'], $estadosValidos)) {
                return JsonResponse::error($response, 'Estado inválido. Use: nueva, activa, finalizada, impedimento', 422);
            }
        }

        if (isset($body['sprint_id']) && !Sprint::find($body['sprint_id'])) {
            return JsonResponse::error($response, 'El sprint indicado no existe', 404);
        }

        $historia->fill([
            'titulo'             => $body['titulo']             ?? $historia->titulo,
            'descripcion'        => $body['descripcion']        ?? $historia->descripcion,
            'responsable'        => $body['responsable']        ?? $historia->responsable,
            'estado'             => $body['estado']             ?? $historia->estado,
            'puntos'             => isset($body['puntos']) ? (int)$body['puntos'] : $historia->puntos,
            'fecha_creacion'     => $body['fecha_creacion']     ?? $historia->fecha_creacion,
            'fecha_finalizacion' => $body['fecha_finalizacion'] ?? $historia->fecha_finalizacion,
            'sprint_id'          => isset($body['sprint_id']) ? (int)$body['sprint_id'] : $historia->sprint_id,
        ]);

        $historia->save();

        return JsonResponse::send($response, $historia);
    }

    // DELETE /historias/{id}
    public function delete(Request $request, Response $response, array $args): Response
    {
        $historia = Historia::find($args['id']);

        if (!$historia) {
            return JsonResponse::error($response, 'Historia no encontrada', 404);
        }

        $historia->delete();

        return JsonResponse::send($response, ['message' => 'Historia eliminada correctamente']);
    }

    // ── INFORMES ──────────────────────────────────────────────────────────────

    // GET /informes/sprints/{id}
    public function reportBySprint(Request $request, Response $response, array $args): Response
    {
        $sprint = Sprint::find($args['id']);

        if (!$sprint) {
            return JsonResponse::error($response, 'Sprint no encontrado', 404);
        }

        $historias = Historia::where('sprint_id', $args['id'])->get();

        $totalPuntos = $historias->sum('puntos');

        $resumen = [
            'sprint'              => $sprint,
            'total_historias'     => $historias->count(),
            'total_puntos'        => $totalPuntos,
            'finalizadas'         => $historias->where('estado', 'finalizada')->count(),
            'activas'             => $historias->where('estado', 'activa')->count(),
            'nuevas'              => $historias->where('estado', 'nueva')->count(),
            'con_impedimento'     => $historias->where('estado', 'impedimento')->count(),
            'puntos_finalizados'  => $historias->where('estado', 'finalizada')->sum('puntos'),
            'historias'           => $historias,
        ];

        return JsonResponse::send($response, $resumen);
    }

    // GET /informes/responsables
    public function reportByResponsable(Request $request, Response $response): Response
    {
        $historias = Historia::all();

        $agrupado = $historias->groupBy('responsable')->map(function ($items, $responsable) {
            return [
                'responsable'     => $responsable,
                'total'           => $items->count(),
                'total_puntos'    => $items->sum('puntos'),
                'finalizadas'     => $items->where('estado', 'finalizada')->count(),
                'activas'         => $items->where('estado', 'activa')->count(),
                'nuevas'          => $items->where('estado', 'nueva')->count(),
                'con_impedimento' => $items->where('estado', 'impedimento')->count(),
            ];
        })->values();

        $general = [
            'total_historias'  => $historias->count(),
            'total_puntos'     => $historias->sum('puntos'),
            'finalizadas'      => $historias->where('estado', 'finalizada')->count(),
            'activas'          => $historias->where('estado', 'activa')->count(),
            'nuevas'           => $historias->where('estado', 'nueva')->count(),
            'con_impedimento'  => $historias->where('estado', 'impedimento')->count(),
        ];

        return JsonResponse::send($response, [
            'resumen_general'     => $general,
            'por_responsable'     => $agrupado,
        ]);
    }
}
