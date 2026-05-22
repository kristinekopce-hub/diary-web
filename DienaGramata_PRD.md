# PRD — "DienaGrāmata" Personīgā Dienagrāmata
**Versija:** 1.0 MVP  
**Mērķis:** Mācīties programmēšanu, veidojot reālu strādājošu rīku  
**Tehnoloģijas:** Firebase (Auth + Firestore + Storage) · HTML/CSS/JS · Node.js (minimāli)  
**Lietotājs:** Viens privāts lietotājs  

---

## 1. Projekta mērķis

Vienkārša personīgā dienagrāmata ar web pārlūkā (vēlāk mobilā versija).  
Lietotājs var katru dienu ievadīt vairākus notikumus ar aprakstu, laiku, emocijām, attēliem un tagiem.  
Visi dati glabājas Firebase mākonī — pieejami no jebkuras ierīces.

---

## 2. Tehnoloģiju steks (iesācējam draudzīgs)

| Slānis | Rīks | Kāpēc |
|---|---|---|
| Frontend | HTML + CSS + Vanilla JS | Nav framework — vieglāk mācīties |
| Autentifikācija | Firebase Auth (Google login) | 5 rindiņas koda |
| Datu bāze | Firebase Firestore | JSON dokumenti, reāllaiks |
| Foto glabāšana | Firebase Storage | Viss vienā konsolē |
| Hosting | Firebase Hosting | `firebase deploy` un gatavs |
| Rīku komplekts | VS Code + Node.js | Firebase CLI vajag Node |

**Nav nepieciešams:**  
- Nekāds backend serveris  
- Nekāda datu bāze uz servera  
- Nekāds React/Vue/Angular  

---

## 3. Firebase projekta iestatīšana (soli pa solim)

```
1. Atvērt console.firebase.google.com
2. "Add project" → nosaukums "dienaGramata"
3. Iespējot: Authentication → Google provider
4. Izveidot: Firestore Database → "Start in test mode"
5. Izveidot: Storage → "Start in test mode"
6. Project Settings → "Add app" → Web app → nokopēt firebaseConfig
```

---

## 4. Failu struktūra

```
dienaGramata/
├── index.html          ← Galvenā lapa (login + redirect)
├── calendar.html       ← Mēneša skats
├── day.html            ← Dienas detalizētais skats
├── add-entry.html      ← Jauna ieraksta forma
├── archive.html        ← Arhīvs pa mēnešiem
├── firebase-config.js  ← Firebase konfigurācija (tava)
├── auth.js             ← Google login/logout
├── db.js               ← Firestore CRUD funkcijas
├── storage.js          ← Foto augšupielāde
└── style.css           ← Vienkāršs CSS
```

---

## 5. Datu struktūra Firestore

### Kolekcija: `entries`

Katrs dokuments = viens notikums (entry):

```json
{
  "userId": "google-uid-123",
  "date": "2026.05.21",
  "dateSort": 20260521,
  "timeOfDay": "rīts",
  "title": "Rīta pastaiga",
  "description": "Gāju pa parku, bija saulains",
  "weather": "Saulains, +18°C",
  "location": "Rīga, Mežaparks",
  "emotion": "😊",
  "tags": ["sports", "ģimene"],
  "photos": [
    "https://storage.googleapis.com/.../photo1.jpg"
  ],
  "createdAt": "2026-05-21T08:30:00Z"
}
```

**Lauki:**

| Lauka nosaukums | Tips | Apraksts |
|---|---|---|
| `userId` | string | Google lietotāja UID (drošībai) |
| `date` | string | "yyyy.mm.dd" — rādīšanai |
| `dateSort` | number | 20260521 — kārtošanai |
| `timeOfDay` | string | "rīts" / "diena" / "vakars" |
| `title` | string | Īss virsraksts |
| `description` | string | Garāks apraksts |
| `weather` | string | Laika apstākļi |
| `location` | string | Vieta |
| `emotion` | string | Emociju emogī (viens) |
| `tags` | array | ["darbs", "sports", ...] |
| `photos` | array | Firebase Storage URL saraksts |
| `createdAt` | timestamp | Izveidošanas laiks |

---

## 6. Ekrāni (Pages)

### 6.1 index.html — Login lapa
- Firebase Google Sign-In poga  
- Pēc login → redirect uz calendar.html  

### 6.2 calendar.html — Mēneša skats
- Vienkāršs mēneša kalendārs (tabula 7×5)  
- Katra diena ar datumu  
- Ja dienai ir ieraksti → parādīt nelielu krāsainu punktu vai skaitu  
- Navigācija: "← Iepriekšējais mēnesis" / "Nākamais mēnesis →"  
- Klikšķis uz dienas → redirect uz day.html?date=2026.05.21  
- Poga "+ Jauns ieraksts" augšā  

