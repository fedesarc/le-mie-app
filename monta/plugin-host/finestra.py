# Ricava la finestra dei plugin dall'esempio "editorhost" del kit VST3: aggiunge lettura e salvataggio dello stato.
import sys, pathlib
src = pathlib.Path(sys.argv[1]) / 'public.sdk/samples/vst-hosting/editorhost/source/editorhost.cpp'; s = src.read_text()
def metti(a, b):
    global s
    assert s.count(a) >= 1, a
    s = s.replace(a, b, 1)
metti('#include <cstdio>', '#include "public.sdk/source/common/memorystream.h"\n#include <cstdio>\n#include <fstream>')
metti('static AppInit gInit', '''static std::string gStato;
static void leggiStato (IComponent* comp, IEditController* ctl)
{
	std::ifstream in (gStato, std::ios::binary);
	for (int k = 0; in && k < 2; k++)
	{
		uint32_t n = 0;
		if (!in.read ((char*)&n, 4) || n > 200000000) return;
		std::vector<char> b (n);
		if (n && !in.read (b.data (), n)) return;
		if (!n) continue;
		MemoryStream s (b.data (), n);
		if (k == 0)
		{
			if (comp) comp->setState (&s);
			s.seek (0, IBStream::kIBSeekSet, nullptr);
			ctl->setComponentState (&s);
		}
		else ctl->setState (&s);
	}
}
static void scriviStato (IComponent* comp, IEditController* ctl)
{
	if (gStato.empty ()) return;
	std::ofstream out (gStato, std::ios::binary);
	MemoryStream a, b;
	if (comp) comp->getState (&a);
	ctl->getState (&b);
	for (auto* m : {&a, &b})
	{
		uint32_t n = (uint32_t)m->getSize ();
		out.write ((const char*)&n, 4);
		if (n) out.write (m->getData (), n);
	}
}
static IPtr<IComponent> gComp;
static IPtr<IEditController> gCtl;
static AppInit gInit''')
# i movimenti dei comandi devono arrivare anche al motore del plugin: si passano elaborando un blocco vuoto
metti('return kNotImplemented;\n\t}\n\ttresult PLUGIN_API performEdit', 'return kResultOk;\n\t}\n\ttresult PLUGIN_API performEdit')
metti('SMTG_DBPRT2 ("performEdit called (%d, %f)\\n", id, valueNormalized);\n\t\treturn kNotImplemented;', '''if (proc)
		{
			ParameterChanges pc (1);
			int32 i = 0, j = 0;
			if (auto q = pc.addParameterData (id, i)) q->addPoint (0, valueNormalized, j);
			ProcessData d;
			d.symbolicSampleSize = kSample32;
			d.inputParameterChanges = &pc;
			proc->process (d);
		}
		return kResultOk;''')
metti('SMTG_DBPRT1 ("endEdit called (%d)\\n", id);\n\t\treturn kNotImplemented;', 'return kResultOk;')
metti('SMTG_DBPRT1 ("restartComponent called (%d)\\n", flags);\n\t\treturn kNotImplemented;\n\t}', 'return kResultOk;\n\t}\n\tIPtr<IAudioProcessor> proc;')
metti('#include "base/source/fdebug.h"', '#include "base/source/fdebug.h"\n#include "public.sdk/source/vst/hosting/parameterchanges.h"')
metti('	if (flags & kSetComponentHandler)', '''	gCtl = editController;
	gComp = owned (plugProvider->getComponent ());
	leggiStato (gComp, gCtl);
	if (auto p = U::cast<IAudioProcessor> (gComp))
	{
		ProcessSetup ps {kRealtime, kSample32, 512, 48000};
		p->setupProcessing (ps);
		gComp->setActive (true);
		p->setProcessing (true);
		gComponentHandler.proc = p;
	}
	flags |= kSetComponentHandler;
	if (flags & kSetComponentHandler)''')
metti('		else if (*it == "--uid")', '		else if (*it == "--stato")\n		{\n			if (++it != end) gStato = *it;\n		}\n		else if (*it == "--uid")')
metti('	windowController.reset ();\n	plugProvider', '''	windowController.reset ();
	if (gCtl)
	{
		scriviStato (gComp, gCtl);
		if (gComponentHandler.proc) gComponentHandler.proc->setProcessing (false);
		gComponentHandler.proc = nullptr;
		if (gComp) gComp->setActive (false);
		gComp = nullptr;
		gCtl = nullptr;
	}
	plugProvider''')
src.write_text(s); print('finestra pronta')
cm = src.parent.parent / 'CMakeLists.txt'; c = cm.read_text(); k = '${SDK_ROOT}/public.sdk/source/vst/hosting/plugprovider.cpp'
if 'memorystream.cpp' not in c: cm.write_text(c.replace(k, k + '\n        ${SDK_ROOT}/public.sdk/source/common/memorystream.cpp', 1))
