# 🗺️ D&D-Weltkarte – Drakoria

Eine interaktive Weltkarte für D&D-Kampagnen mit Supabase-Datenbank – und gleichzeitig ein **wiederverwendbares Template** für eigene Welten.

🌍 **Live-Version:** https://dnd-weltkarte.vercel.app

**Inspiriert von:** [Map of Roshar](https://roshar.17thshard.com/)

<!-- Optional: Screenshot einfügen (Datei in images/ hochladen und Namen anpassen) -->
<!-- ![Screenshot der Weltkarte](images/screenshot.png) -->

---

## 📋 Features

- 🗺️ Interaktive, zoombare Weltkarte (Leaflet.js) im Vollbild
- 📍 Goldene Ortsmarker mit Namen beim Drüberfahren
- 📜 Seitenpanel mit Orte-Liste und Orts-Details
- 🍺 Lokale und 🧙 NPCs pro Ort – aufklappbar, sobald Zusatzinfos vorhanden sind
- 👥 Lokale zeigen automatisch, welche NPCs dort zu finden sind
- 💾 Alle Inhalte kommen aus einer PostgreSQL-Datenbank (Supabase) – **kein Code nötig, um neue Orte einzutragen**
- 🔒 Datenbank geschützt mit Row Level Security (Besucher dürfen nur lesen)
- 📱 Responsive: auf dem Handy füllt das Panel den ganzen Bildschirm
- 🌫️ Fog of War: Nur die Umgebung eingetragener Orte ist sichtbar, der Rest der Karte ist verschleiert (Sichtschutz gegen Spoiler)

---

## 🏗️ Architektur

```
Browser der Spielenden
        ↓  öffnet die Website
Vercel (liefert HTML, CSS, JS und Kartenbild)  ←  holt den Code automatisch von GitHub
        ↓  fetch() an die REST-API
Supabase (PostgreSQL, RLS: nur lesen)          ←  Daten werden im Supabase-Dashboard gepflegt
```

**Datenbank-Struktur** (Hierarchie: Kontinent → Reich → Ort → Lokal → NPC):

| Tabelle | Inhalt | Verknüpft mit |
|---|---|---|
| `continents` | Kontinente der Welt | – |
| `kingdoms` | Reiche | `continents` |
| `locations` | Orte mit Pixel-Koordinaten | `kingdoms` |
| `establishments` | Lokale (Tavernen, Läden …) | `locations` |
| `npcs` | Nicht-Spieler-Charaktere | `locations`, optional `establishments` |

Die Website lädt alle Orte inklusive ihrer Lokale und NPCs mit **einer einzigen Abfrage**:

```
/rest/v1/locations?select=*,npcs(*),establishments(*)
```

Das funktioniert nur, weil die Tabellen über **Fremdschlüssel** (Foreign Keys) verknüpft sind.

---

## 🛠️ Tech-Stack

| Bereich | Technologie |
|---|---|
| Frontend | HTML5, CSS3, Vanilla JavaScript |
| Karte | [Leaflet.js](https://leafletjs.com/) 1.9.4 mit `L.CRS.Simple` (Pixel-Koordinaten statt Geo-Koordinaten) |
| Datenbank | [Supabase](https://supabase.com/) (PostgreSQL, REST-API) |
| Hosting | [Vercel](https://vercel.com/) (automatisches Deployment von GitHub) |
| Schriften | Cinzel (Titel), Lora (Text) – Google Fonts |

---

## 📁 Projektstruktur

```
index.html              Grundgerüst: Header, Karte, Seitenpanel
style.css               Aussehen (Farben, Panel, Handy-Ansicht)
script.js               Karte, Daten laden, Marker, Panel-Steuerung
images/
  drakoria-karte.png    Das Kartenbild (1438 × 1094 Pixel)
```

---

## 🚀 Für eine eigene Kampagne verwenden

### 1. Code herunterladen
Auf GitHub oben auf **Code → Download ZIP** klicken und entpacken
(oder mit Git: `git clone https://github.com/bigmouthfroggy/dnd-weltkarte.git`).

### 2. Supabase-Projekt erstellen
1. Kostenlosen Account auf [supabase.com](https://supabase.com) anlegen
2. Neues Projekt erstellen
3. Unter **Connect** bzw. **Project Settings → API** die **Project URL** und den **Publishable Key** notieren

> ⚠️ Nur den **Publishable Key** verwenden! Der **Secret Key** gehört niemals in den Code oder auf GitHub.

### 3. Tabellen erstellen
Im Supabase **SQL Editor** ausführen:

```sql
-- Kontinente
CREATE TABLE continents (
  id BIGINT PRIMARY KEY GENERATED ALWAYS AS IDENTITY,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  name TEXT NOT NULL,
  description TEXT,
  image_url TEXT
);

-- Reiche
CREATE TABLE kingdoms (
  id BIGINT PRIMARY KEY GENERATED ALWAYS AS IDENTITY,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  name TEXT NOT NULL,
  continent_id BIGINT NOT NULL REFERENCES continents(id),
  description TEXT,
  image_url TEXT
);

-- Orte
CREATE TABLE locations (
  id BIGINT PRIMARY KEY GENERATED ALWAYS AS IDENTITY,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  name TEXT NOT NULL,
  kingdom_id BIGINT NOT NULL REFERENCES kingdoms(id),
  description TEXT,
  pixel_x INTEGER NOT NULL,
  pixel_y INTEGER NOT NULL,
  image_url TEXT
);

-- Lokale
CREATE TABLE establishments (
  id BIGINT PRIMARY KEY GENERATED ALWAYS AS IDENTITY,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  name TEXT NOT NULL,
  location_id BIGINT NOT NULL REFERENCES locations(id),
  type TEXT,
  description TEXT,
  image_url TEXT
);

-- NPCs
CREATE TABLE npcs (
  id BIGINT PRIMARY KEY GENERATED ALWAYS AS IDENTITY,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  name TEXT NOT NULL,
  race TEXT NOT NULL,
  description TEXT,
  location_id BIGINT NOT NULL REFERENCES locations(id),
  establishment_id BIGINT REFERENCES establishments(id),
  image_url TEXT
);
```

`REFERENCES` legt die Fremdschlüssel gleich mit an.

### 4. Datenbank schützen (Row Level Security)
Der Publishable Key ist öffentlich im Code sichtbar. Ohne Schutz könnte damit jede Person Daten **ändern oder löschen**. Darum RLS einschalten und nur das Lesen erlauben:

```sql
-- RLS einschalten (alle Tabellen abschliessen)
ALTER TABLE continents     ENABLE ROW LEVEL SECURITY;
ALTER TABLE kingdoms       ENABLE ROW LEVEL SECURITY;
ALTER TABLE locations      ENABLE ROW LEVEL SECURITY;
ALTER TABLE establishments ENABLE ROW LEVEL SECURITY;
ALTER TABLE npcs           ENABLE ROW LEVEL SECURITY;

-- Lesen fuer alle Besucher erlauben
CREATE POLICY "Alle duerfen lesen" ON continents     FOR SELECT TO anon USING (true);
CREATE POLICY "Alle duerfen lesen" ON kingdoms       FOR SELECT TO anon USING (true);
CREATE POLICY "Alle duerfen lesen" ON locations      FOR SELECT TO anon USING (true);
CREATE POLICY "Alle duerfen lesen" ON establishments FOR SELECT TO anon USING (true);
CREATE POLICY "Alle duerfen lesen" ON npcs           FOR SELECT TO anon USING (true);
```

Im Supabase-Dashboard kannst du selbst weiterhin alles bearbeiten.

### 5. Supabase mit der Website verbinden
Ganz oben in `script.js` die eigenen Werte eintragen:

```javascript
const SUPABASE_URL = 'https://DEIN-PROJEKT.supabase.co';
const SUPABASE_KEY = 'sb_publishable_...';
```

### 6. Eigenes Kartenbild einsetzen
1. Bild in den Ordner `images/` legen
2. In `script.js` oben `imageWidth` und `imageHeight` anpassen und den Dateinamen an **zwei** Stellen ändern: in `initMap()` und in `addFog()`

```javascript
const imageWidth = 1438;   // Breite deines Bildes
const imageHeight = 1094;  // Höhe deines Bildes
L.imageOverlay('images/drakoria-karte.png', bounds).addTo(map);
```

### 7. Orte eintragen (mit dem Koordinaten-Finder)
1. `index.html` lokal im Browser öffnen (Doppelklick). Der Nebel ist dann automatisch ausgeschaltet
2. Auf der Karte auf die gewünschte Stelle klicken
3. Ein kleines Fenster zeigt die Koordinaten, z.B. `pixel_x: 1068` und `pixel_y: 500`
4. Diese Werte in Supabase in der Tabelle `locations` bei `pixel_x` und `pixel_y` eintragen
5. Seite neu laden (**F5**) – der neue Ort erscheint auf der Karte und in der Liste

Lokale und NPCs werden über `location_id` einem Ort zugeordnet. NPCs mit `establishment_id` erscheinen zusätzlich beim passenden Lokal.
Hat ein Lokal oder NPC eine `description`, wird der Eintrag im Panel automatisch aufklappbar.

### 8. Online stellen
1. Dateien in ein eigenes GitHub-Repository hochladen (**Add file → Upload files**)
2. Auf [vercel.com](https://vercel.com) mit GitHub anmelden → **Add New → Project** → Repository importieren
3. Framework Preset: **Other** → **Deploy**

Danach wird die Website bei jedem Upload auf GitHub automatisch aktualisiert.

---

## 🎓 Projektkontext

Entstanden als Leistungsnachweis für ein M&I-Modul an der PH FHNW (Herbstsemester 2026).

**Ideen für später:** Bilder bei Orten, Lokalen und NPCs · anklickbare Kontinent-Schilder · Suchfunktion · Orte-Liste nach Kontinent und Reich gruppiert

---

## 📚 Lernressourcen

- [Leaflet.js – Dokumentation](https://leafletjs.com/reference.html) und [Non-geographical maps](https://leafletjs.com/examples/crs-simple/crs-simple.html)
- [Supabase – Dokumentation](https://supabase.com/docs) und [Row Level Security](https://supabase.com/docs/guides/database/postgres/row-level-security)
- [W3Schools](https://www.w3schools.com/) (HTML, CSS, JavaScript, SQL)
- [MDN Web Docs](https://developer.mozilla.org/de/)

---

## 📝 Lizenz

Offen verwendbar für D&D-Kampagnen und privaten Gebrauch.
Das Kartenbild und die Inhalte der Welt Drakoria gehören zur Kampagne und sind nicht zur Weiterverwendung gedacht.

## 🤝 Kontakt

Fragen oder Ideen? Gerne ein [Issue auf GitHub](https://github.com/bigmouthfroggy/dnd-weltkarte/issues) öffnen.

Happy adventuring! ⚔️🐉


Erstellt mit KI (Claude Code, Haiku 4.5 & Opus 5.5)
