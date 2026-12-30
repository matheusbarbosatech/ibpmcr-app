import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, Platform, StyleSheet } from 'react-native';
import { WebView } from 'react-native-webview';
import { supabase } from '../lib/supabase';
import { AppIcon, ScreenContainer, Card, Badge, Button, AppModal } from '../components/ui';
import { UnderlineTabs } from '../components/ui/UnderlineTabs';
import { YouTubeEmbedPlayer } from '../components/ui/YouTubeEmbedPlayer';
import { colors, spacing, radius, fonts } from '../theme/tokens';

type LouvorViewTab = 'letra' | 'repertorio';
type LouvorCat = 'Todos' | 'Harpa Cristã' | 'Cultos 2026' | 'Adoração' | 'Celebração';

export interface LouvorItem {
  id: string;
  titulo: string;
  artista: string;
  videoId: string;
  categoria: Exclude<LouvorCat, 'Todos'>;
  tocadaEm2026?: string;
  versiculo?: string;
  integral?: boolean;
  origem?: 'harpa' | 'igreja' | 'previa';
  secoes: Array<{ rotulo: string; texto: string }>;
}

/**
 * Converte texto livre com cabeçalhos opcionais ([VERSO], [REFRÃO], [PONTE], ESTROFE 1:)
 * salvo pelo Ministério de Louvor no /admin em seções estruturadas de leitura limpa.
 */
export function parseLetraCompleta(raw: string): Array<{ rotulo: string; texto: string }> {
  const clean = (raw || '').trim();
  if (!clean) return [];
  const blocks = clean.split(/\n\s*\n/).map((b) => b.trim()).filter(Boolean);
  const result: Array<{ rotulo: string; texto: string }> = [];
  blocks.forEach((blk, idx) => {
    const lines = blk.split('\n').map((l) => l.trim()).filter(Boolean);
    if (lines.length >= 2) {
      const first = lines[0];
      const bracket = first.match(/^\[(.+)\]$/);
      const heading =
        bracket?.[1] ||
        (/^(ESTROFE|VERSO|PRÉ-REFRÃO|PRE-REFRAO|REFRÃO|REFRAO|PONTE|CORO|FINAL|DECLARAÇÃO)/i.test(
          first
        ) && first.length <= 36
          ? first.replace(/:$/, '')
          : null);
      if (heading) {
        result.push({ rotulo: heading.toUpperCase(), texto: lines.slice(1).join('\n') });
        return;
      }
    }
    result.push({
      rotulo: blocks.length === 1 ? 'LETRA' : `PARTE ${idx + 1}`,
      texto: lines.join('\n'),
    });
  });
  return result;
}

/**
 * 1) 8 Hinos Clássicos da Harpa Cristã (Domínio Público — 100% INTEGRAIS, todas as estrofes e refrões!)
 * 2) Repertório REAL minerado das 84 transcrições dos cultos de 2026 da IBPMCR
 *    (com suporte a sincronização ao vivo da letra integral cadastrada pelo Ministério de Louvor no /admin
 *    + Leitor In-App sem sair do aplicativo, 100% compatível com Apple Guideline 5.2 / Google Play!)
 */
