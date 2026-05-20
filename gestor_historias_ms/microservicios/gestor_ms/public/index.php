<?php

use Psr\Http\Message\ResponseInterface as Response;
use Psr\Http\Message\ServerRequestInterface as Request;
use Slim\Factory\AppFactory;

require __DIR__ . '/../vendor/autoload.php';

// ── Configuración de Eloquent (base de datos) ─────────────────────────────
require __DIR__ . '/../app/Config/Database.php';

// ── Crear la aplicación Slim ──────────────────────────────────────────────
$app = AppFactory::create();

// ── Middleware para leer JSON del body ───────────────────────────────────
$app->addBodyParsingMiddleware();

// ── Configuración de CORS ────────────────────────────────────────────────
$cors = require __DIR__ . '/../app/Config/Cors.php';
$cors($app);

// ── Rutas ────────────────────────────────────────────────────────────────
$routes = require __DIR__ . '/../app/Config/Routes.php';
$routes($app);

// ── Ejecutar la aplicación ────────────────────────────────────────────────
$app->run();