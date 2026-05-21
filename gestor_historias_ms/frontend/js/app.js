// js/app.js — Lógica principal del frontend

function showSection(section) {
    const app = document.getElementById('app');

    app.innerHTML = '<p>Cargando...</p>';

    if (section === 'sprints') {
        renderSprints();
    }

    else if (section === 'historias') {
        renderHistorias();
    }

    else if (section === 'informes') {
        renderInformes();
    }
}

// ── SPRINTS ───────────────────────────────────────────────────────────────────

async function renderSprints() {

    const app = document.getElementById('app');

    const sprints = await api.getSprints();

    const rows = sprints.map(s => `

        <tr>

            <td>${s.id}</td>

            <td>${s.nombre}</td>

            <td>${s.fecha_inicio}</td>

            <td>${s.fecha_fin}</td>

            <td>${s.historias ? s.historias.length : 0}</td>

            <td>

                <button class="btn-danger" onclick="deleteSprint(${s.id})">

                    Eliminar

                </button>

            </td>

        </tr>

    `).join('');

    app.innerHTML = `

        <section class="card">

            <h2>Sprints</h2>

            <form id="form-sprint">

                <input
                    type="text"
                    id="sp-nombre"
                    placeholder="Nombre del sprint"
                    required
                />

                <input
                    type="date"
                    id="sp-inicio"
                    required
                />

                <input
                    type="date"
                    id="sp-fin"
                    required
                />

                <button class="btn-primary" type="submit">

                    Agregar Sprint

                </button>

            </form>

            <table>

                <thead>

                    <tr>

                        <th>ID</th>
                        <th>Nombre</th>
                        <th>Inicio</th>
                        <th>Fin</th>
                        <th>Historias</th>
                        <th>Acciones</th>

                    </tr>

                </thead>

                <tbody>

                    ${rows}

                </tbody>

            </table>

        </section>

    `;

    document.getElementById('form-sprint').addEventListener('submit', async (e) => {

        e.preventDefault();

        const data = {

            nombre: document.getElementById('sp-nombre').value,

            fecha_inicio: document.getElementById('sp-inicio').value,

            fecha_fin: document.getElementById('sp-fin').value,
        };

        console.log("Sprint enviado:", data);

        const response = await api.createSprint(data);

        console.log("Respuesta API:", response);

        renderSprints();
    });
}

async function deleteSprint(id) {

    if (!confirm('¿Eliminar este sprint y todas sus historias?')) {
        return;
    }

    await api.deleteSprint(id);

    renderSprints();
}

// ── HISTORIAS ─────────────────────────────────────────────────────────────────

async function renderHistorias() {

    const app = document.getElementById('app');

    const [historias, sprints] = await Promise.all([
        api.getHistorias(),
        api.getSprints()
    ]);

    const estadoBadge = (e) => `
        <span class="badge badge-${e}">
            ${e}
        </span>
    `;

    const rows = historias.map(h => `

        <tr>

            <td>${h.id}</td>

            <td>${h.titulo}</td>

            <td>${h.responsable}</td>

            <td>${estadoBadge(h.estado)}</td>

            <td>${h.puntos}</td>

            <td>${h.sprint_id}</td>

            <td>

                <select onchange="changeEstado(${h.id}, this.value)">

                    ${['nueva', 'activa', 'finalizada', 'impedimento']
                        .map(e => `
                            <option
                                value="${e}"
                                ${h.estado === e ? 'selected' : ''}
                            >
                                ${e}
                            </option>
                        `).join('')
                    }

                </select>

                <button class="btn-danger" onclick="deleteHistoria(${h.id})">

                    Eliminar

                </button>

            </td>

        </tr>

    `).join('');

    const sprintOptions = sprints.map(s => `
        <option value="${s.id}">
            ${s.nombre}
        </option>
    `).join('');

    app.innerHTML = `

        <section class="card">

            <h2>Historias de Usuario</h2>

            <form id="form-historia">

                <input
                    type="text"
                    id="h-titulo"
                    placeholder="Título"
                    required
                />

                <textarea
                    id="h-desc"
                    placeholder="Descripción"
                    required
                ></textarea>

                <input
                    type="text"
                    id="h-responsable"
                    placeholder="Responsable"
                    required
                />

                <input
                    type="number"
                    id="h-puntos"
                    placeholder="Puntos"
                    min="1"
                    required
                />

                <input
                    type="date"
                    id="h-fecha"
                    required
                />

                <select id="h-sprint">

                    ${sprintOptions}

                </select>

                <button class="btn-primary" type="submit">

                    Agregar Historia

                </button>

            </form>

            <table>

                <thead>

                    <tr>

                        <th>ID</th>
                        <th>Título</th>
                        <th>Responsable</th>
                        <th>Estado</th>
                        <th>Puntos</th>
                        <th>Sprint</th>
                        <th>Acciones</th>

                    </tr>

                </thead>

                <tbody>

                    ${rows}

                </tbody>

            </table>

        </section>

    `;

    document.getElementById('form-historia').addEventListener('submit', async (e) => {

        e.preventDefault();

        const data = {

            titulo: document.getElementById('h-titulo').value,

            descripcion: document.getElementById('h-desc').value,

            responsable: document.getElementById('h-responsable').value,

            estado: 'nueva',

            puntos: parseInt(document.getElementById('h-puntos').value),

            fecha_creacion: document.getElementById('h-fecha').value,

            sprint_id: parseInt(document.getElementById('h-sprint').value),
        };

        console.log("Historia enviada:", data);

        const response = await api.createHistoria(data);

        console.log("Respuesta API:", response);

        renderHistorias();
    });
}

