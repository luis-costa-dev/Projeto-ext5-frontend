import * as yup from "yup";
import { isValidCPF } from "../utils/cpf-validator";

export const studentSchema = yup.object({
  name: yup
    .string()
    .required("Nome é obrigatório")
    .trim()
    .min(3, "Nome deve ter pelo menos 3 caracteres")
    .max(100, "Nome deve ter no máximo 100 caracteres")
    .test("no-only-spaces", "Nome não pode conter apenas espaços", (value) => {
      if (!value) return true;
      return value.trim().length > 0;
    })
    .matches(
      /^[a-zA-ZÀ-ÿ\u00C0-\u017F\s]+$/,
      "Nome deve conter apenas letras e espaços"
    ),

  data_nascimento: yup
    .date()
    .typeError("Data de nascimento inválida")
    .required("Data de nascimento é obrigatória"),

  data_entrada: yup
    .date()
    .typeError("Data de entrada inválida")
    .required("Data de entrada é obrigatória"),

  status: yup
    .string()
    .required("Status é obrigatório")
    .oneOf(["ativo", "inativo"], "Status deve ser ativo ou inativo"),

  cpf: yup
    .string()
    .nullable()
    .transform((value) => (value === "" ? null : value))
    .test("cpf-format", "CPF deve ter 11 dígitos", function (value) {
      if (!value) return true;
      const cleanCpf = value.replace(/\D/g, "");
      return cleanCpf.length === 11;
    })
    .test("cpf-valid", "CPF inválido (dígitos verificadores incorretos)", function (value) {
      if (!value) return true;
      return isValidCPF(value);
    }),

  email: yup
    .string()
    .nullable()
    .transform((value) => (value === "" ? null : value?.trim().toLowerCase()))
    .test("email-format", "Email deve ter um formato válido", function (value) {
      if (!value) return true;
      return yup.string().email().isValidSync(value);
    })
    .max(254, "Email deve ter no máximo 254 caracteres"),

  pcd: yup
    .string()
    .nullable()
    .transform((value) => (value === "" ? null : value?.trim()))
    .max(500, "PCD deve ter no máximo 500 caracteres"),

  descricao: yup
    .string()
    .nullable()
    .transform((value) => (value === "" ? null : value?.trim()))
    .max(1000, "Descrição deve ter no máximo 1000 caracteres"),

  telefone: yup
    .string()
    .nullable()
    .transform((value) => (value === "" ? null : value?.trim()))
    .matches(/^(\d{10,11}|[\d\s\-\(\)]+)$|^$/, "Telefone deve ter 10 ou 11 dígitos")
    .max(20, "Telefone deve ter no máximo 20 caracteres"),

  nome_responsavel: yup
    .string()
    .nullable()
    .transform((value) => (value === "" ? null : value?.trim()))
    .max(100, "Nome do responsável deve ter no máximo 100 caracteres")
    .test(
      "min-length-if-provided",
      "Nome do responsável deve ter pelo menos 2 caracteres",
      function (value) {
        if (!value) return true;
        return value.trim().length >= 2;
      }
    ),

  telefone_responsavel: yup
    .string()
    .nullable()
    .transform((value) => (value === "" ? null : value?.trim()))
    .matches(/^(\d{10,11}|[\d\s\-\(\)]+)$|^$/, "Telefone deve ter 10 ou 11 dígitos")
    .max(20, "Telefone deve ter no máximo 20 caracteres"),

  usa_medicamento: yup
    .boolean()
    .nullable()
    .transform((value) => {
      if (value === "" || value === null) return null;
      if (typeof value === "boolean") return value;
      if (value === "true" || value === true) return true;
      if (value === "false" || value === false) return false;
      return null;
    }),

  info_medicamentos: yup
    .string()
    .nullable()
    .transform((value) => (value === "" ? null : value?.trim()))
    .when("usa_medicamento", {
      is: true,
      then: (schema) =>
        schema
          .required("Informações de medicamentos é obrigatório")
          .min(3, "Informações deve ter pelo menos 3 caracteres"),
      otherwise: (schema) => schema.max(500, "Informações deve ter no máximo 500 caracteres"),
    }),
});

export default studentSchema;
