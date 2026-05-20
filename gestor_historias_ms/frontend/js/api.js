// js/api.js — Capa de comunicación con el microservicio

const BASE_URL = 'http://127.0.0.1:8000';

const api = {
    // ── Sprints ──────────────────────────────────────────────
    getSprints: () => fetch(`${BASE_URL}/sprints`).then(r => r.json()),
    getSprintById: (id) => fetch(`${BASE_URL}/sprints/${id}`).then(r => r.json()),
    createSprint: (data) => fetch(`${BASE_URL}/sprints`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
    }).then(r => r.json()),
    updateSprint: (id, data) => fetch(`${BASE_URL}/sprints/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
    }).then(r => r.json()),
    deleteSprint: (id) => fetch(`${BASE_URL}/sprints/${id}`, { method: 'DELETE' }).then(r => r.json()),

    // ── Historias ─────────────────────────────────────────────
    getHistorias: () => fetch(`${BASE_URL}/historias`).then(r => r.json()),
    getHistoriaById: (id) => fetch(`${BASE_URL}/historias/${id}`).then(r => r.json()),
    getHistoriasBySprint: (sprintId) => fetch(`${BASE_URL}/sprints/${sprintId}/historias`).then(r => r.json()),
    createHistoria: (data) => fetch(`${BASE_URL}/historias`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
    }).then(r => r.json()),
    updateHistoria: (id, data) => fetch(`${BASE_URL}/historias/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
    }).then(r => r.json()),
    deleteHistoria: (id) => fetch(`${BASE_URL}/historias/${id}`, { method: 'DELETE' }).then(r => r.json()),

    // ── Informes ──────────────────────────────────────────────
    getReportBySprint: (id) => fetch(`${BASE_URL}/informes/sprints/${id}`).then(r => r.json()),
    getReportByResponsable: () => fetch(`${BASE_URL}/informes/responsables`).then(r => r.json()),
};
