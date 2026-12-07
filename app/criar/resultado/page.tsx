"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { useWizard } from "@/lib/wizard-context";
import { AjusteCelular } from "@/components/croqui/AjusteCelular";
import { DocumentoCroqui } from "@/components/croqui/DocumentoCroqui";
import { exportarComoPdf } from "@/lib/exportar-pdf";
import { exportarComoImagem } from "@/lib/exportar-imagem";

export default function EtapaResultado() {
  const { estado, salvarAgora, statusSalvamento, mensagemSalvamento } = useWizard();
  const router = useRouter();
  const referenciaDocumento = useRef<HTMLDivElement>(null);
  const [erro, setErro] = useState<string | null>(null);
  const [exportando, setExportando] = useState(false);

  async function baixarPdf() {
    if (!referenciaDocumento.current) return;
    setErro(null);
    setExportando(true);
    try {
      await exportarComoPdf(referenciaDocumento.current, `encomenda-especial-${estado.tipo}.pdf`);
    } catch (erroCapturado) {
      console.error("Falha ao gerar PDF:", erroCapturado);
      const detalhe = erroCapturado instanceof Error ? erroCapturado.message : String(erroCapturado);
      setErro(`Não foi possível gerar o PDF. Tente novamente. (${detalhe})`);
    } finally {
      setExportando(false);
    }
  }

  async function baixarImagem() {
    if (!referenciaDocumento.current) return;
    setErro(null);
    setExportando(true);
    try {
      await exportarComoImagem(referenciaDocumento.current, `encomenda-especial-${estado.tipo}.png`);
    } catch (erroCapturado) {
      console.error("Falha ao gerar imagem:", erroCapturado);
      const detalhe = erroCapturado instanceof Error ? erroCapturado.message : String(erroCapturado);
      setErro(`Não foi possível gerar a imagem. Tente novamente. (${detalhe})`);
    } finally {
      setExportando(false);
    }
  }

  if (!estado.tipo) {
    return (
      <div>
        <p className="mb-4">Nenhuma encomenda em andamento.</p>
        <button
          type="button"
          onClick={() => router.push("/criar/tipo")}
          className="rounded-md border px-5 py-2 dark:border-neutral-700"
        >
          Começar
        </button>
      </div>
    );
  }

  return (
    <div>
      <h1 className="mb-6 text-2xl font-semibold">Encomenda gerada</h1>

      <div className="relative mr-[calc(50%-50vw)] ml-[calc(50%-50vw)] mb-6 w-screen overflow-x-auto px-4">
        <AjusteCelular>
          <div ref={referenciaDocumento} className="mx-auto max-w-[1600px]">
            <DocumentoCroqui estado={estado} />
          </div>
        </AjusteCelular>
      </div>

      {erro && <p className="mb-4 text-sm text-red-700">{erro}</p>}
      {statusSalvamento === "erro" && mensagemSalvamento && (
        <p className="mb-4 text-sm text-red-700">{mensagemSalvamento}</p>
      )}
      {statusSalvamento === "salvo" && <p className="mb-4 text-sm text-green-700 dark:text-green-400">Croqui salvo.</p>}

      <div className="flex flex-wrap gap-3">
        <button
          type="button"
          onClick={() => router.push("/criar/revisao")}
          className="rounded-md bg-blue-600 px-5 py-2 text-white hover:bg-blue-700 dark:bg-blue-600 dark:hover:bg-blue-700"
        >
          ← Voltar para Revisão
        </button>
        <button
          type="button"
          disabled={!estado.pedido.cliente.trim() || statusSalvamento === "salvando"}
          title={estado.pedido.cliente.trim() ? undefined : "Informe o cliente na etapa Pedido para salvar"}
          onClick={() => void salvarAgora()}
          className="rounded-md bg-green-600 px-5 py-2 text-white hover:bg-green-700 disabled:opacity-40 dark:bg-green-600"
        >
          Salvar
        </button>
        <button
          type="button"
          disabled={exportando}
          onClick={baixarPdf}
          className="rounded-md bg-red-700 px-5 py-2 text-white disabled:opacity-40 dark:bg-red-600"
        >
          Baixar PDF
        </button>
        <button
          type="button"
          disabled={exportando}
          onClick={baixarImagem}
          className="rounded-md bg-red-700 px-5 py-2 text-white disabled:opacity-40 dark:bg-red-600"
        >
          Baixar Imagem
        </button>
      </div>
    </div>
  );
}