async function changeEstado(id, estado) {

    await api.updateHistoria(id, { estado });

    renderHistorias();
}

async function deleteHistoria(id) {

    if (!confirm('¿Eliminar esta historia?')) {
        return;
    }

    await api.deleteHistoria(id);

    renderHistorias();
}

// ── INFORMES ──────────────────────────────────────────────────────────────────

async function renderInformes() {

    const app = document.getElementById('app');

    const [sprints, reporte] = await Promise.all([
        api.getSprints(),
        api.getReportByResponsable()
    ]);

    const general = reporte.resumen_general;

    const porResponsable = reporte.por_responsable;

    const sprintOptions = sprints.map(s => `
        <option value="${s.id}">
            ${s.nombre}
        </option>
    `).join('');

    const respoRows = porResponsable.map(r => `

        <tr>

            <td>${r.responsable}</td>

            <td>${r.total}</td>

            <td>${r.total_puntos}</td>

            <td>${r.finalizadas}</td>

            <td>${r.activas}</td>

            <td>${r.nuevas}</td>

            <td>${r.con_impedimento}</td>

        </tr>

    `).join('');

    app.innerHTML = `

        <section class="card">

            <h2>Informes</h2>

            <div class="card">

                <h3>Resumen General</h3>

                <p>

                    Total historias:
                    <strong>${general.total_historias}</strong>

                    |

                    Puntos:
                    <strong>${general.total_puntos}</strong>

                </p>

                <p>

                    Finalizadas:
                    <strong>${general.finalizadas}</strong>

                    |

                    Activas:
                    <strong>${general.activas}</strong>

                    |

                    Nuevas:
                    <strong>${general.nuevas}</strong>

                    |

                    Impedimentos:
                    <strong>${general.con_impedimento}</strong>

                </p>

            </div>

            <div class="card">

                <h3>Por Responsable</h3>

                <table>

                    <thead>

                        <tr>

                            <th>Responsable</th>
                            <th>Total</th>
                            <th>Puntos</th>
                            <th>Finalizadas</th>
                            <th>Activas</th>
                            <th>Nuevas</th>
                            <th>Impedimento</th>

                        </tr>

                    </thead>

                    <tbody>

                        ${respoRows}

                    </tbody>

                </table>

            </div>

            <div class="card">

                <h3>Informe por Sprint</h3>

                <select id="sel-sprint">

                    ${sprintOptions}

                </select>

                <button class="btn-primary" onclick="loadSprintReport()">

                    Ver informe

                </button>

                <div id="sprint-report"></div>

            </div>

        </section>

    `;
}

async function loadSprintReport() {

    const id = document.getElementById('sel-sprint').value;

    const r = await api.getReportBySprint(id);

    const div = document.getElementById('sprint-report');

    div.innerHTML = `

        <div class="card">

            <h4>

                ${r.sprint.nombre}

                (${r.sprint.fecha_inicio} → ${r.sprint.fecha_fin})

            </h4>

            <p>

                Total historias:
                <strong>${r.total_historias}</strong>

                |

                Puntos:
                <strong>${r.total_puntos}</strong>

            </p>

            <p>

                Finalizadas:
                <strong>${r.finalizadas}</strong>

                (${r.puntos_finalizados} pts)

                |

                Activas:
                <strong>${r.activas}</strong>

                |

                Nuevas:
                <strong>${r.nuevas}</strong>

                |

                Impedimentos:
                <strong>${r.con_impedimento}</strong>

            </p>

        </div>

    `;
}

// Carga inicial
showSection('sprints');