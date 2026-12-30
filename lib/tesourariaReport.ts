import { Platform, Linking, Share } from 'react-native';
import * as Print from 'expo-print';
import * as Sharing from 'expo-sharing';
import { CHURCH_INFO, buildWhatsAppUrl } from './churchConfig';
import { supabase } from './supabase';

export type OrigemFechamento = 'cantina' | 'loja' | 'consolidado';

export interface ItemConsolidado {
  nome: string;
  quantidade: number;
  origem: 'Cantina' | 'Lojinha';
}

export interface ResumoFechamento {
  origem: OrigemFechamento;
  tituloRelatorio: string;
  dataHora: string;
  destinoRenda: string;
  responsavel: string;
  observacoes: string;
  qtdPedidosCantina: number;
  qtdEntreguesCantina: number;
  totalCantina: number;
  qtdPedidosLoja: number;
  qtdEntreguesLoja: number;
  totalLoja: number;
  qtdPedidosTotal: number;
  qtdEntreguesTotal: number;
  totalGeral: number;
  totalPix: number;
  totalOutros: number;
  itensAgrupados: ItemConsolidado[];
  pedidosLista: Array<{
    codigo: string;
    cliente: string;
    itens: string;
    pagamento: string;
    status: string;
    total: number;
    origem: 'Cantina' | 'Lojinha';
  }>;
}

function fmtBRL(valor: number): string {
  return `R$ ${Number(valor || 0).toFixed(2).replace('.', ',')}`;
}

function parseItensResumo(
  raw: string,
  origem: 'Cantina' | 'Lojinha',
  mapa: Map<string, ItemConsolidado>
) {
  if (!raw) return;
  const partes = String(raw)
    .split(/[+,•|;\n]/)
    .map((s) => s.trim())
    .filter(Boolean);

  for (const parte of partes) {
    const match = parte.match(/^(\d+)\s*[xX×]\s*(.+)$/);
    const qtd = match ? Math.max(1, parseInt(match[1], 10)) : 1;
    const nome = (match ? match[2] : parte).trim();
    if (!nome) continue;
    const key = `${origem}::${nome.toLowerCase()}`;
    const prev = mapa.get(key);
    if (prev) {
      prev.quantidade += qtd;
    } else {
      mapa.set(key, { nome, quantidade: qtd, origem });
    }
  }
}

