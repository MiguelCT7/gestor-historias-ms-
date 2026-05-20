<?php

namespace App\Presentation;

use Psr\Http\Message\ResponseInterface as Response;

class JsonResponse
{
    /**
     * Escribe una respuesta JSON con el código de estado indicado.
     */
    public static function send(Response $response, mixed $data, int $status = 200): Response
    {
        $response->getBody()->write(json_encode($data, JSON_UNESCAPED_UNICODE));

        return $response
            ->withHeader('Content-Type', 'application/json')
            ->withStatus($status);
    }

    /**
     * Respuesta de error estandarizada.
     */
    public static function error(Response $response, string $message, int $status = 400): Response
    {
        return self::send($response, ['error' => $message], $status);
    }
}
