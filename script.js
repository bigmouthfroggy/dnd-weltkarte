/**
 * D&D Weltkarten-Script
 * 
 * Funktionen:
 * - Leaflet-Karte initialisieren
 * - Marker platzieren
 * - Pop-ups öffnen/schließen
 * - Sidebar befüllen
 */

// ====================
// SUPABASE-EINSTELLUNGEN
// ====================

const SUPABASE_URL = 'https://ssbgogjyykfgssjzsjbm.supabase.co';
const SUPABASE_KEY = 'sb_publishable_woiWE5TKVbXTSzPtKi7lFw_Jce70IrT';

// ==================== 
// INITIALISIERUNG
// ====================

let currentLocation = null;

// ==================== 
// LEAFLET-KARTE INITIALISIEREN
// ====================

/**
 * Initialisiert die Leaflet-Karte
 * 
 * WAS PASSIERT:
 * - Erstellt eine Karte mit Leaflet
 * - Setzt die Ansicht auf Test-Koordinaten
 * - Fügt einen einfachen Hintergrund hinzu
 */
function initMap() {
    // Karte erstellen (im Element mit id="map")
    const map = L.map('map', {
        crs: L.CRS.Simple,  // Wichtig: einfaches 2D-Koordinatensystem
        maxZoom: 2,  // max. 4-fach vergrössern, sonst wird das Bild verpixelt
        minZoom: -2,  // negative Zoomstufen = herauszoomen (bei L.CRS.Simple erlaubt)
        zoomSnap: 0.25  // Zoom in Vierterschritten statt nur ganzen Stufen
    });
    
    // Grösse des Kartenbilds in Pixeln
    // Anpassung: Bei einem anderen Kartenbild nur diese zwei Zahlen ändern!
    const imageWidth = 1438;
    const imageHeight = 1094;

    // Kartengrenzen: von [0, 0] bis [Höhe, Breite] – Reihenfolge bei Leaflet: [y, x]
    const bounds = [[0, 0], [imageHeight, imageWidth]];

    // Das Kartenbild als Hintergrund-Ebene auf die Karte legen
    L.imageOverlay('images/drakoria-karte.png', bounds).addTo(map);

    // Ganze Karte anzeigen und verhindern, dass man sie aus dem Bild schiebt
    const startZoom = map.getBoundsZoom(bounds, true);  // Zoom, bei dem die Karte den Bildschirm ganz ausfüllt
    map.setView([imageHeight / 2, imageWidth / 2], startZoom);  // Mitte der Karte, mit diesem Zoom
    map.setMaxBounds(bounds);

    return map;
}

// ==================== 
// MARKER PLATZIEREN
// ====================

/**
 * Platziert Marker für alle Orte auf der Karte
 * 
 * WAS PASSIERT:
 * - Für jeden Ort wird ein Marker erstellt
 * - Marker haben Popups
 * - Beim Klick: Pop-Up öffnet sich
 */
function addMarkers(map, locations) {
    locations.forEach(location => {
                // Orte ohne Koordinaten überspringen (noch kein Punkt auf der Karte)
        if (location.pixel_x === null || location.pixel_y === null) {
            return;
        }
        // Marker erstellen
        const marker = L.circleMarker(
            [location.pixel_y, location.pixel_x],  // Koordinaten
            {
                radius: 10,
                fillColor: '#C59B47',          // Gold
                color: '#F3EBD8',              // Pergament-Rand
                weight: 2,
                opacity: 1,
                fillOpacity: 0.8
            }
        ).addTo(map);

        // Click-Event: Pop-UP öffnen
        marker.on('click', () => {
            openPopup(location);
        });

        // Tooltip (Hover-Text)
        marker.bindTooltip(location.name, {
            permanent: false,
            direction: 'top'
        });
    });
}

// ==================== 
// POP-UP FUNKTIONEN
// ====================

/**
 * Öffnet ein Pop-UP mit Ort-Details
 */
function openPopup(location) {
    currentLocation = location;

    // Pop-UP mit Daten füllen
    document.getElementById('popupTitle').textContent = location.name;
    document.getElementById('popupDescription').textContent = location.description;

    // Ortsbild anzeigen (falls vorhanden)
    const bild = document.getElementById('popupImage');
    if (location.image_url) {
        bild.src = location.image_url;
        bild.alt = `Bild von ${location.name}`;
        bild.classList.remove('hidden');
    } else {
        bild.classList.add('hidden');
    }

    // NPCs-Liste füllen
    const npcsList = document.getElementById('popupNpcs');
    npcsList.innerHTML = '';
    
    if (location.npcs && location.npcs.length > 0) {

        location.npcs.forEach(npc => {
            const li = document.createElement('li');
            const titel = `<strong>${npc.name}</strong> (${npc.race})`;

            if (npc.description) {
                // Mit Zusatzinfos: aufklappbar
                li.innerHTML = `
                    <details>
                        <summary>${titel}</summary>
                        <p class="details-text">${npc.description}</p>
                    </details>`;
            } else {
                // Ohne Zusatzinfos: nur der Name
                li.innerHTML = titel;
            }

            npcsList.appendChild(li);
        });
    } else {
        const li = document.createElement('li');
        li.textContent = 'Keine NPCs eingetragen';
        npcsList.appendChild(li);
    }

        // Lokale-Liste füllen
    const lokaleList = document.getElementById('popupEstablishments');
    lokaleList.innerHTML = '';

    if (location.establishments && location.establishments.length > 0) {
        location.establishments.forEach(lokal => {
            const li = document.createElement('li');

            // Titel: Name + (Typ)
            let titel = `<strong>${lokal.name}</strong>`;
            if (lokal.type) {
                titel += ` (${lokal.type})`;
            }

            // Alle NPCs heraussuchen, die zu diesem Lokal gehören
            const leute = location.npcs.filter(npc => npc.establishment_id === lokal.id);

            if (lokal.description || leute.length > 0) {
                // Mit Zusatzinfos: aufklappbar
                let inhalt = '';
                if (lokal.description) {
                    inhalt += `<p class="details-text">${lokal.description}</p>`;
                }
                if (leute.length > 0) {
                    const namen = leute.map(npc => npc.name).join(', ');
                    inhalt += `<p class="details-text">👥 ${namen}</p>`;
                }
                li.innerHTML = `<details><summary>${titel}</summary>${inhalt}</details>`;
            } else {
                // Ohne Zusatzinfos: nur der Titel
                li.innerHTML = titel;
            }

            lokaleList.appendChild(li);
        });
    } else {
        const li = document.createElement('li');
        li.textContent = 'Keine Lokale eingetragen';
        lokaleList.appendChild(li);
    }

    // Panel öffnen und Detail-Ansicht zeigen
    showDetails();
}

