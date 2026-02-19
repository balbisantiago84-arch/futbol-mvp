import { useState, useEffect } from "react";
import { db } from "./firebase";
import {
  collection, doc, onSnapshot, setDoc, deleteDoc, serverTimestamp
} from "firebase/firestore";

const POINT_RULES = [
  { key: "ganar", label: "Ganar", points: 2, icon: "🏆" },
  { key: "asistir", label: "Asistir al partido", points: 1, icon: "👟" },
  { key: "asado", label: "Quedarse al asado", points: 1, icon: "🔥" },
  { key: "mvp", label: "MVP", points: 1, icon: "⭐" },
  { key: "hattrick", label: "Hat-trick", points: 1, icon: "🎩", note: "no suma si sos MVP" },
  { key: "penal_atajado", label: "Penal atajado", points: 1, icon: "🧤" },
  { key: "penal_errado", label: "Penal errado", points: -1, icon: "😬" },
  { key: "fabrica", label: "Mandarla a la fábrica", points: -1, icon: "🏭" },
];

export default function App() {
  const [tab, setTab] = useState("ranking");
  const [players, setPlayers] = useState([]);
  const [matches, setMatches] = useState([]);
  const [loading, setLoading] = useState(true);

  // Escuchar jugadores en tiempo real
  useEffect(() => {
    const unsub = onSnapshot(collection(db, "players"), (snap) => {
      setPlayers(snap.docs.map(d => ({ id: d.id, ...d.data() })));
    });
    return unsub;
  }, []);

  // Escuchar partidos en tiempo real
  useEffect(() => {
    const unsub = onSnapshot(collection(db, "matches"), (snap) => {
      setMatches(snap.docs.map(d => ({ id: d.id, ...d.data() })));
      setLoading(false);
    });
    return unsub;
  }, []);

  const addPlayer = async (name) => {
    if (!name.trim() || players.find(p => p.name.toLowerCase() === name.toLowerCase())) return false;
    const id = Date.now().toString();
    await setDoc(doc(db, "players", id), { name: name.trim(), createdAt: serverTimestamp() });
    return true;
  };

  const deletePlayer = async (id) => {
    await deleteDoc(doc(db, "players", id));
  };

  const addMatch = async (match) => {
    const id = Date.now().toString();
    await setDoc(doc(db, "matches", id), { ...match, createdAt: serverTimestamp() });
  };

  const deleteMatch = async (id) => {
    await deleteDoc(doc(db, "matches", id));
  };

  // Ranking acumulado
  const ranking = players.map(player => {
    let total = 0, gamesPlayed = 0, mvpCount = 0;
    matches.forEach(match => {
      const ps = match.playerScores?.[player.id];
      if (!ps) return;
      gamesPlayed++;
      let pts = 0;
      POINT_RULES.forEach(r => {
        if (ps[r.key]) {
          if (r.key === "hattrick" && ps["mvp"]) return;
          pts += r.points;
        }
      });
      if (ps.mvp) mvpCount++;
      total += pts;
    });
    return { ...player, total, gamesPlayed, mvpCount };
  }).sort((a, b) => b.total - a.total);

  if (loading) return (
    <div style={{ color: "#fff", display: "flex", alignItems: "center", justifyContent: "center", height: "100vh", fontFamily: "monospace", background: "#0a0a0f" }}>
      Cargando...
    </div>
  );

  return (
    <div style={{ minHeight: "100vh", background: "#0a0a0f", fontFamily: "'Bebas Neue', 'Impact', sans-serif", color: "#fff" }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Bebas+Neue&family=DM+Sans:wght@400;500;600&display=swap');
        * { box-sizing: border-box; margin: 0; padding: 0; }
        body { background: #0a0a0f; }
        .body-font { font-family: 'DM Sans', sans-serif; }
        .tab-btn { 
          background: none; border: none; cursor: pointer; 
          font-family: 'Bebas Neue', sans-serif; letter-spacing: 2px;
          font-size: 16px; padding: 10px 14px; color: #555; transition: color 0.2s;
        }
        .tab-btn.active { color: #00ff88; border-bottom: 2px solid #00ff88; }
        .tab-btn:hover { color: #aaa; }
        .card { background: #13131a; border: 1px solid #222; border-radius: 12px; padding: 20px; margin-bottom: 14px; }
        .btn-primary { 
          background: #00ff88; color: #0a0a0f; border: none; border-radius: 8px;
          padding: 10px 20px; cursor: pointer; font-family: 'Bebas Neue', sans-serif;
          font-size: 16px; letter-spacing: 1px; transition: opacity 0.2s;
        }
        .btn-primary:hover { opacity: 0.85; }
        .btn-danger { 
          background: #ff3355; color: #fff; border: none; border-radius: 6px;
          padding: 5px 10px; cursor: pointer; font-size: 12px; font-family: 'DM Sans', sans-serif;
        }
        .input { 
          background: #1e1e2a; border: 1px solid #333; border-radius: 8px; 
          padding: 10px 14px; color: #fff; font-family: 'DM Sans', sans-serif;
          font-size: 14px; outline: none; width: 100%;
        }
        .input:focus { border-color: #00ff88; }
        .rank-badge { 
          width: 36px; height: 36px; border-radius: 50%; display: flex; align-items: center;
          justify-content: center; font-size: 14px; font-weight: bold; flex-shrink: 0;
          font-family: 'DM Sans', sans-serif;
        }
        .checkbox-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; }
        .check-item { 
          background: #1e1e2a; border: 1px solid #2a2a3a; border-radius: 8px;
          padding: 10px; cursor: pointer; transition: all 0.15s; display: flex;
          align-items: center; gap: 8px; font-family: 'DM Sans', sans-serif; font-size: 13px;
        }
        .check-item.active { background: #00ff8820; border-color: #00ff88; }
        .check-item.neg.active { background: #ff335520; border-color: #ff3355; }
        .scrollable { max-height: 420px; overflow-y: auto; padding-right: 4px; }
        .scrollable::-webkit-scrollbar { width: 4px; }
        .scrollable::-webkit-scrollbar-track { background: #13131a; }
        .scrollable::-webkit-scrollbar-thumb { background: #333; border-radius: 2px; }
        select.input option { background: #1e1e2a; }
        .medal-1 { background: linear-gradient(135deg, #ffd700, #ffaa00); color: #000; }
        .medal-2 { background: linear-gradient(135deg, #c0c0c0, #a0a0a0); color: #000; }
        .medal-3 { background: linear-gradient(135deg, #cd7f32, #a0522d); color: #fff; }
        .medal-other { background: #2a2a3a; color: #888; }
      `}</style>

      {/* Header */}
      <div style={{ background: "linear-gradient(180deg, #0d1a12 0%, #0a0a0f 100%)", borderBottom: "1px solid #1a2a1a", padding: "20px 20px 0" }}>
        <div style={{ maxWidth: 600, margin: "0 auto" }}>
          <div style={{ display: "flex", alignItems: "baseline", gap: 10, marginBottom: 4 }}>
            <span style={{ fontSize: 38, letterSpacing: 3 }}>⚽ FÚTBOL</span>
            <span style={{ fontSize: 28, color: "#00ff88", letterSpacing: 2 }}>MVP</span>
          </div>
          <div className="body-font" style={{ color: "#555", fontSize: 13, marginBottom: 16 }}>
            {matches.length} partidos · {players.length} jugadores
          </div>
          <div style={{ display: "flex", gap: 4, flexWrap: "wrap" }}>
            {["ranking", "nuevo partido", "jugadores", "historial"].map(t => (
              <button key={t} className={`tab-btn ${tab === t ? "active" : ""}`} onClick={() => setTab(t)}>
                {t.toUpperCase()}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div style={{ maxWidth: 600, margin: "0 auto", padding: "24px 20px" }}>
        {tab === "ranking" && <RankingTab ranking={ranking} matches={matches} />}
        {tab === "nuevo partido" && <NewMatchTab players={players} onSave={addMatch} onDone={() => setTab("historial")} />}
        {tab === "jugadores" && <PlayersTab players={players} onAdd={addPlayer} onDelete={deletePlayer} />}
        {tab === "historial" && <HistorialTab matches={matches} players={players} onDelete={deleteMatch} />}
      </div>
    </div>
  );
}

function RankingTab({ ranking, matches }) {
  const year = new Date().getFullYear();
  return (
    <div>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 20 }}>
        <span style={{ fontSize: 28, letterSpacing: 2 }}>TABLA {year}</span>
        <span className="body-font" style={{ color: "#555", fontSize: 13 }}>{matches.length} lunes jugados</span>
      </div>
      {ranking.length === 0 && (
        <div className="card body-font" style={{ color: "#555", textAlign: "center", padding: 40 }}>
          Aún no hay datos. ¡Cargá jugadores y el primer partido!
        </div>
      )}
      {ranking.map((p, i) => {
        const medalClass = i === 0 ? "medal-1" : i === 1 ? "medal-2" : i === 2 ? "medal-3" : "medal-other";
        return (
          <div key={p.id} className="card" style={{ display: "flex", alignItems: "center", gap: 16 }}>
            <div className={`rank-badge ${medalClass}`}>{i + 1}</div>
            <div style={{ flex: 1 }}>
              <div style={{ fontSize: 22, letterSpacing: 1 }}>{p.name}</div>
              <div className="body-font" style={{ color: "#555", fontSize: 12, marginTop: 2 }}>
                {p.gamesPlayed} partidos · ⭐ {p.mvpCount}x MVP
              </div>
            </div>
            <div style={{ textAlign: "right" }}>
              <div style={{ fontSize: 32, color: p.total >= 0 ? "#00ff88" : "#ff3355", letterSpacing: 1 }}>
                {p.total > 0 ? "+" : ""}{p.total}
              </div>
              <div className="body-font" style={{ color: "#444", fontSize: 11 }}>pts</div>
            </div>
          </div>
        );
      })}
    </div>
  );
}

function PlayersTab({ players, onAdd, onDelete }) {
  const [name, setName] = useState("");
  const [error, setError] = useState("");

  const handleAdd = async () => {
    if (!name.trim()) return;
    const ok = await onAdd(name);
    if (ok) { setName(""); setError(""); }
    else setError("Jugador ya existe o nombre inválido");
  };

  return (
    <div>
      <div style={{ fontSize: 28, letterSpacing: 2, marginBottom: 20 }}>JUGADORES</div>
      <div className="card" style={{ display: "flex", gap: 10, marginBottom: 20 }}>
        <input className="input" placeholder="Nombre del jugador..." value={name}
          onChange={e => { setName(e.target.value); setError(""); }}
          onKeyDown={e => e.key === "Enter" && handleAdd()} />
        <button className="btn-primary" onClick={handleAdd} style={{ whiteSpace: "nowrap" }}>+ AGREGAR</button>
      </div>
      {error && <div className="body-font" style={{ color: "#ff3355", fontSize: 13, marginBottom: 12 }}>{error}</div>}
      <div className="scrollable">
        {players.length === 0 && (
          <div className="body-font" style={{ color: "#555", textAlign: "center", padding: 30 }}>No hay jugadores aún</div>
        )}
        {players.map(p => (
          <div key={p.id} className="card" style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
            <span style={{ fontSize: 20, letterSpacing: 1 }}>👤 {p.name}</span>
            <button className="btn-danger" onClick={() => onDelete(p.id)}>Eliminar</button>
          </div>
        ))}
      </div>
    </div>
  );
}

function NewMatchTab({ players, onSave, onDone }) {
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10));
  const [mvpId, setMvpId] = useState("");
  const [attending, setAttending] = useState({});
  const [scores, setScores] = useState({});
  const [step, setStep] = useState(1);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  const presentPlayers = players.filter(p => attending[p.id]);
  const toggleAttend = (id) => setAttending(a => ({ ...a, [id]: !a[id] }));
  const toggleScore = (playerId, key) => {
    setScores(s => ({ ...s, [playerId]: { ...s[playerId], [key]: !s[playerId]?.[key] } }));
  };

  const handleSave = async () => {
    setSaving(true);
    const playerScores = {};
    presentPlayers.forEach(p => {
      playerScores[p.id] = { ...scores[p.id], asistir: true };
      if (p.id === mvpId) playerScores[p.id].mvp = true;
    });
    await onSave({ date, playerScores, mvpId });
    setSaving(false);
    setSaved(true);
  };

  if (saved) return (
    <div className="card body-font" style={{ textAlign: "center", padding: 50 }}>
      <div style={{ fontSize: 50, marginBottom: 16 }}>✅</div>
      <div style={{ fontSize: 22, fontFamily: "'Bebas Neue', sans-serif", letterSpacing: 2, marginBottom: 8 }}>PARTIDO GUARDADO</div>
      <button className="btn-primary" onClick={onDone}>VER HISTORIAL</button>
    </div>
  );

  if (players.length === 0) return (
    <div className="card body-font" style={{ textAlign: "center", padding: 40, color: "#555" }}>
      Primero agregá jugadores en la pestaña Jugadores.
    </div>
  );

  return (
    <div>
      <div style={{ fontSize: 28, letterSpacing: 2, marginBottom: 20 }}>NUEVO PARTIDO</div>
      <div className="card" style={{ marginBottom: 16 }}>
        <div className="body-font" style={{ color: "#888", fontSize: 12, marginBottom: 8 }}>FECHA</div>
        <input className="input" type="date" value={date} onChange={e => setDate(e.target.value)} />
      </div>

      {step === 1 && (
        <>
          <div className="card">
            <div className="body-font" style={{ color: "#888", fontSize: 12, marginBottom: 12 }}>
              ¿QUIÉNES VINIERON? ({presentPlayers.length} seleccionados)
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
              {players.map(p => (
                <div key={p.id} className={`check-item ${attending[p.id] ? "active" : ""}`} onClick={() => toggleAttend(p.id)}>
                  <span>{attending[p.id] ? "✅" : "⬜"}</span>
                  <span>{p.name}</span>
                </div>
              ))}
            </div>
          </div>
          <button className="btn-primary" style={{ width: "100%", marginTop: 8, padding: 14, fontSize: 18 }}
            onClick={() => setStep(2)} disabled={presentPlayers.length === 0}>
            CONTINUAR →
          </button>
        </>
      )}

      {step === 2 && (
        <>
          <div className="card" style={{ marginBottom: 16 }}>
            <div className="body-font" style={{ color: "#888", fontSize: 12, marginBottom: 8 }}>⭐ MVP DEL PARTIDO</div>
            <select className="input" value={mvpId} onChange={e => setMvpId(e.target.value)}>
              <option value="">Sin MVP aún</option>
              {presentPlayers.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
            </select>
          </div>

          <div style={{ fontSize: 22, letterSpacing: 1, marginBottom: 12 }}>PUNTAJES EXTRA</div>
          <div className="scrollable">
            {presentPlayers.map(p => {
              const isMvp = p.id === mvpId;
              const ps = scores[p.id] || {};
              return (
                <div key={p.id} className="card" style={{ marginBottom: 10 }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 12 }}>
                    <span style={{ fontSize: 18, letterSpacing: 1 }}>{p.name}</span>
                    {isMvp && <span style={{ background: "#00ff8830", color: "#00ff88", borderRadius: 4, padding: "2px 8px", fontSize: 11, fontFamily: "'DM Sans', sans-serif" }}>⭐ MVP</span>}
                  </div>
                  <div className="checkbox-grid">
                    {POINT_RULES.filter(r => !["asistir", "mvp"].includes(r.key)).map(r => {
                      const disabled = r.key === "hattrick" && isMvp;
                      const isNeg = r.points < 0;
                      return (
                        <div key={r.key}
                          className={`check-item ${ps[r.key] && !disabled ? (isNeg ? "neg active" : "active") : ""}`}
                          onClick={() => !disabled && toggleScore(p.id, r.key)}
                          style={{ opacity: disabled ? 0.3 : 1, cursor: disabled ? "not-allowed" : "pointer" }}>
                          <span>{r.icon}</span>
                          <div>
                            <div>{r.label}</div>
                            <div style={{ color: isNeg ? "#ff3355" : "#00ff88", fontSize: 11 }}>{r.points > 0 ? "+" : ""}{r.points} pts</div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>

          <div style={{ display: "flex", gap: 10, marginTop: 16 }}>
            <button className="btn-primary" style={{ flex: 1, padding: 14, fontSize: 18, background: "#333", color: "#fff" }}
              onClick={() => setStep(1)}>← VOLVER</button>
            <button className="btn-primary" style={{ flex: 2, padding: 14, fontSize: 18 }}
              onClick={handleSave} disabled={saving}>
              {saving ? "GUARDANDO..." : "GUARDAR PARTIDO ✓"}
            </button>
          </div>
        </>
      )}
    </div>
  );
}

function HistorialTab({ matches, players, onDelete }) {
  const getPlayerName = (id) => players.find(p => p.id === id)?.name || "?";
  const sorted = [...matches].sort((a, b) => new Date(b.date) - new Date(a.date));

  const calcPoints = (ps, isMvp) => {
    let total = 0;
    POINT_RULES.forEach(r => {
      if (r.key === "mvp") return;
      if (ps[r.key]) {
        if (r.key === "hattrick" && isMvp) return;
        total += r.points;
      }
    });
    if (ps.mvp) total += 1;
    return total;
  };

  return (
    <div>
      <div style={{ fontSize: 28, letterSpacing: 2, marginBottom: 20 }}>HISTORIAL</div>
      {sorted.length === 0 && (
        <div className="card body-font" style={{ color: "#555", textAlign: "center", padding: 40 }}>Aún no hay partidos cargados</div>
      )}
      {sorted.map(m => {
        const mvpEntry = Object.entries(m.playerScores || {}).find(([, ps]) => ps.mvp);
        const attendees = Object.keys(m.playerScores || {});
        return (
          <div key={m.id} className="card" style={{ marginBottom: 14 }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 10 }}>
              <div>
                <div style={{ fontSize: 22, letterSpacing: 1 }}>
                  📅 {new Date(m.date + "T12:00:00").toLocaleDateString("es-AR", { weekday: "long", day: "numeric", month: "long" })}
                </div>
                <div className="body-font" style={{ color: "#555", fontSize: 13, marginTop: 4 }}>
                  {attendees.length} jugadores · ⭐ MVP: {mvpEntry ? getPlayerName(mvpEntry[0]) : "Sin MVP"}
                </div>
              </div>
              <button className="btn-danger" onClick={() => onDelete(m.id)}>Borrar</button>
            </div>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
              {attendees.map(pid => {
                const ps = m.playerScores[pid];
                const isMvp = ps.mvp;
                const pts = calcPoints(ps, isMvp);
                return (
                  <div key={pid} className="body-font" style={{
                    background: "#1e1e2a", borderRadius: 6, padding: "4px 10px", fontSize: 12,
                    border: isMvp ? "1px solid #00ff88" : "1px solid #2a2a3a",
                    color: isMvp ? "#00ff88" : "#aaa"
                  }}>
                    {isMvp ? "⭐ " : ""}{getPlayerName(pid)} <strong style={{ color: pts >= 0 ? "#00ff88" : "#ff3355" }}>{pts > 0 ? "+" : ""}{pts}</strong>
                  </div>
                );
              })}
            </div>
          </div>
        );
      })}
    </div>
  );
}
