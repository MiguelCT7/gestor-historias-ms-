<?php

use App\Controllers\SprintController;
use App\Controllers\HistoriaController;
use Slim\App;

return function (App $app) {

    // ── Sprints ──────────────────────────────────────────────
    $app->get('/sprints', [SprintController::class, 'getAll']);
    $app->get('/sprints/{id}', [SprintController::class, 'getById']);
    $app->post('/sprints', [SprintController::class, 'create']);
    $app->put('/sprints/{id}', [SprintController::class, 'update']);
    $app->delete('/sprints/{id}', [SprintController::class, 'delete']);

    // ── Historias de Usuario ─────────────────────────────────
    $app->get('/historias', [HistoriaController::class, 'getAll']);
    $app->get('/historias/{id}', [HistoriaController::class, 'getById']);
    $app->get('/sprints/{id}/historias', [HistoriaController::class, 'getBySprint']);
    $app->post('/historias', [HistoriaController::class, 'create']);
    $app->put('/historias/{id}', [HistoriaController::class, 'update']);
    $app->delete('/historias/{id}', [HistoriaController::class, 'delete']);

    // ── Informes ─────────────────────────────────────────────
    $app->get('/informes/sprints/{id}', [HistoriaController::class, 'reportBySprint']);
    $app->get('/informes/responsables', [HistoriaController::class, 'reportByResponsable']);
};
