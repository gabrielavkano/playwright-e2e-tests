import { Page, expect } from '@playwright/test';
import { Usuario } from '../helpers/helper-cadastro';

export class CadastroPage {
  constructor(private page: Page) {}

  async abrir() {
    await this.page.goto('/');
    await this.page.getByRole('link', { name: ' Signup / Login' }).click();
    await expect(this.page.getByRole('heading', { name: 'New User Signup!' })).toBeVisible();
  }

  async iniciarCadastro(usuario: Usuario) {
    await this.page.getByRole('textbox', { name: 'Name' }).fill(usuario.nome);
    await this.page.locator('form').filter({ hasText: 'Signup' }).getByPlaceholder('Email Address').fill(usuario.email);
    await this.page.getByRole('button', { name: 'Signup' }).click();
  }

  async concluirCadastro(usuario: Usuario) {
    const p = this.page;
    // Informações da conta
    await p.getByRole('radio', { name: usuario.titulo, exact: true }).check();
    await p.getByRole('textbox', { name: 'Password *' }).fill(usuario.senha);
    await p.locator('#days').selectOption(usuario.nascimento.dia);
    await p.locator('#months').selectOption(usuario.nascimento.mes);
    await p.locator('#years').selectOption(usuario.nascimento.ano);
    await p.getByRole('checkbox', { name: 'Sign up for our newsletter!' }).check();
    await p.getByRole('checkbox', { name: 'Receive special offers from' }).check();
    // Endereço
    await p.getByRole('textbox', { name: 'First name *' }).fill(usuario.primeiroNome);
    await p.getByRole('textbox', { name: 'Last name *' }).fill(usuario.sobrenome);
    await p.getByRole('textbox', { name: 'Company', exact: true }).fill(usuario.empresa);
    await p.getByRole('textbox', { name: 'Address * (Street address, P.' }).fill(usuario.endereco);
    await p.getByRole('textbox', { name: 'Address 2' }).fill(usuario.complemento);
    await p.getByLabel('Country *').selectOption(usuario.pais);
    await p.getByRole('textbox', { name: 'State *' }).fill(usuario.estado);
    await p.locator('#city').fill(usuario.cidade);
    await p.locator('#zipcode').fill(usuario.cep);
    await p.getByRole('textbox', { name: 'Mobile Number *' }).fill(usuario.celular);

    await p.getByRole('button', { name: 'Create Account' }).click();
    await expect(p.getByText('Account Created!')).toBeVisible();
  }

  async continuarELogout() {
    await this.page.getByRole('link', { name: 'Continue' }).click();
    await this.page.getByRole('link', { name: 'Logout' }).click();
  }
}