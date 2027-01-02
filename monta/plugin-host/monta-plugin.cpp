// Monta: elenca i plugin VST3 e li applica a un file audio, senza finestra. Usa il kit VST3 di Steinberg (MIT).
//   monta-plugin elenca <percorso.vst3>
//   monta-plugin applica <percorso.vst3> <uid> <ingresso.f32> <uscita.f32> <canali> <frequenza> [--stato file] [--par id=valore ...]
#include "public.sdk/source/vst/hosting/hostclasses.h"
#include "public.sdk/source/vst/hosting/module.h"
#include "public.sdk/source/vst/hosting/plugprovider.h"
#include "public.sdk/source/vst/hosting/processdata.h"
#include "public.sdk/source/vst/hosting/parameterchanges.h"
#include "public.sdk/source/vst/utility/stringconvert.h"
#include "public.sdk/source/common/memorystream.h"
#include "pluginterfaces/gui/iplugview.h"
#include "pluginterfaces/vst/ivstaudioprocessor.h"
#include "pluginterfaces/vst/ivsteditcontroller.h"
#include "pluginterfaces/vst/ivstprocesscontext.h"
#include <cstdio>
#include <cstdlib>
#include <fstream>
#include <iostream>
#include <map>
#include <string>
#include <vector>
using namespace Steinberg;
using namespace Steinberg::Vst;

static std::string js (const std::string& s)
{
	std::string o = "\"";
	for (unsigned char c : s)
	{
		if (c == '"' || c == '\\') { o += '\\'; o += (char)c; }
		else if (c < 32) o += ' ';
		else o += (char)c;
	}
	return o + "\"";
}
static std::string testo (const TChar* s) { return Vst::StringConvert::convert (s); }
static int errore (const std::string& s) { std::cerr << s << std::endl; return 1; }

static IPtr<PlugProvider> apri (const std::string& file, const std::string& uid, VST3::Hosting::Module::Ptr& modulo, std::string& err)
{
	modulo = VST3::Hosting::Module::create (file, err);
	if (!modulo) return nullptr;
	auto fabbrica = modulo->getFactory ();
	for (auto& c : fabbrica.classInfos ())
	{
		if (c.category () != kVstAudioEffectClass || (!uid.empty () && c.ID ().toString () != uid)) continue;
		auto p = owned (new PlugProvider (fabbrica, c, true));
		if (p->initialize ()) return p;
		err = "il plugin non si avvia";
		return nullptr;
	}
	err = "nessun effetto audio nel file";
	return nullptr;
}

static int elenca (const std::string& file)
{
	std::string err;
	auto m = VST3::Hosting::Module::create (file, err);
	if (!m) return errore (err);
	auto f = m->getFactory ();
	bool primo = true;
	std::cout << "[";
	for (auto& c : f.classInfos ())
	{
		if (c.category () != kVstAudioEffectClass) continue;
		auto sub = c.subCategoriesString ();
		if (!primo) std::cout << ",";
		primo = false;
		std::cout << "{\"uid\":" << js (c.ID ().toString ()) << ",\"nome\":" << js (c.name ()) << ",\"casa\":" << js (c.vendor ()) << ",\"tipo\":" << js (sub) << ",\"versione\":" << js (c.version ());
		auto p = owned (new PlugProvider (f, c, true));
		if (p->initialize ())
		{
			IPtr<IComponent> comp = owned (p->getComponent ());
			IPtr<IEditController> ctl = owned (p->getController ());
			std::cout << ",\"ingressi\":" << (comp ? comp->getBusCount (kAudio, kInput) : 0);
			if (ctl)
			{
				auto vista = owned (ctl->createView (ViewType::kEditor));
				std::cout << ",\"finestra\":" << (vista ? "true" : "false") << ",\"par\":[";
				bool pp = true;
				for (int32 i = 0, n = ctl->getParameterCount (); i < n && i < 2000; i++)
				{
					ParameterInfo k {};
					if (ctl->getParameterInfo (i, k) != kResultOk || (k.flags & (ParameterInfo::kIsReadOnly | ParameterInfo::kIsHidden | ParameterInfo::kIsProgramChange)) || !(k.flags & ParameterInfo::kCanAutomate)) continue;
					auto dire = [&] (double v) { String128 t {}; return ctl->getParamStringByValue (k.id, v, t) == kResultOk ? testo (t) : std::string (); };
					if (!pp) std::cout << ",";
					pp = false;
					std::cout << "{\"id\":" << k.id << ",\"nome\":" << js (testo (k.title)) << ",\"unita\":" << js (testo (k.units)) << ",\"base\":" << k.defaultNormalizedValue << ",\"passi\":" << k.stepCount << ",\"scala\":[";
					int passi = k.stepCount > 0 && k.stepCount <= 24 ? k.stepCount : 10;
					for (int s = 0; s <= passi; s++) std::cout << (s ? "," : "") << js (dire ((double)s / passi));
					std::cout << "]}";
				}
				std::cout << "]";
			}
		}
		else std::cout << ",\"errore\":true";
		std::cout << "}";
	}
	std::cout << "]" << std::endl;
	return 0;
}

