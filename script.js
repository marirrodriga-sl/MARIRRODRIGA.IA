/* ==========================================================================
   INTERACTIVE LOGIC: MARIRRODRIGA I.A CATALOGUE SIMULATORS
   ========================================================================== */

// --- CONFIGURACIÓN DE AGENTES Y WEBHOOKS DE n8n ---
// Si dejas las URLs vacías, el sistema utilizará la simulación local (mockup).
// Cuando crees tus flujos en n8n, introduce aquí las URLs de producción correspondientes.
//
// SEGURIDAD: cualquier URL puesta aquí es PÚBLICA (visible en el código fuente y en la
// pestaña "Red" del navegador). No es posible ocultarla en un sitio estático. Para evitar
// abuso del webhook, protégelo en n8n con: validación de cabecera/token secreto, restricción
// por dominio de origen (CORS), rate limiting, o llamándolo a través de un proxy backend
// propio en lugar de exponer la URL directa de n8n.
const N8N_WEBHOOKS = {
    asistenteVoz: '',      // Webhook para demo de voz interactiva
    asistenteTelegram: '', // Webhook para bot de Telegram interactivo
    facturador: 'https://isman8nproyect.cloud/webhook/generar-factura-drive',        // Webhook para generador automático de facturas
    clasificadorDocs: '',  // Webhook para IA lectora de correos y PDFs
    cualificadorLeads: '', // Webhook para el simulador de leads
    solicitudCustom: ''    // Webhook para el formulario final "Pídenos lo que se te ocurra"
};

// Escapa texto para insertarlo de forma segura dentro de HTML (previene XSS)
function escapeHtml(value) {
    return String(value)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
}

// 1. Toggle Service Expanders
function toggleService(id) {
    const card = document.getElementById(`service-${id}`);
    
    // Close other expanded cards to avoid clutter
    document.querySelectorAll('.service-card').forEach(c => {
        if (c.id !== `service-${id}` && c.classList.contains('expanded')) {
            c.classList.remove('expanded');
        }
    });

    card.classList.toggle('expanded');
}

// 2. Video Player Simulations
let videoIntervals = {};
let videoDurations = { 1: 15, 2: 12, 3: 13, 4: 11 }; // Speeds up playback for user testing
let videoCurrentTimes = {};
let videoPlayingStates = {};

function playMockVideo(id) {
    const overlay = document.getElementById(`video-overlay-${id}`);
    const simContainer = document.getElementById(`video-sim-${id}`);
    
    overlay.style.display = 'none';
    simContainer.classList.add('playing');
    
    videoCurrentTimes[id] = 0;
    videoPlayingStates[id] = true;
    
    runVideoTimer(id);
}

function runVideoTimer(id) {
    const progressBarFilled = document.querySelector(`#video-sim-${id} .video-progress-filled`);
    const slides = document.querySelectorAll(`#video-sim-${id} .storyboard-slide`);
    const playPauseBtn = document.querySelector(`#video-sim-${id} .video-btn-play i`);
    
    // Set play icon to pause
    if (playPauseBtn) {
        playPauseBtn.setAttribute('data-lucide', 'pause');
        lucide.createIcons();
    }

    clearInterval(videoIntervals[id]);
    
    videoIntervals[id] = setInterval(() => {
        if (!videoPlayingStates[id]) return;

        videoCurrentTimes[id] += 0.1;
        const totalDuration = videoDurations[id];
        const percent = (videoCurrentTimes[id] / totalDuration) * 100;
        progressBarFilled.style.width = `${percent}%`;

        // Storyboard slides swapping logic based on elapsed percentage
        let slideIndex = 0;
        if (percent > 33 && percent <= 66) {
            slideIndex = 1;
        } else if (percent > 66) {
            slideIndex = 2;
        }

        slides.forEach((slide, idx) => {
            if (idx === slideIndex) {
                slide.classList.add('active');
            } else {
                slide.classList.remove('active');
            }
        });

        // Video ended
        if (videoCurrentTimes[id] >= totalDuration) {
            clearInterval(videoIntervals[id]);
            resetMockVideo(id);
        }
    }, 100);
}

function resetMockVideo(id) {
    const overlay = document.getElementById(`video-overlay-${id}`);
    const simContainer = document.getElementById(`video-sim-${id}`);
    const progressBarFilled = document.querySelector(`#video-sim-${id} .video-progress-filled`);
    const slides = document.querySelectorAll(`#video-sim-${id} .storyboard-slide`);
    
    overlay.style.display = 'flex';
    simContainer.classList.remove('playing');
    progressBarFilled.style.width = '0%';
    
    slides.forEach((slide, idx) => {
        if (idx === 0) slide.classList.add('active');
        else slide.classList.remove('active');
    });

    videoPlayingStates[id] = false;
    clearInterval(videoIntervals[id]);
}