export function montarResumoFechamento(params: {
  origem: OrigemFechamento;
  pedidosCantina: any[];
  pedidosLoja: any[];
  destinoRenda?: string;
  responsavel?: string;
  observacoes?: string;
}): ResumoFechamento {
  const { origem, destinoRenda, responsavel, observacoes } = params;
  const cantinaValidos =
    origem === 'loja'
      ? []
      : (params.pedidosCantina || []).filter((p) => p.status !== 'cancelado');
  const lojaValidos =
    origem === 'cantina'
      ? []
      : (params.pedidosLoja || []).filter((p) => p.status !== 'cancelado');

  const mapaItens = new Map<string, ItemConsolidado>();
  const pedidosLista: ResumoFechamento['pedidosLista'] = [];

  let totalCantina = 0;
  let qtdEntreguesCantina = 0;
  let totalLoja = 0;
  let qtdEntreguesLoja = 0;
  let totalPix = 0;
  let totalOutros = 0;

  for (const p of cantinaValidos) {
    const val = Number(p.total || 0);
    totalCantina += val;
    if (p.status === 'entregue') qtdEntreguesCantina += 1;
    const pgto = String(p.forma_pagamento || 'PIX').toUpperCase();
    if (pgto.includes('PIX')) totalPix += val;
    else totalOutros += val;
    parseItensResumo(p.itens_resumo || '', 'Cantina', mapaItens);
    pedidosLista.push({
      codigo: p.codigo_senha || '—',
      cliente: p.nome_cliente || 'Membro',
      itens: p.itens_resumo || 'Combo Cantina',
      pagamento: pgto,
      status: p.status || 'reservado',
      total: val,
      origem: 'Cantina',
    });
  }

  for (const p of lojaValidos) {
    const val = Number(p.total || 0);
    totalLoja += val;
    if (p.status === 'entregue') qtdEntreguesLoja += 1;
    const pgto = String(p.forma_pagamento || 'PIX').toUpperCase();
    if (pgto.includes('PIX')) totalPix += val;
    else totalOutros += val;
    parseItensResumo(p.itens_resumo || '', 'Lojinha', mapaItens);
    pedidosLista.push({
      codigo: p.codigo_pedido || '—',
      cliente: p.nome_cliente || 'Membro',
      itens: p.itens_resumo || 'Item Lojinha/Bazar',
      pagamento: pgto,
      status: p.status || 'reservado',
      total: val,
      origem: 'Lojinha',
    });
  }

  const now = new Date();
  const dataHora = now.toLocaleString('pt-BR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });

  const tituloMap: Record<OrigemFechamento, string> = {
    cantina: 'Fechamento de Caixa — Cantina IBPMCR',
    loja: 'Fechamento de Caixa — Lojinha, EBD & Bazar',
    consolidado: 'Fechamento Consolidado — Cantina + Lojinha/Bazar',
  };

  return {
    origem,
    tituloRelatorio: tituloMap[origem],
    dataHora,
    destinoRenda: destinoRenda?.trim() || 'Obra da Igreja / Departamento Beneficiado',
    responsavel: responsavel?.trim() || 'Equipe IBPMCR',
    observacoes: observacoes?.trim() || '',
    qtdPedidosCantina: cantinaValidos.length,
    qtdEntreguesCantina,
    totalCantina,
    qtdPedidosLoja: lojaValidos.length,
    qtdEntreguesLoja,
    totalLoja,
    qtdPedidosTotal: cantinaValidos.length + lojaValidos.length,
    qtdEntreguesTotal: qtdEntreguesCantina + qtdEntreguesLoja,
    totalGeral: totalCantina + totalLoja,
    totalPix,
    totalOutros,
    itensAgrupados: Array.from(mapaItens.values()).sort((a, b) => b.quantidade - a.quantidade),
    pedidosLista,
  };
}

export function gerarTextoWhatsAppTesouraria(r: ResumoFechamento): string {
  const linhas: string[] = [
    `*${r.tituloRelatorio.toUpperCase()}*`,
    `IBPM Carvalho Ramos • CNPJ ${CHURCH_INFO.cnpj}`,
    `Data/Hora: ${r.dataHora}`,
    `Destino da Renda: *${r.destinoRenda}*`,
    `Responsável: ${r.responsavel}`,
    `--------------------------------`,
  ];

  if (r.origem === 'consolidado') {
    linhas.push(`• Cantina: ${r.qtdPedidosCantina} pedido(s) — *${fmtBRL(r.totalCantina)}*`);
    linhas.push(`• Lojinha & Bazar: ${r.qtdPedidosLoja} pedido(s) — *${fmtBRL(r.totalLoja)}*`);
  } else {
    linhas.push(`• Pedidos registrados: *${r.qtdPedidosTotal}* (${r.qtdEntreguesTotal} entregues)`);
  }

  linhas.push(`• Total via PIX (Bradesco): *${fmtBRL(r.totalPix)}*`);
  if (r.totalOutros > 0) {
    linhas.push(`• Outros / Dinheiro no local: *${fmtBRL(r.totalOutros)}*`);
  }
  linhas.push(`• *TOTAL GERAL ARRECADADO: ${fmtBRL(r.totalGeral)}*`);

  if (r.itensAgrupados.length > 0) {
    linhas.push(`--------------------------------`);
    linhas.push(`*RESUMO POR ITEM VENDIDO:*`);
    for (const item of r.itensAgrupados.slice(0, 20)) {
      linhas.push(`- ${item.quantidade}x ${item.nome}`);
    }
  }

  if (r.observacoes) {
    linhas.push(`--------------------------------`);
    linhas.push(`Obs.: ${r.observacoes}`);
  }

  linhas.push(`--------------------------------`);
  linhas.push(`_Relatório gerado em 1 clique pelo Painel Pastoral IBPMCR v3.8._`);
  return linhas.join('\n');
}

export async function enviarFechamentoWhatsApp(
  r: ResumoFechamento,
  telefoneDestino?: string
): Promise<void> {
  const texto = gerarTextoWhatsAppTesouraria(r);
  const url = buildWhatsAppUrl(telefoneDestino || CHURCH_INFO.whatsappSecretaria, texto);
  try {
    await Linking.openURL(url);
  } catch {
    await Share.share({ message: texto, title: r.tituloRelatorio });
  }
}

function escapeHtml(s: string): string {
  return String(s || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export function gerarHtmlRelatorioPdf(r: ResumoFechamento): string {
  const rowsItens =
    r.itensAgrupados.length === 0
      ? `<tr><td colspan="3" style="text-align:center;color:#6E655D">Nenhum item registrado neste período.</td></tr>`
      : r.itensAgrupados
          .map(
            (it) =>
              `<tr><td>${escapeHtml(it.nome)}</td><td>${escapeHtml(it.origem)}</td><td style="text-align:right;font-weight:700">${it.quantidade}x</td></tr>`
          )
          .join('');

  const rowsPedidos =
    r.pedidosLista.length === 0
      ? `<tr><td colspan="5" style="text-align:center;color:#6E655D">Nenhum pedido listado.</td></tr>`
      : r.pedidosLista
          .map(
            (p) => `<tr>
              <td style="font-family:monospace;font-weight:700">${escapeHtml(p.codigo)}</td>
              <td>${escapeHtml(p.cliente)}</td>
              <td>${escapeHtml(p.itens)}</td>
              <td>${escapeHtml(p.pagamento)} • ${escapeHtml(p.status)}</td>
              <td style="text-align:right;font-weight:700">${fmtBRL(p.total)}</td>
            </tr>`
          )
          .join('');

  return `<!DOCTYPE html>
<html lang="pt-BR">
<head>
<meta charset="UTF-8" />
<title>${escapeHtml(r.tituloRelatorio)}</title>
<style>
  @page { size: A4; margin: 16mm; }
  * { box-sizing: border-box; }
  body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; color: #1B1714; background: #fff; margin: 0; padding: 18px; font-size: 12.5px; line-height: 1.45; }
  .header { background: #14110F; color: #FAF8F5; padding: 20px 24px; border-radius: 12px; display: flex; justify-content: space-between; align-items: center; margin-bottom: 18px; }
  .kicker { font-size: 10px; letter-spacing: 1.8px; color: #E7B86A; text-transform: uppercase; font-weight: 700; }
  h1 { margin: 4px 0 2px; font-size: 20px; color: #fff; }
  .meta { font-size: 11.5px; color: rgba(250,248,245,0.8); }
  .badge { background: #A91D1D; color: #fff; padding: 6px 12px; border-radius: 8px; font-weight: 700; font-size: 12px; text-align: right; }
  .kpis { display: grid; grid-template-columns: repeat(4, 1fr); gap: 10px; margin-bottom: 18px; }
  .kpi { border: 1px solid #E5DDD1; border-radius: 10px; padding: 12px; background: #FAF8F5; }
  .kpi-lbl { font-size: 10px; text-transform: uppercase; color: #6E655D; font-weight: 700; letter-spacing: 0.6px; }
  .kpi-val { font-size: 18px; font-weight: 800; color: #14110F; margin-top: 3px; }
  .kpi-val.red { color: #A91D1D; }
  .kpi-val.green { color: #15803D; }
  h2 { font-size: 14px; text-transform: uppercase; letter-spacing: 0.8px; color: #A91D1D; border-bottom: 1px solid #E5DDD1; padding-bottom: 5px; margin: 18px 0 10px; }
  table { width: 100%; border-collapse: collapse; margin-bottom: 12px; }
  th, td { border-bottom: 1px solid #ECE5DB; padding: 7px 8px; text-align: left; font-size: 11.5px; }
  th { background: #F5EFE6; font-size: 10.5px; text-transform: uppercase; color: #554D46; }
  .info-bar { background: #F7F2ED; border: 1px solid #E5DDD1; border-radius: 10px; padding: 10px 14px; margin-bottom: 14px; display: flex; justify-content: space-between; flex-wrap: wrap; gap: 8px; }
  .sigs { display: grid; grid-template-columns: 1fr 1fr; gap: 36px; margin-top: 34px; }
  .sig-line { border-top: 1px solid #554D46; padding-top: 6px; text-align: center; font-size: 11px; color: #554D46; }
  .footer { margin-top: 22px; text-align: center; font-size: 10px; color: #8A8076; }
</style>
</head>
<body>
  <div class="header">
    <div>
      <div class="kicker">IGREJA BATISTA PENTECOSTAL MUNDIAL • PRESTAÇÃO DE CONTAS</div>
      <h1>${escapeHtml(r.tituloRelatorio)}</h1>
      <div class="meta">${escapeHtml(CHURCH_INFO.nomeCompleto)} • CNPJ ${escapeHtml(CHURCH_INFO.cnpj)}</div>
    </div>
    <div class="badge">${escapeHtml(r.dataHora)}</div>
  </div>

  <div class="info-bar">
    <div><strong>Destino da Renda:</strong> ${escapeHtml(r.destinoRenda)}</div>
    <div><strong>Responsável:</strong> ${escapeHtml(r.responsavel)}</div>
    <div><strong>Conta Oficial:</strong> PIX ${escapeHtml(CHURCH_INFO.pix.chaveExibicao)} (${escapeHtml(CHURCH_INFO.pix.banco)})</div>
  </div>

  <div class="kpis">
    <div class="kpi"><div class="kpi-lbl">Total Arrecadado</div><div class="kpi-val green">${fmtBRL(r.totalGeral)}</div></div>
    <div class="kpi"><div class="kpi-lbl">Recebido via PIX</div><div class="kpi-val">${fmtBRL(r.totalPix)}</div></div>
    <div class="kpi"><div class="kpi-lbl">Pedidos Válidos</div><div class="kpi-val red">${r.qtdPedidosTotal}</div></div>
    <div class="kpi"><div class="kpi-lbl">Entregues</div><div class="kpi-val">${r.qtdEntreguesTotal}</div></div>
  </div>

  <h2>Resumo por Item Vendido</h2>
  <table>
    <thead><tr><th>Item / Combo</th><th>Origem</th><th style="text-align:right">Qtd.</th></tr></thead>
    <tbody>${rowsItens}</tbody>
  </table>

  <h2>Detalhamento dos Pedidos (${r.pedidosLista.length})</h2>
  <table>
    <thead><tr><th>Senha / Cód.</th><th>Membro / Cliente</th><th>Itens</th><th>Pagamento / Status</th><th style="text-align:right">Valor</th></tr></thead>
    <tbody>${rowsPedidos}</tbody>
  </table>

  ${r.observacoes ? `<div class="info-bar"><strong>Observações:</strong> ${escapeHtml(r.observacoes)}</div>` : ''}

  <div class="sigs">
    <div class="sig-line"><strong>${escapeHtml(r.responsavel)}</strong><br/>Responsável Cantina / Lojinha</div>
    <div class="sig-line"><strong>Tesouraria / Pastorado</strong><br/>IBPM Carvalho Ramos</div>
  </div>

  <div class="footer">Documento oficial de conferência interna gerado pelo Painel Pastoral IBPMCR v3.8 • ${escapeHtml(CHURCH_INFO.endereco)}</div>
</body>
</html>`;
}

export async function exportarPdfFechamento(
  r: ResumoFechamento
): Promise<{ ok: boolean; message: string }> {
  const html = gerarHtmlRelatorioPdf(r);

  if (Platform.OS === 'web') {
    if (typeof window === 'undefined') {
      return { ok: false, message: 'Impressão disponível apenas no navegador ou app.' };
    }
    try {
      const win = window.open('', '_blank', 'width=920,height=780');
      if (win) {
        win.document.open();
        win.document.write(html);
        win.document.close();
        win.focus();
        setTimeout(() => {
          try {
            win.print();
          } catch {
            // user closed window
          }
        }, 350);
        return { ok: true, message: 'Relatório PDF aberto! Escolha "Salvar como PDF" ou imprima.' };
      }
      // Fallback via hidden iframe if popup blocked
      const iframe = document.createElement('iframe');
      iframe.style.position = 'fixed';
      iframe.style.right = '0';
      iframe.style.bottom = '0';
      iframe.style.width = '0';
      iframe.style.height = '0';
      iframe.style.border = '0';
      document.body.appendChild(iframe);
      iframe.contentDocument?.open();
      iframe.contentDocument?.write(html);
      iframe.contentDocument?.close();
      setTimeout(() => {
        iframe.contentWindow?.focus();
        iframe.contentWindow?.print();
        setTimeout(() => iframe.remove(), 2000);
      }, 300);
      return { ok: true, message: 'Diálogo de impressão / Salvar como PDF aberto!' };
    } catch (e: any) {
      return { ok: false, message: `Não foi possível abrir o PDF: ${e?.message || 'erro'}` };
    }
  }

  // Android / iOS Native: gera arquivo PDF real via expo-print + abre compartilhamento nativo (WhatsApp/Drive/Email)
  try {
    const { uri } = await Print.printToFileAsync({ html, base64: false });
    const canShare = await Sharing.isAvailableAsync();
    if (canShare) {
      await Sharing.shareAsync(uri, {
        mimeType: 'application/pdf',
        UTI: 'com.adobe.pdf',
        dialogTitle: r.tituloRelatorio,
      });
      return { ok: true, message: 'PDF gerado! Escolha WhatsApp ou e-mail para enviar ao Tesoureiro.' };
    }
    await Print.printAsync({ uri });
    return { ok: true, message: 'PDF enviado para a fila de impressão do aparelho!' };
  } catch (e: any) {
    return { ok: false, message: `Erro ao gerar PDF: ${e?.message || 'tente novamente'}` };
  }
}

export async function registrarFechamentoSupabase(
  r: ResumoFechamento
): Promise<{ ok: boolean; error?: string }> {
  const { error } = await supabase.from('fechamentos_caixa').insert({
    origem: r.origem,
    data_referencia: r.dataHora,
    destino_renda: r.destinoRenda,
    qtd_pedidos: r.qtdPedidosTotal,
    qtd_entregues: r.qtdEntreguesTotal,
    total_valor: Number(r.totalGeral.toFixed(2)),
    resumo_itens: r.itensAgrupados,
    responsavel: r.responsavel,
    observacoes: r.observacoes || null,
  });
  if (error) {
    return { ok: false, error: error.message };
  }
  return { ok: true };
}
