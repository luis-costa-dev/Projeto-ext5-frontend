import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import {
  createForwarding,
} from '../redux/slices/forwardingSlice';
import { fetchStudents } from '../redux/slices/studentsSlice';
import { fetchEmpresas } from '../redux/slices/empresasSlice';
import { validateSchema } from '../validations';
import { encaminhamentoSchema } from '../validations/encaminhamentoSchema';
import './Encaminhamento.css';

export default function Encaminhamento() {
  const dispatch = useDispatch();
  const { loading } = useSelector((state) => state.forwarding);
  const { students } = useSelector((state) => state.students);
  const { empresas } = useSelector((state) => state.empresas);
  
  const [form, setForm] = useState({
    aluno: '',
    dataAdmissao: '',
    empresa: '',
    funcao: '',
    contatoRH: '',
    dataDesligamento: '',
  });
  const [errors, setErrors] = useState({});
  const [statusMessage, setStatusMessage] = useState('');

  // Load student list on mount
  useEffect(() => {
    dispatch(fetchStudents());
    dispatch(fetchEmpresas());
  }, [dispatch]);

  function handleChange(e) {
    const { name, value } = e.target;
    if (name === 'empresa') {
      const selected = empresas?.find((emp) => emp.nome_fantasia === value);
      const contato = selected ? selected.telefone || '' : '';
      setForm((prev) => ({ ...prev, [name]: value, contatoRH: contato }));
    } else {
      setForm(prev => ({ ...prev, [name]: value }));
    }
    if (errors[name]) {
      setErrors(prev => {
        const newErrors = { ...prev };
        delete newErrors[name];
        return newErrors;
      });
    }
  }

  async function handleSubmit(e) {
    e.preventDefault();
    
    // Validate with Yup
    const result = await validateSchema(encaminhamentoSchema, form);
    
    if (!result.valid) {
      setErrors(result.errors);
      return;
    }
    
    setErrors({});
    
    try {
      const id = `${Date.now()}-${Math.random().toString(36).slice(2,9)}`;

      const payload = {
        id,
        aluno: form.aluno,
        dataAdmissao: form.dataAdmissao ? new Date(form.dataAdmissao).toISOString() : '',
        empresa: form.empresa,
        funcao: form.funcao,
        contatoRH: form.contatoRH,
        dataDesligamento: form.dataDesligamento ? new Date(form.dataDesligamento).toISOString() : undefined,
      };

      await dispatch(createForwarding(payload)).unwrap();
      setStatusMessage('Formulário enviado com sucesso!');
      setTimeout(() => setStatusMessage(''), 3000);
      // Reset form
      setForm({
        aluno: '',
        dataAdmissao: '',
        empresa: '',
        funcao: '',
        contatoRH: '',
        dataDesligamento: '',
      });
    } catch (error) {
      setStatusMessage('Erro ao enviar formulário');
      console.error('Error:', error);
    }
  }

  return (
    <div className="encaminhamento-container center" style={{minHeight:'calc(100vh - 56px)', display:'flex', flexDirection:'column', justifyContent:'center', alignItems:'center'}}>
      <h2>Encaminhamento</h2>
      
      {statusMessage && (
        <div style={{
          padding: '10px 20px',
          marginBottom: '20px',
          backgroundColor: '#4caf50',
          color: 'white',
          borderRadius: '4px'
        }}>
          {statusMessage}
        </div>
      )}
      
      <form className="encaminhamento-form" onSubmit={handleSubmit}>
        <label>
          Selecionar Aluno:
          <select 
            name="aluno" 
            value={form.aluno} 
            onChange={handleChange} 
            required
            disabled={loading}
          >
            <option value="">Selecione</option>
            {students.map((aluno) => (
              <option key={aluno.id} value={aluno.name}>{aluno.name}</option>
            ))}
          </select>
        </label>
        {errors.aluno && <span className="error-text">{errors.aluno}</span>}
        <label>
          Data da Admissão:
          <input 
            type="date" 
            name="dataAdmissao" 
            value={form.dataAdmissao} 
            onChange={handleChange} 
            required 
            disabled={loading}
          />
          {errors.dataAdmissao && <span className="error-text">{errors.dataAdmissao}</span>}
        </label>
        <label>
          Empresa:
          <select
            name="empresa"
            value={form.empresa}
            onChange={handleChange}
            required
            disabled={loading}
          >
            <option value="">Selecione</option>
            {empresas && empresas.map((emp) => (
              <option key={emp.id} value={emp.nome_fantasia}>{emp.nome_fantasia}</option>
            ))}
          </select>
          {errors.empresa && <span className="error-text">{errors.empresa}</span>}
        </label>
        <label>
          Função:
          <input 
            type="text" 
            name="funcao" 
            value={form.funcao} 
            onChange={handleChange} 
            required 
            disabled={loading}
          />
          {errors.funcao && <span className="error-text">{errors.funcao}</span>}
        </label>
        <label>
          Contato RH:
          <input 
            type="text" 
            name="contatoRH" 
            value={form.contatoRH} 
            onChange={handleChange} 
            required 
            disabled={loading}
          />
          {errors.contatoRH && <span className="error-text">{errors.contatoRH}</span>}
        </label>
        <label>
          Provável Data de Desligamento:
          <input 
            type="date" 
            name="dataDesligamento" 
            value={form.dataDesligamento} 
            onChange={handleChange} 
            disabled={loading}
          />
          {errors.dataDesligamento && <span className="error-text">{errors.dataDesligamento}</span>}
        </label>
        <button type="submit" disabled={loading}>
          {loading ? 'Enviando...' : 'Enviar'}
        </button>
      </form>
    </div>
  );
}
