-- SimDash: collegamento tra BeamNG.drive e l'app SimDash (installato da SimDash, si può cancellare).
-- Manda a SimDash (UDP 127.0.0.1:4445) il veicolo guidato, i suoi comandi e qualche stato;
-- riceve da SimDash (UDP 127.0.0.1:4446) i comandi da eseguire, senza bisogno di tasti della tastiera.
local M = {}

local PORT_OUT, PORT_IN, HOST = 4445, 4446, "127.0.0.1"
local VERSION = 3
local udp = nil
local tStatus, tActions, tVeh, tFull, tModes = 0, 0, 0, 0, 0
local lastVid, lastVehName = nil, nil
local vehInfo = {}         -- dal veicolo: controller presenti e qualche valore elettrico
local actionsSig = ""
local clock = 0             -- secondi reali da quando il mod è partito

-- comandi generali utili da un tasto (oltre a tutti quelli della categoria "vehicle" e a quelli del veicolo)
local GENERAL = {
  recover_vehicle = true, reset_physics = true, switch_camera_next = true, center_camera = true,
  couplersToggle = true, toggleWalkingMode = true, look_back = true, switch_next_vehicle = true,
  toggle_slow_motion = true, pause = true, photomode = true, toggleTraffic = true,
}

-- valori elettrici da mandare: cruscotto (velocità, giri, marcia...) e stati per le spie dei tasti
local ELECTRICS = {
  "rpm", "rpmTacho", "maxrpm", "airspeed", "wheelspeed", "gear", "gearIndex", "throttle", "brake",
  "clutch", "fuel", "fuelCapacity", "fuelVolume", "watertemp", "oiltemp", "turboBoost", "turboBoostMax",
  "lights_state", "lowbeam", "highbeam", "fog", "signal_L", "signal_R", "hazard", "hazard_enabled",
  "parkingbrake", "ignitionLevel", "engineRunning", "lightbar", "horn", "abs", "absActive",
  "esc", "escActive", "tcs", "tcsActive", "twoStep", "nitrousOxideActive", "cruiseControlActive",
  "cruiseControlTarget", "underglow", "mode4WD", "modeRangeBox", "hasESC", "hasTCS", "hasABS",
  "checkengine", "oil", "lowfuel", "lowpressure", "battery", "reverse", "running", "engineLoad",
}

-- comandi di SimDash che in BeamNG non esistono come tasto singolo (eseguiti nel veicolo)
local CUSTOM = {
  simdash_lights = "electrics.setLightsState((electrics.values.lights_state or 0) == 0 and 1 or 0)",
  simdash_highbeams = "electrics.setLightsState((electrics.values.lights_state or 0) == 2 and 1 or 2)",
}

local function send(t)
  if not udp then return end
  local ok, s = pcall(jsonEncode, t)
  if ok and s then pcall(function() udp:sendto(s, HOST, PORT_OUT) end) end
end

local function tr(s)
  if type(s) ~= "string" or s == "" then return "" end
  local f = (type(_tr) == "function") and _tr or translateLanguage
  if type(f) ~= "function" then return s end
  local ok, r = pcall(f, s, s, true)
  if ok and type(r) == "string" and r ~= "" then return r end
  return s
end

local function playerVehicle()
  local vid = be:getPlayerVehicleID(0)
  if not vid or vid < 0 then return nil, nil end
  return vid, getObjectByID(vid)
end

local function vehicleNames(veh)
  local model, brand, cfg, kind = veh:getJBeamFilename(), "", "", ""
  local ok, d = pcall(function() return core_vehicles.getCurrentVehicleDetails() end)
  if ok and type(d) == "table" then
    if d.model then
      model = d.model.Name or model
      brand = d.model.Brand or ""
      kind = tostring(d.model.Type or "") .. " " .. tostring(d.model["Body Style"] or "")
    end
    if d.current and d.configs and d.current.config_key and d.configs[d.current.config_key] then
      cfg = d.configs[d.current.config_key].Name or d.current.config_key
    end
  end
  return model, brand, cfg, kind
