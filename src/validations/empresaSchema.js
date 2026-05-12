import * as yup from "yup";
import { isValidCNPJ } from "../utils/cnpj-validator";

export const empresaSchema = yup.object({
  nome_fantasia: yup
    .string()
    .required("Nome fantasia é obrigatório")
    .trim()
    .min(2, "Nome fantasia deve ter pelo menos 2 caracteres")
    .max(100, "Nome fantasia deve ter no máximo 100 caracteres"),

  razao_social: yup
    .string()
    .required("Razão social é obrigatória")
    .trim()
    .min(2, "Razão social deve ter pelo menos 2 caracteres")
    .max(100, "Razão social deve ter no máximo 100 caracteres"),

  cnpj: yup
    .string()
    .required("CNPJ é obrigatório")
    .test("cnpj-format", "CNPJ deve conter 14 dígitos", (value) => {
      if (!value) return false;
      const digits = value.replace(/\D/g, "");
      return digits.length === 14;
    })
    .test("cnpj-valid", "CNPJ inválido (dígitos verificadores incorretos)", (value) => {
      if (!value) return false;
      return isValidCNPJ(value);
    }),

  endereco: yup
    .string()
    .nullable()
    .transform((v) => (v === "" ? null : v))
    .max(1000, "Endereço muito longo"),

  telefone: yup
    .string()
    .nullable()
    .transform((v) => (v === "" ? null : v))
    .max(30, "Telefone muito longo"),

  contato_rh_nome: yup
    .string()
    .nullable()
    .transform((v) => (v === "" ? null : v))
    .max(100, "Nome muito longo"),

  contato_rh_email: yup
    .string()
    .nullable()
    .transform((v) => (v === "" ? null : v))
    .test("email-format", "Email inválido", (value) => {
      if (!value) return true;
      return yup.string().email().isValidSync(value);
    })
    .max(254, "Email muito longo"),
});

export default empresaSchema;
