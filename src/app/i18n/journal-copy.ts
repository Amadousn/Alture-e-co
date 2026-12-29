// The Journal in French. Written the way a French trader talks: the words every platform keeps in English stay
// in English (trade, stop loss, take profit, drawdown, P&L, long, short). Anything missing stays in English.
const MONTHS: Record<string, string> = { Jan: "janv.", Feb: "févr.", Mar: "mars", Apr: "avr.", Jun: "juin", Jul: "juil.", Aug: "août", Sep: "sept.", Sept: "sept.", Oct: "oct.", Nov: "nov.", Dec: "déc." };
const FR: Record<string, string> = {
    // The trade on its chart
    "Open the trade": "Ouvrir le trade", "Waiting for the entry": "En attente de l'entrée", "Replay": "Revoir", "Chosen dates": "Dates choisies", "Target": "Objectif", "Stop": "Stop",
    // Period and tools
    "This month": "Ce mois", "Previous month": "Mois dernier", Quarter: "Trimestre", Year: "Année", "All time": "Tout", "all time": "depuis le début", "all": "tout", All: "Tous", From: "Du", To: "Au",
    "Import a file": "Importer", "+ Add a trade": "+ Ajouter un trade", "Add a trade": "Ajouter un trade", "Share ↗︎": "Partager ↗︎", "Hide amounts": "Masquer", "Show amounts": "Afficher", light: "clair", dark: "sombre", Light: "Clair", Dark: "Sombre", Theme: "Thème",
    "Trading account": "Compte de trading", Account: "Compte", "Show account": "Afficher le compte", "Opening the journal…": "Ouverture du journal…", "Open the whole journal": "Ouvrir tout le journal", "All accounts": "Tous les comptes", "Added by hand": "Ajoutés à la main", "Loading your journal…": "Chargement de votre journal…",
    "Sync now": "Synchroniser", Connected: "Connecté", Syncing: "Synchronisation", "Sync failed": "Échec de la synchronisation", Manage: "Gérer", "Connect an exchange": "Connecter une plateforme", "account connected": "compte connecté", "accounts connected": "comptes connectés",
    "Open Backtesting": "Ouvrir le backtest", ", simulated on past Bybit candles": ", simulés sur d'anciennes bougies Bybit", "recorded in Rules": "notés dans Rules", "imported from": "importés depuis", connections: "les connexions", "Saved with your journal": "Enregistré avec votre journal",
    "The exchange sync failed.": "La synchronisation a échoué.", "Exchange sync:": "Synchronisation :", "Your recorded trades below are unaffected.": "Vos trades enregistrés ci-dessous ne changent pas.",
    // Empty journal
    "Your journal is empty.": "Votre journal est vide.", "Plan a trade": "Préparer un trade", Start: "Pour commencer",
    "Add a trade you have already closed, or plan your next one with your rules: it lands here when you review it. Notes can already be kept for any day in the calendar.": "Ajoutez un trade déjà clôturé, ou préparez le prochain avec vos règles : il arrivera ici quand vous ferez son bilan. Vous pouvez déjà écrire une note pour chaque jour du calendrier.",
    // Summary
    Overview: "Résumé", "Net P&L": "P&L net", "Win rate": "Taux de réussite", "Profit factor": "Profit factor", "Day win rate": "Jours gagnants", "Average RR": "RR moyen", Trades: "Trades", "Max drawdown": "Drawdown max", "Average trade": "Trade moyen",
    Fees: "Frais", Open: "En cours", won: "gagnés", lost: "perdus", "won, ": "gagnés, ", trade: "trade", trades: "trades", day: "jour", days: "jours", "Above 1 is profitable": "Au-dessus de 1, vous gagnez", "No losing trade": "Aucun trade perdant", "No drawdown yet": "Pas encore de drawdown", "Deepest fall from a high": "Plus forte baisse depuis un sommet",
    "No trades yet": "Aucun trade", "No trades in this period": "Aucun trade sur cette période", "Choose another period": "Choisissez une autre période", "plan 1 :": "prévu 1 :",
    "Realised result of closed trades, after fees. Open positions count once closed.": "Résultat des trades clôturés, frais déduits. Les positions en cours comptent une fois clôturées.",
    "Trading fees paid on these trades, already taken off": "Frais payés sur ces trades, déjà déduits", "Open positions right now, not counted in the result": "Positions en cours, non comptées dans le résultat",
    "Share of closed trades with a positive net result.": "Part des trades clôturés avec un résultat net positif.", "Gross profit divided by gross loss.": "Total des gains divisé par le total des pertes.", "Net result divided by the number of trades.": "Résultat net divisé par le nombre de trades.", "Share of trading days that closed with a net gain.": "Part des jours de trading terminés dans le vert.",
    "Reward to risk: the average winning trade against the average losing trade. 1 : 2 means winners earn twice what losers cost. Planned: the take profit against the stop loss, on trades where both were set.": "Le gain moyen comparé à la perte moyenne. 1 : 2 veut dire qu'un gain rapporte deux fois ce que coûte une perte. Prévu : le take profit comparé au stop loss, quand les deux étaient placés.",
    "Take profit against stop loss, on trades where both were set": "Take profit comparé au stop loss, quand les deux étaient placés", "Closed trades in the period.": "Trades clôturés sur la période.", "The largest fall of the equity curve from a previous high.": "La plus forte baisse de la courbe depuis son dernier sommet.",
    // Calendar
    Calendar: "Calendrier", "Next month": "Mois suivant", Mon: "Lun", Tue: "Mar", Wed: "Mer", Thu: "Jeu", Fri: "Ven", Sat: "Sam", Sun: "Dim", Week: "Semaine", "No trade": "Aucun trade", "· days in UTC": "· jours en UTC", "Only the days of this month are counted, so the weeks add up to the month.": "Seuls les jours de ce mois sont comptés : les semaines additionnées font le mois.",
    January: "Janvier", February: "Février", March: "Mars", April: "Avril", May: "Mai", June: "Juin", July: "Juillet", August: "Août", September: "Septembre", October: "Octobre", November: "Novembre", December: "Décembre",
    Monday: "Lundi", Tuesday: "Mardi", Wednesday: "Mercredi", Thursday: "Jeudi", Friday: "Vendredi", Saturday: "Samedi", Sunday: "Dimanche",
    "Choose a day": "Choisissez un jour", "Click a day in the calendar to see its result and its trades here.": "Cliquez sur un jour du calendrier pour voir son résultat et ses trades.", "Open now · not counted above": "En cours · non compté ci-dessus", Net: "Net", "Positive days": "Jours positifs", "Best day": "Meilleur jour", "Worst day": "Pire jour", "Won · lost": "Gagnés · perdus", "No trade closed this month.": "Aucun trade clôturé ce mois-ci.",
    Day: "Jour", "Clear ×": "Effacer ×", "Best trade": "Meilleur trade", "Worst trade": "Pire trade", "The trades list below shows this day only.": "La liste des trades ci-dessous ne montre que ce jour.", "No trade closed on this day.": "Aucun trade clôturé ce jour-là.", "Note for the day": "Note du jour", "The market, your state of mind, what you would repeat.": "Le marché, votre état d'esprit, ce que vous referiez.",
    "Trades closed this day": "Trades clôturés ce jour", "No trades closed on this day.": "Aucun trade clôturé ce jour-là.", "Note for this day": "Note du jour", "How was the day? What did you see, what did you do well, what would you change?": "Comment s'est passée la journée ? Qu'avez-vous vu, bien fait, que changeriez-vous ?", "Add note": "Ajouter la note", "Save note": "Enregistrer la note", "Delete note": "Supprimer la note", note: "note", notes: "notes",
    // Score and findings
    "out of 100": "sur 100", "To improve first:": "À améliorer d'abord :", "What your trades say": "Ce que disent vos trades", "From your own trades in this period": "D'après vos trades sur cette période", "Findings appear once there are enough trades to compare.": "Les constats apparaissent quand il y a assez de trades à comparer.",
    "No clear pattern yet in this period. Findings appear when a difference is large enough to matter.": "Rien de net sur cette période. Un constat apparaît quand l'écart est assez grand pour compter.",
    "Win / loss size": "Taille des gains et des pertes", Consistency: "Régularité", "Drawdown control": "Maîtrise du drawdown", Discipline: "Discipline", "Net result below zero": "Résultat net négatif",
    // Performance
    Performance: "Performance", Chart: "Graphique", Charts: "Graphiques", Equity: "Capital", Drawdown: "Drawdown", "Daily P&L": "P&L par jour", "Cumulative P&L": "P&L cumulé", "Trade outcomes": "Résultat par trade", "Day P&L": "P&L du jour", "Below the high": "Sous le sommet", "Running total": "Total cumulé", "Your curve appears with your first recorded trade.": "Votre courbe apparaît dès le premier trade enregistré.", "No trade closed in this period.": "Aucun trade clôturé sur cette période.",
    "By month": "Par mois", "Choose a month to filter": "Choisissez un mois pour filtrer",
    // Trades
    Wins: "Gagnants", Losses: "Perdants", Long: "Long", Short: "Short", "No trade matches these filters.": "Aucun trade avec ces filtres.", "No trade in this period.": "Aucun trade sur cette période.", "Entry → exit": "Entrée → sortie", Size: "Taille", "Net · fees": "Net · frais", "· fees": "· frais", Held: "Durée", "Plan followed": "Plan suivi", Yes: "Oui", No: "Non", Execution: "Exécution", Strategy: "Stratégie", Setup: "Configuration",
    "Review this trade →": "Faire le bilan de ce trade →", "Open the full trade →": "Ouvrir la fiche complète →", "Delete this trade?": "Supprimer ce trade ?", Delete: "Supprimer", Keep: "Garder", Edit: "Modifier", Cancel: "Annuler", Close: "Fermer", Show: "Afficher", more: "de plus", Continuation: "Continuation", Reversal: "Retournement", return: "de rendement",
    // Analysis
    Analysis: "Analyse", "Analyse by": "Analyser par", "Nothing to analyse in this selection.": "Rien à analyser dans cette sélection.", "Session of entry, UTC": "Session d'entrée, UTC", Side: "Sens", Asset: "Actif", Weekday: "Jour", Session: "Session", Rating: "Note", Asia: "Asie", London: "Londres", "New York": "New York", "After hours": "Après séance", "Best win streak": "Plus longue série gagnante", "Worst loss streak": "Plus longue série perdante", "Current streak": "Série en cours", Expectancy: "Espérance",
    "What each trade earned on average, in units of the risk taken.": "Ce que chaque trade a rapporté en moyenne, en unités de risque.", "Most winning trades in a row.": "Le plus de trades gagnants d'affilée.", "Most losing trades in a row.": "Le plus de trades perdants d'affilée.", "Where the latest trades of this selection stand.": "Où en sont les derniers trades de cette sélection.",
    // Strategies
    Strategies: "Stratégies", "Name each strategy and list the confluences you look for. You tick them when you review a trade.": "Donnez un nom à chaque stratégie et listez les confluences que vous cherchez. Vous les cochez au moment du bilan.", Remove: "Retirer", "Add strategy": "Ajouter", "Your plan includes 1 strategy.": "Votre formule comprend 1 stratégie.", "See the plans": "Voir les formules", "Add a confluence, e.g. Liquidity sweep": "Ajouter une confluence, ex. prise de liquidité", "New strategy, e.g. London breakout": "Nouvelle stratégie, ex. cassure de Londres",
    // Trade page
    "Price move": "Mouvement du prix", "Rules followed": "Règles suivies", Reflection: "Réflexion", Result: "Résultat", Gross: "Brut", "Not recorded": "Non renseigné", "Unrealised P&L": "P&L latent", "Unrealised P&L (USDT)": "P&L latent (USDT)", "Realised P&L (USDT)": "P&L réalisé (USDT)", Exit: "Sortie", Entry: "Entrée", "Open for": "Ouvert depuis", Duration: "Durée", "Close trade details": "Fermer la fiche", Closed: "Clôturé", Opened: "Ouverture", "Still open": "Toujours en cours", "Entry price": "Prix d'entrée", "Exit price": "Prix de sortie", "Mark price": "Prix actuel", "Position size": "Taille de la position", "Trading fees": "Frais de trading", "Not closed yet": "Pas encore clôturé", "Not recorded (placed outside the Trading Rules)": "Non renseigné (placé hors des Trading Rules)", "Previous trade": "Trade précédent", "Next trade": "Trade suivant", Copied: "Copié", "Copy summary": "Copier le résumé", Leverage: "Levier",
    "Trade recap": "Le trade en images", "Replay this trade": "Revoir ce trade", "Loading the price history…": "Chargement de l'historique des prix…", "No price history is available for this trade.": "Pas d'historique de prix pour ce trade.", "The trade replay comes with the Journal and AltureLock plans.": "Revoir un trade fait partie des formules Journal et AltureLock.", "Entry time was not recorded, so only the exit is marked. Entry price:": "L'heure d'entrée n'est pas renseignée : seule la sortie est marquée. Prix d'entrée :", ENTRY: "ENTRÉE", EXIT: "SORTIE", Again: "Revoir", Pause: "Pause", Play: "Lancer", "Replay position": "Position dans le trade", "Replay speed": "Vitesse", "The price history for this trade could not be loaded just now, so no chart is drawn.": "L'historique des prix n'a pas pu être chargé : aucun graphique n'est dessiné.", "You can attach your own chart screenshot below.": "Vous pouvez ajouter votre propre capture ci-dessous.", "candles · Bybit": "bougies · Bybit",
    "Your review": "Votre bilan", "Add your strategies in the journal, under Strategies, to tick their confluences here.": "Ajoutez vos stratégies dans le journal, sous Stratégies, pour cocher leurs confluences ici.", "How well you followed your plan, whatever the result.": "À quel point vous avez suivi votre plan, peu importe le résultat.", Tags: "Étiquettes", Add: "Ajouter", Notes: "Notes", "Followed the plan": "Plan suivi", "Patient entry": "Entrée patiente", "Revenge trade": "Trade de revanche", Overtrading: "Trop de trades", "Exited early": "Sorti trop tôt", "Entered late": "Entré trop tard", "News event": "Annonce", "Rating of the execution": "Note de l'exécution", "Your own tag": "Votre étiquette", "What you saw, why you took it, what you would do differently.": "Ce que vous avez vu, pourquoi vous l'avez pris, ce que vous feriez autrement.", "Saved as you go.": "Enregistré au fur et à mesure.", "This browser is blocking storage: the review will not be kept.": "Ce navigateur bloque l'enregistrement : le bilan ne sera pas gardé.",
    "The charts could not be loaded. Check your connection and try again.": "Les graphiques n'ont pas pu être chargés. Vérifiez votre connexion et réessayez.", "Only images can be added.": "Seules les images sont acceptées.", "The image could not be saved. Check your connection and try again.": "L'image n'a pas pu être enregistrée. Vérifiez votre connexion et réessayez.", "Chart of this trade": "Graphique de ce trade", "Paste a screenshot (⌘V), drop it here or pick a file": "Collez une capture (⌘V), déposez-la ici ou choisissez un fichier",
    // Add or edit a trade
    "Edit the trade": "Modifier le trade", Direction: "Sens", "Opened (UTC, optional)": "Ouverture (UTC, facultatif)", "Closed (UTC)": "Clôture (UTC)", "Fees paid ($)": "Frais payés ($)", "Setup (optional)": "Configuration (facultatif)", "Net result, from the figures above": "Résultat net, d'après les chiffres ci-dessus", "Result reported by your exchange (optional, replaces the figure above)": "Résultat donné par votre plateforme (facultatif, remplace le chiffre ci-dessus)", "Saved with the rest of your journal.": "Enregistré avec le reste de votre journal.", Crypto: "Crypto", "Stocks and forex": "Actions et forex", "Size in": "Taille en", Position: "Position", Lots: "Lots", Units: "Unités", "Size (shares)": "Taille (actions)", "Position in USDT": "Position en USDT", "Enter one, the other follows from the leverage.": "Remplissez l'un, l'autre se calcule avec le levier.", "Save the changes": "Enregistrer", "Add to the journal": "Ajouter au journal",
    "Name the asset, for example BTC.": "Indiquez l'actif, par exemple BTC.", "Enter the entry price.": "Indiquez le prix d'entrée.", "Enter the exit price.": "Indiquez le prix de sortie.", "Enter the entry price, the margin and the leverage.": "Indiquez le prix d'entrée, la marge et le levier.", "Enter the entry price and the position size in USDT.": "Indiquez le prix d'entrée et la taille de la position en USDT.", "Enter the size.": "Indiquez la taille.", "Leverage is 1 or more.": "Le levier est de 1 au minimum.", "Fees cannot be negative.": "Les frais ne peuvent pas être négatifs.", "Enter when the trade closed.": "Indiquez quand le trade a été clôturé.", "The close cannot be in the future.": "La clôture ne peut pas être dans le futur.", "The trade must open before it closes.": "Le trade doit s'ouvrir avant de se clôturer.", "The reported result must be a number.": "Le résultat doit être un nombre.",
    // Import a file
    "The file is read in this browser. Nothing is uploaded.": "Le fichier est lu dans ce navigateur. Rien n'est envoyé.", "Importing the same file again replaces them, it never doubles them.": "Importer le même fichier une deuxième fois les remplace, sans jamais les doubler.", Done: "Terminé", "Choose the": "Choisir le", "Add to my journal": "Ajouter à mon journal", from: "de", "are now in your journal.": "sont maintenant dans votre journal.", closed: "clôturés", "found · net": "trouvés · net", Platform: "Plateforme", "HTML report": "rapport HTML", "Performance CSV": "CSV Performance", "CSV statement": "relevé CSV", "No closed trade was found in this file for the period it covers.": "Aucun trade clôturé dans ce fichier pour la période qu'il couvre.", "This file could not be read.": "Ce fichier n'a pas pu être lu.",
    "In MetaTrader 5, open the History tab, choose Positions, set the period, then right-click → Report → HTML.": "Dans MetaTrader 5, ouvrez l'onglet Historique, choisissez Positions, réglez la période, puis clic droit → Rapport → HTML.",
    "In the IBKR Portal: Performance & Reports → Statements → Activity, choose the period, and download it as CSV. Stocks, ETFs and forex are imported.": "Dans le portail IBKR : Performance & Reports → Statements → Activity, choisissez la période et téléchargez en CSV. Les actions, ETF et le forex sont importés.",
    "In Tradovate: Reports → Performance, choose the account and the period, then Download as CSV. Prop firm accounts on Tradovate (such as Apex or Lucid) export the same way.": "Dans Tradovate : Reports → Performance, choisissez le compte et la période, puis Download as CSV. Les comptes de prop firm sur Tradovate (Apex ou Lucid, par exemple) s'exportent de la même façon.",
    // Share
    "Share your results": "Partager vos résultats", Period: "Période", Format: "Format", Type: "Type", Image: "Image", Video: "Vidéo", "Replay preview": "Revoir l'aperçu", "Off leads with your win rate instead.": "Désactivé, votre taux de réussite passe en premier.", "Share…": "Partager…", "Download image": "Télécharger l'image", "Download video": "Télécharger la vidéo", "Close share": "Fermer le partage", "This browser cannot record video. Use the image, or try Chrome or Safari.": "Ce navigateur ne peut pas enregistrer de vidéo. Prenez l'image, ou essayez Chrome ou Safari.", "Full HD, 60 frames a second. Rendering takes a few seconds.": "Full HD, 60 images par seconde. La création prend quelques secondes.", "Could not create the file in this browser.": "Impossible de créer le fichier dans ce navigateur.", "This device cannot share files directly, so the file was saved instead.": "Cet appareil ne peut pas partager de fichier : il a été enregistré à la place.",
    of: "sur", "e.g. 412.30 or -95": "ex. 412.30 ou -95", account: "compte", accounts: "comptes", connected: "connecté", Margin: "Marge", "· Margin $": "· Marge $", Market: "Marché", ...MONTHS,
    Month: "Mois", month: "mois", week: "semaine", Square: "Carré", Post: "Post", Story: "Story", "Show P&L amount": "Afficher le montant du P&L", "Net P&L,": "P&L net,", "win / loss size": "taille des gains et des pertes", "win rate": "taux de réussite", "drawdown control": "maîtrise du drawdown", consistency: "régularité", "all accounts": "tous les comptes", "equity": "capital",
    // Accounts list on the product page
    Accounts: "Comptes", "Sample data": "Exemple", Consolidated: "Ensemble", "API · read-only": "API · lecture seule", "File import": "Import de fichier", "API connection": "Connexion API", "+ Add an account": "+ Ajouter un compte", "Unlimited on AltureLock": "Illimité avec AltureLock",
};
const low = (word: string) => (FR[word] ?? word).toLowerCase();
const s = (n: string) => (Number(n) > 1 ? "s" : "");
const group = (t: string) => t.replace(/(\S+) a trade over (\d+)/g, "$1 par trade sur $2").replace(/, against /, ", contre ");
const M = "Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sept?|Oct|Nov|Dec|January|February|March|April|June|July|August|September|October|November|December";
const RULES: [RegExp, (...m: string[]) => string][] = [
    // Dates
    [new RegExp(`^(\\d{1,2}) (${M})( \\d{4})?( ·)?$`), (_, d, m, y = "", dot = "") => `${d} ${low(m)}${y}${dot}`],
    [new RegExp(`^(\\d{1,2}) (${M}) – (\\d{1,2}) (${M})$`), (_, a, b, c, d) => `${a} ${low(b)} – ${c} ${low(d)}`],
    [new RegExp(`^(${M}) (\\d{4})$`), (_, m, y) => `${FR[m] ?? low(m)} ${y}`],
    [new RegExp(`^(\\w+day),? (\\d{1,2}) (${M})(, no trade)?(, has a note)?$`), (_, w, d, m, none, note) => `${FR[w] ?? w} ${d} ${low(m)}${none ? ", aucun trade" : ""}${note ? ", avec une note" : ""}`],
    [new RegExp(`^(\\w+day \\d{1,2} \\w+), (\\d+) trades?, (.*?)(?:, (\\d+)% won)?(, has a note)?$`), (_, d, n, v, r, note) => `${journalLine(d)}, ${n} trade${s(n)}, ${v}${r ? `, ${r} % gagnés` : ""}${note ? ", avec une note" : ""}`],
    [new RegExp(`^(${M}) (\\d{1,2})(?:, (\\d{4}))?(?: at (.*))?$`), (_, m, d, y, h) => `${d} ${low(m)}${y ? ` ${y}` : ""}${h ? ` à ${h}` : ""}`],
    [/^(.*) candles around the trade, with entry and exit marked$/, (_, a) => `Bougies ${a} autour du trade, entrée et sortie marquées`],
    [/^(\d+) won, (\d+) lost$/, (_, a, b) => `${a} gagné${s(a)}, ${b} perdu${s(b)}`],
    [/^· (Continuation|Reversal)$/, (_, a) => `· ${FR[a]}`],
    [/^Q(\d) (\d{4})$/, (_, q, y) => `T${q} ${y}`],
    // Summary and calendar
    [/^(Net P&L|Win rate|Analysis), (.*)$/, (_, a, b) => `${FR[a]}, ${low(journalLine(b))}`],
    [/^(\d+) green · (\d+) red days$/, (_, a, b) => `${a} jour${s(a)} positif${s(a)} · ${b} négatif${s(b)}`],
    [/^(\d+) trading days?$/, (_, a) => `${a} jour${s(a)} de trading`],
    [/^(\d+) of (\d+)$/, (_, a, b) => `${a} sur ${b}`],
    [/^(\d+) days? · (\d+) trades?(?: · (\d+)% won)?$/, (_, a, b, c) => `${a} jour${s(a)} · ${b} trade${s(b)}${c ? ` · ${c} % gagnés` : ""}`],
    [/^(\d+) trades? · (.*)$/, (_, a, b) => `${a} trade${s(a)} · ${journalLine(b)}`],
    [/^(\d+)% won$/, (_, a) => `${a} % gagnés`],
    [/^% won$/, () => "% gagnés"],
    [/^(\d+) (won|lost)$/, (_, a, b) => `${a} ${b === "won" ? "gagné" : "perdu"}${s(a)}`],
    [/^Week (\d)$/, (_, a) => `Semaine ${a}`],
    [/^Show (\d+) more$/, (_, a) => `Afficher ${a} de plus`],
    [/^(long|short) · (.*)$/, (_, a, b) => `${a} · ${FR[b] ?? b}`],
    [/^(\d+) closed trades?\. (.*)$/, (_, a, b) => `${a} trade${s(a)} clôturé${s(a)}. ${b}`],
    [/^(.+) over (\d+) trades$/, (_, a, b) => `${journalLine(a)} sur ${b} trades`],
    [new RegExp(`^(${M}) (\\d{4}): (.*)$`), (_, m, y, r) => `${FR[m] ?? low(m)} ${y} : ${journalLine(r)}`],
    [/^Trade (\d+) of (\d+) · (.*)$/, (_, a, b, c) => `Trade ${a} sur ${b} · ${journalLine(c)}`],
    [/^([\d.]+) days$/, (_, a) => `${a} jours`],
    // Reviews
    [/^Not recorded yet: (.*)\.$/, (_, a) => `Pas encore renseigné : ${a.replace("rating", "note d'exécution").replace("strategy", "stratégie").replace(/note$/, "commentaire")}.`],
    [/^Up to (\d+) charts per trade\.$/, (_, a) => `Jusqu'à ${a} graphiques par trade.`],
    [/^Remove (.*)$/, (_, a) => `Retirer ${a}`],
    // Score
    [/^Shows from (\d+) closed trades\. (\d+) so far\.$/, (_, a, b) => `Visible à partir de ${a} trades clôturés. ${b} pour l'instant.`],
    [/^([\d.]+)% of trades won$/, (_, a) => `${a} % de trades gagnés`],
    [/^([\d.]+) earned per 1 lost$/, (_, a) => `${a} gagné pour 1 perdu`],
    [/^A win is ([\d.]+)× a loss$/, (_, a) => `Un gain vaut ${a}× une perte`],
    [/^(\d+) of (\d+) days green$/, (_, a, b) => `${a} jours positifs sur ${b}`],
    [/^Deepest fall (\S+)$/, (_, a) => `Plus forte baisse : ${a}`],
    [/^Execution rated ([\d.]+) of 5$/, (_, a) => `Exécution notée ${a} sur 5`],
    [/^([\s\S]+)\. (Compare your strategies in Analysis|Your losing trades take back|Let winners reach|A daily loss limit|Reduce size after|Confirm every rule)[\s\S]*$/, (_, a, b) => `${journalLine(a)}. ${({
        "Compare your strategies in Analysis": "Comparez vos stratégies dans Analyse et gardez celles qui gagnent le plus souvent.",
        "Your losing trades take back": "Vos pertes reprennent trop de vos gains : regardez à quelle distance vous placez vos stops.",
        "Let winners reach": "Laissez vos gains aller jusqu'à l'objectif, ou coupez vos pertes plus tôt.",
        "A daily loss limit": "Une limite de perte par jour empêche une mauvaise journée de déborder sur les suivantes.",
        "Reduce size after": "Réduisez la taille après deux pertes d'affilée : la prochaine baisse sera moins profonde.",
        "Confirm every rule": "Vérifiez chaque règle avant l'entrée, pas après.",
    } as Record<string, string>)[b]}`],
    // Findings
    [/^Your (\w+day) trades pay most and your (\w+day) trades least: (.*)$/, (_, a, b, c) => `Le ${low(a)} vous rapporte le plus, le ${low(b)} le moins : ${group(c)}`],
    [/^(.*) is your strongest strategy and (.*) your weakest: (.*)$/, (_, a, b, c) => `${FR[a] ?? a} est votre meilleure stratégie, ${FR[b] ?? b} la moins bonne : ${group(c)}`],
    [/^Entries in the (.*) session pay most and (.*) entries least: (.*)$/, (_, a, b, c) => `Vos entrées pendant la session ${FR[a] ?? a} rapportent le plus, celles de ${FR[b] ?? b} le moins : ${group(c)}`],
    [/^Your (long|short)s earn more than your (long|short)s: (.*)$/, (_, a, b, c) => `Vos ${a}s rapportent plus que vos ${b}s : ${group(c)}`],
    [/^After two losses in a row, your next trade wins (\d+)% of the time, against (\d+)% overall\..*$/, (_, a, b) => `Après deux pertes d'affilée, votre trade suivant gagne ${a} % du temps, contre ${b} % en général. Une pause après deux pertes aurait aidé.`],
    [/^After two losses in a row you stay steady: the next trade wins (\d+)% of the time, against (\d+)% overall\.$/, (_, a, b) => `Après deux pertes d'affilée, vous restez solide : le trade suivant gagne ${a} % du temps, contre ${b} % en général.`],
    [/^Trades tagged “(.*)” have cost you (\S+) over (\d+) trades\.$/, (_, a, b, c) => `Les trades marqués « ${FR[a] ?? a} » vous ont coûté ${b} sur ${c} trades.`],
    // Trade page and forms
    [/^Closed ([+-]\$\S+)$/, (_, a) => `Clôturé ${a}`],
    [/^Open ([+-]\$\S+) before fees$/, (_, a) => `En cours ${a} avant frais`],
    [/^There is no price history source for (.*) here, so no chart can be drawn\.$/, (_, a) => `Pas d'historique de prix pour ${a} ici : aucun graphique ne peut être dessiné.`],
    [/^The profit on (.*) is in (.*)\. Enter the result your broker reported\.$/, (_, a, b) => `Le gain sur ${a} est en ${b}. Indiquez le résultat donné par votre broker.`],
    [/^Size in (.*)$/, (_, a) => `Taille en ${a}`],
    [/^Position (\S+) · Margin (\S+)$/, (_, a, b) => `Position ${a} · Marge ${b}`],
    [/^(\d+) pixels wide, lossless PNG\.$/, (_, a) => `PNG de ${a} pixels de large, sans perte.`],
    [/^Rendering (\d+)%$/, (_, a) => `Création ${a} %`],
    [/^Saved (.*)$/, (_, a) => `Enregistré : ${a}`],
];

export function journalLine(text: string): string {
    if (Object.hasOwn(FR, text)) return FR[text];
    for (const [test, make] of RULES) {
        const m = text.match(test);
        if (m) return make(...m);
    }
    return text;
}
