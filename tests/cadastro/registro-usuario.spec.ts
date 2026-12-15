import { test, expect } from '@playwright/test';
import { gerarUsuario, Usuario } from '../helpers/helper-cadastro';
import { CadastroPage } from '../pages/cadastro-page';

test.describe('Cadastro de usuário @cadastro', () => {
  // Guarda o usuário criado no teste atual, para o afterEach saber quem excluir
  let usuarioCriado: Usuario | undefined;
  let cadastro: CadastroPage;

  // Roda antes de CADA teste deste describe
  test.beforeEach(async ({ page }) => {
    // Bloqueia anúncios do site, que costumam atrapalhar os cliques
    await page.route(/(googlesyndication|doubleclick|googleadservices|adservice)/, (route) => route.abort());

    cadastro = new CadastroPage(page);
    await cadastro.abrir();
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

    await cadastro.iniciarCadastro(usuario);
    await cadastro.concluirCadastro(usuario);
    usuarioCriado = usuario; // marca para exclusão no afterEach

    await expect(page.getByText('Congratulations! Your new account has been successfully created!')).toBeVisible();
    await page.screenshot({ path: 'screenshots/cadastro/cadastro_concluido.png', fullPage: true });
  });

  test('não deve permitir cadastro com e-mail já existente', async ({ page }) => {
    const usuario = gerarUsuario();

    // Etapa 1: cadastra o usuário e sai da conta
    await cadastro.iniciarCadastro(usuario);
    await cadastro.concluirCadastro(usuario);
    usuarioCriado = usuario; // marca para exclusão no afterEach
    await cadastro.continuarELogout();

    // Etapa 2: tenta cadastrar de novo com o MESMO e-mail
    await cadastro.iniciarCadastro(usuario);

    await expect(page.getByText('Email Address already exist!')).toBeVisible();
    await expect(page.getByRole('heading', { name: 'New User Signup!' })).toBeVisible();
    await page.screenshot({ path: 'screenshots/cadastro/email_duplicado.png', fullPage: true });
  });
});