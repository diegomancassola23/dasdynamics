# Punti aperti

## Decisioni di Diego

- **Repo remoto e hosting**: Diego darà il repo git. Consiglio: **GitHub Pages** (workflow già pronto, gratis, nessuna risorsa Azure da curare) con dominio **dasdynamics.dev** (HTTPS obbligatorio, tema da sviluppatore); .it come seconda scelta. Prima verificare di chi è dasdynamics.com: se è libero o acquistabile a poco, prenderlo e reindirizzarlo.
- ~~**About**: il profilo LinkedIn non ha la sezione Informazioni~~: scritta il 25/11. Sul sito About ora ha le certificazioni (`src/data/certifications.json`) e la carriera dal 2009 (`CAREER_START`).
- **Articolo Super User**: bozza da completare da Diego (come ci si è arrivati, numeri, cosa significa).
- **Nome di persona nell'articolo Copilot Chat** (`extending-copilot-chat-d365fo`): tolto per la regola «niente nomi di persona nelle pagine»; ora la riga ringrazia «a fellow community member». Si può ripristinare se Diego lo chiede.
- **Errori d'inglese verbatim nello stesso articolo** (es. «give me a couple of true suggestions»): lasciati come su LinkedIn; da correggere se Diego vuole.
- **Dettagli del caso di supporto nelle bozze**: numeratori continui dopo 10.0.47 (build, correzione, causa) e InventSum mancanti (numero dell'issue, «da 10.0.40») vengono dal caso con Microsoft; Diego conferma che si possono pubblicare.
- **DynamicsMinds «terza volta»**: l'articolo Super User dice «my third DynamicsMinds»; da confermare.
- **Data `updated: 2026-10-10`** sulle note riscritte: da allineare alla data vera del go-live.

## Decisioni prese (09/10/2026)

- Concetto grafico: **Home classica + archivio** (mockup in `docs/mockup/`).
- Nome: **dasdynamics** = «D as Dynamics», la D è Diego; payoff «D as Dynamics. D as Diego.». dasdynamics.com risulta già registrato (Namecheap): verificare se è di Diego; liberi .dev/.it/.io/.net (da confermare dal registrar).
- Logo: **monogramma D**.
- Foto: ritratto 800×758 preso dal profilo Blogger (`public/images/portrait.jpg`).
- Super User Dynamics 365 Community 2026 Season 2: confermato da Diego, va in un articolo dedicato.
- Articoli in evidenza: campo `pinned: true`.
- Repo remoto pubblico https://github.com/diegomancassola23/dasdynamics, primo push il 12/10; cartella locale rinominata in `C:\repos\dasdynamics`. Le copie HTML grezze delle pagine LinkedIn (`sources/linkedin/*.html`) restano solo in locale perché contengono identificativi di sessione: tolte dalla storia prima del push, la storia precedente è nel bundle `C:\repos\dasdynamics-backup-20261012.bundle`.
- GitHub Pages attivo dal 12/10 (Source «GitHub Actions», primo deploy riuscito) con dominio personalizzato `dasdynamics.dev`, scelto da Diego. **Il dominio non è ancora registrato**: va comprato da Diego. Poi, nel DNS del registrar: quattro record A per `dasdynamics.dev` verso 185.199.108.153, 185.199.109.153, 185.199.110.153 e 185.199.111.153; un CNAME `www` verso `diegomancassola23.github.io`. Quando GitHub conferma il DNS si spunta «Enforce HTTPS» (`.dev` funziona solo in HTTPS). Consigliato: verificare il dominio nelle impostazioni Pages dell'account GitHub, così nessun altro può usarlo.
- 25/11/2026: **dominio `dasdynamics.dev` comprato** da Diego su Cloudflare Registrar (rinnovo 12,20 $/anno). DNS su Cloudflare: quattro record A verso GitHub Pages e CNAME `www` verso `diegomancassola23.github.io`, tutti «DNS only». Il DNS risolve e il sito risponde in HTTP; dominio verificato nell'account GitHub (record TXT `_github-pages-challenge-…`). Certificato HTTPS emesso e «Enforce HTTPS» attivo dal 25/11.
- 25/11/2026: **LinkedIn aggiornato**: copertina notturna (`docs/linkedin-banner.png`), sito web, Informazioni (testo in `docs/linkedin-launch.md`), In primo piano, riga finale con il link al sito sui 9 articoli. Annuncio di lancio pubblicato il 25/11 sera insieme all'articolo `dasdynamics-is-live`.
- 25/11/2026: **Blogger** (account Gmail personale): gadget HTML/JavaScript con l'avviso aggiunto in `sidebar-right-1` (64 post mappati, 47 pagine del sito verificate 200); URL della home page del profilo Blogger da LinkedIn a `https://dasdynamics.dev`. La verifica sul blog pubblico non è riuscita: Google risponde 429/CAPTCHA a questa macchina, da ricontrollare da un altro browser. Post di commiato (`docs/blogger-farewell.md`) in attesa del sì di Diego.
- 26/11/2026: **Blogger**: commiato «Dynamics AX Notes has a new home» pubblicato; la home del blog mostra un solo post (il commiato). L’avviso nei post compare solo dentro i post, per scelta. Da controllare dal browser di Diego che il gadget «Post in evidenza» non mostri un vecchio post sopra il commiato.
- **Posizionamento Google**: Diego si aspetta un posizionamento molto migliore del vecchio blog. 26/11/2026: Search Console attivo sul Gmail personale, proprietà con prefisso URL `https://dasdynamics.dev/` verificata con il file `public/google2c8972b274a042d4.html` (non va tolto); `sitemap-index.xml` inviata, stato «Riuscita»; home già indicizzata. 22/12/2026: 126 pagine indicizzate, 65 no (63 «rilevate ma non indicizzate», soprattutto note d'archivio; 2 «scansionate ma non indicizzate»: una pagina tag e rss.xml, normale); dal 25/11 al 20/12 449 impressioni, 2 clic, posizione media 36,7; sitemap letta l'ultima volta il 16/12 (189 pagine).
- **Convergence 2026** (Miami Beach, 8–11/12, Diego partecipa): post LinkedIn programmato per martedì 1/12 alle 9:00 italiane, con la copertina allegata. Articolo `convergence-2026-miami` pubblicato sul sito il 25/11.
- **Attenzione dei lettori (idea di Diego, 22/12/2026)**: gli articoli catturano poco l'attenzione. Dopo l'uscita dei tre post di Miami (ultimo il 5/1/2027) si fa un ragionamento sui numeri: LinkedIn (impressioni, clic sul link, commenti per post), Search Console (ricerche, pagine, rapporto AI generativa), quali temi e quali titoli funzionano. Ipotesi di Diego: anche l'immagine è poco accattivante (le copertine sono tutte uguali: cielo blu, titolo, costellazione; su LinkedIn non si distinguono una dall'altra).
- **Serie Convergence 2026, calendario (deciso da Diego il 21/12)**: si chiude con quattro parti. Uscita alle 11:00 ora italiana: parte 2 ERP agents martedì 22/12, parte 3 LCS → PPAC martedì 29/12, parte 4 Copilot Chat e Cowork martedì 5/1/2027 (Diego forse lo prova prima e aggiunge). Articoli pubblicati sul sito tutti e tre il 21/12 (scelta di Diego); post LinkedIn già programmati il 21/12 (10:00 UTC = 11:00 Italia, con copertina, «Read the article» e «Read with AI»). 22/12: per PPAC (29/12) il post è stato sostituito da un articolo LinkedIn più corto (via di mezzo, prova decisa da Diego): punto di vista, tre cose concrete, link all'articolo completo e a «Read with AI», «Originally published on dasdynamics.dev»; il vecchio post programmato è stato cancellato.

## Sito costruito (notte 09→10/10/2026, ramo `site`)

Scelte prese dall'esecutore, da confermare:

- **Astro 7** con il processore Markdown `unified` (non Sätteri, il nuovo predefinito) per un piccolo plugin che trasforma `## In D365FO today` nel riquadro scuro del mockup.
- **X++** evidenziato con la grammatica C# (Shiki non ha X++).
- **Filtri senza JavaScript**: per filone e per verdetto sono pagine vere (`/articles/track/<filone>/`, `/archive/<verdetto>/`); la ricerca nell'archivio compare solo con JavaScript attivo (script inline piccolo).
- **Copertine generate** (10/10): stesso modello notturno per ogni articolo (`src/lib/cover.mjs`), JPEG per le anteprime social con `npm run covers`; il campo `cover` non esiste più. Le copertine originali di LinkedIn sono state tolte il 12/10 su decisione di Diego: resta solo la grafica comune (i file sono nella storia di git).
- **Selettore EN / IT** del mockup tolto finché l'italiano non è pubblicato. Il bottone «Subscribe» porta all'RSS.
- **Credenziale Super User** in home e in About; il link all'articolo appare solo quando l'articolo non è più bozza.
- **GitHub** tolto dai link di About: manca l'indirizzo del profilo.

Da fare / da decidere:

- Dominio (oggi segnaposto `dasdynamics.dev` in `site.config.mjs`) e hosting: GitHub Pages pronto, Azure Static Web Apps descritto nel README.
- Articolo Super User: completare i segnaposto `[Diego: …]` (forum, numeri, link al thread SHA-1), poi `draft: false`.
- Testo di About da confermare (oggi una versione del testo del mockup).
- ~~`src/data/editorial.json`~~: fatto il 09/10 (15 ritirati, 3 uniti, 3 ponti «Then → now»).
- Indirizzo del profilo GitHub, se va messo.

## Idee di Diego

- Dal 09/10/2026 gli articoli nuovi nascono sul sito, non più su LinkedIn (LinkedIn porta sunto e link).
- Tema del sito: D365FO e IA, con un carattere unico. Nome: dasdynamics.
- Scrivere un articolo nuovo deve essere semplice.
- 10/10/2026: l'anteprima è «troppo professionale». Il tema è Dynamics Dreams: resta professionale, ma deve far intuire il concetto di sogno. Fatto: tema «Notturno», approvato da Diego il 12/10 e unito in `main`; si scrive «Dynamics dreams», in minuscolo.
- 10/10/2026: copertine tutte nello stesso stile, d'ora in poi, come una firma in linea con il sito; uniformare anche quelle esistenti. Fatto: copertina notturna generata per ogni articolo, con il logo del sito come firma (12/10).
- 12/10/2026: il D dentro la D gli piace, ma chiede di rivedere il logo. Quattro proposte (A Mezzaluna, B Costellazione, C Una linea, D Sigillo notturno) nella pagina «dasdynamics · logo»; consiglio B per testata e copertine, con il logo di oggi sotto i 32 pixel. Decide Diego.
- 18/12/2026: la gente non legge più, chiede all'IA. Il blog deve diventare una fonte che le IA trovano e citano, con dentro **le cose che la documentazione non dice** (esperienza sul campo, comportamenti non documentati, errori e soluzioni, cose dette alle sessioni e non ancora su Learn). Da progettare (plan mode): file per le IA (llms.txt, versione Markdown di ogni articolo), Bing Webmaster Tools e IndexNow, sezione «Not in the docs» negli articoli, eventuale server MCP del blog.
- 18/12/2026, **blog per le IA, fatto in locale** (disegno approvato in plan mode, deroga per circa 60 righe nostre): `/llms.txt`, `/llms-full.txt`, `/articles/<slug>.md`, config MCP scaricabili (`/mcp.json`, `/mcp-vscode.json`) che usano **mcpdoc** (LangChain), riquadro «Add dasdynamics to your AI» in home e sotto ogni articolo. Nessun server MCP nostro: GitHub Pages è statico; un server vero (Azure Functions o Cloudflare Workers) solo se servirà. Online dal 18/12 (push chiesto da Diego). Prova reale con mcpdoc riuscita: legge `llms.txt` e apre gli articoli `.md`. Trovato e corretto: mcpdoc si rompe con mcp 2.x, la configurazione fissa `mcp<2` (da togliere quando mcpdoc si aggiorna). Pulsante «Add to your AI» in testata accanto a Subscribe (porta al riquadro in home); negli articoli solo la riga «Read with AI», perché il riquadro intero era eccessivo. Card degli articoli: «Read the article» + «Read with AI» (apre Claude); riga negli articoli con anche VS Code (link «Ask in VS Code» documentato da VS Code). **Installazione MCP con un clic: non fattibile oggi** — VS Code non documenta un link di installazione MCP, Cursor ha una pagina ma non verificata, e i connettori di Claude (web e app) vogliono un server MCP remoto via HTTPS, che su GitHub Pages non c'è. Si farà con un server MCP nostro (Azure Functions o Cloudflare Workers) se Diego lo vuole: disegno in plan mode. Restano: riquadro «Not in the docs» negli articoli, Bing Webmaster Tools + IndexNow (account di Diego).

## Da fare

- ~~Copertine degli articoli più leggere~~: superato il 12/10, le copertine LinkedIn sono tolte e quelle generate pesano circa 600 KB in tutto.
- Google: Search Console, sitemap, dati strutturati Person, link dal profilo LinkedIn e dal vecchio blog al sito nuovo.
- Vecchio blog Blogger: avviso in testa a ogni post con il link alla versione nuova. Consiglio: non cancellare il blog (ha anni di link in entrata); avviso + link canonico verso la nota nuova, quando il dominio è deciso.
- 21+2 note «to-review»: compilarle e provarle su una versione attuale (un giro su una dev box) per assegnare il verdetto finale.
- Prima di andare online: cambiare il dominio in `site.config.mjs`, togliere le bozze non pronte, Search Console con la sitemap, link al sito nel profilo LinkedIn (sezione Informazioni e «sito web»).
- Post LinkedIn brevi: raccolti il 09/10 in `sources/linkedin-posts/posts.md` (19 post tuoi, 2024–2026). Proposti come articoli nuovi, in bozza: licenze ISV SHA-256 in 10.0.49; numeratori continui dopo 10.0.47 (cronologia dell'incidente); InventSum mancanti «by design»; F&O nel Power Platform admin center. Il post Super User alimenta l'articolo dedicato; DynamicsMinds (tre edizioni) va nell'About.
- Puntamenti (indagine Google del 10/10, dettaglio in `docs/LINKS-INVENTORY.md`): al vecchio blog punta un solo link esterno (forum Dynamics Community, post SSRS→Excel del 2014); agli articoli LinkedIn nessuno. Da aggiornare a dominio deciso: profilo LinkedIn (sito, Informazioni, In primo piano), GitHub `diegomancassola23` e README di `d365fo.MCP`, profilo Dynamics Community. Il vecchio account GitHub `diegomancassola` esce secondo sul nome con dati vecchi: aggiornarlo o archiviarlo (decide Diego). Una riga in coda a ogni articolo LinkedIn con il link al sito.
- Post di commiato per Blogger e avviso per ogni post: bozza in `docs/blogger-farewell.md`, da pubblicare a dominio deciso.
