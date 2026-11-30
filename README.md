# 🗺️ D&D Campaign Map Template

Eine wiederverwendbare, interaktive Weltkarte für D&D-Kampagnen mit Supabase-Backend.

**Inspiriert von:** [Map of Roshar](https://roshar.17thshard.com/)

---

## 📋 Features

- 🗺️ Interaktive Leaflet.js Weltkarte
- 📍 Anklickbare Ortsmarker mit Pop-Up-Informationen
- 🏛️ Hierarchische Datenstruktur: Kontinente → Reiche → Orte → Lokale → NPCs
- 💾 PostgreSQL-Datenbank (Supabase Cloud)
- 🔄 REST-API (auto-generiert von Supabase)
- 🎨 Responsive Design für Desktop & Mobile
- 🔁 Vollständig wiederverwendbar für neue Kampagnen

---

## 🏗️ Architektur

Frontend (HTML/CSS/JavaScript + Leaflet.js)
↓
REST-API (Supabase)
↓
PostgreSQL Datenbank (Cloud)


**Datenbank-Struktur:**
- `continents` - Kontinente der Welt
- `kingdoms` - Reiche (FK → continents)
- `locations` - Orte (FK → kingdoms)
- `establishments` - Lokale/Taverne (FK → locations)
- `npcs` - NPCs (FK → locations, establishments)

---

## 🚀 Für eine neue Kampagne verwenden

### 1. Dieses Repo klonen
```bash
git clone https://github.com/[dein-username]/dnd-campaign-map-template.git
cd dnd-campaign-map-template

### 2. Supabase-Projekt erstellen
Supabase Account: https://supabase.com
Neues Projekt erstellen
API Keys & Project URL speichern
3. Datenbank-Schema erstellen
Führe folgende SQL aus oder erstelle die Tabellen manuell:


-- continents
CREATE TABLE continents (
  id BIGINT PRIMARY KEY GENERATED ALWAYS AS IDENTITY,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  name TEXT NOT NULL,
  description TEXT,
  image_url TEXT
);

-- kingdoms
CREATE TABLE kingdoms (
  id BIGINT PRIMARY KEY GENERATED ALWAYS AS IDENTITY,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  name TEXT NOT NULL,
  continent_id BIGINT NOT NULL REFERENCES continents(id),
  description TEXT,
  image_url TEXT
);

-- locations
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

-- establishments
CREATE TABLE establishments (
  id BIGINT PRIMARY KEY GENERATED ALWAYS AS IDENTITY,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  name TEXT NOT NULL,
  location_id BIGINT NOT NULL REFERENCES locations(id),
  type TEXT,
  description TEXT,
  image_url TEXT
);

-- npcs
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

4. Deine Kampagnen-Daten eintragen
Kontinente, Reiche, Orte, Lokale, NPCs in Supabase eintragen
Pixel-Koordinaten für Orte bestimmen

5. Frontend konfigurieren
config.js mit deiner Supabase Project URL & API Key aktualisieren
Weltkarten-Bild vorbereiten

6. Starten & deployen
Lokal testen: python -m http.server 8000
Zu Vercel/Netlify deployen

🛠️ Tech-Stack
Component	Technology
Frontend	HTML5, CSS3, Vanilla JavaScript
Mapping	Leaflet.js
Backend	Supabase (PostgreSQL Cloud)
API	REST (auto-generiert)
Hosting	Vercel / Netlify (Frontend)
Database	Supabase Cloud (PostgreSQL)

📚 Lernressourcen
Leaflet.js Docs
Supabase Docs
W3Schools
MDN Web Docs
📝 Lizenz
Offen verwendbar für D&D-Kampagnen & privaten Gebrauch.

🤝 Kontakt
Fragen? Issues auf GitHub öffnen oder contact info here.

Happy adventuring! ⚔️🐉