// ====================
// PANEL STEUERN
// ====================

// Panel sichtbar machen
function openPanel() {
    document.getElementById('panel').classList.remove('hidden');
}

// Panel verstecken
function closePanel() {
    document.getElementById('panel').classList.add('hidden');
    currentLocation = null;
}

// Ansicht 1: Liste aller Orte zeigen
function showList() {
    document.getElementById('panelDetails').classList.add('hidden');
    document.getElementById('panelList').classList.remove('hidden');
    openPanel();
}

// Ansicht 2: Details eines Orts zeigen
function showDetails() {
    document.getElementById('panelList').classList.add('hidden');
    document.getElementById('panelDetails').classList.remove('hidden');
    openPanel();
}
// ==================== 
// SIDEBAR FÜLLEN
// ====================

/**
 * Füllt die Sidebar mit Liste aller Orte
 * Beim Klick öffnet sich das Pop-UP
 */
function fillSidebar(locations) {
    const list = document.getElementById('locationsList');
    list.innerHTML = '';

    locations.forEach(location => {
        const li = document.createElement('li');
        li.textContent = location.name;
        li.addEventListener('click', () => {
            openPopup(location);
        });
        list.appendChild(li);
    });
}

// ==================== 
// EVENT-LISTENER
// ====================

// Knopf "☰ Orte" im Header → Liste zeigen
document.getElementById('openPanel').addEventListener('click', showList);

// Knopf "✕" im Panel → Panel schliessen
document.getElementById('closePanel').addEventListener('click', closePanel);

// Knopf "← Alle Orte" → zurück zur Liste
document.getElementById('backToList').addEventListener('click', showList);

// ==================== 
// HAUPTFUNKTION: ALLES STARTEN
// ====================

// ====================
// DATEN VON SUPABASE LADEN
// ====================

async function loadLocations() {
    try {
        const url = `${SUPABASE_URL}/rest/v1/locations?select=*,npcs(*),establishments(*)&order=name&apikey=${SUPABASE_KEY}`;
        const response = await fetch(url);

        if (!response.ok) {
            throw new Error(`Supabase antwortet mit Status ${response.status}`);
        }

        const locations = await response.json();
        console.log('Orte aus Supabase:', locations);
        return locations;

    } catch (error) {
        console.error('Fehler beim Laden der Orte:', error);
        alert('Die Orte konnten leider nicht geladen werden. Bitte versuche es später noch einmal.');
        return [];
    }
}

/**
 * DOMContentLoaded:
 * Wartet, bis HTML vollständig geladen ist,
 * DANN werden alle JS-Funktionen ausgeführt
 */
document.addEventListener('DOMContentLoaded', async () => {
    console.log('🗺️ Weltkarte wird geladen...');

    // 1. Karte initialisieren
    const map = initMap();

    // HILFSWERKZEUG: Koordinaten-Finder (später wieder entfernen)
    map.on('click', (event) => {
        const y = Math.round(event.latlng.lat);
        const x = Math.round(event.latlng.lng);
        console.log(`pixel_x: ${x}, pixel_y: ${y}`);
    });

    // 2. Orte von Supabase laden (und warten, bis sie da sind)
    const locations = await loadLocations();

    // 3. Marker platzieren
    addMarkers(map, locations);

    // 4. Sidebar füllen
    fillSidebar(locations);

    console.log('✅ Weltkarte erfolgreich geladen!');
});

// ==================== 
// KONZEPT-ERKLÄRUNG
// ====================

/*

█ L.circleMarker([lat, lng], options)
  ├─ Erstellt einen Kreis-Marker an Koordinaten
  └─ options: radius, color, fillColor, etc.

█ marker.on('click', callback)
  ├─ Event-Listener: "wenn Marker geklickt wird"
  └─ callback wird ausgeführt

█ document.getElementById('id')
  ├─ Findet HTML-Element mit dieser ID
  └─ Dann können wir Inhalt ändern

█ element.classList.add/remove('class')
  ├─ Fügt/entfernt CSS-Klasse hinzu
  └─ 'hidden' Klasse = element.display = none

█ DOMContentLoaded-Event
  ├─ Wartet, bis HTML vollständig geladen
  └─ DANN JavaScript ausführen (wichtig!)

*/