// 3. Switch Sub-demos (Tab Controller for Service 1)
function switchSubDemo(serviceId, type) {
    // Tabs toggle
    const tabs = document.querySelectorAll(`#service-${serviceId} .demo-tab`);
    tabs.forEach(tab => {
        if (tab.getAttribute('onclick').includes(type)) {
            tab.classList.add('active');
        } else {
            tab.classList.remove('active');
        }
    });

    // Content toggle
    const subDemos = document.querySelectorAll(`#service-${serviceId} .sub-demo-container`);
    subDemos.forEach(demo => {
        if (demo.id === `demo-${serviceId}-${type}`) {
            demo.classList.add('active');
        } else {
            demo.classList.remove('active');
        }
    });
}

// 4. Voice Call Simulator Logic (Service 1)
function startSimulatedCall() {
    const initialCard = document.querySelector('#demo-1-voz .phone-call-card');
    const screenCall = document.querySelector('#demo-1-voz .voice-call-screen');
    const statusText = screenCall.querySelector('.call-status');
    const dialogueBox = screenCall.querySelector('.call-dialogue-box');
    const userOptions = screenCall.querySelector('.call-user-options');

    initialCard.style.display = 'none';
    screenCall.style.display = 'flex';
    
    // Simulate ringtone
    statusText.innerText = "Llamando...";
    dialogueBox.innerHTML = '<p class="call-speech call-agent">Estableciendo conexión segura...</p>';
    userOptions.style.opacity = '0.3';
    userOptions.style.pointerEvents = 'none';

    setTimeout(() => {
        statusText.innerText = "Llamada activa (0:01)";
        dialogueBox.innerHTML = '<p class="call-speech call-agent">"Hola, bienvenido al asistente virtual de MARIRRODRIGA I.A. ¿En qué puedo ayudarte hoy?"</p>';
        userOptions.style.opacity = '1';
        userOptions.style.pointerEvents = 'auto';
    }, 1500);
}

async function sendVoiceChoice(optionIndex) {
    const dialogueBox = document.querySelector('#demo-1-voz .call-dialogue-box');
    const statusText = document.querySelector('#demo-1-voz .call-status');
    const options = [
        "¿Qué servicios ofrece vuestra agencia?",
        "Quiero contratar el Asistente con un 50% de descuento",
        "¿Tienen integración con mi CRM?"
    ];

    const userSpeech = options[optionIndex - 1];

    // Show User's speech
    dialogueBox.innerHTML = `
        <p class="call-speech call-user-side">Tú: "${userSpeech}"</p>
        <p class="call-speech call-agent"><i>Mari Robot está procesando tu voz...</i></p>
    `;
    
    statusText.innerText = "Llamada activa - Escuchando...";

    // Conexión n8n Webhook o Simulación Local
    if (N8N_WEBHOOKS.asistenteVoz) {
        try {
            const response = await fetch(N8N_WEBHOOKS.asistenteVoz, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ userSpeech: userSpeech, optionIndex: optionIndex })
            });
            const data = await response.json();
            
            dialogueBox.innerHTML = `
                <p class="call-speech call-user-side">Tú: "${userSpeech}"</p>
                <p class="call-speech call-agent">"${data.agentResponse || 'Error de respuesta del agente.'}"</p>
            `;
            statusText.innerText = "Llamada activa (Respuesta de n8n)";
        } catch (err) {
            console.error("Error al contactar con el Webhook de n8n de Voz:", err);
            dialogueBox.innerHTML = `
                <p class="call-speech call-user-side">Tú: "${userSpeech}"</p>
                <p class="call-speech call-agent">"Perdona, tengo una pequeña interferencia en la red. ¿Podrías volver a pulsar la opción?"</p>
            `;
            statusText.innerText = "Llamada activa - Error de red";
        }
    } else {
        // Fallback simulación local
        setTimeout(() => {
            let agentResponse = "";
            switch(optionIndex) {
                case 1:
                    agentResponse = '"Ofrecemos automatizaciones a medida: agentes conversacionales por voz o texto, generación automática de facturas a través de chats, clasificadores documentales de correos y PDFs, y cualificadores automáticos de leads. ¿Cuál de ellos se adapta mejor a tu operativa?"';
                    break;
                case 2:
                    agentResponse = '"¡Jajaja! Buen intento. Como diría nuestra creadora Mari: \'La calidad tiene un coste, y las horas que vas a ganar en tu día a día valen el doble\'. Sin embargo, si firmas hoy el contrato de implantación de este mes, podemos regalarte la integración con tu CRM de cabecera. ¿Hacemos trato?"';
                    break;
                case 3:
                    agentResponse = '"¡Sí! Mediante APIs y webhooks nos conectamos con Salesforce, HubSpot, Zoho, ActiveCampaign o cualquier sistema propietario. Leemos contactos, actualizamos estados y agendamos llamadas directamente sin intervención humana."';
                    break;
            }
            
            dialogueBox.innerHTML = `
                <p class="call-speech call-user-side">Tú: "${userSpeech}"</p>
                <p class="call-speech call-agent">${agentResponse}</p>
            `;
            statusText.innerText = "Llamada activa (0:08)";
        }, 1200);
    }
}

