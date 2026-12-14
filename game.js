// Logique de progression et affichage. Dépend de rules.js.

// Révèle la règle k+1 dès que les règles 1..k passent ; ne recule jamais.
function revealedCount(prev, pw) {
  let k = 0;
  while (k < RULES.length && RULES[k].check(pw)) k++;
  return Math.min(RULES.length, Math.max(prev, k + 1));
}

function isWon(revealed, pw) {
  return revealed === RULES.length && RULES.every(r => r.check(pw));
}

function initGame() {
  const input = document.getElementById("pw");
  const counter = document.getElementById("counter");
  const list = document.getElementById("rules");
  const win = document.getElementById("win");
  const answer = document.getElementById("answer");
  const copy = document.getElementById("copy");
  let revealed = 0;

  const isoList = Object.entries(ISOTOPES)
    .map(([k, z]) => `${k} (Z=${z})`).join(", ");

  function render() {
    const pw = input.value;
    revealed = revealedCount(revealed, pw);
    counter.textContent = `${length(pw)} caractère${length(pw) > 1 ? "s" : ""}`;

    list.innerHTML = "";
    for (let i = revealed - 1; i >= 0; i--) {
      const rule = RULES[i];
      const ok = rule.check(pw);
      const li = document.createElement("li");
      li.className = ok ? "ok" : "ko";
      const head = document.createElement("div");
      head.className = "head";
      head.textContent = `${ok ? "✔" : "✘"} Règle ${rule.id}`;
      const body = document.createElement("div");
      body.className = "body";
      body.textContent = rule.text;
      li.append(head, body);
      if (rule.hint) {
        const d = document.createElement("details");
        d.innerHTML = "<summary>Isotopes acceptés</summary>";
        const p = document.createElement("p");
        p.textContent = isoList;
        d.append(p);
        li.append(d);
      }
      list.append(li);
    }

    const won = isWon(revealed, pw);
    win.hidden = !won;
    if (won) answer.textContent = finalAnswer(pw);
  }

  input.addEventListener("input", render);
  copy.addEventListener("click", () => {
    navigator.clipboard?.writeText(answer.textContent).then(() => {
      copy.textContent = "Copié !";
      setTimeout(() => (copy.textContent = "Copier"), 1500);
    });
  });
  render();
}

if (typeof document !== "undefined" && document.getElementById("pw")) initGame();