// stato: due blocchi, componente e pannello, ognuno preceduto dalla lunghezza
static void carica (const std::string& file, IComponent* comp, IEditController* ctl)
{
	std::ifstream in (file, std::ios::binary);
	if (!in) return;
	for (int k = 0; k < 2; k++)
	{
		uint32_t n = 0;
		if (!in.read ((char*)&n, 4) || n > 200000000) return;
		std::vector<char> b (n);
		if (n && !in.read (b.data (), n)) return;
		if (!n) continue;
		if (k == 0)
		{
			MemoryStream s (b.data (), n);
			comp->setState (&s);
			s.seek (0, IBStream::kIBSeekSet, nullptr);
			if (ctl) ctl->setComponentState (&s);
		}
		else if (ctl)
		{
			MemoryStream s (b.data (), n);
			ctl->setState (&s);
		}
	}
}

struct Lavoro
{
	std::string file, uid, stato;
	std::map<ParamID, double> par;
	double fs = 48000;
};

static SpeakerArrangement disposizione (int n)
{
	switch (n)
	{
		case 1: return SpeakerArr::kMono;
		case 2: return SpeakerArr::kStereo;
		case 6: return SpeakerArr::k51;
		case 8: return SpeakerArr::k71Music;
		default: return n < 32 ? ((SpeakerArrangement)1 << n) - 1 : 0;
	}
}

// applica il plugin a un gruppo di canali; restituisce falso se non accetta quel numero di canali
static bool lavora (const Lavoro& L, std::vector<std::vector<float>>& x, std::string& err, bool obbliga)
{
	VST3::Hosting::Module::Ptr modulo;
	auto p = apri (L.file, L.uid, modulo, err);
	if (!p) return false;
	IPtr<IComponent> comp = owned (p->getComponent ());
	IPtr<IEditController> ctl = owned (p->getController ());
	FUnknownPtr<IAudioProcessor> proc (comp);
	if (!proc) { err = "il plugin non elabora audio"; return false; }
	const int n = (int)x.size ();
	auto arr = disposizione (n);
	std::vector<SpeakerArrangement> in (comp->getBusCount (kAudio, kInput), SpeakerArr::kEmpty), out (comp->getBusCount (kAudio, kOutput), SpeakerArr::kEmpty);
	if (in.empty () || out.empty ()) { err = "non e' un effetto: manca l'ingresso o l'uscita"; return false; }
	in[0] = out[0] = arr;
	proc->setBusArrangements (in.data (), (int32)in.size (), out.data (), (int32)out.size ());
	BusInfo bi {}, bo {};
	comp->getBusInfo (kAudio, kInput, 0, bi);
	comp->getBusInfo (kAudio, kOutput, 0, bo);
	if ((bi.channelCount != n || bo.channelCount != n) && !obbliga) return false;
	if (!L.stato.empty ()) carica (L.stato, comp, ctl);
	const int32 B = 512;
	ProcessSetup ps {kOffline, kSample32, B, L.fs};
	if (proc->setupProcessing (ps) != kResultOk) { err = "configurazione rifiutata"; return false; }
	for (int32 i = 0; i < (int32)in.size (); i++) comp->activateBus (kAudio, kInput, i, i == 0);
	for (int32 i = 0; i < (int32)out.size (); i++) comp->activateBus (kAudio, kOutput, i, i == 0);
	comp->setActive (true);
	proc->setProcessing (true);
	HostProcessData d;
	d.prepare (*comp, B, kSample32);
	d.processMode = kOffline;
	ProcessContext ctx {};
	ctx.sampleRate = L.fs;
	ctx.tempo = 120;
	ctx.timeSigNumerator = ctx.timeSigDenominator = 4;
	ctx.state = ProcessContext::kPlaying | ProcessContext::kTempoValid | ProcessContext::kTimeSigValid;
	d.processContext = &ctx;
	ParameterChanges pc ((int32)L.par.size () + 1), po (64);
	d.inputParameterChanges = &pc;
	d.outputParameterChanges = &po;
	const int64 tot = (int64)x[0].size (), lat = proc->getLatencySamples ();
	const int ci = bi.channelCount, co = bo.channelCount;
	std::vector<std::vector<float>> y (n, std::vector<float> ((size_t)tot));
	for (int64 i = 0; i < tot + lat; i += B)
	{
		pc.clearQueue ();
		if (i == 0)
			for (auto& q : L.par)
			{
				int32 k = 0, j = 0;
				if (auto c = pc.addParameterData (q.first, k)) c->addPoint (0, q.second, j);
			}
		po.clearQueue ();
		for (int c = 0; c < ci && d.inputs; c++)
			if (auto b = d.inputs[0].channelBuffers32[c])
				for (int k = 0; k < B; k++) b[k] = i + k < tot ? x[c < n ? c : n - 1][(size_t)(i + k)] : 0.f;
		if (d.inputs) d.inputs[0].silenceFlags = 0;
		d.numSamples = B;
		ctx.projectTimeSamples = ctx.continousTimeSamples = i;
		if (proc->process (d) != kResultOk) { err = "errore durante l'elaborazione"; return false; }
		for (int c = 0; c < n && d.outputs; c++)
		{
			if (n == 1 && co >= 2) // un solo canale in un plugin stereo: si tiene la media
			{
				auto a = d.outputs[0].channelBuffers32[0], b = d.outputs[0].channelBuffers32[1];
				for (int k = 0; k < B; k++) if (i + k - lat >= 0 && i + k - lat < tot) y[0][(size_t)(i + k - lat)] = (a[k] + b[k]) * .5f;
			}
			else if (auto b = d.outputs[0].channelBuffers32[c < co ? c : co - 1])
				for (int k = 0; k < B; k++) if (i + k - lat >= 0 && i + k - lat < tot) y[c][(size_t)(i + k - lat)] = b[k];
		}
	}
	proc->setProcessing (false);
	comp->setActive (false);
	d.unprepare ();
	x.swap (y);
	return true;
}

