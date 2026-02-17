import { useEffect, useState } from "react";
import "./App.css";

// Cartes : A, B, C, D, E, F (2 exemplaires chacune)
const SYMBOLS = ["A", "B", "C", "D", "E", "F"];

function shuffle(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function buildDeck() {
  // 2 exemplaires + id unique
  const doubled = [...SYMBOLS, ...SYMBOLS].map((value, idx) => ({
    id: `${value}-${idx}-${Math.random().toString(16).slice(2)}`,
    value,
  }));
  return shuffle(doubled);
}

function Card({ card, flipped, disabled, onClick }) {
  return (
    <button
      className={`card ${flipped ? "flipped" : ""}`}
      onClick={() => onClick(card)}
      disabled={disabled}
      aria-label={`Carte ${card.value}`}
      type="button"
    >
      <span className="cardText">{flipped ? card.value : "?"}</span>
    </button>
  );
}

export default function App() {
  const [deck, setDeck] = useState(() => buildDeck());

  // 2) Sauvegarde du 1er choix
  const [firstChoice, setFirstChoice] = useState(null);
  // 3) Sauvegarde du 2e choix
  const [secondChoice, setSecondChoice] = useState(null);

  // 4) Enregistrement des paires trouvées (par valeur)
  const [matchedValues, setMatchedValues] = useState([]);

  const [locked, setLocked] = useState(false);
  const [moves, setMoves] = useState(0);

  const pairsFound = matchedValues.length;
  const finished = pairsFound === SYMBOLS.length;

  function restart() {
    setDeck(buildDeck());
    setFirstChoice(null);
    setSecondChoice(null);
    setMatchedValues([]);
    setLocked(false);
    setMoves(0);
  }

  function handleCardClick(card) {
    if (locked) return;

    // déjà trouvé => ignore
    if (matchedValues.includes(card.value)) return;

    // reclic sur la même carte => ignore
    if (firstChoice && firstChoice.id === card.id) return;

    if (!firstChoice) {
      setFirstChoice(card);
      return;
    }

    // 3) au 2e clic => compare ensuite via useEffect
    setSecondChoice(card);
    setMoves((m) => m + 1);
    setLocked(true);
  }

  // Comparaison quand on a 2 cartes sélectionnées
  useEffect(() => {
    if (!firstChoice || !secondChoice) return;

    let timer;

    const isMatch = firstChoice.value === secondChoice.value;

    if (isMatch) {
      // 4) enregistrer la paire trouvée
      setMatchedValues((prev) =>
        prev.includes(firstChoice.value) ? prev : [...prev, firstChoice.value]
      );

      timer = setTimeout(() => {
        setFirstChoice(null);
        setSecondChoice(null);
        setLocked(false);
      }, 350);
    } else {
      timer = setTimeout(() => {
        setFirstChoice(null);
        setSecondChoice(null);
        setLocked(false);
      }, 800);
    }

    return () => clearTimeout(timer);
  }, [firstChoice, secondChoice]);

  return (
    <div className="app">
      <header className="header">
        <h1>Memory (A → F)</h1>

        <div className="stats">
          <div>
            Coups : <strong>{moves}</strong>
          </div>
          <div>
            Paires : <strong>{pairsFound}</strong> / {SYMBOLS.length}
          </div>
          <button className="btn" onClick={restart}>
            Recommencer
          </button>
        </div>

        {finished && (
          <div className="win">
            ✅ Bravo ! Terminé en <strong>{moves}</strong> coups.
          </div>
        )}
      </header>

      <main className="grid">
        {deck.map((card) => {
          const flipped =
            matchedValues.includes(card.value) ||
            card.id === firstChoice?.id ||
            card.id === secondChoice?.id;

          const disabled =
            locked ||
            matchedValues.includes(card.value) ||
            card.id === firstChoice?.id;

          return (
            <Card
              key={card.id}
              card={card}
              flipped={flipped}
              disabled={disabled}
              onClick={handleCardClick}
            />
          );
        })}
      </main>
    </div>
  );
}
