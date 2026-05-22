# PRD — Personālā Dienagrāmata (MVP)

## 1. Projekta apskats

**Nosaukums:** Mana Dienagrāmata  
**Mērķis:** Privāta web dienagrāmata vienam lietotājam ar Google autentifikāciju, Firebase backend un foto glabāšanu mākonī.  
**Stack:** React (Vite) + Firebase (Auth, Firestore, Storage)  
**Valoda:** Latviešu  
**Platforma:** Web (browser) → vēlāk mobilā versija (React Native vai PWA)

---

## 2. Lietotāja stāsts

> "Es vēlos katru dienu pierakstīt notikumus — rītu, dienu vai vakaru — ar aprakstu, laika apstākļiem, vietu, emocijām, tagiem un fotogrāfijām. Gribu redzēt kalendāra skatu un arhīvu pa mēnešiem."

---

## 3. Autentifikācija

| Prasība | Detaļas |
|---|---|
| Metode | Google Sign-In (Firebase Auth) |
| Lietotāji | 1 (privāts) |
| Aizsardzība | Firestore un Storage drošības noteikumi — tikai autorizēts lietotājs |

---

## 4. Ierakstu datu modelis (Firestore)

```
Kolekcija: users/{userId}/entries/{entryId}

{
  id: string,
  date: string,              // "2024.01.15"
  timeOfDay: "rīts" | "diena" | "vakars",
  description: string,       // apraksts
  weather: string,           // laika apstākļi
  location: string,          // vieta
  emotion: string,           // emociju emogī (piem. "😊")
  tags: string[],            // ["darbs", "sports", "ceļojums", "ģimene", "ikdiena"]
  photos: string[],          // Firebase Storage URL saraksts
  createdAt: timestamp,
  updatedAt: timestamp
}
```

---

## 5. Funkcionalitāte

### 5.1 Jauns ieraksts

- Forma ar 7 laukiem:
  1. **Datums** — date picker (noklusējums: šodiena)
  2. **Laika posms** — radio buttons: `Rīts` / `Diena` / `Vakars`
  3. **Apraksts** — textarea
  4. **Laika apstākļi** — text input
  5. **Vieta** — text input
  6. **Emocija** — emogī izvēlne (piem. 😊 😢 😡 😴 🤩 😰 🥳)
  7. **Tagi** — checkbox izvēle: `Darbs` `Sports` `Ceļojums` `Ģimene` `Ikdiena`
- **Foto augšupielāde** — vairākas fotogrāfijas, nav ierobežojuma skaita
  - Firebase Storage ceļš: `users/{userId}/{date}/{filename}`
- Saglabā vairākus ierakstus vienā dienā (katra reize = jauns dokuments)

### 5.2 Kalendārs (mēneša skats)

- Parāda tekošo mēnesi
- Katrā dienā, kurai ir ieraksti — krāsains punkts vai skaits
- Klik uz dienas → **Dienas detalizētais skats**

### 5.3 Dienas detalizētais skats

- Parāda visus ierakstus konkrētai dienai
- Sakārtoti pēc laika posma (Rīts → Diena → Vakars)
- Katrs ieraksts: visi 7 lauki + foto galerija
- Pogas: Rediģēt / Dzēst

### 5.4 Arhīvs

- Saraksts pa mēnešiem (grupēts)
- Klikšķis uz mēnesi → visi tā mēneša ieraksti
- Meklēšana pēc taga vai atslēgvārda (bonuss)

---

## 6. Navigācija

```
[ 📓 Jauns ieraksts ]  [ 📅 Kalendārs ]  [ 📁 Arhīvs ]
```

---

## 7. Firebase konfigurācija

### 7.1 Firestore drošības noteikumi

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /users/{userId}/entries/{entryId} {
      allow read, write: if request.auth != null 
                         && request.auth.uid == userId;
    }
  }
}
```

### 7.2 Storage drošības noteikumi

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

## 8. Projekta struktūra

```
src/
├── components/
│   ├── Auth/
│   │   └── GoogleLogin.jsx
│   ├── Entry/
│   │   ├── EntryForm.jsx       ← jauns ieraksts
│   │   ├── EntryCard.jsx       ← viens ieraksts kartītē
│   │   └── PhotoUpload.jsx     ← foto augšupielāde
│   ├── Calendar/
│   │   ├── MonthView.jsx       ← mēneša kalendārs
│   │   └── DayView.jsx         ← dienas detalizētais skats
│   └── Archive/
│       └── ArchiveView.jsx     ← arhīvs pa mēnešiem
├── firebase/
│   ├── config.js               ← Firebase inicializācija
│   ├── auth.js                 ← Google login funkcijas
│   ├── entries.js              ← Firestore CRUD
│   └── storage.js              ← foto augšupielāde
├── App.jsx
└── main.jsx
```

---

## 9. Tech stack un versijas

| Rīks | Versija |
|---|---|
| React | 18+ |
| Vite | 5+ |
| Firebase SDK | 10+ |
| React Router | 6+ |
| date-fns | 3+ (datumu apstrāde) |

---

## 10. MVP izstrādes secība

1. **Solis 1** — Firebase projekts + Google Auth → lietotājs var ielogoties
2. **Solis 2** — EntryForm.jsx → var izveidot un saglabāt ierakstu Firestore
3. **Solis 3** — PhotoUpload.jsx → foto iet uz Firebase Storage
4. **Solis 4** — DayView.jsx → rāda ierakstus konkrētai dienai
5. **Solis 5** — MonthView.jsx → kalendāra skats ar atzīmētām dienām
6. **Solis 6** — ArchiveView.jsx → arhīvs pa mēnešiem

---

## 11. Antigravity / Cursor instrukcija

> Izveido React + Vite projektu ar Firebase integrāciju. Valoda: Latviešu.
> Izmanto Firebase v10 modular SDK.
> Google autentifikācija ar `signInWithPopup`.
> Firestore kolekcija: `users/{userId}/entries`.
> Firebase Storage foto glabāšanai: `users/{userId}/{date}/{filename}`.
> Kalendārs — mēneša skats ar navigāciju uz dienas skatu.
> Arhīvs grupēts pa mēnešiem.
> Vienkāršs kods — iesācēju līmenis, Latvieši komentāri.

---

## 12. Vides mainīgie (.env)

```
VITE_FIREBASE_API_KEY=...
VITE_FIREBASE_AUTH_DOMAIN=...
VITE_FIREBASE_PROJECT_ID=...
VITE_FIREBASE_STORAGE_BUCKET=...
VITE_FIREBASE_MESSAGING_SENDER_ID=...
VITE_FIREBASE_APP_ID=...
```

Šīs vērtības atrod: Firebase Console → Project Settings → Your apps → SDK setup

---

*PRD versija 1.0 — MVP*
