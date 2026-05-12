/**
 * Valida CNPJ com cálculo dos dígitos verificadores (algoritmo módulo 11)
 * @param {string} cnpj - CNPJ com ou sem formatação
 * @returns {boolean} - true se CNPJ é válido
 */
export const isValidCNPJ = (cnpj = "") => {
  if (!cnpj || typeof cnpj !== "string") return false;

  // Remove caracteres não numéricos
  const digits = cnpj.replace(/\D/g, "");

  // Deve ter exatamente 14 dígitos
  if (digits.length !== 14) return false;

  // Rejeita CNPJs com todos os dígitos iguais (padrão inválido)
  if (/^(\d)\1{13}$/.test(digits)) return false;

  // Calcula primeiro dígito verificador
  const firstVerifier = calculateCNPJVerifier(digits.slice(0, 12), [
    5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2,
  ]);

  // Valida primeiro dígito verificador
  if (parseInt(digits[12]) !== firstVerifier) return false;

  // Calcula segundo dígito verificador
  const secondVerifier = calculateCNPJVerifier(digits.slice(0, 13), [
    6, 5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2,
  ]);

  // Valida segundo dígito verificador
  if (parseInt(digits[13]) !== secondVerifier) return false;

  return true;
};

/**
 * Calcula o dígito verificador do CNPJ
 * @param {string} digits - Dígitos para cálculo (12 ou 13)
 * @param {number[]} multipliers - Multiplicadores para o cálculo
 * @returns {number} - Dígito verificador calculado
 */
function calculateCNPJVerifier(digits, multipliers) {
  let sum = 0;

  for (let i = 0; i < digits.length; i++) {
    sum += parseInt(digits[i]) * multipliers[i];
  }

  const remainder = sum % 11;
  return remainder < 2 ? 0 : 11 - remainder;
}

/**
 * Formata uma string de números no padrão CNPJ com validação
 * @param {string} cnpj - CNPJ com ou sem formatação
 * @returns {object} - { formatted: string, isValid: boolean, clean: string }
 */
export const formatAndValidateCNPJ = (cnpj = "") => {
  const clean = cnpj.replace(/\D/g, "").slice(0, 14);
  const formatted = formatCNPJDisplay(clean);
  const isValid = isValidCNPJ(clean);

  return {
    formatted,
    isValid,
    clean,
  };
};

/**
 * Formata apenas a exibição (sem validação)
 * @param {string} value - Dígitos do CNPJ (máximo 14)
 * @returns {string} - CNPJ formatado
 */
function formatCNPJDisplay(value = "") {
  const d = (value || "").slice(0, 14);
  if (!d) return "";
  if (d.length <= 2) return d;
  if (d.length <= 5) return `${d.slice(0, 2)}.${d.slice(2)}`;
  if (d.length <= 8) return `${d.slice(0, 2)}.${d.slice(2, 5)}.${d.slice(5)}`;
  if (d.length <= 12)
    return `${d.slice(0, 2)}.${d.slice(2, 5)}.${d.slice(5, 8)}/${d.slice(8)}`;
  return `${d.slice(0, 2)}.${d.slice(2, 5)}.${d.slice(5, 8)}/${d.slice(
    8,
    12
  )}-${d.slice(12, 14)}`;
}
