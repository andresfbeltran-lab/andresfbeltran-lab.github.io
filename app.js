// Accordion logic for Impact section
function toggleAccordion(button) {
    const item = button.parentNode;
    const isActive = item.classList.contains('active');
    
    // Close all items
    document.querySelectorAll('.accordion-item').forEach(el => {
        el.classList.remove('active');
        el.querySelector('.accordion-content').style.maxHeight = null;
    });

    // Toggle active state
    if (!isActive) {
        item.classList.add('active');
        const content = item.querySelector('.accordion-content');
        content.style.maxHeight = content.scrollHeight + "px";
    }
}

// Global state for PQR intake form
let pqrFlowActive = false;
let pqrStep = 0;
let newPqr = {
    name: '',
    email: '',
    type: '',
    desc: ''
};

// Database Counts loaded from localStorage
let kpis = {
    total: 0,
    escrituracion: 0,
    autenticacion: 0,
    registro: 0,
    atencion: 0
};

// Initialize localStorage and Dashboard
function initStorage() {
    if (!localStorage.getItem('pqrs')) {
        const seedPQRs = [
            {
                id: 4892,
                date: "02/06/2026",
                name: "María Gómez",
                email: "maria.g@gmail.com",
                type: "Escrituración",
                desc: "Demora en liquidación de predial para escrituras.",
                status: "Pendiente",
                timerEnd: null
            },
            {
                id: 3105,
                date: "01/06/2026",
                name: "Carlos Mario Ruiz",
                email: "carlosruiz@outlook.com",
                type: "Autenticación",
                desc: "Mucha fila en la caja para pagar derechos de firma.",
                status: "En Proceso",
                timerEnd: null
            },
            {
                id: 1987,
                date: "01/06/2026",
                name: "Ana Lucía Narváez",
                email: "ana.narvaez@univalle.edu.co",
                type: "Registro Civil",
                desc: "Falta de información clara sobre registro de nacido vivo.",
                status: "Resuelto",
                timerEnd: null
            }
        ];
        localStorage.setItem('pqrs', JSON.stringify(seedPQRs));
    }
    updateDashboardData();
}

function updateDashboardData() {
    const pqrs = JSON.parse(localStorage.getItem('pqrs')) || [];
    
    // Recalculate KPIs
    kpis = {
        total: pqrs.length,
        escrituracion: pqrs.filter(p => p.type === 'Escrituración').length,
        autenticacion: pqrs.filter(p => p.type === 'Autenticación').length,
        registro: pqrs.filter(p => p.type === 'Registro Civil').length,
        atencion: pqrs.filter(p => p.type === 'Atención Física').length
    };

    // Update KPI numbers in DOM
    const kpiEl = document.getElementById('kpi-total');
    if (kpiEl) kpiEl.textContent = kpis.total;
    
    // Update chart numbers
    const barEsc = document.getElementById('bar-escrituracion');
    if (barEsc) barEsc.textContent = kpis.escrituracion;
    const barAut = document.getElementById('bar-autenticacion');
    if (barAut) barAut.textContent = kpis.autenticacion;
    const barReg = document.getElementById('bar-registro');
    if (barReg) barReg.textContent = kpis.registro;
    const barAt = document.getElementById('bar-atencion');
    if (barAt) barAt.textContent = kpis.atencion;

    // Update Chart bars
    const maxVal = Math.max(kpis.escrituracion, kpis.autenticacion, kpis.registro, kpis.atencion, 1);
    document.querySelectorAll('.bar-row').forEach(row => {
        const label = row.querySelector('.bar-label').textContent.trim();
        let count = 0;
        if (label === 'Escrituración') count = kpis.escrituracion;
        else if (label === 'Autenticación') count = kpis.autenticacion;
        else if (label === 'Registro Civil') count = kpis.registro;
        else if (label === 'Atención Física') count = kpis.atencion;
        
        const fill = row.querySelector('.bar-fill');
        if (fill) {
            const percentage = (count / maxVal) * 100;
            fill.style.width = percentage + '%';
        }
    });

    // Populate Table
    const tableBody = document.querySelector('#pqr-table tbody');
    if (tableBody) {
        tableBody.innerHTML = '';
        pqrs.forEach(pqr => {
            const row = document.createElement('tr');
            let statusClass = 'pending';
            if (pqr.status === 'En Proceso') statusClass = 'progress';
            if (pqr.status === 'Resuelto') statusClass = 'resolved';

            row.innerHTML = `
                <td>${pqr.date}</td>
                <td><strong>${pqr.name}</strong></td>
                <td>${pqr.email}</td>
                <td>${pqr.type}</td>
                <td>${pqr.desc}</td>
                <td><span class="status-badge ${statusClass}">${pqr.status}</span></td>
            `;
            tableBody.appendChild(row);
        });
    }
}

