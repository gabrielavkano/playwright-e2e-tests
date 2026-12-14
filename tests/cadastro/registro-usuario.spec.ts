import { test, expect, Page } from '@playwright/test';
import { gerarUsuario, Usuario } from '../../helpers/helper-cadastro';

// Preenche nome + e-mail e clica em Signup (usado nos dois testes)
async function iniciarCadastro(page: Page, usuario: Usuario) {
  await page.getByRole('textbox', { name: 'Name' }).fill(usuario.nome);
  await page.locator('form').filter({ hasText: 'Signup' }).getByPlaceholder('Email Address').fill(usuario.email);
  await page.getByRole('button', { name: 'Signup' }).click();
}

// Preenche o formulário completo e cria a conta (usado nos dois testes)
async function concluirCadastro(page: Page, usuario: Usuario) {
  // Informações da conta
  await page.getByRole('radio', { name: usuario.titulo, exact: true }).check();
  await page.getByRole('textbox', { name: 'Password *' }).fill(usuario.senha);
  await page.locator('#days').selectOption(usuario.nascimento.dia);
  await page.locator('#months').selectOption(usuario.nascimento.mes);
  await page.locator('#years').selectOption(usuario.nascimento.ano);
  await page.getByRole('checkbox', { name: 'Sign up for our newsletter!' }).check();
  await page.getByRole('checkbox', { name: 'Receive special offers from' }).check();

  // Informações de endereço
  await page.getByRole('textbox', { name: 'First name *' }).fill(usuario.primeiroNome);
  await page.getByRole('textbox', { name: 'Last name *' }).fill(usuario.sobrenome);
  await page.getByRole('textbox', { name: 'Company', exact: true }).fill(usuario.empresa);
  await page.getByRole('textbox', { name: 'Address * (Street address, P.' }).fill(usuario.endereco);
  await page.getByRole('textbox', { name: 'Address 2' }).fill(usuario.complemento);
  await page.getByLabel('Country *').selectOption(usuario.pais);
  await page.getByRole('textbox', { name: 'State *' }).fill(usuario.estado);
  await page.locator('#city').fill(usuario.cidade);
  await page.locator('#zipcode').fill(usuario.cep);
  await page.getByRole('textbox', { name: 'Mobile Number *' }).fill(usuario.celular);

  await page.getByRole('button', { name: 'Create Account' }).click();
  await expect(page.getByText('Account Created!')).toBeVisible();
}

test.describe('Cadastro de usuário @cadastro', () => {
  // Guarda o usuário criado no teste atual, para o afterEach saber quem excluir
  let usuarioCriado: Usuario | undefined;

  // Roda antes de CADA teste deste describe
  test.beforeEach(async ({ page }) => {
    // Bloqueia anúncios do site, que costumam atrapalhar os cliques
    await page.route(/(googlesyndication|doubleclick|googleadservices|adservice)/, (route) => route.abort());

    // Abre a home (usa a baseURL do playwright.config.ts) e vai para Signup / Login
    await page.goto('/');
    await page.getByRole('link', { name: ' Signup / Login' }).click();
    await expect(page.getByRole('heading', { name: 'New User Signup!' })).toBeVisible();
  });

  // Roda depois de CADA teste, mesmo se ele falhar: exclui a conta criada pela API
  test.afterEach(async ({ request }) => {
    if (!usuarioCriado) return; // nenhum usuário foi criado neste teste

    const resposta = await request.delete('/api/deleteAccount', {
      form: { email: usuarioCriado.email, password: usuarioCriado.senha },
    });
    const corpo = await resposta.json();

    // Essa API sempre devolve HTTP 200; o resultado real vem no "responseCode" do corpo
    expect(corpo.responseCode).toBe(200);
    expect(corpo.message).toBe('Account deleted!');

    usuarioCriado = undefined;
  });

  test('deve cadastrar novo usuário com dados dinâmicos', async ({ page }) => {
    const usuario = gerarUsuario();

    await iniciarCadastro(page, usuario);
    await concluirCadastro(page, usuario);
    usuarioCriado = usuario; // marca para exclusão no afterEach

    await expect(page.getByText('Congratulations! Your new account has been successfully created!')).toBeVisible();
    await page.screenshot({ path: 'screenshots/cadastro/cadastro_concluido.png', fullPage: true });
  });

  test('não deve permitir cadastro com e-mail já existente', async ({ page }) => {
    const usuario = gerarUsuario();

    // Etapa 1: cadastra o usuário e sai da conta
    await iniciarCadastro(page, usuario);
    await concluirCadastro(page, usuario);
    usuarioCriado = usuario; // marca para exclusão no afterEach
    await page.getByRole('link', { name: 'Continue' }).click();
    await page.getByRole('link', { name: 'Logout' }).click();

    // Etapa 2: tenta cadastrar de novo com o MESMO e-mail
    await iniciarCadastro(page, usuario);

    await expect(page.getByText('Email Address already exist!')).toBeVisible();
    await expect(page.getByRole('heading', { name: 'New User Signup!' })).toBeVisible();
    await page.screenshot({ path: 'screenshots/cadastro/email_duplicado.png', fullPage: true });
  });
});