### 6.3 day.html — Dienas detalizētais skats
- URL parametrs: `?date=2026.05.21`  
- Rāda visus ierakstus šai dienai  
- Katrs ieraksts: karte ar laiku (rīts/diena/vakars), emocija, virsraksts, īss apraksts, tagi  
- Klikšķis uz kartes → paplašina pilno aprakstu, rāda foto  
- Poga "Rediģēt" un "Dzēst" katrai kartei  
- Poga "+ Pievienot ierakstu šai dienai"  

### 6.4 add-entry.html — Jauna ieraksta forma

**7 ievadu lauki:**

```
1. Laiks (radio): ○ Rīts  ○ Diena  ○ Vakars
2. Virsraksts (text input, obligāts)
3. Apraksts (textarea, lielāks)
4. Laika apstākļi (text input)
5. Vieta (text input)
6. Emocija (emoji picker — 8–10 pogas ar emogī)
7. Tagi (checkbox): □ Darbs  □ Sports  □ Ceļojums  □ Ģimene
8. Foto (file input, multiple) → augšupielādē Firebase Storage
```

- Poga "Saglabāt" → ieraksta Firestore → redirect uz day.html  
- Poga "Atcelt" → atpakaļ  

### 6.5 archive.html — Arhīvs
- Saraksts pa mēnešiem (grupēts)  
- Katrs mēnesis: paplašināms bloks ar ierakstu kopskaitu  
- Klikšķis uz mēneša → rāda visus ierakstus  

---

## 7. Firebase Drošības noteikumi (Security Rules)

### Firestore rules:
```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /entries/{entryId} {
      allow read, write: if request.auth != null 
        && request.auth.uid == resource.data.userId;
      allow create: if request.auth != null 
        && request.auth.uid == request.resource.data.userId;
    }
  }
}
```

### Storage rules:
```javascript
rules_version = '2';
service firebase.storage {
  match /b/{bucket}/o {
    match /users/{userId}/{allPaths=**} {
      allow read, write: if request.auth != null 
        && request.auth.uid == userId;
    }
  }
}
```

---

## 8. MVP izstrādes secība (soli pa solim)

### Fāze 1 — Firebase iestatīšana (1–2 stundas)
- [ ] Firebase projekta izveide konsolē
- [ ] Google Auth iespējošana
- [ ] Firestore un Storage aktivizācija
- [ ] `firebase-config.js` fails ar taviem datiem

### Fāze 2 — Google Login (1–2 stundas)
- [ ] `index.html` ar Google Sign-In pogu
- [ ] `auth.js` — login/logout funkcijas
- [ ] Redirect pēc login

### Fāze 3 — Ieraksta pievienošana (2–3 stundas)
- [ ] `add-entry.html` forma
- [ ] `db.js` — `addEntry()` funkcija
- [ ] Foto augšupielāde Firebase Storage

### Fāze 4 — Dienas skats (1–2 stundas)
- [ ] `day.html` — ierakstu ielāde no Firestore
- [ ] Ierakstu kartīšu rādīšana
- [ ] Dzēšana

### Fāze 5 — Kalendārs (2–3 stundas)
- [ ] `calendar.html` — mēneša tabula JS
- [ ] Navigācija pa mēnešiem
- [ ] Punkti dienās ar ierakstiem

### Fāze 6 — Arhīvs un hostings (1–2 stundas)
- [ ] `archive.html`
- [ ] `firebase deploy`
- [ ] Pārbaudīt no tālruņa

---

## 9. Emociju emogī opcijas

```
😊 Laimīgs    😢 Skumjš     😡 Dusmīgs
😰 Stresains  😴 Noguris    🤩 Sajūsmināts
😌 Mierīgs    🤒 Slims      🥳 Priecīgs
❤️ Mīlošs
```

---

## 10. Tagi (fiksēts saraksts)

- 💼 Darbs  
- 🏃 Sports  
- ✈️ Ceļojums  
- 👨‍👩‍👧 Ģimene  

---

## 11. UI Dizaina principi (vienkāršam iesācējam)

- Balts fons, tumši teksti  
- Viena galvenā krāsa (piemēram, zila vai zaļa)  
- Bez sarežģītiem framework — tikai CSS klases pašrakstītas  
- Mobilajai versijai: `meta viewport` tags + `max-width: 480px` centrēts  
- Font: Google Fonts "Inter" vai "Roboto" (viena `<link>` rindiņa)  

---

## 12. Noderīgas saites

- Firebase dokumentācija: https://firebase.google.com/docs  
- Firebase Auth (Google): https://firebase.google.com/docs/auth/web/google-signin  
- Firestore pamācība: https://firebase.google.com/docs/firestore/quickstart  
- Firebase Storage: https://firebase.google.com/docs/storage/web/start  
- Firebase Hosting: https://firebase.google.com/docs/hosting  

---

## 13. Instalācija (terminālis)

```bash
# Node.js jābūt instalētam
npm install -g firebase-tools
firebase login
firebase init
# izvēlies: Firestore, Storage, Hosting
firebase deploy
```

---

*PRD versija 1.0 — DienaGrāmata MVP*
