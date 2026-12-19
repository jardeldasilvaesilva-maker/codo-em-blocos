/**
 * Codó em Blocos — servidor multiplayer (método do vídeo Formula APK)
 * Google Sheets = banco de dados · Apps Script = servidor
 *
 * Como usar: veja INSTRUCOES-MULTIPLAYER.md (passo a passo simples).
 * Resumo: crie uma planilha Google, abra Extensões > Apps Script,
 * apague tudo, cole este código inteiro, implante como App da Web
 * (executar como: eu · acesso: qualquer pessoa) e cole o link no jogo.
 */

var ABA_JOGADORES = 'jogadores';
var ABA_BLOCOS = 'blocos';
var ONLINE_MS = 15000; // jogador some da tela após 15s sem sinal

function planilha_() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  if (!ss) throw new Error('Este script precisa estar dentro de uma planilha Google.');
  return ss;
}

function aba_(nome, cabecalho) {
  var ss = planilha_();
  var sh = ss.getSheetByName(nome);
  if (!sh) {
    sh = ss.insertSheet(nome);
    sh.appendRow(cabecalho);
    sh.setFrozenRows(1);
  }
  return sh;
}

function abaJogadores_() {
  return aba_(ABA_JOGADORES, ['id', 'nome', 'x', 'y', 'z', 'yaw', 'cor', 'atualizado']);
}

function abaBlocos_() {
  return aba_(ABA_BLOCOS, ['chave', 'x', 'y', 'z', 'tipo', 'seq', 'atualizado', 'por']);
}

function json_(obj) {
  return ContentService
    .createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}

function proximoSeq_() {
  var props = PropertiesService.getScriptProperties();
  var seq = Number(props.getProperty('seq') || '0') + 1;
  props.setProperty('seq', String(seq));
  return seq;
}

function salvarJogador_(d) {
  var sh = abaJogadores_();
  var valores = sh.getDataRange().getValues();
  var linha = -1;
  for (var i = 1; i < valores.length; i++) {
    if (String(valores[i][0]) === String(d.id)) { linha = i + 1; break; }
  }
  var registro = [
    String(d.id || ''),
    String(d.nome || 'Jogador').slice(0, 16),
    Number(d.x) || 0,
    Number(d.y) || 3,
    Number(d.z) || 0,
    Number(d.yaw) || 0,
    String(d.cor || '#2563eb'),
    Date.now()
  ];
  if (linha > 0) sh.getRange(linha, 1, 1, registro.length).setValues([registro]);
  else sh.appendRow(registro);
}

function jogadoresOnline_() {
  var sh = abaJogadores_();
  var valores = sh.getDataRange().getValues();
  var agora = Date.now();
  var lista = [];
  for (var i = 1; i < valores.length; i++) {
    var v = valores[i];
    if (!v[0]) continue;
    if (agora - Number(v[7] || 0) > ONLINE_MS) continue;
    lista.push({
      id: String(v[0]), nome: String(v[1] || 'Jogador'),
      x: Number(v[2]) || 0, y: Number(v[3]) || 3, z: Number(v[4]) || 0,
      yaw: Number(v[5]) || 0, cor: String(v[6] || '#2563eb')
    });
  }
  return lista;
}

function blocosDesde_(desde) {
  var sh = abaBlocos_();
  var valores = sh.getDataRange().getValues();
  var lista = [];
  var maiorSeq = desde;
  for (var i = 1; i < valores.length; i++) {
    var v = valores[i];
    var seq = Number(v[5] || 0);
    if (seq > maiorSeq) maiorSeq = seq;
    if (seq <= desde) continue;
    lista.push({
      x: Number(v[1]), y: Number(v[2]), z: Number(v[3]),
      tipo: v[4] ? String(v[4]) : null, seq: seq
    });
  }
  return { blocos: lista, seq: maiorSeq };
}

function salvarBlocos_(d) {
  var edits = (d && d.edits) || [];
  if (!edits.length) return 0;
  var sh = abaBlocos_();
  var valores = sh.getDataRange().getValues();
  var linhas = {};
  for (var i = 1; i < valores.length; i++) linhas[String(valores[i][0])] = i + 1;
  var salvos = 0;
  edits.slice(0, 200).forEach(function (e) {
    var x = Math.round(Number(e.x)), y = Math.round(Number(e.y)), z = Math.round(Number(e.z));
    if (isNaN(x) || isNaN(y) || isNaN(z)) return;
    if (x < -48 || x > 47 || y < 0 || y > 30 || z < -34 || z > 33) return;
    var chave = x + ',' + y + ',' + z;
    var registro = [chave, x, y, z, e.type ? String(e.type) : '', proximoSeq_(), Date.now(), String(d.nome || '')];
    if (linhas[chave]) sh.getRange(linhas[chave], 1, 1, registro.length).setValues([registro]);
    else { sh.appendRow(registro); linhas[chave] = sh.getLastRow(); }
    salvos++;
  });
  return salvos;
}

/** O jogo lê o estado: jogadores online + blocos novos desde "desde". */
function doGet(e) {
  try {
    var desde = Number((e && e.parameter && e.parameter.desde) || 0);
    var dados = blocosDesde_(desde);
    return json_({
      ok: true,
      jogo: 'Codó em Blocos',
      jogadores: jogadoresOnline_(),
      blocos: dados.blocos,
      seq: dados.seq
    });
  } catch (err) {
    return json_({ ok: false, erro: String(err && err.message || err) });
  }
}

/** O jogo envia: entrar / posicao / blocos. Corpo em texto JSON (sem preflight CORS). */
function doPost(e) {
  var lock = LockService.getScriptLock();
  try {
    lock.waitLock(10000);
    var d = JSON.parse((e && e.postData && e.postData.contents) || '{}');
    if (d.acao === 'entrar' || d.acao === 'posicao') {
      salvarJogador_(d);
      return json_({ ok: true });
    }
    if (d.acao === 'blocos') {
      return json_({ ok: true, salvos: salvarBlocos_(d) });
    }
    return json_({ ok: false, erro: 'Ação desconhecida: ' + d.acao });
  } catch (err) {
    return json_({ ok: false, erro: String(err && err.message || err) });
  } finally {
    try { lock.releaseLock(); } catch (ignore) {}
  }
}

/** Rode uma vez no editor para criar as abas e testar. */
function testarServidor() {
  abaJogadores_();
  abaBlocos_();
  Logger.log('Servidor Codó em Blocos pronto: abas jogadores e blocos criadas.');
}