int main (int argc, char** argv)
{
	HostApplication host;
	PluginContextFactory::instance ().setPluginContext (&host);
	std::string op = argc > 1 ? argv[1] : "";
	if (op == "elenca" && argc > 2) return elenca (argv[2]);
	if (op != "applica" || argc < 8) return errore ("uso: monta-plugin elenca|applica ...");
	Lavoro L;
	L.file = argv[2];
	L.uid = argv[3];
	const int n = std::atoi (argv[6]);
	L.fs = std::atof (argv[7]);
	for (int i = 8; i + 1 < argc; i += 2)
	{
		std::string k = argv[i], v = argv[i + 1];
		if (k == "--stato") L.stato = v;
		else if (k == "--par") { auto p = v.find ('='); if (p != std::string::npos) L.par[(ParamID)std::strtoul (v.substr (0, p).c_str (), nullptr, 10)] = std::atof (v.substr (p + 1).c_str ()); }
	}
	if (n < 1 || n > 64) return errore ("numero di canali non valido");
	std::ifstream in (argv[4], std::ios::binary | std::ios::ate);
	if (!in) return errore ("non leggo l'audio");
	const size_t tot = (size_t)in.tellg () / 4 / n;
	in.seekg (0);
	std::vector<float> b (tot * n);
	in.read ((char*)b.data (), (std::streamsize)(b.size () * 4));
	std::vector<std::vector<float>> x (n, std::vector<float> (tot));
	for (size_t i = 0; i < tot; i++) for (int c = 0; c < n; c++) x[c][i] = b[i * n + c];
	std::string err;
	if (!lavora (L, x, err, n <= 2))
	{
		if (!err.empty ()) return errore (err);
		for (int c = 0; c < n; c += 2) // il plugin non conosce questo formato: si lavora a coppie di canali
		{
			std::vector<std::vector<float>> q (x.begin () + c, x.begin () + std::min (n, c + 2));
			if (!lavora (L, q, err, true)) return errore (err);
			for (size_t k = 0; k < q.size (); k++) x[c + k] = q[k];
		}
	}
	for (size_t i = 0; i < tot; i++) for (int c = 0; c < n; c++) b[i * n + c] = x[c][i];
	std::ofstream out (argv[5], std::ios::binary);
	out.write ((const char*)b.data (), (std::streamsize)(b.size () * 4));
	return out ? 0 : errore ("non scrivo il risultato");
}