function endSimulatedCall() {
    const initialCard = document.querySelector('#demo-1-voz .phone-call-card');
    const screenCall = document.querySelector('#demo-1-voz .voice-call-screen');
    
    screenCall.style.display = 'none';
    initialCard.style.display = 'block';
}

// 5. Telegram Bot Simulator Logic (Service 1)
function sendTelegramMsg(serviceId, text) {
    const chatMessages = document.getElementById(`chat-messages-${serviceId}`);
    
    // 1. Add User Message
    const userMsg = document.createElement('div');
    userMsg.className = 'msg-bubble user';
    userMsg.innerText = text;
    chatMessages.appendChild(userMsg);
    chatMessages.scrollTop = chatMessages.scrollHeight;

    // 2. Add Typing Bubble
    const typingBubble = document.createElement('div');
    typingBubble.className = 'msg-bubble bot';
    typingBubble.innerHTML = '<i>Escribiendo...</i>';
    chatMessages.appendChild(typingBubble);
    chatMessages.scrollTop = chatMessages.scrollHeight;

    // Conexión n8n Webhook o Simulación Local
    if (N8N_WEBHOOKS.asistenteTelegram) {
        fetch(N8N_WEBHOOKS.asistenteTelegram, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ message: text, botId: 'MariRobot_Bot' })
        })
        .then(res => res.json())
        .then(data => {
            chatMessages.removeChild(typingBubble);
            const botMsg = document.createElement('div');
            botMsg.className = 'msg-bubble bot';
            botMsg.innerText = data.reply || "Lo siento, mi circuito lógico no ha respondido bien.";
            chatMessages.appendChild(botMsg);
            chatMessages.scrollTop = chatMessages.scrollHeight;
        })
        .catch(err => {
            console.error("Error en Webhook Telegram n8n:", err);
            chatMessages.removeChild(typingBubble);
            const errorMsg = document.createElement('div');
            errorMsg.className = 'msg-bubble bot';
            errorMsg.innerText = "Error al conectar con el servidor de n8n. Comprueba la configuración de la URL.";
            chatMessages.appendChild(errorMsg);
            chatMessages.scrollTop = chatMessages.scrollHeight;
        });
    } else {
        // Fallback local
        setTimeout(() => {
            chatMessages.removeChild(typingBubble);
            
            let responseText = "";
            if (text.includes("hacer")) {
                responseText = "Básicamente automatizamos cualquier tarea repetitiva de oficina. Mandamos facturas, respondemos llamadas, extraemos resúmenes de correos gigantescos y cualificamos clientes antes de que se enfríen. En resumen, hacemos que trabajes menos y produzcas más.";
            } else if (text.includes("chiste")) {
                const chistes = [
                    "¿Por qué los programadores prefieren el modo oscuro? Porque la luz atrae a los bichos (bugs). 😂",
                    "Un programador va al supermercado y su pareja le dice: 'Trae una barra de pan, y si hay huevos, una docena'. Regresó con 12 barras de pan. Lógica pura.",
                    "Hay 10 tipos de personas en el mundo: los que entienden binario y los que no."
                ];
                responseText = chistes[Math.floor(Math.random() * chistes.length)];
            } else if (text.includes("cuesta")) {
                responseText = "Mucho menos de lo que cuesta perder 2 horas al día ordenando facturas y enviando mails repetitivos. Como nos adaptamos al flujo exacto de tu negocio, hacemos un presupuesto personalizado. ¡Usa el botón de abajo del catálogo y te decimos!";
            } else {
                responseText = "Interesante propuesta. Soy MariRobot, y me han entrenado para ser rápida, eficiente y no tolerar rodeos. ¿Vemos cómo podemos automatizar tu operativa?";
            }

            const botMsg = document.createElement('div');
            botMsg.className = 'msg-bubble bot';
            botMsg.innerText = responseText;
            chatMessages.appendChild(botMsg);
            chatMessages.scrollTop = chatMessages.scrollHeight;
        }, 1200);
    }
}

// 6. Invoice Generation Simulator Logic (Service 2)
function setInvoiceInput(text) {
    document.getElementById('invoice-text-input').value = text;
}

