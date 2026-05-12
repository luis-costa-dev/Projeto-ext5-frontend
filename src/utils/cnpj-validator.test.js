import { isValidCNPJ, formatAndValidateCNPJ } from "./cnpj-validator.js";

// Testes de validação CNPJ
const testCases = [
  // CNPJs válidos
  { cnpj: "11222333000181", expected: true, description: "CNPJ válido" },
  { cnpj: "11.222.333/0001-81", expected: true, description: "CNPJ válido formatado" },
  
  // CNPJs inválidos
  { cnpj: "11222333000182", expected: false, description: "Último dígito incorreto" },
  { cnpj: "11111111111111", expected: false, description: "Todos dígitos iguais" },
  { cnpj: "12345678901234", expected: false, description: "CNPJ aleatório inválido" },
  { cnpj: "00000000000000", expected: false, description: "Todos zeros" },
  { cnpj: "123", expected: false, description: "Menos de 14 dígitos" },
  { cnpj: "", expected: false, description: "String vazia" },
  { cnpj: null, expected: false, description: "Null" },
];

console.log("=== TESTES DE VALIDAÇÃO CNPJ ===\n");

let passed = 0;
let failed = 0;

testCases.forEach((test) => {
  const result = isValidCNPJ(test.cnpj);
  const status = result === test.expected ? "✓ PASS" : "✗ FAIL";
  
  if (result === test.expected) {
    passed++;
  } else {
    failed++;
  }
  
  console.log(
    `${status}: ${test.description}`
  );
  console.log(`  Input: ${test.cnpj}`);
  console.log(`  Expected: ${test.expected}, Got: ${result}\n`);
});

console.log(`\n=== RESUMO ===`);
console.log(`Testes passados: ${passed}/${testCases.length}`);
console.log(`Testes falhados: ${failed}/${testCases.length}`);

// Teste de formatação
console.log("\n=== TESTE DE FORMATAÇÃO ===\n");
const formatTests = [
  "11222333000181",
  "1122233300018",
  "112223330001",
];

formatTests.forEach((test) => {
  const result = formatAndValidateCNPJ(test);
  console.log(`Input: ${test}`);
  console.log(`Formatado: ${result.formatted}`);
  console.log(`Válido: ${result.isValid}\n`);
});