// Handle clicks on option buttons in the chatbot
function handleOption(option) {
    appendUserMessage(getOptionLabel(option));
    
    setTimeout(() => {
        if (option === 'matrimonio') {
            appendBotMessage("Los requisitos para el trámite de <strong>Matrimonio Civil</strong> en la Notaría Tercera son:<br>1. Copias legibles de las cédulas de ciudadanía.<br>2. Registros civiles de nacimiento vigentes (expedidos con menos de 3 meses de antelación) y válidos para matrimonio.<br>3. Solicitud escrita firmada y presentada de mutuo acuerdo por los contrayentes.<br>4. Si existen hijos comunes, adjuntar registros civiles de nacimiento para su debida legitimación.<br>5. Si alguno es divorciado, presentar el registro civil de nacimiento con la nota de divorcio y la liquidación de la sociedad conyugal anterior.");
            showQuickOptions();
        } else if (option === 'tarifas') {
            appendBotMessage("<strong>Horarios de Atención al Público:</strong><br>- Lunes a Viernes: de 8:00 AM a 12:30 PM y de 2:00 PM a 6:00 PM.<br>- Sábados de turno: de 9:00 AM a 1:00 PM.<br><br><strong>Tarifas Comunes Vigentes (Reguladas por la SNR):</strong><br>- Autenticación de firmas: $2,800 COP aprox. por firma.<br>- Declaración Extraproceso: $16,500 COP aprox.<br>- Derechos de escrituras públicas: Se calculan de acuerdo con la cuantía del negocio jurídico (compraventa, hipoteca, etc.) y están basados en la tabla tarifaria oficial de la Superintendencia.");
            showQuickOptions();
        } else if (option === 'pqr') {
            startPqrFlow();
        } else if (option === 'organizacion') {
            appendBotMessage("<strong>Estructura Organizacional de la Notaría Tercera de Popayán:</strong><br>Es una Burocracia Centralizada con <strong>43 personas</strong>:<br>- **Máxima Autoridad:** Notario Titular (toma de decisiones centralizada en él y su núcleo familiar).<br>- **Gerencia:** Coordina nómina, contrataciones y el SG-SST.<br>- **Silos Funcionales:**<br>&nbsp;&nbsp;1. <em>Escrituración:</em> Elabora escrituras (cuenta con 2 coordinadores y el apoyo de un Agente de IA interno).<br>&nbsp;&nbsp;2. <em>Autenticaciones:</em> Sellos y firmas (2 coordinadores).<br>&nbsp;&nbsp;3. <em>Protocolo:</em> Archivo físico e histórico de escrituras (1 coordinadora).<br>&nbsp;&nbsp;4. <em>Registro Civil:</em> Nacimientos, matrimonios y defunciones.<br>&nbsp;&nbsp;5. <em>Área Administrativa y Apoyo:</em> Caja, contabilidad, recepción.");
            showQuickOptions();
        }
    }, 600);
}

function getOptionLabel(option) {
    switch (option) {
        case 'matrimonio': return "Ver requisitos de matrimonio civil";
        case 'tarifas': return "Ver horarios y tarifas notariales";
        case 'pqr': return "Radicar una Petición, Queja o Reclamo (PQR)";
        case 'organizacion': return "Ver estructura de la Notaría Tercera";
        default: return option;
    }
}

