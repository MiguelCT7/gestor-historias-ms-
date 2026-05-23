function showSection(section) {
    const app = document.getElementById('app');

    app.innerHTML = `
        <div class="loading">
            Cargando...
        </div>
    `;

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

                <button
                    class="btn-danger"
                    onclick="deleteSprint(${s.id})"
                >
                    Eliminar
                </button>

            </td>

        </tr>

    `).join('');

    app.innerHTML = `

        <section class="card">

            <div class="section-header">

                <h2>Sprints</h2>

                <p>
                    Administra los sprints del proyecto
                </p>

            </div>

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

                <button
                    class="btn-primary"
                    type="submit"
                >
                    Agregar Sprint
                </button>

            </form>

            <div class="table-container">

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

            </div>

        </section>

    `;

    document.getElementById('form-sprint').addEventListener('submit', async (e) => {

        e.preventDefault();

        const data = {

            nombre: document.getElementById('sp-nombre').value,

            fecha_inicio: document.getElementById('sp-inicio').value,

            fecha_fin: document.getElementById('sp-fin').value,
        };

        await api.createSprint(data);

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

            <td class="actions">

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

                <button
                    class="btn-danger"
                    onclick="deleteHistoria(${h.id})"
                >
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

            <div class="section-header">

                <h2>Historias de Usuario</h2>

                <p>
                    Gestiona las historias y estados del proyecto
                </p>

            </div>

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

                <button
                    class="btn-primary"
                    type="submit"
                >
                    Agregar Historia
                </button>

            </form>

            <div class="table-container">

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

            </div>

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

        await api.createHistoria(data);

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

            <div class="section-header">

                <h2>Informes</h2>

                <p>
                    Estadísticas generales del proyecto
                </p>

            </div>

            <div class="info-grid">

                <div class="mini-card">

                    <h3>Total Historias</h3>

                    <span>${general.total_historias}</span>

                </div>

                <div class="mini-card">

                    <h3>Total Puntos</h3>

                    <span>${general.total_puntos}</span>

                </div>

                <div class="mini-card">

                    <h3>Finalizadas</h3>

                    <span>${general.finalizadas}</span>

                </div>

                <div class="mini-card">

                    <h3>Activas</h3>

                    <span>${general.activas}</span>

                </div>

            </div>

            <div class="card">

                <h3>Reporte por Responsable</h3>

                <div class="table-container">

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

            </div>

            <div class="card">

                <h3>Informe por Sprint</h3>

                <select id="sel-sprint">

                    ${sprintOptions}

                </select>

                <button
                    class="btn-primary"
                    onclick="loadSprintReport()"
                >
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

        <div class="mini-report">

            <h4>

                ${r.sprint.nombre}

            </h4>

            <p>
                ${r.sprint.fecha_inicio} → ${r.sprint.fecha_fin}
            </p>

            <p>
                <strong>Total historias:</strong>
                ${r.total_historias}
            </p>

            <p>
                <strong>Puntos:</strong>
                ${r.total_puntos}
            </p>

            <p>
                <strong>Finalizadas:</strong>
                ${r.finalizadas}
            </p>

            <p>
                <strong>Activas:</strong>
                ${r.activas}
            </p>

            <p>
                <strong>Nuevas:</strong>
                ${r.nuevas}
            </p>

            <p>
                <strong>Impedimentos:</strong>
                ${r.con_impedimento}
            </p>

        </div>

    `;
}


showSection('sprints');