end

-- elenco dei comandi utili per il veicolo guidato
local function collectActions(vehName)
  local ok, all = pcall(function() return core_input_actions.getActiveActions() end)
  if not ok or type(all) ~= "table" then return {} end
  local list = {}
  for name, a in pairs(all) do
    local mine = a.vehicle and a.vehicle == vehName and a.cat == "vehicle_specific"
    if mine or a.cat == "vehicle" or GENERAL[name] then
      local kind = (a.onDown or a.onUp) and "down" or (a.onChange and "change") or (a.onRelative and "relative") or "down"
      if kind ~= "relative" then
        table.insert(list, {
          id = name,
          title = tr(a.title),
          desc = tr(a.desc),
          cat = a.cat or "",
          veh = mine and true or nil,
          kind = kind,
          centered = a.isCentered and true or nil,
          order = a.order,
          cmd = mine and string.sub(tostring(a.onDown or a.onChange or ""), 1, 240) or nil,   -- per sapere quale pezzo del veicolo comanda
        })
      end
    end
  end
  table.sort(list, function(x, y) return x.id < y.id end)
  return list
end

local function sendActions(vehName)
  local list = collectActions(vehName)
  local sig = vehName .. ":" .. #list
  actionsSig = sig
  local n = math.max(1, math.ceil(#list / 25))
  for i = 1, n do
    local part = {}
    for j = (i - 1) * 25 + 1, math.min(#list, i * 25) do table.insert(part, list[j]) end
    send({ t = "a", v = VERSION, veh = vehName, sig = sig, part = i, parts = n, list = part })
  end
end

-- stato vero di differenziali, ridotte, riduttore, portiere, gomme: per le spie dei tasti
local MODES_LUA = [==[
  local t = {m = {}, x = {}}
  for name, d in pairs(powertrain.getDevices() or {}) do
    if type(d.availableModes) == "table" and #d.availableModes > 1 and d.mode then
      t.m[tostring(name)] = {tostring(d.type or ""), tostring(d.mode), tostring(d.defaultMode or d.availableModes[1])}
    end
  end
  for k, v in pairs(electrics.values) do
    if type(k) == "string" and (k:find("_isActive$") or k:find("_notAttached$")) and (type(v) == "number" or type(v) == "boolean") then
      t.x[k] = (v == true or v == 1) and 1 or 0
    end
  end
  obj:queueGameEngineLua("if simdash then simdash.fromVehicle(" .. string.format("%q", jsonEncode(t)) .. ") end")
]==]

-- luci montate davvero sul veicolo: quelle usate da un materiale o da un faro (BeamNG dà il comando anche a chi non le ha)
local LIGHTS_LUA = [==[
    local L = {}
    for _, f in pairs((v.data._materials or {}).triggerList or {}) do if type(f) == "string" then L[f] = 1 end end
    for _, p in pairs(v.data.props or {}) do if type(p) == "table" and type(p.func) == "string" then L[p.func] = 1 end end
    t.l = {ok = (L.lowbeam or L.highbeam or L.lowhighbeam or L.brakelights) and 1 or 0, underglow = L.underglow or 0, fog = L.fog or 0}
]==]

local function askVehicle(veh, full)
  -- il veicolo risponde chiamando simdash.fromVehicle(...) nel motore di gioco
  local keys = {}
  for _, k in ipairs(ELECTRICS) do table.insert(keys, string.format("%q", k)) end
  veh:queueLuaCommand([[
    local t = {e = {}}
    ]] .. (full and "t.c = {} for _, c in pairs(controller.getAllControllers() or {}) do if c.typeName then t.c[c.typeName] = 1 end end\n" .. LIGHTS_LUA or "") .. [[
    for _, k in ipairs({]] .. table.concat(keys, ",") .. [[}) do
      local v = electrics.values[k]
      if type(v) == "number" or type(v) == "boolean" or type(v) == "string" then t.e[k] = v end
    end
    obj:queueGameEngineLua("if simdash then simdash.fromVehicle(" .. string.format("%q", jsonEncode(t)) .. ") end")
  ]])
end

local function fromVehicle(s)
  local ok, t = pcall(jsonDecode, s)
  if ok and type(t) == "table" then
    if t.e then vehInfo.e = t.e end
    if t.m then vehInfo.m, vehInfo.x = t.m, t.x end
    if t.c then vehInfo.c = t.c end
    if t.l then vehInfo.l = t.l end
  end
end

local function execute(name, value)
  if CUSTOM[name] then
    local _, veh = playerVehicle()
    if veh and value > 0 then veh:queueLuaCommand(CUSTOM[name]) end
    return
  end
  local ok, all = pcall(function() return core_input_actions.getActiveActions() end)
  if not ok or type(all) ~= "table" then return end
  local evt = all[name]
  local vid = be:getPlayerVehicleID(0)
  if not evt or not vid then
    log("W", "simdash", "Comando non trovato: " .. tostring(name))
    return
  end
  pcall(core_input_actions.executeCommand, evt, value, vid, 0)
end

local function receive()
  if not udp then return end
  for _ = 1, 50 do
    local data = udp:receive()
    if not data then return end
    local ok, t = pcall(jsonDecode, data)
    if ok and type(t) == "table" then
      if t.a then execute(t.a, tonumber(t.v) or 1) end
      if t.list then tActions = 0 end     -- SimDash chiede di nuovo l'elenco dei comandi
    end
  end
end

local function open()
  if udp then return end
  local ok, socket = pcall(require, "socket")
  if not ok or not socket then log("E", "simdash", "socket non disponibile"); return end
  udp = socket.udp()
  udp:settimeout(0)
  local okb, err = udp:setsockname(HOST, PORT_IN)
  if not okb then log("W", "simdash", "porta " .. PORT_IN .. " non disponibile: " .. tostring(err)) end
  log("I", "simdash", "SimDash collegato (UDP " .. PORT_OUT .. "/" .. PORT_IN .. ")")
end

local function onUpdate(dtReal)
  if not udp then open() end
  receive()
  clock = clock + (dtReal or 0)
  local now = clock
  local vid, veh = playerVehicle()
  if not veh then
    if now - tStatus > 1 then tStatus = now; send({ t = "s", v = VERSION, veh = "" }) end
    return
  end
  local vehName = veh:getJBeamFilename()
  if vid ~= lastVid or vehName ~= lastVehName then
    lastVid, lastVehName, vehInfo = vid, vehName, {}
    tActions, tVeh, tFull, tModes = now - 9, 0, 0, 0      -- elenco tra poco (il veicolo deve finire di caricarsi)
  end
  if now - tVeh > 0.03 then
    tVeh = now
    local full = now - tFull > 2
    if full then tFull = now end
    askVehicle(veh, full)
  end
  if now - tModes > 0.2 then tModes = now; veh:queueLuaCommand(MODES_LUA) end
  if now - tStatus > 0.03 then
    tStatus = now
    local model, brand, cfg, kind = vehicleNames(veh)
    send({ t = "s", v = VERSION, veh = vehName, vid = vid, model = model, brand = brand, cfg = cfg, kind = kind,
           sig = actionsSig, c = vehInfo.c, e = vehInfo.e, m = vehInfo.m, x = vehInfo.x, l = vehInfo.l })
  end
  if now - tActions > 10 then tActions = now; sendActions(vehName) end
end

local function onExtensionUnloaded()
  if udp then pcall(function() udp:close() end); udp = nil end
end

M.onUpdate = onUpdate
M.onExtensionUnloaded = onExtensionUnloaded
M.fromVehicle = fromVehicle
M.onVehicleSwitched = function() tActions = clock - 9 end

return M