// Start PQR step-by-step form
function startPqrFlow() {
    pqrFlowActive = true;
    pqrStep = 1;
    appendBotMessage("Entendido. Vamos a registrar su PQR formalmente en nuestro sistema para que la Gerencia evalúe su caso. ¿Me indica su <strong>nombre completo</strong>, por favor?");
}

// Handle User Input Submission via Text Field
function handleSend(event) {
    event.preventDefault();
    const inputEl = document.getElementById('chat-input');
    const text = inputEl.value.trim();
    if (!text) return;

    appendUserMessage(text);
    inputEl.value = '';

    setTimeout(() => {
        if (pqrFlowActive) {
            processPqrStep(text);
        } else {
            processFreeText(text);
        }
    }, 600);
}

// Process PQR step-by-step logic
function processPqrStep(text) {
    if (pqrStep === 1) {
        newPqr.name = text;
        pqrStep = 2;
        appendBotMessage(`Gracias, ${newPqr.name}. Ahora, por favor ingrese su <strong>correo electrónico</strong> de contacto.`);
    } else if (pqrStep === 2) {
        // Basic email check
        if (!text.includes('@') || !text.includes('.')) {
            appendBotMessage("El formato del correo parece inválido. Por favor, ingrese un correo electrónico válido (ejemplo@correo.com).");
            return;
        }
        newPqr.email = text;
        pqrStep = 3;
        appendBotMessage("¿A cuál <strong>área/departamento de la notaría</strong> corresponde su solicitud?<br>1. Escrituración<br>2. Autenticación<br>3. Registro Civil<br>4. Atención Física");
        
        // Custom temporary options for selection
        removeOptions();
        const msgContainer = document.getElementById('chat-messages');
        const optDiv = document.createElement('div');
        optDiv.className = 'chat-options temp-options';
        optDiv.innerHTML = `
            <button class="option-btn" onclick="selectPqrType('Escrituración')">1. Escrituración</button>
            <button class="option-btn" onclick="selectPqrType('Autenticación')">2. Autenticación</button>
            <button class="option-btn" onclick="selectPqrType('Registro Civil')">3. Registro Civil</button>
            <button class="option-btn" onclick="selectPqrType('Atención Física')">4. Atención Física</button>
        `;
        msgContainer.appendChild(optDiv);
        msgContainer.scrollTop = msgContainer.scrollHeight;
    } else if (pqrStep === 4) {
        newPqr.desc = text;
        savePqrInDatabase();
    }
}

// Helper to select PQR type from buttons during flow
function selectPqrType(type) {
    appendUserMessage(type);
    document.querySelectorAll('.temp-options').forEach(el => el.remove());
    
    setTimeout(() => {
        newPqr.type = type;
        pqrStep = 4;
        appendBotMessage("Por último, **describa detalladamente el motivo de su PQR** o reclamo:");
    }, 500);
}

// Save PQR and reflect in the UI Dashboard (Live adaptation)
function savePqrInDatabase() {
    pqrFlowActive = false;
    pqrStep = 0;
    
    // Generate Ticket ID
    const ticketId = Math.floor(1000 + Math.random() * 9000);
    
    appendBotMessage(`¡Su solicitud ha sido registrada exitosamente! Se ha generado el ticket de seguimiento <strong>#NT-${ticketId}</strong>.`);
    appendBotMessage("La Gerencia Administrativa y el Notario Titular analizarán este registro en su panel de control. ¡Gracias por ayudarnos a mejorar!");
    
    // Prepare PQR object
    const today = new Date();
    const dateStr = today.getDate().toString().padStart(2, '0') + '/' + 
                    (today.getMonth() + 1).toString().padStart(2, '0') + '/' + 
                    today.getFullYear();
                    
    const pqrObj = {
        id: ticketId,
        date: dateStr,
        name: newPqr.name,
        email: newPqr.email,
        type: newPqr.type,
        desc: newPqr.desc,
        status: 'Pendiente',
        timerEnd: null
    };

    // Save to localStorage
    const pqrs = JSON.parse(localStorage.getItem('pqrs')) || [];
    pqrs.unshift(pqrObj); // Add to beginning
    localStorage.setItem('pqrs', JSON.stringify(pqrs));
    localStorage.setItem('pqrs_updated', Date.now());

    // Update Dashboard DOM
    updateDashboardData();
    
    // Scroll to dashboard so user can see it!
    const dashboardSection = document.getElementById('gerencia-dashboard');
    if (dashboardSection) {
        dashboardSection.scrollIntoView({ behavior: 'smooth' });
    }
    
    showQuickOptions();
}