async function simulateInvoiceGeneration() {
    let inputText = document.getElementById('invoice-text-input').value.trim();
    
    // Si el usuario no ha escrito nada, usamos el ejemplo de prueba por defecto
    if (!inputText) {
        inputText = "Ayer di una consultoría de marketing a la empresa Maderas Paco por 500€";
        document.getElementById('invoice-text-input').value = inputText;
    }

    const resultBox = document.getElementById('invoice-result');
    const loadingDiv = resultBox.querySelector('.result-processing');
    const successDiv = resultBox.querySelector('.result-success-invoice');
    const errorDiv = resultBox.querySelector('.result-error-invoice');

    resultBox.style.display = 'block';
    loadingDiv.style.display = 'flex';
    successDiv.style.display = 'none';
    if (errorDiv) errorDiv.style.display = 'none';

    // Conexión n8n Webhook o Simulación Local
    if (N8N_WEBHOOKS.facturador) {
        try {
            const response = await fetch(N8N_WEBHOOKS.facturador, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ inputText: inputText })
            });
            const data = await response.json();

            loadingDiv.style.display = 'none';
            successDiv.style.display = 'block';

            // Configurar resumen e intentar abrir PDF en una nueva pestaña
            const client = escapeHtml(data.cliente || "Cliente");
            const total = parseFloat(data.total).toFixed(2);
            const numero = escapeHtml(data.numeroFactura || "#2026-N8N");

            document.getElementById('invoice-summary-text').innerHTML =
                `Factura <strong>${numero}</strong> para <strong>${client}</strong> por un total de <strong>${total} €</strong> generada con éxito.`;

            // Botón de descarga/visualización
            const viewBtn = document.getElementById('btn-view-pdf-link');
            if (data.pdfBase64) {
                // Conversión de Base64 a Blob URL
                const binStr = atob(data.pdfBase64);
                const len = binStr.length;
                const arr = new Uint8Array(len);
                for (let i = 0; i < len; i++) {
                    arr[i] = binStr.charCodeAt(i);
                }
                const blob = new Blob([arr], { type: 'application/pdf' });
                const blobUrl = URL.createObjectURL(blob);
                
                viewBtn.setAttribute('href', blobUrl);
                viewBtn.setAttribute('target', '_blank');
                
                // Abrir automáticamente en nueva pestaña
                window.open(blobUrl, '_blank');
            } else if (data.pdfUrl) {
                viewBtn.setAttribute('href', data.pdfUrl);
                viewBtn.setAttribute('target', '_blank');
                window.open(data.pdfUrl, '_blank');
            }
        } catch (err) {
            console.error("Error al procesar factura con n8n:", err);
            loadingDiv.style.display = 'none';
            if (errorDiv) {
                errorDiv.style.display = 'flex';
                document.getElementById('invoice-error-text').innerText = "Error de conexión con el flujo de n8n de Facturación. Verifica tu URL de Webhook.";
            } else {
                resultBox.innerHTML = `
                    <div style="color: #EF4444; font-size: 0.85rem; text-align: center; padding: 1rem;">
                        <i data-lucide="alert-circle" style="width: 20px; height: 20px; vertical-align: middle;"></i>
                        Error de conexión con el flujo de n8n de Facturación. Verifica tu URL de Webhook.
                    </div>
                `;
            }
            lucide.createIcons();
        }
    } else {
        // Fallback simulación local con regex
        setTimeout(() => {
            loadingDiv.style.display = 'none';
            successDiv.style.display = 'block';

            // Extraer precios
            const amountRegex = /(\d+(?:[.,]\d+)?)\s*(?:€|euros|euro)/i;
            const numberRegex = /\b(\d{2,4})\b/;
            let baseAmount = 300.00;
            
            let match = inputText.match(amountRegex);
            if (match) {
                baseAmount = parseFloat(match[1].replace(',', '.'));
            } else {
                let matchNum = inputText.match(numberRegex);
                if (matchNum) baseAmount = parseFloat(matchNum[1]);
            }

            // Adivinar cliente
            let client = "Cliente Simulado";
            if (inputText.toLowerCase().includes("juan pérez")) client = "Juan Pérez";
            else if (inputText.toLowerCase().includes("pedro gómez")) client = "Pedro Gómez";
            else if (inputText.toLowerCase().includes("inmobiliaria")) client = "SL Inmobiliaria";
            else if (inputText.toLowerCase().includes("empresa x")) client = "Empresa X";
            else if (inputText.toLowerCase().includes("maderas paco")) client = "Maderas Paco";
            else {
                const clientMatch = inputText.match(/(?:a|para|de)\s+la\s+empresa\s+([A-Za-z0-9]+)/i);
                if (clientMatch) client = clientMatch[1];
            }

            // Adivinar concepto
            let concept = "Servicio de automatización";
            if (inputText.toLowerCase().includes("fontanería")) concept = "Reparación de fontanería";
            else if (inputText.toLowerCase().includes("eléctrica")) concept = "Reparación eléctrica";
            else if (inputText.toLowerCase().includes("consultoría")) concept = "Consultoría de marketing";
            else if (inputText.toLowerCase().includes("desarrollo web") || inputText.toLowerCase().includes("landing")) concept = "Desarrollo de Landing Page";

            // Cálculos
            const vatRate = 0.21;
            const taxAmount = baseAmount * vatRate;
            const totalAmount = baseAmount + taxAmount;
            const numFactura = `Nº #2026-${Math.floor(1000 + Math.random() * 9000)}`;
            
            const ahora = new Date();
            const fecha = ahora.toLocaleDateString('es-ES');
            const vencimiento = new Date(ahora.getTime() + 30 * 24 * 3600 * 1000).toLocaleDateString('es-ES');

            // Actualizar resumen de éxito
            document.getElementById('invoice-summary-text').innerHTML = 
                `Factura <strong>${numFactura}</strong> para <strong>${client}</strong> por un total de <strong>${totalAmount.toFixed(2)} €</strong> generada con éxito (Simulación Local).`;

            // Configurar botón para abrir vista de impresión HTML como simulación de PDF
            const viewBtn = document.getElementById('btn-view-pdf-link');
            viewBtn.setAttribute('href', '#');
            viewBtn.removeAttribute('target');
            
            const openPrintWindow = () => {
                const printWindow = window.open('', '_blank');
                if (!printWindow) return;
                
                printWindow.document.write(`
                <html>
                <head>
                    <title>Factura ${numFactura} - MARIRRODRIGA I.A</title>
                    <style>
                        body { font-family: 'Arial', sans-serif; color: #1E1B4B; margin: 40px; background-color: #ffffff; line-height: 1.5; }
                        .header { display: flex; justify-content: space-between; border-bottom: 2px solid #6D28D9; padding-bottom: 20px; margin-bottom: 30px; }
                        .brand { font-size: 24px; font-weight: bold; color: #6D28D9; }
                        .invoice-title { font-size: 28px; font-weight: bold; color: #1E1B4B; text-align: right; }
                        .grid { display: grid; grid-template-columns: 1fr 1fr; gap: 30px; margin-bottom: 30px; }
                        .box { padding: 15px; border-radius: 8px; font-size: 14px; }
                        .box-client { background-color: #F5F3FF; border-left: 4px solid #6D28D9; }
                        .box-payment { background-color: #FAFAFC; border-left: 4px solid #475569; }
                        .box-title { font-weight: bold; font-size: 11px; color: #6D28D9; margin-bottom: 8px; text-transform: uppercase; letter-spacing: 0.5px; }
                        table { width: 100%; border-collapse: collapse; margin-bottom: 30px; margin-top: 20px; }
                        th { background-color: #6D28D9; color: white; padding: 12px; text-align: left; font-size: 13px; font-weight: bold; }
                        td { padding: 12px; border-bottom: 1px solid #E2E8F0; font-size: 13px; color: #475569; }
                        tr:nth-child(even) td { background-color: #FAFAFC; }
                        .totals-table { width: 280px; margin-left: auto; border-collapse: collapse; margin-top: 20px; }
                        .totals-table td { padding: 8px 12px; border-bottom: 1px solid #E2E8F0; font-size: 13px; }
                        .totals-table tr.total-row td { background-color: #EDE9FE; font-weight: bold; color: #6D28D9; font-size: 15px; border-bottom: 2px solid #6D28D9; }
                        .footer { margin-top: 60px; text-align: center; font-size: 12px; color: #94A3B8; border-top: 1px solid #E2E8F0; padding-top: 20px; }
                        .print-btn-container { text-align: right; margin-bottom: 20px; }
                        .print-btn { background-color: #6D28D9; color: white; border: none; padding: 8px 16px; border-radius: 6px; cursor: pointer; font-weight: bold; transition: background 0.2s; font-size: 13px; }
                        .print-btn:hover { background-color: #4C1D95; }
                        @media print {
                            .print-btn-container { display: none; }
                            body { margin: 0; }
                        }
                    </style>
                </head>
                <body>
                    <div class="print-btn-container">
                        <button class="print-btn" onclick="window.print()">Imprimir o Guardar como PDF</button>
                    </div>
                    <div class="header">
                        <div>
                            <div class="brand">MARIRRODRIGA I.A</div>
                            <div style="font-size: 11px; color: #475569; margin-top: 5px; line-height: 1.4;">
                                NIF: B-82914109<br>
                                Calle de la Inteligencia, 42, Planta 3<br>
                                28001 Madrid, España<br>
                                contacto@marirrodriga.ia | www.marirrodriga.ia
                            </div>
                        </div>
                        <div style="text-align: right;">
                            <div class="invoice-title">FACTURA</div>
                            <div style="font-size: 12px; color: #1E1B4B; margin-top: 10px; line-height: 1.4;">
                                <strong>Número de Factura:</strong> ${numFactura.replace('Nº ', '')}<br>
                                <strong>Fecha de Emisión:</strong> ${fecha}<br>
                                <strong>Fecha de Vencimiento:</strong> ${vencimiento}
                            </div>
                        </div>
                    </div>
                    
                    <div class="grid">
                        <div class="box box-client">
                            <div class="box-title">Facturado a:</div>
                            <strong>${client}</strong><br>
                            CIF/NIF: B-99887766<br>
                            Dirección: Calle Falsa, 123<br>
                            Localidad: Madrid, 28002<br>
                            Email: cliente@contacto.com
                        </div>
                        <div class="box box-payment">
                            <div class="box-title">Detalles de Pago:</div>
                            <strong>Forma de Pago:</strong> Transferencia bancaria<br>
                            <strong>Titular:</strong> MARIRRODRIGA I.A SL<br>
                            <strong>Banco:</strong> Banco Central Premium<br>
                            <strong>IBAN:</strong> ES21 1234 5678 9012 3456 7890
                        </div>
                    </div>

                    <table>
                        <thead>
                            <tr>
                                <th>Descripción del Servicio / Concepto</th>
                                <th style="text-align: right; width: 60px;">Cant.</th>
                                <th style="text-align: right; width: 120px;">Precio Unit.</th>
                                <th style="text-align: right; width: 120px;">Total</th>
                            </tr>
                        </thead>
                        <tbody>
                            <tr>
                                <td>
                                    <strong>${concept}</strong><br>
                                    <span style="font-size: 11px; color: #64748B;">Desarrollo de integraciones e inteligencia artificial a medida para optimización operativa.</span>
                                </td>
                                <td style="text-align: right;">1</td>
                                <td style="text-align: right;">${baseAmount.toFixed(2)} €</td>
                                <td style="text-align: right;">${baseAmount.toFixed(2)} €</td>
                            </tr>
                        </tbody>
                    </table>

                    <table class="totals-table">
                        <tr>
                            <td style="text-align: right; color: #475569; border-bottom: 1px solid #E2E8F0;">Base Imponible:</td>
                            <td style="text-align: right; font-weight: 500; border-bottom: 1px solid #E2E8F0;">${baseAmount.toFixed(2)} €</td>
                        </tr>
                        <tr>
                            <td style="text-align: right; color: #475569; border-bottom: 1px solid #E2E8F0;">IVA (21%):</td>
                            <td style="text-align: right; font-weight: 500; border-bottom: 1px solid #E2E8F0;">${taxAmount.toFixed(2)} €</td>
                        </tr>
                        <tr class="total-row">
                            <td style="text-align: right; border-bottom: none;">TOTAL FACTURA:</td>
                            <td style="text-align: right; border-bottom: none;">${totalAmount.toFixed(2)} €</td>
                        </tr>
                    </table>

                    <div class="footer">
                        <em>Esta factura se ha generado automáticamente a través de la IA de MARIRRODRIGA I.A.</em><br>
                        <strong style="color: #6D28D9; display: block; margin-top: 10px; font-size: 13px;">¡Gracias por confiar en nosotros!</strong>
                    </div>
                </body>
                </html>
                `);
                printWindow.document.close();
            };
            
            viewBtn.onclick = (e) => {
                e.preventDefault();
                openPrintWindow();
            };
            
            // Auto-abrir simulación
            openPrintWindow();

        }, 1800);
    }
}

