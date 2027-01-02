'use strict';
/* File RAW delle cineprese. I formati chiusi si leggono solo con i programmi dei produttori: qui si usano REDline e ART CMD se ci sono, altrimenti DaVinci Resolve (anche gratuito). */
const fs = require('fs'), path = require('path'), crypto = require('crypto'), { esegui } = require('./media'), { nomeFile } = require('./esporta');
const TIPO = { '.braw': 'Blackmagic RAW', '.r3d': 'RED', '.nev': 'Nikon RAW', '.ari': 'ARRIRAW', '.arx': 'ARRIRAW', '.mxf': 'MXF', '.crm': 'Canon RAW', '.dng': 'CinemaDNG', '.cdng': 'CinemaDNG', '.vrw': 'Panasonic RAW' };
// un elemento per ripresa: le clip RED spezzate e le sequenze di fotogrammi contano una volta
function gruppi(files) { const G = new Map(); for (const f of files) { const e = path.extname(f).toLowerCase(), b = path.basename(f, path.extname(f)), seq = ['.ari', '.arx', '.dng', '.cdng'].includes(e), k = seq ? path.dirname(f) + '|' + b.replace(/\d+$/, '') : e === '.r3d' ? path.dirname(f) + '|' + b.replace(/_\d{3}$/, '') : f; if (!G.has(k)) G.set(k, { file: f, n: 0, tipo: TIPO[e] || 'RAW', est: e, nome: seq ? path.basename(path.dirname(f)) : b.replace(e === '.r3d' ? /_\d{3}$/ : /$^/, '') }); const g = G.get(k); g.n++; if (f < g.file) g.file = f; } return [...G.values()].map(g => ({ ...g, id: 'r' + crypto.createHash('sha1').update(g.file).digest('hex').slice(0, 9), sequenza: g.n > 1 && g.est !== '.r3d' })); }
const nelPath = (n) => (process.env.PATH || '').split(path.delimiter).map(d => path.join(d, n + (process.platform === 'win32' ? '.exe' : ''))).find(f => fs.existsSync(f));
function strumenti(scelti = {}) { const P = process.env.ProgramFiles || 'C:\\Program Files', c = (L) => L.find(f => f && fs.existsSync(f)) || null; return { redline: c([scelti.redline, `${P}\\REDCINE-X PRO 64-bit\\REDline.exe`, `${P}\\REDCINE-X PRO\\REDline.exe`, '/Applications/REDCINE-X Professional/REDCINE-X PRO.app/Contents/MacOS/REDline', '/usr/local/bin/REDline', nelPath('REDline')]), art: c([scelti.art, `${P}\\ARRI\\art-cmd\\bin\\art-cmd.exe`, nelPath('art-cmd')]) }; }
const con = (g, S) => ['.r3d', '.nev'].includes(g.est) ? S.redline && 'REDline' : ['.ari', '.arx', '.mxf'].includes(g.est) ? S.art && 'ART CMD' : null;
async function converti(g, dir, S, segnale) { const n = nomeFile(g.nome), prima = new Set(await fs.promises.readdir(dir)); if (con(g, S) === 'REDline') await esegui(S.redline, ['--i', g.file, '--outDir', dir, '--o', n, '--format', '201', '--QTcodec', '0'], { segnale }); else await esegui(S.art, ['process', '--input', g.sequenza ? path.dirname(g.file) : g.file, '--output', path.join(dir, n + '.mov'), '--video-codec', 'prores422hq'], { segnale }); const f = (await fs.promises.readdir(dir)).find(x => !prima.has(x) && x.startsWith(n)) || (fs.existsSync(path.join(dir, n + '.mov')) ? n + '.mov' : null); if (!f) throw new Error('il convertitore non ha creato nessun file'); return path.join(dir, f); }
// script per la Console di Resolve (Workspace > Console, linguaggio Lua): funziona anche nella versione gratuita
function lua(G, dir, nome) { const q = (s) => '"' + String(s).replace(/\\/g, '/').replace(/"/g, '\\"') + '"'; return `-- Creato da Monta: converte i RAW in ProRes o DNxHR. Salva il progetto aperto, poi lavora in un progetto nuovo.
local clip = {
${G.map(g => `  { file = ${q(g.file)}, cartella = ${q(path.dirname(g.file))}, nome = ${q(nomeFile(g.nome) + '-' + g.id)}, seq = ${!!g.sequenza} },`).join('\n')}
}
local uscita = ${q(dir)}
local r = resolve or (Resolve and Resolve()) or (bmd and bmd.scriptapp and bmd.scriptapp("Resolve"))
if not r then print("Monta: apri la Console dentro DaVinci Resolve.") return end
local pm = r:GetProjectManager()
if pm:GetCurrentProject() then pm:SaveProject() end
local p = pm:CreateProject(${q(nome)})
if not p then print("Monta: non riesco a creare il progetto.") return end
local mp, ms, lavori = p:GetMediaPool(), r:GetMediaStorage(), {}
local scelto, codici = nil, p:GetRenderCodecs("mov") or {}
for _, c in ipairs({ "ProRes422HQ", "ProRes422", "DNxHRHQX", "DNxHRHQ", "DNxHR_HQX", "DNxHR_HQ" }) do for _, v in pairs(codici) do if not scelto and v == c then scelto = c end end end
for _, c in ipairs(clip) do
  local L = ms:AddItemListToMediaPool(c.seq and c.cartella or c.file)
  local m = L and L[1]
  if not m then print("Monta: Resolve non legge " .. c.file) else
    local fps, ris, tc = m:GetClipProperty("FPS"), m:GetClipProperty("Resolution") or "", m:GetClipProperty("Start TC")
    local w, h = string.match(ris, "(%d+)%s*x%s*(%d+)")
    local t = mp:CreateEmptyTimeline(c.nome)
    pcall(function() t:SetSetting("useCustomSettings", "1") t:SetSetting("timelineFrameRate", tostring(fps)) if w then t:SetSetting("timelineResolutionWidth", w) t:SetSetting("timelineResolutionHeight", h) end if tc and tc ~= "" then t:SetStartTimecode(tc) end end)
    p:SetCurrentTimeline(t)
    mp:AppendToTimeline({ m })
    if scelto then p:SetCurrentRenderFormatAndCodec("mov", scelto) end
    local s = { SelectAllFrames = true, TargetDir = uscita, CustomName = c.nome, ExportVideo = true, ExportAudio = true }
    if w then s.FormatWidth = tonumber(w) s.FormatHeight = tonumber(h) end
    p:SetRenderSettings(s)
    local j = p:AddRenderJob()
    if j then table.insert(lavori, j) end
  end
end
if #lavori > 0 then p:StartRendering(lavori, false) print("Monta: conversione di " .. #lavori .. " riprese avviata. Torna su Monta.") else print("Monta: niente da convertire.") end
`; }
module.exports = { gruppi, strumenti, con, converti, lua };