const REPERTORIO_BASE: LouvorItem[] = [
  // ===================== HARPA CRISTÃ — 100% INTEGRAL =====================
  {
    id: 'h-39',
    titulo: 'Alvo Mais Que a Neve (Harpa 39)',
    artista: 'Harpa Cristã • Santa Ceia IBPMCR',
    videoId: '3wVaDeVWI5k',
    categoria: 'Harpa Cristã',
    tocadaEm2026: 'Santa Ceia 2026',
    versiculo: 'Salmos 51:7',
    integral: true,
    origem: 'harpa',
    secoes: [
      {
        rotulo: 'ESTROFE 1',
        texto:
          'Bendito seja o Cordeiro\nQue na cruz por nós padeceu!\nBendito seja o Seu sangue,\nQue por nós ali Ele verteu!\nEis nesse sangue lavados,\nCom roupas que tão alvas são,\nOs pecadores remidos,\nQue perante Seu Deus já estão!',
      },
      {
        rotulo: 'REFRÃO',
        texto:
          'Alvo mais que a neve!\nAlvo mais que a neve!\nSim, nesse sangue lavado,\nMais alvo que a neve serei!',
      },
      {
        rotulo: 'ESTROFE 2',
        texto:
          'Quão espinhosa a coroa\nQue Jesus por nós suportou!\nOh! Quão profundas as chagas\nQue nos provam quanto Ele amou!\nEis nessas chagas pureza\nPara o maior pecador!\nPois que mais alvo que a neve\nO Teu sangue nos torna, Senhor!',
      },
      {
        rotulo: 'ESTROFE 3',
        texto:
          'Se nós a Ti confessarmos,\nE seguirmos na Tua luz,\nTu não somente perdoas,\nPurificas também, ó Jesus!\nSim, e de todo pecado!\nQue maravilha de amor!\nPois que mais alvo que a neve\nO Teu sangue nos torna, Senhor!',
      },
      {
        rotulo: 'REFRÃO FINAL',
        texto:
          'Alvo mais que a neve!\nAlvo mais que a neve!\nSim, nesse sangue lavado,\nMais alvo que a neve serei!',
      },
    ],
  },
  {
    id: 'h-545',
    titulo: 'Porque Ele Vive (Harpa 545)',
    artista: 'Harpa Cristã • Clássico da Igreja',
    videoId: 'tVx6KHWz0HU',
    categoria: 'Harpa Cristã',
    tocadaEm2026: 'Domingos 2026',
    versiculo: 'João 14:19',
    integral: true,
    origem: 'harpa',
    secoes: [
      {
        rotulo: 'ESTROFE 1',
        texto:
          'Deus enviou Seu Filho amado\nPara morrer no meu lugar;\nNa cruz pagou por meus pecados,\nMas o sepulcro vazio está, porque Ele vive!',
      },
      {
        rotulo: 'REFRÃO',
        texto:
          'Porque Ele vive, posso crer no amanhã;\nPorque Ele vive, temor não há.\nMas eu bem sei, eu sei, que a minha vida\nEstá nas mãos de meu Jesus, que vivo está!',
      },
      {
        rotulo: 'ESTROFE 2',
        texto:
          'Como é tão doce ter um filho,\nSentir o amor e a emoção;\nMas mais ainda é a certeza\nDe que esse filho enfrentará o amanhã, porque Ele vive!',
      },
      {
        rotulo: 'ESTROFE 3',
        texto:
          'E quando enfim chegar a hora\nEm que a morte enfrentarei,\nSem medo, então, terei vitória;\nVerei na glória o meu Jesus, que vivo está!',
      },
      {
        rotulo: 'REFRÃO FINAL',
        texto:
          'Porque Ele vive, posso crer no amanhã;\nPorque Ele vive, temor não há.\nMas eu bem sei, eu sei, que a minha vida\nEstá nas mãos de meu Jesus, que vivo está!',
      },
    ],
  },
  {
    id: 'h-526',
    titulo: 'Grandioso És Tu (Harpa 526)',
    artista: 'Harpa Cristã • Adoração Clássica',
    videoId: 'q_krGry3yFE',
    categoria: 'Harpa Cristã',
    tocadaEm2026: 'Domingos 2026',
    versiculo: 'Salmos 145:3',
    integral: true,
    origem: 'harpa',
    secoes: [
      {
        rotulo: 'ESTROFE 1',
        texto:
          'Senhor meu Deus, quando eu maravilhado\nFico a pensar nas obras de Tuas mãos,\nNo céu azul de estrelas pontilhado,\nO Teu poder mostrando a criação.',
      },
      {
        rotulo: 'REFRÃO',
        texto:
          'Então minha alma canta a Ti, Senhor:\nGrandioso és Tu! Grandioso és Tu!\nEntão minha alma canta a Ti, Senhor:\nGrandioso és Tu! Grandioso és Tu!',
      },
      {
        rotulo: 'ESTROFE 2',
        texto:
          'Quando a vagar nas matas e florestas,\nO passaredo alegre ouço a cantar;\nOlhando os montes, vales e campinas,\nEm tudo vejo o Teu poder sem par.',
      },
      {
        rotulo: 'ESTROFE 3',
        texto:
          'Quando eu medito em Teu amor tão grande,\nTeu Filho dando ao mundo pra salvar;\nNa cruz vertendo o Seu precioso sangue,\nMinh’alma pode assim purificar.',
      },
      {
        rotulo: 'ESTROFE 4',
        texto:
          'Quando afinal, em resplendor e glória,\nJesus abrir as portas da mansão,\nEu hei de estar de joelhos entre os santos,\nNa mais humilde e terna adoração!',
      },
      {
        rotulo: 'REFRÃO FINAL',
        texto:
          'Então minha alma canta a Ti, Senhor:\nGrandioso és Tu! Grandioso és Tu!\nEntão minha alma canta a Ti, Senhor:\nGrandioso és Tu! Grandioso és Tu!',
      },
    ],
  },
  {
    id: 'h-291',
    titulo: 'Rude Cruz (Harpa 291)',
    artista: 'Harpa Cristã • Santa Ceia',
    videoId: '71mhH3O3RJQ',
    categoria: 'Harpa Cristã',
    tocadaEm2026: 'Santa Ceia 2026',
    versiculo: 'Gálatas 6:14',
    integral: true,
    origem: 'harpa',
    secoes: [
      {
        rotulo: 'ESTROFE 1',
        texto:
          'Rude cruz se erigiu, dela o dia fugiu,\nComo emblema de vergonha e dor;\nMas contemplo esta cruz, porque nela Jesus\nDeu a vida por mim, pecador.',
      },
      {
        rotulo: 'REFRÃO',
        texto:
          'Sim, eu amo a mensagem da cruz,\nTé morrer eu a vou proclamar;\nLevarei eu também minha cruz,\nTé por uma coroa trocar!',
      },
      {
        rotulo: 'ESTROFE 2',
        texto:
          'Desde a glória dos céus, o Cordeiro de Deus\nAo Calvário humilhante baixou;\nEssa cruz tem pra mim atrativos sem fim,\nPorque nela Jesus me salvou.',
      },
      {
        rotulo: 'ESTROFE 3',
        texto:
          'Nesta cruz padeceu e por mim já morreu\nMeu Jesus, para dar-me o perdão;\nE eu me alegro na cruz, dela vem graça e luz\nPara minha santificação.',
      },
      {
        rotulo: 'ESTROFE 4',
        texto:
          'Eu aqui com Jesus, a vergonha da cruz\nQuero sempre levar e sofrer;\nCristo vem me buscar, e com Ele, no lar,\nUma parte da glória hei de ter.',
      },
    ],
  },
  {
    id: 'h-525',
    titulo: 'Vencendo Vem Jesus (Harpa 525)',
    artista: 'Harpa Cristã • Celebração & Vitória',
    videoId: 'm-9w6x4n6l8',
    categoria: 'Harpa Cristã',
    versiculo: 'Apocalipse 19:16',
    integral: true,
    origem: 'harpa',
    secoes: [
      {
        rotulo: 'ESTROFE 1',
        texto:
          'Já refulge a glória eterna de Jesus, o Rei dos reis!\nBreve os reinos deste mundo seguirão as Suas leis!\nOs sinais da Sua vinda mais se mostram cada vez.\nVencendo vem Jesus!',
      },
      {
        rotulo: 'REFRÃO',
        texto:
          'Glória, glória! Aleluia!\nGlória, glória! Aleluia!\nGlória, glória! Aleluia!\nVencendo vem Jesus!',
      },
      {
        rotulo: 'ESTROFE 2',
        texto:
          'O clarim que chama os crentes à batalha já soou;\nCristo, à frente do Seu povo, multidões já conquistou.\nO inimigo, em retirada, seu furor já demonstrou.\nVencendo vem Jesus!',
      },
      {
        rotulo: 'ESTROFE 3',
        texto:
          'Eis que em glória refulgente sobre as nuvens descerá,\nE as nações e os reis da terra com poder governará.\nSim, em paz e santidade toda a terra regerá.\nVencendo vem Jesus!',
      },
      {
        rotulo: 'ESTROFE 4',
        texto:
          'E por fim, entronizado, as nações há de julgar;\nTodos, grandes e pequenos, o Juiz hão de encarar;\nE os remidos, triunfantes, lá no céu irão cantar:\nVenceu o Rei Jesus!',
      },
    ],
  },
  {
    id: 'h-107',
    titulo: 'Firme nas Promessas (Harpa 107)',
    artista: 'Harpa Cristã • Fé & Aliança',
    videoId: 'S5q2y_mP25g',
    categoria: 'Harpa Cristã',
    versiculo: '2 Pedro 1:4',
    integral: true,
    origem: 'harpa',
    secoes: [
      {
        rotulo: 'ESTROFE 1',
        texto:
          'Firme nas promessas do meu Salvador,\nCantarei louvores ao meu Criador;\nFico, pelos séculos do Seu amor,\nFirme nas promessas de Jesus!',
      },
      {
        rotulo: 'REFRÃO',
        texto:
          'Firme, firme, firme nas promessas de Jesus, meu Mestre!\nFirme, firme, sim, firme nas promessas de Jesus!',
      },
      {
        rotulo: 'ESTROFE 2',
        texto:
          'Firme nas promessas não irei falhar,\nVindo as tempestades a me consternar;\nPelo Verbo eterno eu hei de trabalhar,\nFirme nas promessas de Jesus!',
      },
      {
        rotulo: 'ESTROFE 3',
        texto:
          'Firme nas promessas sempre vejo assim\nPurificação no sangue para mim;\nPlena liberdade gozarei, sem fim,\nFirme nas promessas de Jesus!',
      },
      {
        rotulo: 'ESTROFE 4',
        texto:
          'Firme nas promessas do Senhor Jesus,\nEm amor ligado com a Sua cruz,\nCada dia mais alegre ando na luz,\nFirme nas promessas de Jesus!',
      },
    ],
  },
  {
    id: 'h-581',
    titulo: 'Castelo Forte (Harpa 581)',
    artista: 'Harpa Cristã • Reforma & Confiança',
    videoId: 'c3N56S4c2_0',
    categoria: 'Harpa Cristã',
    versiculo: 'Salmos 46:1',
    integral: true,
    origem: 'harpa',
    secoes: [
      {
        rotulo: 'ESTROFE 1',
        texto:
          'Castelo forte é nosso Deus,\nEspada e bom escudo;\nCom Seu poder defende os Seus\nEm todo transe agudo.\nCom fúria pertinaz\nPersegue Satanás,\nCom ânimo cruel;\nAstuto e mui rebel,\nIgual não há na terra.',
      },
      {
        rotulo: 'ESTROFE 2',
        texto:
          'A força do homem nada faz,\nSozinho está perdido;\nMas nosso Deus socorro traz\nEm Seu Filho escolhido.\nSabeis quem é Jesus?\nO que venceu na cruz,\nSenhor dos altos céus,\nE, sendo o próprio Deus,\nTriunfa na batalha!',
      },
      {
        rotulo: 'ESTROFE 3',
        texto:
          'Se nos quisessem devorar\nDemônios não contados,\nNão nos podiam assustar,\nNem somos derrotados.\nO grande acusador\nDos servos do Senhor\nJá condenado está;\nVencido cairá\nPor uma só palavra!',
      },
      {
        rotulo: 'ESTROFE 4',
        texto:
          'Sim, que a Palavra ficará,\nSabemos com certeza,\nE nada nos assustará\nCom Cristo por defesa.\nSe temos de perder\nOs filhos, bens, mulher,\nEmbora a vida vá,\nPor nós Jesus está,\nE dar-nos-á Seu Reino!',
      },
    ],
  },
  {
    id: 'h-187',
    titulo: 'Mais Perto Quero Estar (Harpa 187)',
    artista: 'Harpa Cristã • Consagração',
    videoId: 'eC6l5g43kU8',
    categoria: 'Harpa Cristã',
    versiculo: 'Tiago 4:8',
    integral: true,
    origem: 'harpa',
    secoes: [
      {
        rotulo: 'ESTROFE 1',
        texto:
          'Mais perto quero estar, meu Deus, de Ti!\nInda que seja a dor que me una a Ti!\nSempre hei de suplicar:\nMais perto quero estar,\nMais perto quero estar, meu Deus, de Ti!',
      },
      {
        rotulo: 'ESTROFE 2',
        texto:
          'Andando triste aqui, na solidão,\nPaz e descanso a mim Teus braços dão;\nNas trevas vou sonhar:\nMais perto quero estar,\nMais perto quero estar, meu Deus, de Ti!',
      },
      {
        rotulo: 'ESTROFE 3',
        texto:
          'Minh’alma cantará a Ti, Senhor!\nE em Betel alçará padrão de amor.\nEu sempre hei de rogar:\nMais perto quero estar,\nMais perto quero estar, meu Deus, de Ti!',
      },
      {
        rotulo: 'ESTROFE 4',
        texto:
          'E quando Cristo, enfim, me vier chamar,\nNos céus, com serafins, irei morar;\nEntão me alegrarei,\nPerto de Ti, meu Rei,\nPerto de Ti, meu Rei, meu Deus, meu Pai!',
      },
    ],
  },

  // ===================== REPERTÓRIO CONTEMPORÂNEO 2026 (IBPMCR) =====================
  {
    id: 'real-1',
    titulo: 'Tua Presença Vale Mais',
    artista: 'Os Bravos / Mateus Brito • IBPMCR 2026',
    videoId: 'PWr-EqPhPL8',
    categoria: 'Cultos 2026',
    tocadaEm2026: 'Tocada 10x em 2026',
    versiculo: 'Salmos 84:10',
    origem: 'previa',
    secoes: [
      {
        rotulo: 'TRECHO PRINCIPAL',
        texto:
          'Tua presença vale mais que a própria vida\nTua presença é o meu tesouro, meu refúgio\nNão há nada neste mundo que eu deseje mais\nDo que permanecer em Tua presença, Senhor',
      },
    ],
  },
  {
    id: 'real-2',
    titulo: 'Te Agradeço',
    artista: 'Diante do Trono • IBPMCR 2026',
    videoId: '8gKsfcIvnt0',
    categoria: 'Cultos 2026',
    tocadaEm2026: 'Tocada 10x em 2026',
    versiculo: '1 Tessalonicenses 5:18',
    origem: 'previa',
    secoes: [
      {
        rotulo: 'TRECHO PRINCIPAL',
        texto:
          'Por tudo o que tens feito, por tudo o que vais fazer\nPor Tuas promessas e tudo o que és\nTe agradeço, meu Senhor!',
      },
    ],
  },
  {
    id: 'real-3',
    titulo: 'Maranata',
    artista: 'Ministério Avivah • Lema da IBPMCR',
    videoId: 'iS6GXPbhCwU',
    categoria: 'Cultos 2026',
    tocadaEm2026: 'Tocada 7x em 2026',
    versiculo: 'Apocalipse 22:20',
    origem: 'previa',
    secoes: [
      {
        rotulo: 'TRECHO PRINCIPAL',
        texto:
          'Tu és a minha luz, a minha salvação\nE a Ti me renderei...\nMaranata! Ora vem, Senhor Jesus!',
      },
    ],
  },
  {
    id: 'real-4',
    titulo: 'Estações (Ao Vivo na IBPMCR)',
    artista: 'Larissa Liz • Gravação Oficial @ibpmcr',
    videoId: 'kerl3BaazWs',
    categoria: 'Cultos 2026',
    tocadaEm2026: 'Vídeo oficial @ibpmcr',
    versiculo: 'Eclesiastes 3:1',
    origem: 'previa',
    secoes: [
      {
        rotulo: 'TRECHO PRINCIPAL',
        texto:
          'Em cada estação da minha caminhada\nA Tua fidelidade nunca falha\nEu confio no Senhor das estações!',
      },
    ],
  },
  {
    id: 'real-5',
    titulo: 'Me Atraiu',
    artista: 'Gabriela Rocha • IBPMCR 2026',
    videoId: 'Z6cONvRUFZQ',
    categoria: 'Adoração',
    tocadaEm2026: 'Tocada 6x em 2026',
    versiculo: 'Êxodo 3:3',
    origem: 'previa',
    secoes: [
      {
        rotulo: 'TRECHO PRINCIPAL',
        texto:
          'A Sua presença me atraiu\nTiro as sandálias dos meus pés\nPois este lugar é santo, Senhor!',
      },
    ],
  },
  {
    id: 'real-6',
    titulo: 'Pode Morar Aqui',
    artista: 'Theo Rubia • IBPMCR 2026',
    videoId: 'n0fDvJAyrQ8',
    categoria: 'Adoração',
    tocadaEm2026: 'Tocada 4x em 2026',
    versiculo: '1 Coríntios 3:16',
    origem: 'previa',
    secoes: [
      {
        rotulo: 'TRECHO PRINCIPAL',
        texto:
          'Pode morar aqui, o meu coração é o Teu altar\nPode morar aqui, Espírito Santo!',
      },
    ],
  },
  {
    id: 'real-7',
    titulo: 'Os Meus Olhos em Ti (Eu Só Quero Tua Presença)',
    artista: 'Theo Rubia • IBPMCR 2026',
    videoId: '56Y3X6e11Ss',
    categoria: 'Adoração',
    tocadaEm2026: 'Domingos de 2026',
    versiculo: 'Salmos 63:1',
    origem: 'previa',
    secoes: [
      {
        rotulo: 'TRECHO PRINCIPAL',
        texto:
          'Os meus olhos estão em Ti\nNada mais me satisfaz\nEu só quero a Tua presença, Jesus!',
      },
    ],
  },
  {
    id: 'real-8',
    titulo: 'Deus de Promessas',
    artista: 'Davi Sacer • IBPMCR 2026',
    videoId: 'meiqsELWxNs',
    categoria: 'Celebração',
    tocadaEm2026: 'Tocada 4x em 2026',
    versiculo: 'Números 23:19',
    origem: 'previa',
    secoes: [
      {
        rotulo: 'TRECHO PRINCIPAL',
        texto:
          'És Deus de perto e não de longe\nNunca mudaste, Tu és fiel!\nDeus de aliança, Deus de promessas!',
      },
    ],
  },
  {
    id: 'real-9',
    titulo: 'Hino da Vitória',
    artista: 'Cassiane • Quarta Profética 2026',
    videoId: 'cWA81k-7kp0',
    categoria: 'Celebração',
    tocadaEm2026: 'Tocada 4x em 2026',
    versiculo: 'Êxodo 14:21',
    origem: 'previa',
    secoes: [
      {
        rotulo: 'TRECHO PRINCIPAL',
        texto:
          'Só Ele tem todo o poder na terra e no céu\nQuando Ele abre a porta, ninguém pode fechar\nCante o hino da vitória, porque Deus está aqui!',
      },
    ],
  },
  {
    id: 'real-10',
    titulo: 'A Ele a Glória',
    artista: 'Diante do Trono • IBPMCR 2026',
    videoId: 'Q_MerFW9qA4',
    categoria: 'Adoração',
    tocadaEm2026: 'Tocada 4x em 2026',
    versiculo: 'Romanos 11:36',
    origem: 'previa',
    secoes: [
      {
        rotulo: 'ESCRITURA CANTADA (ROMANOS 11:36)',
        texto:
          'Alfa, Ômega, Princípio e Fim\nPorque dEle e por Ele, para Ele são todas as coisas\nA Ele a glória para sempre, amém!',
      },
    ],
  },
  {
    id: 'real-11',
    titulo: 'Poderoso Deus',
    artista: 'Antônio Cirilo • IBPMCR 2026',
    videoId: 'X-IYqtdWsF4',
    categoria: 'Adoração',
    tocadaEm2026: 'Tocada 4x em 2026',
    versiculo: 'Apocalipse 5:13',
    origem: 'previa',
    secoes: [
      {
        rotulo: 'TRECHO PRINCIPAL',
        texto:
          'Ao que está assentado no trono e ao Cordeiro\nSeja o louvor, e a honra, e a glória, e o domínio\nPoderoso Deus, minha alma anseia por Ti!',
      },
    ],
  },
  {
    id: 'real-12',
    titulo: 'Bendita Será a Nossa Casa',
    artista: 'Conferência da Família IBPMCR 2026',
    videoId: 'Rxzi3DSBs6Q',
    categoria: 'Cultos 2026',
    tocadaEm2026: 'Conferência da Família',
    versiculo: 'Josué 24:15',
    origem: 'previa',
    secoes: [
      {
        rotulo: 'DECLARAÇÃO DA FAMÍLIA',
        texto:
          'Bendita será a nossa casa\nBenditos serão nossos filhos\nEu e a minha casa serviremos ao Senhor!',
      },
    ],
  },
  {
    id: 'real-13',
    titulo: 'Caminho no Deserto (Way Maker)',
    artista: 'Soraya Moraes / Nívea Soares • IBPMCR 2026',
    videoId: 'xDR4vQtArMo',
    categoria: 'Adoração',
    tocadaEm2026: 'Tocada 3x em 2026',
    versiculo: 'Isaías 43:19',
    origem: 'previa',
    secoes: [
      {
        rotulo: 'TRECHO PRINCIPAL',
        texto:
          'Deus de milagres, Deus de promessas\nCaminho no deserto, luz na escuridão\nMeu Deus, esse é quem Tu és!',
      },
    ],
  },
  {
    id: 'real-14',
    titulo: 'Restitui',
    artista: 'Davi Sacer / Toque no Altar • IBPMCR 2026',
    videoId: 'Om2Ygtz6tZU',
    categoria: 'Celebração',
    tocadaEm2026: 'Tocada 3x em 2026',
    versiculo: 'Joel 2:25',
    origem: 'previa',
    secoes: [
      {
        rotulo: 'TRECHO PRINCIPAL',
        texto:
          'Restitui! Eu quero de volta o que é meu\nSara-me e põe Teu azeite em minha dor!',
      },
    ],
  },
  {
    id: 'real-15',
    titulo: 'Em Teus Braços',
    artista: 'Laura Souguellis • IBPMCR 2026',
    videoId: 'IxpWNuxGmzc',
    categoria: 'Adoração',
    tocadaEm2026: 'Tocada 3x em 2026',
    versiculo: 'Salmos 91:4',
    origem: 'previa',
    secoes: [
      {
        rotulo: 'TRECHO PRINCIPAL',
        texto:
          'Seguro estou nos braços dAquele que nunca me deixou\nSeu amor perfeito sempre esteve repousado em mim!',
      },
    ],
  },
  {
    id: 'real-16',
    titulo: 'Bondade de Deus',
    artista: 'Isaías Saad • IBPMCR 2026',
    videoId: 'mZ9yZYo9Mmk',
    categoria: 'Adoração',
    tocadaEm2026: 'Cultos de 2026',
    versiculo: 'Salmos 23:6',
    origem: 'previa',
    secoes: [
      {
        rotulo: 'TRECHO PRINCIPAL',
        texto:
          'Tua bondade me seguirá, me seguirá, Senhor\nEu cantarei da bondade de Deus!',
      },
    ],
  },
  {
    id: 'real-17',
    titulo: 'Santo Pra Sempre',
    artista: 'Gabriel Guedes / Fernandinho • IBPMCR 2026',
    videoId: 'ijNCc7ICCck',
    categoria: 'Adoração',
    tocadaEm2026: 'Cultos de 2026',
    versiculo: 'Apocalipse 4:8',
    origem: 'previa',
    secoes: [
      {
        rotulo: 'TRECHO PRINCIPAL',
        texto:
          'Os anjos clamam Santo, toda criação diz Santo\nExaltado és, Santo pra sempre!',
      },
    ],
  },
];

