import React, { useEffect, useRef, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
  setEditing,
  clearEditing,
  setConfirming,
  clearConfirming,
  setToast,
  clearToast,
  fetchStudents,
  createStudent,
  updateStudent,
  deleteStudent,
} from "../redux/slices/studentsSlice";
import { validateSchema } from "../validations";
import { studentSchema } from "../validations/studentSchema";
import { maskCPF, maskPhone } from "../utils/masks";
import "./Alunos.css";

function Alunos() {
  const dispatch = useDispatch();
  const { students, editing, confirming, toast, loading } = useSelector(
    (state) => state.students
  );
  const [errors, setErrors] = useState({});

  // Carregar alunos ao montar o componente
  useEffect(() => {
    dispatch(fetchStudents());
  }, [dispatch]);

  // Adicionar novo aluno
  const addNewStudent = () => {
    const newStudent = {
      id: Date.now().toString(),
      name: "",
      data_nascimento: "",
      data_entrada: "",
      status: "ativo",
      cpf: "",
      email: "",
      pcd: "",
      descricao: "",
      telefone: "",
      nome_responsavel: "",
      telefone_responsavel: "",
      usa_medicamento: false,
      info_medicamentos: "",
    };
    dispatch(setEditing(newStudent));
    dispatch(clearToast());
  };

  // Abrir edição de aluno existente
  const openEdit = (student) => {
    if (!student) return;
    dispatch(setEditing({ ...student }));
    dispatch(clearToast());
  };

  const closeEdit = () => {
    dispatch(clearEditing());
  };

  const handleChange = (key, value) => {
    let formattedValue = value;
    
    // Aplicar máscaras nos campos apropriados
    if (key === "cpf") {
      formattedValue = maskCPF(value);
    } else if (key === "telefone" || key === "telefone_responsavel") {
      formattedValue = maskPhone(value);
    }
    
    dispatch(setEditing({ ...editing, [key]: formattedValue }));
  };

  const saveStudentHandler = async () => {
    if (!editing) return;

    // Validar dados com Yup
    const result = await validateSchema(studentSchema, editing);

    if (!result.valid) {
      setErrors(result.errors);
      const firstError = Object.values(result.errors)[0];
      dispatch(setToast(firstError));
      return;
    }

    setErrors({});

    // Verificar se é novo ou atualização
    const isNew = !students.some((s) => s.id === editing.id);

    if (isNew) {
      await dispatch(createStudent(editing));
    } else {
      await dispatch(updateStudent(editing));
    }

    closeEdit();
  };

  const removeStudent = (id) => {
    dispatch(setConfirming(id));
  };

  const confirmRemove = async (id) => {
    await dispatch(deleteStudent(id));
    dispatch(clearConfirming());
  };

  const cancelRemove = () => {
    dispatch(clearConfirming());
  };

  useEffect(() => {
    if (toast) {
      const timer = setTimeout(() => dispatch(clearToast()), 2000);
      return () => clearTimeout(timer);
    }
  }, [toast, dispatch]);

  return (
    <div
      className="alunos-container center"
      style={{
        minHeight: "calc(100vh - 56px)",
        display: "flex",
        flexDirection: "column",
        justifyContent: "center",
        alignItems: "center",
      }}
    >
      <main className="site-container">
        <div className="alunos-header">
          <h1>Gestão de Alunos</h1>
          <button className="btn primary" onClick={addNewStudent}>
            + Adicionar Aluno
          </button>
        </div>

        {loading && students.length === 0 ? (
          <div className="empty">
            <p>Carregando alunos...</p>
          </div>
        ) : students.length === 0 ? (
          <div className="empty">
            <p>Nenhum aluno cadastrado ainda.</p>
            <button
              className="btn primary"
              onClick={addNewStudent}
              style={{ marginTop: "16px" }}
            >
              Cadastrar Primeiro Aluno
            </button>
          </div>
        ) : (
          <div className="alunos-grid">
            {students.map((st) => (
              <div className="aluno-card card" key={st.id}>
                  <div className="aluno-info">
                  <h3 className="aluno-name">{st.name}</h3>
                  {st.cpf && <p className="muted small">CPF: {st.cpf}</p>}
                  {st.email && <p className="muted small">Email: {st.email}</p>}
                  {st.pcd && <p className="muted small">PCD: {st.pcd}</p>}
                  {st.telefone && <p className="muted small">Tel: {st.telefone}</p>}
                  {st.descricao && (
                    <p className="notes small">{st.descricao}</p>
                  )}
                  <div className="inline-actions" style={{ marginTop: "12px" }}>
                    <button
                      className="btn small primary"
                      onClick={() => openEdit(st)}
                    >
                      Editar
                    </button>
                    <button
                      className="btn small danger"
                      onClick={() => removeStudent(st.id)}
                    >
                      Remover
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>

      {editing && (
        <div className="edit-modal">
          <div className="edit-card card">
            <h2>
              {students.some((s) => s.id === editing.id)
                ? "Editar Aluno"
                : "Cadastrar Novo Aluno"}
            </h2>

            <div className="form-grid">
              <div className="form-left-section">
                <div className="form-row">
                  <label>Nome Completo *</label>
                  <input
                    value={editing.name || ""}
                    onChange={(e) => handleChange("name", e.target.value)}
                    placeholder="Nome completo do aluno"
                  />
                  {errors.name && (
                    <span className="error-text">{errors.name}</span>
                  )}
                </div>

                <div className="form-row">
                  <label>Data de Nascimento *</label>
                  <input
                    type="date"
                    value={editing.data_nascimento || ""}
                    onChange={(e) =>
                      handleChange("data_nascimento", e.target.value)
                    }
                  />
                  {errors.data_nascimento && (
                    <span className="error-text">{errors.data_nascimento}</span>
                  )}
                </div>

                <div className="form-row">
                  <label>Data de Entrada *</label>
                  <input
                    type="date"
                    value={editing.data_entrada || ""}
                    onChange={(e) =>
                      handleChange("data_entrada", e.target.value)
                    }
                  />
                  {errors.data_entrada && (
                    <span className="error-text">{errors.data_entrada}</span>
                  )}
                </div>

                <div className="form-row">
                  <label>Status *</label>
                  <select
                    value={editing.status || "ativo"}
                    onChange={(e) => handleChange("status", e.target.value)}
                  >
                    <option value="ativo">Ativo</option>
                    <option value="inativo">Inativo</option>
                  </select>
                  {errors.status && (
                    <span className="error-text">{errors.status}</span>
                  )}
                </div>

                <div className="form-row">
                  <label>CPF</label>
                  <input
                    value={editing.cpf || ""}
                    onChange={(e) => handleChange("cpf", e.target.value)}
                    placeholder="000.000.000-00"
                  />
                  {errors.cpf && (
                    <span className="error-text">{errors.cpf}</span>
                  )}
                </div>

                <div className="form-row">
                  <label>Email</label>
                  <input
                    type="email"
                    value={editing.email || ""}
                    onChange={(e) => handleChange("email", e.target.value)}
                    placeholder="email@exemplo.com"
                  />
                  {errors.email && (
                    <span className="error-text">{errors.email}</span>
                  )}
                </div>

                <div className="form-row">
                  <label>PCD</label>
                  <input
                    value={editing.pcd || ""}
                    onChange={(e) => handleChange("pcd", e.target.value)}
                    placeholder="Deficiência (se houver)"
                  />
                  {errors.pcd && (
                    <span className="error-text">{errors.pcd}</span>
                  )}
                </div>

                <div className="form-row">
                  <label>Telefone</label>
                  <input
                    value={editing.telefone || ""}
                    onChange={(e) => handleChange("telefone", e.target.value)}
                    placeholder="(XX) XXXX-XXXX"
                  />
                  {errors.telefone && (
                    <span className="error-text">{errors.telefone}</span>
                  )}
                </div>

                <div className="form-row">
                  <label>Nome do Responsável</label>
                  <input
                    value={editing.nome_responsavel || ""}
                    onChange={(e) => handleChange("nome_responsavel", e.target.value)}
                    placeholder="Nome do responsável"
                  />
                  {errors.nome_responsavel && (
                    <span className="error-text">{errors.nome_responsavel}</span>
                  )}
                </div>

                <div className="form-row">
                  <label>Telefone do Responsável</label>
                  <input
                    value={editing.telefone_responsavel || ""}
                    onChange={(e) => handleChange("telefone_responsavel", e.target.value)}
                    placeholder="(XX) XXXX-XXXX"
                  />
                  {errors.telefone_responsavel && (
                    <span className="error-text">{errors.telefone_responsavel}</span>
                  )}
                </div>

                <div className="form-row">
                  <label>
                    <input
                      type="checkbox"
                      checked={editing.usa_medicamento || false}
                      onChange={(e) => handleChange("usa_medicamento", e.target.checked)}
                      style={{ marginRight: "8px" }}
                    />
                    Usa medicamento?
                  </label>
                </div>

                {editing.usa_medicamento && (
                  <div className="form-row">
                    <label>Informações sobre Medicamentos *</label>
                    <textarea
                      value={editing.info_medicamentos || ""}
                      onChange={(e) => handleChange("info_medicamentos", e.target.value)}
                      rows={3}
                      placeholder="Descreva os medicamentos utilizados..."
                    />
                    {errors.info_medicamentos && (
                      <span className="error-text">{errors.info_medicamentos}</span>
                    )}
                  </div>
                )}
              </div>

            </div>

            <div className="form-row">
              <label>Descrição / Observações</label>
              <textarea
                value={editing.descricao || ""}
                onChange={(e) => handleChange("descricao", e.target.value)}
                rows={4}
                placeholder="Informações adicionais sobre o aluno..."
              />
              {errors.descricao && (
                <span className="error-text">{errors.descricao}</span>
              )}
            </div>

            <div className="modal-actions">
              <button className="btn primary" onClick={saveStudentHandler}>
                Salvar
              </button>
              <button className="btn ghost" onClick={closeEdit}>
                Cancelar
              </button>
            </div>
          </div>
        </div>
      )}

      {toast && <div className="toast">{toast}</div>}
      {confirming && (
        <div className="modal-backdrop">
          <div className="modal card">
            <h3>Confirmar exclusão</h3>
            <p>Deseja realmente remover este aluno?</p>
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
                onClick={() => confirmRemove(confirming)}
              >
                Remover
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default Alunos;