// Process generic conversational keywords with Popayan Notaría 3 context
function processFreeText(text) {
    const input = text.toLowerCase().trim();
    
    // Greeting keywords
    if (input === 'hola' || input === 'buenas' || input === 'buenos días' || input === 'buenos dias' || input === 'buenas tardes' || input === 'buenas noches') {
        appendBotMessage("¡Hola! Un gusto saludarle. Soy el asistente virtual de la Notaría Tercera de Popayán. ¿En qué trámite le puedo orientar hoy?");
    } else if (input.includes('cómo estás') || input.includes('como estas') || input.includes('cómo va') || input.includes('como va')) {
        appendBotMessage("¡Muy bien, gracias por preguntar! Trabajando a toda marcha como parte de la tecnoestructura digital de la Notaría Tercera. ¿En qué trámite te puedo asesorar hoy?");
    } else if (input.includes('qué haces') || input.includes('que haces') || input.includes('qué puedes hacer') || input.includes('que puedes hacer') || input === 'ayuda') {
        appendBotMessage("Puedo ayudarte con información sobre requisitos de matrimonio civil, declaraciones juramentadas, horarios y tarifas de la notaría, contarte sobre nuestra estructura organizacional y personal, o ayudarte a radicar una PQR formal en nuestro sistema.");
    } else if (input.includes('gracias') || input.includes('agradecido') || input.includes('excelente') || input.includes('perfecto')) {
        appendBotMessage("¡Con todo el gusto! Estamos para servirle y agilizar sus gestiones. ¿Desea consultar algo más?");
    } else if (input.includes('chao') || input.includes('adiós') || input.includes('adios') || input.includes('hasta luego') || input.includes('nos vemos')) {
        appendBotMessage("¡Hasta luego! Que tenga un excelente día. Recuerde que la Notaría Tercera de Popayán está a su servicio.");
    }
    // Main Notary topics
    else if (input.includes('matrimonio') || input.includes('casar') || input.includes('boda') || input.includes('casamiento')) {
        appendBotMessage("Para tramitar un matrimonio civil en la Notaría Tercera se requiere: solicitud por escrito conjunta, registros civiles de nacimiento vigentes (menos de 3 meses para matrimonio) de ambos, y fotocopias de cédula. Si tienen hijos en común, registros de nacimiento para legitimación. Si hay divorcio previo, el registro civil con la nota de divorcio.");
    } else if (input.includes('declaración') || input.includes('declaracion') || input.includes('jurada') || input.includes('juramentada') || input.includes('juramento')) {
        appendBotMessage("Para realizar una **Declaración Juramentada (Extraproceso)** en la Notaría Tercera de Popayán, los requisitos son:<br>1. Presentación personal del declarante con cédula de ciudadanía original.<br>2. Manifestar de forma verbal o escrita los hechos que desea declarar bajo gravedad de juramento.<br>3. Cancelar la tarifa oficial en caja (aproximadamente $16,500 COP). El trámite se procesa en el silo de Autenticaciones.");
    } else if (input.includes('horario') || input.includes('horas') || input.includes('abierto') || input.includes('sábado') || input.includes('turno') || input.includes('abren') || input.includes('cierran')) {
        appendBotMessage("Nuestros horarios de atención son:<br>- Lunes a Viernes de 8:00 AM a 12:30 PM, y de 2:00 PM a 6:00 PM.<br>- Sábados de turno de 9:00 AM a 1:00 PM. Fuera de este horario, las oficinas permanecen cerradas.");
    } else if (input.includes('tarifa') || input.includes('costo') || input.includes('precio') || input.includes('pagar') || input.includes('caja') || input.includes('cobro')) {
        appendBotMessage("Las tarifas notariales son fijadas por la Superintendencia de Notariado y Registro (SNR). Por ejemplo:<br>- Autenticación de firmas: $2,800 COP aprox.<br>- Declaración Extraproceso: $16,500 COP aprox.<br>- Los trámites de escrituración y registro varían de acuerdo a la cuantía y el tipo de negocio.");
    } else if (input.includes('pqr') || input.includes('queja') || input.includes('reclamo') || input.includes('demora') || input.includes('espera') || input.includes('lento') || input.includes('fila') || input.includes('mal servicio')) {
        appendBotMessage("Si ha experimentado largas esperas o congestión física en la sede, le sugerimos radicar una PQR formal. Esto alimenta nuestro panel de control de gerencia para reducir cuellos de botella.");
        startPqrFlow();
        return;
    } else if (input.includes('empleados') || input.includes('personal') || input.includes('trabajadores') || input.includes('cuantos') || input.includes('gente') || input.includes('nómina') || input.includes('nomina')) {
        appendBotMessage("La Notaría Tercera cuenta con una fuerza laboral de <strong>43 personas</strong>:<br>- 37 empleados fijos en el núcleo operativo (abogados, auxiliares, contadores, caja, archivo).<br>- 4 personas externas bajo contrato de prestación de servicios.<br>- 2 personas por outsourcing externalizado para los servicios de vigilancia y servicios generales.");
    } else if (input.includes('notario') || input.includes('jefe') || input.includes('titular') || input.includes('decide') || input.includes('autonomía') || input.includes('gerente')) {
        appendBotMessage("El Notario Titular es la máxima autoridad legal. En la práctica organizacional, la toma de decisiones es <strong>completamente centralizada</strong> en el Notario y su núcleo familiar (esposa e hijo). Los auxiliares y coordinadores de área ejecutan las directrices y deben escalar cualquier caso atípico en línea jerárquica vertical ascendente.");
    } else if (input.includes('sgl') || input.includes('software') || input.includes('sistema') || input.includes('tecnología') || input.includes('computador') || input.includes('digital')) {
        appendBotMessage("Utilizamos el software notarial especializado **SGL** para la gestión de expedientes, bases de datos y la integración de firmas digitales y sistemas biométricos de identificación. Además, en Escrituración contamos con el soporte de un Agente de IA interno.");
    } else if (input.includes('historia') || input.includes('fundación') || input.includes('años') || input.includes('tiempo') || input.includes('trayectoria') || input.includes('creación')) {
        appendBotMessage("La Notaría Tercera de Popayán fue fundada en el año **1998** (cuenta con 28 años de trayectoria). A lo largo de este tiempo ha evolucionado de un modelo estrictamente en papel hacia la digitalización de trámites, impulsada por cambios normativos y la disrupción externa de la pandemia.");
    } else if (input.includes('burocracia') || input.includes('mintzberg') || input.includes('estructura') || input.includes('silo') || input.includes('tecnoestructura')) {
        appendBotMessage("Henry Mintzberg clasificaría a la Notaría Tercera como una <strong>Burocracia Mecánica / Autocrática</strong>. Los silos rígidos minimizan errores jurídicos pero limitan la velocidad del servicio. Este chatbot actúa como una extensión digital de la tecnoestructura para estandarizar las interacciones de entrada.");
    } else {
        // Trivial fallback
        appendBotMessage("No tengo información detallada en mi base de datos para responder a esa pregunta en particular, pero puedo ayudarte con trámites notariales, requisitos de matrimonios, declaraciones juramentadas, radicación de PQRs, o detalles organizacionales de la Notaría Tercera de Popayán. ¿Te gustaría consultar alguno de estos temas?");
    }
    
    showQuickOptions();
}