// 7. Document Analysis & Email Simulator (Service 3)
function loadSampleEmail() {
    const sampleText = `De: Carlos Ruiz (carlos.ruiz@gmail.com)
Asunto: INCIDENCIA CON EL PEDIDO #82914 - RETRASO Y RECLAMACIÓN

Hola, escribo porque estoy sumamente descontento. Hace 5 días que compré la plantilla de automatización de marketing y no me ha llegado el enlace de descarga. He revisado la carpeta de spam y tampoco hay nada. He pagado 149€ y exijo que me den una solución hoy mismo o procederé a abrir una disputa en PayPal y a poner una reseña negativa. Espero vuestra pronta respuesta.`;
    document.getElementById('email-doc-input').value = sampleText;
}

async function simulateDocumentAnalysis() {
    const textVal = document.getElementById('email-doc-input').value.trim();
    if (!textVal) return;

    const resultCard = document.getElementById('analysis-result');
    const loadingDiv = resultCard.querySelector('.analysis-loading');
    const contentDiv = resultCard.querySelector('.analysis-content');

    resultCard.style.display = 'block';
    loadingDiv.style.display = 'flex';
    contentDiv.style.display = 'none';

    // Conexión n8n Webhook o Simulación Local
    if (N8N_WEBHOOKS.clasificadorDocs) {
        try {
            const response = await fetch(N8N_WEBHOOKS.clasificadorDocs, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ emailContent: textVal })
            });
            const data = await response.json();

            loadingDiv.style.display = 'none';
            contentDiv.style.display = 'block';

            // Configurar campos desde JSON de n8n
            const priorityBadge = document.getElementById('res-priority');
            priorityBadge.innerHTML = `<i data-lucide="alert-triangle"></i> ${data.priority || 'Normal'}`;
            if (data.priority && (data.priority.toLowerCase().includes("urgente") || data.priority.toLowerCase().includes("alta"))) {
                priorityBadge.className = "badge badge-priority";
            } else {
                priorityBadge.className = "badge badge-category";
            }
            
            document.getElementById('res-category').innerText = data.category || "General";
            document.getElementById('res-summary').innerText = data.summary || "Sin resumen disponible.";
            document.getElementById('res-draft').innerText = data.draft || "Sin borrador generado.";

            lucide.createIcons();
        } catch (err) {
            console.error("Error al clasificar documento con n8n:", err);
            loadingDiv.style.display = 'none';
            resultCard.innerHTML = `
                <div style="color: #EF4444; font-size: 0.85rem; text-align: center; padding: 1rem;">
                    Error al procesar el análisis con n8n. Revisa las configuraciones de tu Webhook.
                </div>
            `;
        }
    } else {
        // Fallback local
        setTimeout(() => {
            loadingDiv.style.display = 'none';
            contentDiv.style.display = 'block';

            let priority = "Normal";
            let category = "Consulta General";
            let summary = "El usuario solicita información o realiza una consulta general sobre los servicios.";
            let draft = "Hola, gracias por contactar. Estaremos encantados de atenderte y resolver tu duda sobre nuestros servicios de IA.";

            const textLower = textVal.toLowerCase();
            if (textLower.includes("reclamación") || textLower.includes("urgente") || textLower.includes("descontento") || textLower.includes("paypal") || textLower.includes("dinero") || textLower.includes("no me llega")) {
                priority = "Reclamación Urgente";
                category = "Soporte Técnico / Ventas";
                summary = "El cliente reclama el envío de un producto/plantilla por valor de 149€ que no ha recibido en 5 días. Amenaza con disputa de PayPal y queja.";
                draft = "Estimado Carlos Ruiz,\n\nLamentamos profundamente el retraso y el fallo técnico en nuestra pasarela de envío. Acabamos de validar tu compra de 149€ e incidencias. Aquí tienes tu enlace de descarga inmediato: https://marirrodriga.ia/dl/plantilla-82914. Para compensar las molestias, hemos activado un descuento del 20% en tu próxima compra.";
            } else {
                category = "Consulta Comercial";
                summary = "El cliente pregunta sobre automatización y presupuestos para mejorar sus procesos operativos.";
                draft = "Estimado cliente,\n\nGracias por su interés. Nos encantaría agendar una breve llamada de 15 minutos para entender sus procesos y prepararle una propuesta a medida sin compromiso. Puede reservar aquí: https://calendly.com/marirrodriga-ia";
            }

            const priorityBadge = document.getElementById('res-priority');
            priorityBadge.innerHTML = `<i data-lucide="alert-triangle"></i> ${priority}`;
            if (priority.includes("Urgente")) {
                priorityBadge.className = "badge badge-priority";
            } else {
                priorityBadge.className = "badge badge-category";
            }
            
            document.getElementById('res-category').innerText = category;
            document.getElementById('res-summary').innerText = summary;
            document.getElementById('res-draft').innerText = draft;
            
            lucide.createIcons();
        }, 2000);
    }
}

