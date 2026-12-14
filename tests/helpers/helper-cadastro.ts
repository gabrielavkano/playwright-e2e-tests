import { faker } from '@faker-js/faker';

// Formato dos dados de um usuário para o cadastro
export type Usuario = {
  titulo: 'Mr.' | 'Mrs.';
  nome: string;
  primeiroNome: string;
  sobrenome: string;
  email: string;
  senha: string;
  nascimento: { dia: string; mes: string; ano: string };
  empresa: string;
  endereco: string;
  complemento: string;
  pais: string;
  estado: string;
  cidade: string;
  cep: string;
  celular: string;
};

// Países aceitos no select "Country" do site
const PAISES = ['India', 'United States', 'Canada', 'Australia', 'Israel', 'New Zealand', 'Singapore'];

// Gera um usuário com dados dinâmicos.
// Use "overrides" para fixar algum campo específico, ex.: gerarUsuario({ pais: 'Canada' })
export function gerarUsuario(overrides: Partial<Usuario> = {}): Usuario {
  const primeiroNome = faker.person.firstName();
  const sobrenome = faker.person.lastName();
  const dataNascimento = faker.date.birthdate({ mode: 'age', min: 18, max: 60 });

  // Adiciona um timestamp no e-mail para evitar "Email Address already exist!"
  const email = faker.internet
    .email({ firstName: primeiroNome, lastName: sobrenome })
    .toLowerCase()
    .replace('@', `.${Date.now()}@`);

  return {
    // Sorteia o título a cada usuário gerado
    titulo: faker.helpers.arrayElement(['Mr.', 'Mrs.'] as const),
    nome: `${primeiroNome} ${sobrenome}`,
    primeiroNome,
    sobrenome,
    email,
    senha: faker.internet.password({ length: 12 }),
    nascimento: {
      dia: String(dataNascimento.getDate()),
      mes: String(dataNascimento.getMonth() + 1),
      ano: String(dataNascimento.getFullYear()),
    },
    empresa: faker.company.name(),
    endereco: faker.location.streetAddress(),
    complemento: faker.location.secondaryAddress(),
    pais: faker.helpers.arrayElement(PAISES),
    estado: faker.location.state(),
    cidade: faker.location.city(),
    cep: faker.location.zipCode(),
    celular: faker.phone.number(),
    ...overrides,
  };
}