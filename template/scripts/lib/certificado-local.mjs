/**
 * ==============================================================================
 * Certificado TLS Local Autoassinado & Seleção de IP LAN — certificado-local.mjs
 * ==============================================================================
 * Zero dependências externas (Node.js ESM nativo: node:crypto, node:os).
 * Gera certificado X.509 v3 (ECDSA P-256 + SAN) em memória para acesso HTTPS
 * seguro do Painel Vivo na rede Wi-Fi local.
 * ==============================================================================
 */

import { createSign, generateKeyPairSync, randomBytes } from 'node:crypto';
import { networkInterfaces } from 'node:os';

const PADRAO_ADAPTADOR_VIRTUAL = /vethernet|wsl|docker|virtualbox|vmware|hyper-v|tailscale|zerotier|loopback/i;

function codificarTamanhoDer(tamanho) {
  if (tamanho < 0x80) return Buffer.from([tamanho]);
  const bytes = [];
  let n = tamanho;
  while (n > 0) {
    bytes.unshift(n & 0xff);
    n >>= 8;
  }
  return Buffer.from([0x80 | bytes.length, ...bytes]);
}

function tlv(tag, ...partes) {
  const conteudo = Buffer.concat(partes);
  return Buffer.concat([Buffer.from([tag]), codificarTamanhoDer(conteudo.length), conteudo]);
}

function derInteiro(buf) {
  let b = Buffer.from(buf);
  while (b.length > 1 && b[0] === 0 && (b[1] & 0x80) === 0) b = b.subarray(1);
  if (b[0] & 0x80) b = Buffer.concat([Buffer.from([0]), b]);
  return tlv(0x02, b);
}

function derBitString(buf) {
  return tlv(0x03, Buffer.from([0]), buf);
}

function derOctetString(buf) {
  return tlv(0x04, buf);
}

function derOid(bytes) {
  return tlv(0x06, Buffer.from(bytes));
}

function derUtcTime(data) {
  const pad = (n) => String(n).padStart(2, '0');
  const yy = String(data.getUTCFullYear()).slice(-2);
  const s =
    yy +
    pad(data.getUTCMonth() + 1) +
    pad(data.getUTCDate()) +
    pad(data.getUTCHours()) +
    pad(data.getUTCMinutes()) +
    pad(data.getUTCSeconds()) +
    'Z';
  return tlv(0x17, Buffer.from(s, 'ascii'));
}

function derExtensao(oidBytes, valorDer, critica = false) {
  const itens = [derOid(oidBytes)];
  if (critica) itens.push(tlv(0x01, Buffer.from([0xff])));
  itens.push(derOctetString(valorDer));
  return tlv(0x30, ...itens);
}

function codificarIpSan(ip) {
  const partes = String(ip).trim().split('.');
  if (partes.length !== 4) return null;
  const octetos = partes.map((p) => Number.parseInt(p, 10));
  if (octetos.some((n) => !Number.isInteger(n) || n < 0 || n > 255)) return null;
  return tlv(0x87, Buffer.from(octetos));
}

function montarSanDer(ips, dominios) {
  const entradas = [];
  for (const d of dominios) {
    if (d) entradas.push(tlv(0x82, Buffer.from(String(d), 'ascii')));
  }
  for (const ip of ips) {
    const bufIp = codificarIpSan(ip);
    if (bufIp) entradas.push(bufIp);
  }
  return tlv(0x30, ...entradas);
}

/**
 * Gera par de chaves ECDSA P-256 e certificado X.509 v3 autoassinado em PEM.
 */
export function gerarCertificadoAutoassinado({
  ips = ['127.0.0.1'],
  dominios = ['localhost'],
  diasValidade = 30,
  nomeComum = 'Painel Governanca Local',
} = {}) {
  const { privateKey, publicKey } = generateKeyPairSync('ec', { namedCurve: 'prime256v1' });
  const spkiDer = publicKey.export({ type: 'spki', format: 'der' });

  const serial = randomBytes(8);
  serial[0] &= 0x7f;
  if (serial[0] === 0) serial[0] = 1;

  const algEcdsaSha256 = tlv(0x30, derOid([0x2a, 0x86, 0x48, 0xce, 0x3d, 0x04, 0x03, 0x02]));
  const nome = tlv(
    0x30,
    tlv(0x31, tlv(0x30, derOid([0x55, 0x04, 0x03]), tlv(0x0c, Buffer.from(nomeComum, 'utf8'))))
  );

  const agora = Date.now();
  const inicio = new Date(agora - 24 * 60 * 60 * 1000);
  const fim = new Date(agora + diasValidade * 24 * 60 * 60 * 1000);
  const validade = tlv(0x30, derUtcTime(inicio), derUtcTime(fim));

  const extBasic = derExtensao([0x55, 0x1d, 0x13], tlv(0x30), true);
  const extKeyUsage = derExtensao([0x55, 0x1d, 0x0f], tlv(0x03, Buffer.from([0x05, 0xa0])), true);
  const extEku = derExtensao(
    [0x55, 0x1d, 0x25],
    tlv(0x30, derOid([0x2b, 0x06, 0x01, 0x05, 0x05, 0x07, 0x03, 0x01]))
  );
  const extSan = derExtensao([0x55, 0x1d, 0x11], montarSanDer(ips, dominios));
  const extensoes = tlv(0xa3, tlv(0x30, extBasic, extKeyUsage, extEku, extSan));

  const tbs = tlv(
    0x30,
    tlv(0xa0, derInteiro([0x02])),
    derInteiro(serial),
    algEcdsaSha256,
    nome,
    validade,
    nome,
    spkiDer,
    extensoes
  );

  const assinatura = createSign('SHA256').update(tbs).sign(privateKey);
  const certDer = tlv(0x30, tbs, algEcdsaSha256, derBitString(assinatura));
  const base64 = certDer.toString('base64').match(/.{1,64}/g).join('\n');

  return {
    key: privateKey.export({ type: 'pkcs8', format: 'pem' }),
    cert: `-----BEGIN CERTIFICATE-----\n${base64}\n-----END CERTIFICATE-----\n`,
  };
}

/**
 * Seleciona o melhor IPv4 da rede local (Wi-Fi/Ethernet), evitando adaptadores virtuais.
 */
export function selecionarIpLan(interfaces = networkInterfaces()) {
  const reais = [];
  const virtuais = [];

  for (const [nome, lista] of Object.entries(interfaces || {})) {
    if (!Array.isArray(lista)) continue;
    const ehVirtual = PADRAO_ADAPTADOR_VIRTUAL.test(nome);
    for (const item of lista) {
      if (item && item.family === 'IPv4' && !item.internal && item.address) {
        if (ehVirtual) virtuais.push(item.address);
        else reais.push(item.address);
      }
    }
  }

  return reais[0] || virtuais[0] || null;
}
