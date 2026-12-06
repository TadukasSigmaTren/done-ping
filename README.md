# done-ping

Claude Code mod, kuris praneša garsu ir sistemos pranešimu, kai Claude baigia ilgesnį darbą arba laukia tavo atsakymo. Patogu, kai vienu metu suki kelis chatus ir nenori nuolat tikrinti, kuris jau baigė.

## Ką daro

- **Baigė darbą** (ilgiau nei 30 s): skambesys ir pranešimas „Claude baigė: <tavo užklausa> (4 min)“
- **Laukia atsakymo** (Claude užduoda klausimą): kitas skambesys ir pranešimas su klausimu
- **Darbas nutrūko** (klaida): pranešimas „Claude sustojo“
- Trumpiems darbams nieko nedaro, nes tada vis tiek žiūri į ekraną

Veikia macOS ir Windows (Windows'e garsas groja per PowerShell). Garsai originalūs, sukurti šiam modui.

## Įdiegimas

Claude Code (desktop app'o Code tab'e arba terminale) parašyk:

```
/plugin marketplace add TadukasSigmaTren/done-ping
/plugin install done-ping@done-ping
```

Arba terminale:

```
claude plugin marketplace add TadukasSigmaTren/done-ping
claude plugin install done-ping@done-ping --scope user
```

Tada perkrauk chatą arba pradėk naują. Modas veiks visuose chatuose.

## Nustatymai

30 sekundžių riba nustatyta `done-ping/hooks/register.ts` faile (`MIN_TURN_MS`). Garsus gali pakeisti savo `.wav` failais `done-ping/sounds/` aplanke (PCM WAV, iki 1 MB).

---

**EN:** A Claude Code mod that plays a chime and shows a system notification when Claude finishes a longer task (30 s+) or asks you a question. Works on macOS and Windows. Install with `claude plugin marketplace add TadukasSigmaTren/done-ping` then `claude plugin install done-ping@done-ping --scope user`.
