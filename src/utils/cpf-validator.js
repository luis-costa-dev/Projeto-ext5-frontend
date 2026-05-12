/**
 * Valida CPF com cálculo dos dígitos verificadores (algoritmo módulo 11)
 * @param {string} cpf - CPF com ou sem formatação
 * @returns {boolean} - true se CPF é válido
 */
export const isValidCPF = (cpf = "") => {
  if (!cpf || typeof cpf !== "string") return false;

  // Remove caracteres não numéricos
  const digits = cpf.replace(/\D/g, "");

  // Deve ter exatamente 11 dígitos
  if (digits.length !== 11) return false;

  // Rejeita CPFs com todos os dígitos iguais (padrão inválido)
  if (/^(\d)\1{10}$/.test(digits)) return false;

  // Calcula primeiro dígito verificador
  let sum = 0;
  for (let i = 0; i < 9; i++) {
    sum += parseInt(digits[i]) * (10 - i);
  }
  let firstVerifier = sum % 11 < 2 ? 0 : 11 - (sum % 11);

  if (parseInt(digits[9]) !== firstVerifier) return false;

  // Calcula segundo dígito verificador
  sum = 0;
  for (let i = 0; i < 10; i++) {
    sum += parseInt(digits[i]) * (11 - i);
  }
  let secondVerifier = sum % 11 < 2 ? 0 : 11 - (sum % 11);

  if (parseInt(digits[10]) !== secondVerifier) return false;

  return true;
};

/**
 * Formata uma string de números no padrão CPF com validação
 * @param {string} cpf - CPF com ou sem formatação
 * @returns {object} - { formatted: string, isValid: boolean, clean: string }
 */
export const formatAndValidateCPF = (cpf = "") => {
  const clean = cpf.replace(/\D/g, "").slice(0, 11);
  const formatted = formatCPFDisplay(clean);
  const isValid = isValidCPF(clean);

  return {
    formatted,
    isValid,
    clean,
  };
};

/**
 * Formata apenas a exibição (sem validação)
 * @param {string} value - Dígitos do CPF (máximo 11)
 * @returns {string} - CPF formatado (XXX.XXX.XXX-XX)
 */
function formatCPFDisplay(value = "") {
  const d = (value || "").slice(0, 11);
  if (!d) return "";
  if (d.length <= 3) return d;
  if (d.length <= 6) return `${d.slice(0, 3)}.${d.slice(3)}`;
  if (d.length <= 9) return `${d.slice(0, 3)}.${d.slice(3, 6)}.${d.slice(6)}`;
  return `${d.slice(0, 3)}.${d.slice(3, 6)}.${d.slice(6, 9)}-${d.slice(9, 11)}`;
}
