// VARIABILI GLOBALI PER LA STORIA DEI DATI
const MAX_DATA_POINTS = 10;
let labels = []; // Etichette temporali (o semplici indici)
let bpmHistory = [];
let spo2History = [];

// Funzione di utilità per creare un grafico Chart.js
function createChart(ctxId, label, color, data, min, max) {
    const ctx = document.getElementById(ctxId).getContext('2d');
    return new Chart(ctx, {
        type: 'line',
        data: {
            labels: labels,
            datasets: [{
                label: label,
                data: data,
                borderColor: color,
                borderWidth: 2,
                fill: false,
                pointRadius: 3 
            }]
        },
        options: {
            animation: false, // Disattiviamo le animazioni per un aggiornamento "tempo reale"
            scales: {
                y: {
                    min: min,
                    max: max,
                    title: { display: true, text: label }
                },
                x: {
                    display: false // Non mostriamo le etichette per semplicità
                }
            },
            plugins: {
                legend: { display: false }
            }
        }
    });
}

// Inizializzazione dei grafici
const bpmChart = createChart('bpmChart', 'BPM', '#dc3545', bpmHistory, 50, 150);
const spo2Chart = createChart('spo2Chart', 'SpO₂', '#007bff', spo2History, 85, 105);

// Funzione per generare dati vitali realistici e trend
function generaDatiVitali() {
    // Trend: aggiungiamo una piccola variazione casuale alla fine del trend storico per simulare un aumento/calo
    const lastBPM = bpmHistory.length > 0 ? bpmHistory[bpmHistory.length - 1] : 70;
    const lastSpO2 = spo2History.length > 0 ? spo2History[spo2History.length - 1] : 98;
    
    // Variazioni casuali controllate
    let deltaBPM = Math.floor(Math.random() * 5) - 2; // Variazione tra -2 e +2
    let deltaSpO2 = Math.random() < 0.2 ? Math.floor(Math.random() * 3) - 1 : 0; // SpO2 varia meno

    let newBPM = Math.min(140, Math.max(50, lastBPM + deltaBPM));
    let newSpO2 = Math.min(100, Math.max(90, lastSpO2 + deltaSpO2));
    
    // Generazione Pressione (Sistolica/Diastolica) - Meno legata al trend per semplicità
    let sistolica = Math.floor(Math.random() * (130 - 100 + 1)) + 100;
    let diastolica = Math.floor(Math.random() * (85 - 65 + 1)) + 65;
    let pressione = `${sistolica}/${diastolica}`;

    // --- SIMULAZIONE ANOMALIA E TREND (Esempio: Tachicardia graduale) ---
    // Aumento graduale del BPM ogni 5 cicli
    if (labels.length > 0 && labels.length % 5 === 0) {
        newBPM = Math.min(130, newBPM + 10);
    }
    
    return { bpm: newBPM, spo2: newSpO2, pressione: pressione };
}

// Funzione per calcolare la media degli ultimi N punti (per l'analisi IA)
function calcolaMedia(arr, n) {
    if (arr.length === 0) return 0;
    const start = Math.max(0, arr.length - n);
    const sum = arr.slice(start).reduce((a, b) => a + b, 0);
    return sum / (arr.length - start);
}


// Funzione principale che aggiorna i dati, la storia e i grafici
function monitoraggioCardiaco() {
    const dati = generaDatiVitali();
    const timeIndex = labels.length + 1;
    

    // 1. AGGIORNAMENTO DATI STORICI
    labels.push(timeIndex);
    bpmHistory.push(dati.bpm);
    spo2History.push(dati.spo2);

    // Manteniamo solo gli ultimi MAX_DATA_POINTS
    if (labels.length > MAX_DATA_POINTS) {
        labels.shift();
        bpmHistory.shift();
        spo2History.shift();
    }

    // 2. AGGIORNAMENTO GRAFICI
    bpmChart.update();
    spo2Chart.update();

    // 3. AGGIORNAMENTO PARAMETRI PAZIENTE (Mostriamo solo l'ultimo valore)
    document.getElementById('bpm-paziente').innerText = dati.bpm;
    document.getElementById('spo2-paziente').innerText = dati.spo2 + '%';
    document.getElementById('pressione-paziente').innerText = dati.pressione;

    // 4. SIMULAZIONE ANALISI IA DIVERTENTE E RISPOSTA (Nuovo Codice)
    const diagnosiElement = document.getElementById('diagnosi-ai');
    const rispostaElement = document.getElementById('risposta-medico');
    
    diagnosiElement.innerText = 'Analisi in corso... Il server IA sta bevendo un caffè.';
    diagnosiElement.style.backgroundColor = '#fff3cd'; // Giallo

    setTimeout(() => {
        const mediaBPM_ultimi5 = calcolaMedia(bpmHistory, 5);
        let diagnosi, soluzione, colore;

        // Logica IA basata sul trend (con un pizzico di ironia)
        if (mediaBPM_ultimi5 > 100) {
            // Anomalia critica
            diagnosi = `🚨 **ALLARME TREND (Livello CAFFEINA):** Media BPM ultimi 5 cicli (${mediaBPM_ultimi5.toFixed(1)}) suggerisce che il paziente ha corso un 50 metri... o ha visto un gatto.`;
            soluzione = '**TELECONSULTO IMMEDIATO:** "Dottore qui è l\'IA. Consiglierei di mettere via la tazza di caffè. Controllare se il paziente ha mangiato cioccolato e fissare subito una videochiamata."';
            colore = '#f5c6cb'; // Rosso chiaro/Emergenza
        } else if (dati.bpm > 110) {
            // Picco isolato
            diagnosi = `Rilevato Picco (BPM ${dati.bpm}). Probabilmente ha dimenticato dove ha messo le chiavi.`;
            soluzione = 'Follow-up: "Si prega di evitare le soap opera per le prossime 2 ore e ripetere la misurazione. Stiamo inviando un cuoricino virtuale per la stabilità."';
            colore = '#ffeeba'; // Giallo
        } else {
            // Normale
            diagnosi = `Parametri noiosi e stabili. Trend BPM medio (${mediaBPM_ultimi5.toFixed(1)}).`;
            soluzione = 'Routine: "Tutto ok, continui pure a godersi la pensione (o il divano). Ricordi di dare da mangiare al pesce rosso."';
            colore = '#d4edda'; // Verde
        }

        // Output
        diagnosiElement.innerHTML = diagnosi;
        diagnosiElement.style.backgroundColor = colore;
        rispostaElement.innerHTML = soluzione;
        
    }, 2000);
       
        
  
}

// Avvia il monitoraggio e lo ripete ogni 5 secondi
monitoraggioCardiaco();
setInterval(monitoraggioCardiaco, 5000);