// Message UI Appends
function appendUserMessage(text) {
    const msgContainer = document.getElementById('chat-messages');
    const msgDiv = document.createElement('div');
    msgDiv.className = 'message user-message';
    msgDiv.textContent = text;
    msgContainer.appendChild(msgDiv);
    msgContainer.scrollTop = msgContainer.scrollHeight;
}

function appendBotMessage(htmlContent) {
    const msgContainer = document.getElementById('chat-messages');
    const msgDiv = document.createElement('div');
    msgDiv.className = 'message bot-message';
    msgDiv.innerHTML = htmlContent;
    msgContainer.appendChild(msgDiv);
    msgContainer.scrollTop = msgContainer.scrollHeight;
}

function removeOptions() {
    document.querySelectorAll('.temp-options').forEach(el => el.remove());
    const optDiv = document.getElementById('chat-options');
    if (optDiv) optDiv.remove();
}

function showQuickOptions() {
    removeOptions();
    const msgContainer = document.getElementById('chat-messages');
    const optDiv = document.createElement('div');
    optDiv.id = 'chat-options';
    optDiv.className = 'chat-options';
    optDiv.innerHTML = `
        <button class="option-btn" onclick="handleOption('matrimonio')">Requisitos para Matrimonio</button>
        <button class="option-btn" onclick="handleOption('tarifas')">Horarios y Tarifas</button>
        <button class="option-btn" onclick="handleOption('pqr')">Radicar PQR (Reclamo)</button>
        <button class="option-btn" onclick="handleOption('organizacion')">Ver Estructura de la Notaría</button>
    `;
    msgContainer.appendChild(optDiv);
    msgContainer.scrollTop = msgContainer.scrollHeight;
}

