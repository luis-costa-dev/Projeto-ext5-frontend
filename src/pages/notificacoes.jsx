import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import {
  markAsRead,
  deleteNotification,
  fetchNotifications,
  createNotification,
} from "../redux/slices/notificationsSlice";
import { validateSchema } from "../validations";
import notificacaoSchema from "../validations/notificacaoSchema";
import "./notificacoes.css";
import PendingUsers from "../components/PendingUsers";

function Notificacoes() {
  const dispatch = useDispatch();
  const { notifications } = useSelector((state) => state.notifications);
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [errors, setErrors] = useState({});
  const [when, setWhen] = useState("");

  useEffect(() => {
    dispatch(fetchNotifications());
  }, [dispatch]);

  const toggleItem = (id) => {
    dispatch(markAsRead(id));
  };

  const removeItem = (id) => {
    dispatch(deleteNotification(id));
  };

  const handleCreate = (e) => {
    e.preventDefault();
    const form = { title, when, body };
    (async () => {
      const res = await validateSchema(notificacaoSchema, form);
      if (!res.valid) {
        setErrors(res.errors);
        return;
      }
      setErrors({});
      const payload = { title, when, body, read: false };
      dispatch(createNotification(payload));
      setTitle("");
      setBody("");
      setWhen("");
    })();
  };

  const markAllRead = () => {
    const unread = notifications.filter((n) => !n.read);
    unread.forEach((n) => dispatch(markAsRead(n.id)));
  };

  return (
    <div className="notificacoes-page">
      <main className="main site-container">
        <h1>Notificações e Lembretes</h1>
        <PendingUsers />
        <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
          <button
            className="btn"
            onClick={markAllRead}
            disabled={notifications.filter((n) => !n.read).length === 0}
          >
            Marcar tudo lido
          </button>
          <span className="small muted">
            {notifications.filter((n) => !n.read).length} não lidas
          </span>
        </div>

        <section className="new-reminder reminder-form">
          <div className="new-reminder-header">
            <div className="reminder-icon">🔔</div>
            <h3>Novo lembrete</h3>
          </div>

          <form onSubmit={handleCreate} className="reminder-grid">
            <textarea
              className="reminder-input"
              placeholder="Título"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
            />
            {errors.title && <span className="error-text">{errors.title}</span>}
            <input
              className="reminder-date"
              type="datetime-local"
              value={when}
              onChange={(e) => setWhen(e.target.value)}
            />
            {errors.when && <span className="error-text">{errors.when}</span>}
            <textarea
              className="reminder-input"
              placeholder="Descrição (opcional)"
              value={body}
              onChange={(e) => setBody(e.target.value)}
            />
            {errors.body && <span className="error-text">{errors.body}</span>}
            <div>
              <button type="submit" className="btn primary add-btn">
                Adicionar lembrete
              </button>
            </div>
          </form>
        </section>

        <section className="list-reminders">
          <h3>Lembretes</h3>
          {notifications.length === 0 && (
            <p className="lead muted">Nenhum lembrete.</p>
          )}

          <div className="reminder-list">
            {notifications.map((i) => (
              <div
                key={i.id}
                className={`reminder card ${i.read ? "read" : ""}`}
              >
                <div className="reminder-left">
                  <div className="reminder-title">{i.title}</div>
                  <div className="reminder-when small muted">
                    Agendado: {i.when}
                  </div>
                </div>

                <div className="reminder-actions">
                  <button
                    className="btn secondary"
                    onClick={() => toggleItem(i.id)}
                  >
                    {i.read ? "Marcar não lido" : "Marcar lido"}
                  </button>
                  <button
                    className="btn danger"
                    onClick={() => removeItem(i.id)}
                  >
                    Excluir
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>
      </main>
    </div>
  );
}

function Back() {
  const navigate = useNavigate();
  return (
    <button
      className="back-btn"
      onClick={() => navigate(-1)}
      aria-label="Voltar"
    >
      ← Voltar
    </button>
  );
}

export default Notificacoes;