function copyDraftText() {
    const draftText = document.getElementById('res-draft').innerText;
    navigator.clipboard.writeText(draftText).then(() => {
        const copyBtn = document.querySelector('.btn-copy');
        const origHtml = copyBtn.innerHTML;
        copyBtn.innerHTML = '<i data-lucide="check"></i> ¡Copiado!';
        lucide.createIcons();
        setTimeout(() => {
            copyBtn.innerHTML = origHtml;
            lucide.createIcons();
        }, 2000);
    });
}

// 8. Lead Submission Simulator Logic (Service 4)
async function simulateLeadSubmission() {
    const name = document.getElementById('lead-name').value.trim();
    const contact = document.getElementById('lead-contact').value.trim();
    const budget = document.getElementById('lead-budget').value;

    if (!name || !contact) return;

    const screenMsgContainer = document.getElementById('phone-screen-messages');
    
    screenMsgContainer.innerHTML = `
        <div class="spinner"></div>
        <span style="color: #94A3B8; font-size: 0.75rem; margin-top: 0.5rem;">Cualificando lead mediante IA...</span>
    `;

    // Conexión n8n Webhook o Simulación Local
    if (N8N_WEBHOOKS.cualificadorLeads) {
        try {
            const response = await fetch(N8N_WEBHOOKS.cualificadorLeads, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ name: name, contact: contact, budget: budget })
            });
            const data = await response.json();

            // Renderizado en móvil del resultado devuelto por n8n
            const safeName = escapeHtml(name);
            const safeContact = escapeHtml(contact);
            screenMsgContainer.innerHTML = `
                <div class="phone-lead-bubble ${data.isVip ? 'vip' : ''}">
                    <div class="phone-lead-header ${data.isVip ? 'vip' : ''}">
                        <strong>${escapeHtml(data.badgeText || '🔔 NUEVO LEAD')}</strong>
                        <span>Score: ${escapeHtml(data.interestScore || '7/10')}</span>
                    </div>
                    <div class="phone-lead-body">
                        <strong>Nombre:</strong> ${safeName}<br>
                        <strong>Contacto:</strong> ${safeContact}<br>
                        <strong>Presupuesto:</strong> ${escapeHtml(data.budgetLabel || budget)}<br>
                    </div>
                    <span style="font-size: 0.68rem; color: #94A3B8; font-style: italic;">"${escapeHtml(data.profileDesc || 'Perfil de lead analizado por n8n.')}"</span>
                    <button class="btn-phone-call">
                        <i data-lucide="phone"></i> Llamar de inmediato
                    </button>
                </div>
            `;
            const callBtnN8n = screenMsgContainer.querySelector('.btn-phone-call');
            if (callBtnN8n) callBtnN8n.addEventListener('click', () => alert(`Llamando al lead ${name}...`));
            lucide.createIcons();
        } catch (err) {
            console.error("Error al cualificar lead con n8n:", err);
            screenMsgContainer.innerHTML = `
                <p class="phone-placeholder-text" style="color: #EF4444;">
                    Error de conexión con el flujo cualificador de leads de n8n.
                </p>
            `;
        }
    } else {
        // Fallback local
        setTimeout(() => {
            let interestScore = "9.8/10";
            let isVip = true;
            let profileDesc = "Lead altamente rentable. Empresa con intenciones de automatizar flujos clave y presupuesto alto.";
            let badgeText = "👑 VIP LEAD";
            let bubbleClass = "phone-lead-bubble vip";

            if (budget === 'bajo') {
                interestScore = "4.5/10";
                isVip = false;
                profileDesc = "Presupuesto bajo. Interés exploratorio o de aprendizaje general.";
                badgeText = "⚠️ LEAD BAJO";
                bubbleClass = "phone-lead-bubble";
            } else if (budget === 'medio') {
                interestScore = "7.8/10";
                isVip = false;
                profileDesc = "Empresa mediana con presupuestos estándar de digitalización.";
                badgeText = "🔔 LEAD ESTÁNDAR";
                bubbleClass = "phone-lead-bubble";
            }

            screenMsgContainer.innerHTML = `
                <div class="${bubbleClass}">
                    <div class="phone-lead-header ${isVip ? 'vip' : ''}">
                        <strong>${badgeText}</strong>
                        <span>Score: ${interestScore}</span>
                    </div>
                    <div class="phone-lead-body">
                        <strong>Nombre:</strong> ${escapeHtml(name)}<br>
                        <strong>Contacto:</strong> ${escapeHtml(contact)}<br>
                        <strong>Presupuesto:</strong> ${budget === 'alto' ? '> 5.000€' : budget === 'medio' ? '1.000€ - 5.000€' : '< 1.000€'}<br>
                    </div>
                    <span style="font-size: 0.68rem; color: #94A3B8; font-style: italic;">"${profileDesc}"</span>
                    <button class="btn-phone-call">
                        <i data-lucide="phone"></i> Llamar de inmediato
                    </button>
                </div>
            `;
            const callBtnLocal = screenMsgContainer.querySelector('.btn-phone-call');
            if (callBtnLocal) callBtnLocal.addEventListener('click', () => alert(`Llamando al lead ${name}...`));
            lucide.createIcons();
        }, 1500);
    }
}

// 9. Custom Form submit
async function submitCustomRequest(event) {
    event.preventDefault();
    
    const idea = document.getElementById('custom-idea').value.trim();
    const contact = document.getElementById('custom-contact').value.trim();
    
    if (!idea || !contact) return;

    // Enviar a webhook n8n si está configurado
    if (N8N_WEBHOOKS.solicitudCustom) {
        try {
            fetch(N8N_WEBHOOKS.solicitudCustom, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ idea: idea, contact: contact })
            });
        } catch (err) {
            console.error("Error al enviar formulario a n8n:", err);
        }
    }

    // Show modal success (frontend feedback)
    const modal = document.getElementById('success-modal');
    modal.classList.add('active');

    // Reset Form
    document.getElementById('custom-request-form').reset();
}

function closeModal() {
    const modal = document.getElementById('success-modal');
    modal.classList.remove('active');
}
