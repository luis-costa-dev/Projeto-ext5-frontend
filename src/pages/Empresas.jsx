import React, { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
  setEditing,
  clearEditing,
  setConfirming,
  clearConfirming,
  fetchEmpresas,
  createEmpresa,
  updateEmpresa,
  deleteEmpresa,
  clearToast,
} from "../redux/slices/empresasSlice";
import { validateSchema, empresaSchema } from "../validations";
import { maskCNPJ, maskPhone } from "../utils/masks";
import "./Empresas.css";

function Empresas() {
  const dispatch = useDispatch();
  const { empresas, editing, confirming, toast, loading } = useSelector(
    (state) => state.empresas
  );
  const [errors, setErrors] = useState({});

  useEffect(() => {
    dispatch(fetchEmpresas());
  }, [dispatch]);

  useEffect(() => {
    if (toast) {
      const t = setTimeout(() => dispatch(clearToast()), 3000);
      return () => clearTimeout(t);
    }
  }, [toast, dispatch]);

  const addNew = () => {
    const novo = {
      id: Date.now().toString(),
      nome_fantasia: "",
      razao_social: "",
      cnpj: "",
      endereco: "",
      telefone: "",
      contato_rh_nome: "",
      contato_rh_email: "",
    };
    dispatch(setEditing(novo));
  };

  const openEdit = (e) => dispatch(setEditing({ ...e }));
  const closeEdit = () => dispatch(clearEditing());

  const handleChange = (key, value) => {
    if (!editing) return;
    let val = value;
    if (key === "cnpj") {
      val = maskCNPJ(value);
    } else if (key === "telefone") {
      val = maskPhone(value);
    }
    dispatch(setEditing({ ...editing, [key]: val }));
  };

  const save = async () => {
    if (!editing) return;
    const result = await validateSchema(empresaSchema, editing);
    if (!result.valid) {
      setErrors(result.errors);
      return;
    }
    setErrors({});
    const isNew = !empresas.some((en) => en.id === editing.id);
    if (isNew) await dispatch(createEmpresa(editing));
    else await dispatch(updateEmpresa(editing));
    closeEdit();
  };

  const confirmRemove = (id) => dispatch(setConfirming(id));
  const cancelRemove = () => dispatch(clearConfirming());
  const doRemove = async (id) => {
    await dispatch(deleteEmpresa(id));
    dispatch(clearConfirming());
  };

  return (
    <div
      className="empresas-container site-container"
      style={{ minHeight: "calc(100vh - 56px)" }}
    >
      <div className="empresas-header">
        <h1>Empresas</h1>
        <button className="btn primary" onClick={addNew}>
          + Cadastrar Empresa
        </button>
      </div>

      {loading && empresas.length === 0 ? (
        <div className="empty">Carregando empresas...</div>
      ) : empresas.length === 0 ? (
        <div className="empty">
          <p>Nenhuma empresa cadastrada.</p>
          <button className="btn primary" onClick={addNew}>
            Cadastrar primeira empresa
          </button>
        </div>
      ) : (
        <div className="empresas-grid">
          {empresas.map((emp) => (
            <div className="empresa-card card" key={emp.id}>
              <div className="empresa-info">
                <h3>{emp.nome_fantasia}</h3>
                <p className="muted small">{emp.razao_social}</p>
                {emp.cnpj && <p className="small muted">CNPJ: {emp.cnpj}</p>}
                {emp.contato_rh_nome && (
                  <p className="small">
                    RH: {emp.contato_rh_nome}{" "}
                    {emp.contato_rh_email && `- ${emp.contato_rh_email}`}
                  </p>
                )}
                <div className="inline-actions">
                  <button
                    className="btn small primary"
                    onClick={() => openEdit(emp)}
                  >
                    Editar
                  </button>
                  <button
                    className="btn small danger"
                    onClick={() => confirmRemove(emp.id)}
                  >
                    Remover
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {editing && (
        <div className="edit-modal">
          <div className="edit-card card">
            <h2>
              {empresas.some((e) => e.id === editing.id)
                ? "Editar Empresa"
                : "Cadastrar Empresa"}
            </h2>
            <div className="form-row">
              <label>Nome Fantasia *</label>
              <input
                value={editing.nome_fantasia || ""}
                onChange={(e) => handleChange("nome_fantasia", e.target.value)}
              />
              {errors.nome_fantasia && (
                <span className="error-text">{errors.nome_fantasia}</span>
              )}
            </div>

            <div className="form-row">
              <label>Razão Social *</label>
              <input
                value={editing.razao_social || ""}
                onChange={(e) => handleChange("razao_social", e.target.value)}
              />
              {errors.razao_social && (
                <span className="error-text">{errors.razao_social}</span>
              )}
            </div>

            <div className="form-row">
              <label>CNPJ *</label>
              <input
                value={editing.cnpj || ""}
                onChange={(e) => handleChange("cnpj", e.target.value)}
                placeholder="00.000.000/0000-00"
              />
              {errors.cnpj && <span className="error-text">{errors.cnpj}</span>}
            </div>

            <div className="form-row">
              <label>Endereço</label>
              <textarea
                value={editing.endereco || ""}
                onChange={(e) => handleChange("endereco", e.target.value)}
                rows={3}
              />
            </div>

            <div className="form-row">
              <label>Telefone</label>
              <input
                value={editing.telefone || ""}
                onChange={(e) => handleChange("telefone", e.target.value)}
              />
            </div>

            <div className="form-row">
              <label>Contato RH - Nome</label>
              <input
                value={editing.contato_rh_nome || ""}
                onChange={(e) =>
                  handleChange("contato_rh_nome", e.target.value)
                }
              />
            </div>

            <div className="form-row">
              <label>Contato RH - Email</label>
              <input
                type="email"
                value={editing.contato_rh_email || ""}
                onChange={(e) =>
                  handleChange("contato_rh_email", e.target.value)
                }
              />
              {errors.contato_rh_email && (
                <span className="error-text">{errors.contato_rh_email}</span>
              )}
            </div>

            <div className="modal-actions">
              <button className="btn primary" onClick={save}>
                Salvar
              </button>
              <button className="btn ghost" onClick={closeEdit}>
                Cancelar
              </button>
            </div>
          </div>
        </div>
      )}

      {confirming && (
        <div className="modal-backdrop">
          <div className="modal card">
            <h3>Confirmar exclusão</h3>
            <p>Deseja realmente remover esta empresa?</p>
            <div
              style={{
                display: "flex",
                gap: 10,
                justifyContent: "flex-end",
                marginTop: 12,
              }}
            >
              <button className="btn ghost" onClick={cancelRemove}>
                Cancelar
              </button>
              <button
                className="btn danger"
                onClick={() => doRemove(confirming)}
              >
                Remover
              </button>
            </div>
          </div>
        </div>
      )}

      {toast && <div className="toast">{toast}</div>}
    </div>
  );
}

export default Empresas;