const CATEGORIAS: LouvorCat[] = ['Todos', 'Harpa Cristã', 'Cultos 2026', 'Adoração', 'Celebração'];

export default function LouvorScreen() {
  const [viewTab, setViewTab] = useState<LouvorViewTab>('letra');
  const [busca, setBusca] = useState('');
  const [cat, setCat] = useState<LouvorCat>('Todos');
  const [catModalOpen, setCatModalOpen] = useState(false);

  const [repertorio, setRepertorio] = useState<LouvorItem[]>(REPERTORIO_BASE);
  const [ativoId, setAtivoId] = useState(REPERTORIO_BASE[0].id);
  const [fontSize, setFontSize] = useState(17);
  const [modoTelao, setModoTelao] = useState(false);
  const [readerOpen, setReaderOpen] = useState(false);

  // Sincroniza letras completas cadastradas pelo Ministério de Louvor no /admin (Supabase)
  const carregarLouvoresSupabase = useCallback(async () => {
    try {
      const { data, error } = await supabase
        .from('louvores')
        .select('*')
        .eq('ativo', true)
        .order('ordem', { ascending: true })
        .order('criado_em', { ascending: false });

      if (error || !data || data.length === 0) return;

      const daIgreja: LouvorItem[] = data.map((row: any) => ({
        id: `db-${row.id}`,
        titulo: row.titulo,
        artista: row.artista || 'Ministério de Louvor IBPMCR',
        videoId: row.video_id || '',
        categoria: (['Harpa Cristã', 'Cultos 2026', 'Adoração', 'Celebração'].includes(row.categoria)
          ? row.categoria
          : 'Cultos 2026') as Exclude<LouvorCat, 'Todos'>,
        tocadaEm2026: row.tocada_em || 'Repertório Oficial IBPMCR',
        versiculo: row.versiculo || undefined,
        integral: true,
        origem: 'igreja',
        secoes: parseLetraCompleta(row.letra_completa || ''),
      }));

      // Se a equipe cadastrou a letra completa de um louvor que estava só em prévia, substitui pelo completo!
      const titulosDb = new Set(daIgreja.map((x) => x.titulo.trim().toLowerCase()));
      const merged = [
        ...daIgreja,
        ...REPERTORIO_BASE.filter((b) => !titulosDb.has(b.titulo.trim().toLowerCase())),
      ];
      setRepertorio(merged);
    } catch {
      // Mantém acervo local da Harpa integral + repertório 2026
    }
  }, []);

  useEffect(() => {
    carregarLouvoresSupabase();
  }, [carregarLouvoresSupabase]);

  const filtrados = useMemo(() => {
    const q = busca.trim().toLowerCase();
    return repertorio.filter((l) => {
      const okCat = cat === 'Todos' || l.categoria === cat || (cat === 'Cultos 2026' && !!l.tocadaEm2026);
      if (!okCat) return false;
      if (!q) return true;
      return (
        l.titulo.toLowerCase().includes(q) ||
        l.artista.toLowerCase().includes(q) ||
        l.secoes.some((s) => s.texto.toLowerCase().includes(q))
      );
    });
  }, [repertorio, busca, cat]);

  const ativoIndex = Math.max(
    0,
    repertorio.findIndex((l) => l.id === ativoId)
  );
  const ativo = repertorio[ativoIndex] || repertorio[0];

  function irAnterior() {
    const prev = (ativoIndex - 1 + repertorio.length) % repertorio.length;
    setAtivoId(repertorio[prev].id);
  }

  function irProximo() {
    const next = (ativoIndex + 1) % repertorio.length;
    setAtivoId(repertorio[next].id);
  }

  const letrasSearchUrl = `https://www.letras.mus.br/?q=${encodeURIComponent(
    `${ativo.titulo} ${ativo.artista.split('•')[0].trim()}`
  )}`;

  return (
    <View style={styles.root}>
      {/* PADRÃO ÚNICO OPÇÃO A: UNDERLINE TABS COLADA NO TOPO */}
      <UnderlineTabs<LouvorViewTab>
        items={[
          { key: 'letra', label: 'Letra & Player', icon: 'musical-notes-outline' },
          { key: 'repertorio', label: `Repertório (${repertorio.length})`, icon: 'clipboard-outline' },
        ]}
        activeKey={viewTab}
        onChange={setViewTab}
      />

      <ScreenContainer>
        {viewTab === 'letra' ? (
          <>
            {/* PLAYER YOUTUBE EMBUTIDO 100% DENTRO DO APP */}
            {ativo.videoId ? (
              <View style={styles.playerShell}>
                <YouTubeEmbedPlayer videoId={ativo.videoId} title={ativo.titulo} />
              </View>
            ) : null}

            {/* CARTÃO DE LETRA PURA (SEM CIFRAS) COM A-/A+ E MODO TELÃO */}
            <Card style={[styles.lyricsCard, modoTelao && styles.lyricsCardDark]}>
              <View style={styles.metaRow}>
                {ativo.integral ? (
                  <Badge
                    label={`Letra Integral • ${ativo.secoes.length} partes`}
                    tone="green"
                  />
                ) : (
                  <Badge label="Prévia • Direitos Autorais" tone="gold" />
                )}
                {ativo.tocadaEm2026 ? <Badge label={ativo.tocadaEm2026} tone="gold" /> : null}
                {ativo.versiculo ? <Badge label={ativo.versiculo} tone="blue" /> : null}
              </View>

              <Text style={[styles.songTitle, modoTelao && { color: '#FFFDF8' }]}>
                {ativo.titulo}
              </Text>
              <Text style={[styles.songArtist, modoTelao && { color: '#C9C0B5' }]}>
                {ativo.artista}
              </Text>

              {/* CONTROLES DE LEITURA */}
              <View style={styles.controlsBar}>
                <View style={styles.fontControls}>
                  <TouchableOpacity
                    onPress={() => setFontSize((s) => Math.max(14, s - 2))}
                    style={[styles.fontBtn, modoTelao && styles.fontBtnDark]}
                    accessibilityLabel="Diminuir tamanho da letra"
                  >
                    <Text style={[styles.fontBtnText, modoTelao && { color: '#FFF' }]}>A-</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    onPress={() => setFontSize((s) => Math.min(26, s + 2))}
                    style={[styles.fontBtn, modoTelao && styles.fontBtnDark]}
                    accessibilityLabel="Aumentar tamanho da letra"
                  >
                    <Text style={[styles.fontBtnText, modoTelao && { color: '#FFF' }]}>A+</Text>
                  </TouchableOpacity>
                </View>

                <TouchableOpacity
                  onPress={() => setModoTelao((m) => !m)}
                  style={[styles.telaoBtn, modoTelao && styles.telaoBtnActive]}
                >
                  <AppIcon name="moon-outline" size={14} color={modoTelao ? '#171412' : '#FFF'} />
                  <Text style={[styles.telaoBtnText, modoTelao && { color: '#171412' }]}>
                    {modoTelao ? 'Modo Claro' : 'Modo Telão'}
                  </Text>
                </TouchableOpacity>
              </View>

              {/* LETRA PURA E LIMPA (ZERO CIFRAS) */}
              <View style={styles.sectionsWrap}>
                {ativo.secoes.map((sec, idx) => (
                  <View key={idx} style={styles.sectionItem}>
                    <Text style={[styles.sectionLabel, modoTelao && { color: colors.flameGold }]}>
                      {sec.rotulo}
                    </Text>
                    <Text
                      style={[
                        styles.stanza,
                        { fontSize, lineHeight: Math.round(fontSize * 1.62) },
                        modoTelao && { color: '#FAF6F0' },
                      ]}
                    >
                      {sec.texto}
                    </Text>
                  </View>
                ))}
              </View>

              {/* LEITOR COMPLETO IN-APP (SEM SAIR DO APLICATIVO!) PARA MÚSICAS COM COPYRIGHT */}
              {!ativo.integral ? (
                <View style={[styles.copyrightBox, modoTelao && styles.copyrightBoxDark]}>
                  <Text style={[styles.copyrightText, modoTelao && { color: '#D7D0C7' }]}>
                    Por respeito aos direitos autorais nas lojas de apps, exibimos o trecho principal aqui. Você pode abrir a letra oficial dentro do próprio app ou a equipe de Louvor pode cadastrar a letra completa no Painel Pastoral (/admin).
                  </Text>
                  <Button
                    label="Ler Letra Completa (Dentro do App)"
                    icon="book-outline"
                    variant="primary"
                    onPress={() => setReaderOpen(true)}
                  />
                </View>
              ) : null}

              <View style={styles.navRow}>
                <Button label="← Anterior" variant="outline" onPress={irAnterior} style={{ flex: 1 }} />
                <Button label="Próximo →" variant="navy" onPress={irProximo} style={{ flex: 1 }} />
              </View>
            </Card>
          </>
        ) : (
          <>
            {/* BUSCA + DROPDOWN COMPACTO DE CATEGORIA */}
            <View style={styles.searchWrap}>
              <AppIcon name="search" size={17} color={colors.textMuted} />
              <TextInput
                value={busca}
                onChangeText={setBusca}
                placeholder="Buscar hino, louvor, cantor ou trecho..."
                placeholderTextColor={colors.textMuted}
                style={styles.searchInput}
              />
            </View>

            <TouchableOpacity
              onPress={() => setCatModalOpen(true)}
              style={styles.dropdownRow}
              accessibilityRole="button"
            >
              <Text style={styles.dropdownLabel}>Categoria: {cat}</Text>
              <Text style={styles.dropdownCaret}>Alterar ▾</Text>
            </TouchableOpacity>

            <View style={styles.listGroup}>
              {filtrados.map((l, idx) => {
                const sel = l.id === ativo.id;
                return (
                  <TouchableOpacity
                    key={l.id}
                    onPress={() => {
                      setAtivoId(l.id);
                      setViewTab('letra');
                    }}
                    style={[
                      styles.songRow,
                      idx < filtrados.length - 1 && styles.rowDivider,
                      sel && styles.songRowActive,
                    ]}
                  >
                    <View style={[styles.playMini, sel && { backgroundColor: colors.heartRed }]}>
                      <AppIcon name="play-circle" size={18} color={sel ? '#FFF' : colors.heartRed} />
                    </View>
                    <View style={{ flex: 1, gap: 2 }}>
                      <Text style={[styles.songRowTitle, sel && { color: colors.heartRed }]}>
                        {l.titulo}
                      </Text>
                      <Text style={styles.songRowSub} numberOfLines={1}>
                        {l.integral ? 'Integral • ' : ''}
                        {l.artista}
                      </Text>
                    </View>
                    <AppIcon name="arrow-forward" size={15} color={colors.textMuted} />
                  </TouchableOpacity>
                );
              })}
            </View>
          </>
        )}
      </ScreenContainer>

      {/* MODAL LEITOR DE LETRA COMPLETA DENTRO DO APP (ZERO SAÍDA EXTERNA!) */}
      <AppModal
        visible={readerOpen}
        title={`Letra Oficial — ${ativo.titulo}`}
        onClose={() => setReaderOpen(false)}
      >
        <View style={styles.inAppReaderWrap}>
          {Platform.OS === 'web' ? (
            React.createElement('iframe', {
              src: letrasSearchUrl,
              style: { width: '100%', height: '100%', border: 'none', borderRadius: 12 },
              title: ativo.titulo,
            })
          ) : (
            <WebView
              source={{ uri: letrasSearchUrl }}
              style={{ flex: 1 }}
              startInLoadingState
              javaScriptEnabled
            />
          )}
        </View>
      </AppModal>

      <AppModal
        visible={catModalOpen}
        title="Filtrar Repertório"
        onClose={() => setCatModalOpen(false)}
      >
        <View style={{ gap: 6 }}>
          {CATEGORIAS.map((c) => {
            const active = cat === c;
            return (
              <TouchableOpacity
                key={c}
                onPress={() => {
                  setCat(c);
                  setCatModalOpen(false);
                }}
                style={[styles.modalOption, active && styles.modalOptionActive]}
              >
                <Text style={[styles.modalOptionText, active && { color: '#FFF' }]}>{c}</Text>
                {active ? <AppIcon name="checkmark-circle" size={18} color="#FFF" /> : null}
              </TouchableOpacity>
            );
          })}
        </View>
      </AppModal>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.bg },
  playerShell: {
    backgroundColor: colors.navyDark,
    borderRadius: radius.xl,
    padding: 6,
  },
  lyricsCard: { gap: spacing.sm, padding: spacing.lg },
  lyricsCardDark: {
    backgroundColor: '#171412',
    borderColor: '#2E2824',
  },
  metaRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  songTitle: { fontFamily: fonts.serif, fontSize: 24, fontWeight: '700', color: colors.textPrimary },
  songArtist: { fontSize: 12.5, color: colors.textMuted },
  controlsBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm,
    paddingVertical: spacing.xs,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  fontControls: { flexDirection: 'row', gap: 6 },
  fontBtn: {
    minWidth: 42,
    minHeight: 38,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 12,
    borderRadius: radius.md,
    backgroundColor: colors.surfaceAlt,
    borderWidth: 1,
    borderColor: colors.borderStrong,
  },
  fontBtnDark: { backgroundColor: '#2A2521', borderColor: '#3E3731' },
  fontBtnText: { fontSize: 13, fontWeight: '800', color: colors.textPrimary },
  telaoBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    minHeight: 38,
    paddingHorizontal: 13,
    borderRadius: radius.md,
    backgroundColor: colors.navyDark,
  },
  telaoBtnActive: { backgroundColor: colors.flameGold },
  telaoBtnText: { fontSize: 12.5, fontWeight: '700', color: '#FFFFFF' },
  sectionsWrap: { gap: spacing.lg, paddingVertical: spacing.sm },
  sectionItem: { gap: 4 },
  sectionLabel: {
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 0.9,
    color: colors.flameText,
  },
  stanza: { color: colors.textPrimary, fontWeight: '500' },
  copyrightBox: {
    backgroundColor: colors.surfaceAlt,
    borderRadius: radius.lg,
    padding: spacing.md,
    gap: spacing.sm,
    borderWidth: 1,
    borderColor: colors.border,
  },
  copyrightBoxDark: {
    backgroundColor: '#241F1C',
    borderColor: '#3E3731',
  },
  copyrightText: {
    fontSize: 12,
    lineHeight: 18,
    color: colors.textSecondary,
  },
  inAppReaderWrap: {
    height: 460,
    borderRadius: radius.md,
    overflow: 'hidden',
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  navRow: {
    flexDirection: 'row',
    gap: spacing.sm,
    paddingTop: spacing.sm,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  searchWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.borderStrong,
    borderRadius: radius.md,
    paddingHorizontal: spacing.md,
  },
  searchInput: { flex: 1, paddingVertical: 11, fontSize: 14, color: colors.textPrimary },
  dropdownRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.borderStrong,
    borderRadius: radius.md,
    paddingHorizontal: spacing.md,
    paddingVertical: 12,
  },
  dropdownLabel: { fontSize: 13.5, fontWeight: '700', color: colors.textPrimary },
  dropdownCaret: { fontSize: 12.5, fontWeight: '800', color: colors.heartRed },
  listGroup: {
    backgroundColor: colors.surface,
    borderRadius: radius.xl,
    borderWidth: 1,
    borderColor: colors.border,
    overflow: 'hidden',
  },
  songRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    padding: spacing.md,
  },
  rowDivider: { borderBottomWidth: 1, borderBottomColor: colors.border },
  songRowActive: { backgroundColor: colors.heartRedSoft },
  playMini: {
    width: 36,
    height: 36,
    borderRadius: radius.full,
    backgroundColor: colors.heartRedSoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  songRowTitle: { fontSize: 14, fontWeight: '800', color: colors.textPrimary },
  songRowSub: { fontSize: 11.5, color: colors.textSecondary },
  modalOption: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: spacing.md,
    borderRadius: radius.md,
    backgroundColor: colors.surfaceAlt,
  },
  modalOptionActive: { backgroundColor: colors.heartRed },
  modalOptionText: { fontSize: 14, fontWeight: '700', color: colors.textPrimary },
});