// Listen for changes from backoffice.html
window.addEventListener('storage', (e) => {
    if (e.key === 'pqrs' || e.key === 'pqrs_updated') {
        updateDashboardData();
    }
});

// Run initialization
document.addEventListener("DOMContentLoaded", () => {
    initStorage();
    
    // Initialize Particles background
    new ParticleSystem('particle-canvas');

    // Initialize Header Parallax
    new HeaderParallax();

    const activeHeader = document.querySelector('.accordion-item.active .accordion-header');
    if (activeHeader) {
        const content = activeHeader.parentNode.querySelector('.accordion-content');
        content.style.maxHeight = content.scrollHeight + "px";
    }
});

// Header Parallax Motion Effect
class HeaderParallax {
    constructor() {
        this.header = document.getElementById('parallax-header');
        this.bg = document.getElementById('header-bg');
        this.container = document.getElementById('header-container');
        this.shield = document.getElementById('header-shield');
        
        if (!this.header || !this.bg) return;
        
        this.header.addEventListener('mousemove', (e) => this.onMouseMove(e));
        this.header.addEventListener('mouseleave', () => this.reset());
    }

    onMouseMove(e) {
        const rect = this.header.getBoundingClientRect();
        // Mouse coordinate relative to header center (-1 to 1)
        const x = (e.clientX - rect.left) - (rect.width / 2);
        const y = (e.clientY - rect.top) - (rect.height / 2);
        
        const normX = x / (rect.width / 2);
        const normY = y / (rect.height / 2);
        
        // Background shifts opposite to cursor for parallax depth
        const bgX = normX * -12;
        const bgY = normY * -12;
        this.bg.style.transform = `translate3d(${bgX}px, ${bgY}px, 0) scale(1.08)`;
        
        // Text container shifts slightly in direction of cursor
        const textX = normX * 6;
        const textY = normY * 6;
        this.container.style.transform = `translate3d(${textX}px, ${textY}px, 0)`;
        
        // Shield shifts opposite or faster for 3D layered parallax depth
        if (this.shield) {
            const shieldX = normX * 18;
            const shieldY = normY * 18;
            this.shield.style.transform = `translate3d(${shieldX}px, calc(-50% + ${shieldY}px), 0)`;
        }
    }

    reset() {
        this.bg.style.transform = 'translate3d(0, 0, 0) scale(1.08)';
        this.container.style.transform = 'translate3d(0, 0, 0)';
        if (this.shield) {
            this.shield.style.transform = 'translate3d(0, -50%, 0)';
        }
    }
}

