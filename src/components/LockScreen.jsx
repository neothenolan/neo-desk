import { useState } from "react";

const PIN = "4422";

function LockScreen({ onUnlock }) {
  const [pin, setPin] = useState("");
  const [error, setError] = useState("");

  const submitPin = (event) => {
    event.preventDefault();

    if (pin === PIN) {
      setError("");
      setPin("");
      onUnlock();
      return;
    }

    setError("Incorrect PIN.");
    setPin("");
  };

  return (
    <main className="lock-screen">
      <section className="lock-card">
        <div className="lock-mark">N</div>
        <p className="eyebrow">Private local desk</p>
        <h1>Neo Desk</h1>
        <p className="lock-subtitle">
          Enter your 4-digit PIN to open your notes, tasks, goals, and school work.
        </p>

        <form onSubmit={submitPin} className="pin-form">
          <input
            autoFocus
            inputMode="numeric"
            maxLength="4"
            placeholder="••••"
            type="password"
            value={pin}
            onChange={(event) => {
              setError("");
              setPin(event.target.value.replace(/\D/g, "").slice(0, 4));
            }}
            aria-label="PIN"
          />
          <button type="submit">Unlock</button>
        </form>

        {error && <p className="form-error">{error}</p>}

        <p className="privacy-note">
          Simple local privacy lock only. Your saved data stays in this browser.
        </p>
      </section>
    </main>
  );
}

export default LockScreen;
