import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import PaginaLogin from "./page";

const assign = vi.fn();

const fetchMock = vi.fn();
beforeEach(() => {
  assign.mockClear();
  vi.stubGlobal("location", { assign });
  fetchMock.mockReset();
  vi.stubGlobal("fetch", fetchMock);
});

async function preencherEEnviar() {
  const user = userEvent.setup();
  render(<PaginaLogin />);
  await user.type(screen.getByLabelText("Usuário"), "ana");
  await user.type(screen.getByLabelText("Senha"), "senha-da-ana");
  await user.click(screen.getByRole("button", { name: "Entrar" }));
}

describe("Página de login", () => {
  // Navegação completa, não router.push: o Next guarda o redirecionamento para /login que pré-carregou sem sessão.
  it("envia usuário e senha e vai para o assistente recarregando a página", async () => {
    fetchMock.mockResolvedValue({ ok: true, status: 200, json: async () => ({}) });
    await preencherEEnviar();
    expect(fetchMock).toHaveBeenCalledWith(
      "/api/login",
      expect.objectContaining({ method: "POST", body: JSON.stringify({ usuario: "ana", senha: "senha-da-ana" }) })
    );
    expect(assign).toHaveBeenCalledWith("/criar/tipo");
  });

  it("mostra a mensagem do servidor quando as credenciais estão erradas e não navega", async () => {
    fetchMock.mockResolvedValue({ ok: false, status: 401, json: async () => ({ erro: "Usuário ou senha inválidos" }) });
    await preencherEEnviar();
    expect(await screen.findByText("Usuário ou senha inválidos")).toBeInTheDocument();
    expect(assign).not.toHaveBeenCalled();
  });

  it("mostra o aviso de muitas tentativas (429)", async () => {
    fetchMock.mockResolvedValue({ ok: false, status: 429, json: async () => ({ erro: "Muitas tentativas. Aguarde." }) });
    await preencherEEnviar();
    expect(await screen.findByText(/Muitas tentativas/)).toBeInTheDocument();
  });

  it("falha de rede mostra erro genérico", async () => {
    fetchMock.mockRejectedValue(new Error("offline"));
    await preencherEEnviar();
    expect(await screen.findByText(/Não foi possível entrar/)).toBeInTheDocument();
  });
});