// Interactive Particle Background (Antigravity Style)
class ParticleSystem {
    constructor(canvasId) {
        this.canvas = document.getElementById(canvasId);
        if (!this.canvas) return;
        this.ctx = this.canvas.getContext('2d');
        this.particles = [];
        this.mouse = { x: null, y: null, radius: 180 };
        this.init();
        this.animate();
        
        window.addEventListener('resize', () => this.resize());
        window.addEventListener('mousemove', (e) => {
            this.mouse.x = e.clientX;
            this.mouse.y = e.clientY;
        });
        window.addEventListener('mouseout', () => {
            this.mouse.x = null;
            this.mouse.y = null;
        });
    }

    resize() {
        this.canvas.width = window.innerWidth;
        this.canvas.height = window.innerHeight;
    }

    init() {
        this.resize();
        this.particles = [];
        // More particles for a starry density field
        const numParticles = Math.min(120, Math.floor((this.canvas.width * this.canvas.height) / 10000));
        
        // Balanced dark corporate colors (visible but not invasive against white background)
        const colors = [
            'rgba(15, 43, 72, 0.30)',   // Deep corporate blue
            'rgba(194, 155, 56, 0.35)',  // Warm notary ocre/gold
            'rgba(45, 55, 72, 0.25)',    // Slate dark gray
            'rgba(27, 66, 105, 0.20)'    // Steel blue
        ];

        for (let i = 0; i < numParticles; i++) {
            const size = Math.random() * 3.5 + 1.2; // Different dot sizes for depth
            this.particles.push({
                x: Math.random() * this.canvas.width,
                y: Math.random() * this.canvas.height,
                vx: (Math.random() - 0.5) * 0.3, // Gentle slow drift
                vy: (Math.random() - 0.5) * 0.3,
                radius: size,
                depth: size / 4.7, // Parallax depth factor: larger dots move faster/closer
                color: colors[Math.floor(Math.random() * colors.length)]
            });
        }
    }

    animate() {
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
        
        // Calculate general mouse offset for parallax (based on center of screen)
        let mouseOffsetX = 0;
        let mouseOffsetY = 0;
        if (this.mouse.x !== null && this.mouse.y !== null) {
            const centerX = window.innerWidth / 2;
            const centerY = window.innerHeight / 2;
            // Parallax displacement proportional to mouse distance from center
            mouseOffsetX = (this.mouse.x - centerX) * 0.06;
            mouseOffsetY = (this.mouse.y - centerY) * 0.06;
        }

        this.particles.forEach(p => {
            // Base movement (drift)
            p.x += p.vx;
            p.y += p.vy;

            // Screen wrapping (wraps around instead of bouncing for a starry/galaxy feel)
            if (p.x < -10) p.x = this.canvas.width + 10;
            if (p.x > this.canvas.width + 10) p.x = -10;
            if (p.y < -10) p.y = this.canvas.height + 10;
            if (p.y > this.canvas.height + 10) p.y = -10;

            // Gentle cursor deflection (pushes dots away when cursor gets very close)
            let rx = 0;
            let ry = 0;
            if (this.mouse.x !== null && this.mouse.y !== null) {
                const dx = this.mouse.x - p.x;
                const dy = this.mouse.y - p.y;
                const distance = Math.sqrt(dx * dx + dy * dy);
                if (distance < this.mouse.radius) {
                    const force = (this.mouse.radius - distance) / this.mouse.radius;
                    // Push particles away proportional to force
                    rx = -dx * force * 0.12;
                    ry = -dy * force * 0.12;
                }
            }

            // Draw particle with parallax offset and local mouse repulsion
            const drawX = p.x + rx + (mouseOffsetX * p.depth);
            const drawY = p.y + ry + (mouseOffsetY * p.depth);

            this.ctx.beginPath();
            this.ctx.arc(drawX, drawY, p.radius, 0, Math.PI * 2);
            this.ctx.fillStyle = p.color;
            this.ctx.fill();
        });

        requestAnimationFrame(() => this.animate());
    }
}
