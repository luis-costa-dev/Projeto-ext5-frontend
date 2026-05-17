import React, { useEffect, useState } from "react";
import usersAPI from "../utils/users-api";
import { useSelector } from "react-redux";

export default function PendingUsers() {
  const [pending, setPending] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const authUser = useSelector((s) => s.auth.user);

  useEffect(() => {
    if (authUser && authUser.role === "admin") loadPending();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [authUser]);

  async function loadPending() {
    setLoading(true);
    setError(null);
    try {
      const list = await usersAPI.getPending();
      setPending(Array.isArray(list) ? list : []);
    } catch (err) {
      setError(err.message || "Erro ao carregar cadastros pendentes");
    } finally {
      setLoading(false);
    }
  }

  async function handleApprove(id) {
    if (!confirm("Aprovar este usuário?")) return;
    try {
      await usersAPI.approve(id);
      setPending((p) => p.filter((u) => u.id !== id));
      alert("Usuário aprovado.");
    } catch (err) {
      alert("Erro ao aprovar: " + (err.message || err));
    }
  }

  if (!authUser || authUser.role !== "admin") return null;
  if (loading) return <div>Carregando cadastros pendentes...</div>;
  if (error) return <div className="error-text">{error}</div>;
  if (!pending || pending.length === 0)
    return <div className="lead muted">Nenhum cadastro pendente.</div>;

  return (
    <section className="pending-users" style={{ marginTop: 16 }}>
      <h3>Cadastros pendentes</h3>
      <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
        {pending.map((u) => (
          <div
            key={u.id}
            className="card"
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
            }}
          >
            <div>
              <div>
                <strong>{u.name}</strong> — {u.email}
              </div>
              <div className="small muted">Criado: {u.createdAt}</div>
            </div>
            <div>
              <button className="btn" onClick={() => handleApprove(u.id)}>
                Aprovar
              </button>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
