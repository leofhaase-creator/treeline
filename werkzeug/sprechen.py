"""Spricht alle offenen Auftraege mit einem Programm (qwen, kokoro, piper). Ausgabe: aus/<auftrag>/<stimme>_<satz>.mp3 + .json"""
import json, pathlib, subprocess, sys, time, traceback

prog = sys.argv[1]
nur = sys.argv[2] if len(sys.argv) > 2 else None
stimmen = json.load(open("stimmen.json", encoding="utf-8"))
gemerkt = {}

def qwen(text, st, wav):
    import torch, soundfile as sf
    from qwen_tts import Qwen3TTSModel
    if "m" not in gemerkt:
        torch.set_num_threads(4)
        gemerkt["m"] = Qwen3TTSModel.from_pretrained("Qwen/Qwen3-TTS-12Hz-1.7B-VoiceDesign", device_map="cpu", dtype=torch.bfloat16, attn_implementation="sdpa")
    torch.manual_seed(7)
    w, sr = gemerkt["m"].generate_voice_design(text=text, language="German", instruct=st["beschreibung"], max_new_tokens=400)
    sf.write(wav, w[0], sr)

def lade_base():
    import torch
    from qwen_tts import Qwen3TTSModel
    if "k" not in gemerkt:
        torch.set_num_threads(4)
        gemerkt["k"] = Qwen3TTSModel.from_pretrained("Qwen/Qwen3-TTS-12Hz-1.7B-Base", device_map="cpu", dtype=torch.bfloat16, attn_implementation="sdpa")
    return gemerkt["k"]

def kennung(datei):
    v = lade_base().create_voice_clone_prompt(ref_audio=datei, x_vector_only_mode=True)[0].ref_spk_embedding
    return v.float().flatten()

def sprechweise(text, n):
    """Ersetzt schwierige Namen durch Schreibweisen, die richtig klingen. Jeder Versuch nimmt die nächste."""
    for wort, arten in json.load(open("aussprache.json", encoding="utf-8")).items():
        text = text.replace(wort, arten[n % len(arten)])
    return text

def lautschrift(ton16):
    import torch
    from transformers import AutoProcessor, AutoModelForCTC
    if "l" not in gemerkt:
        name = "facebook/wav2vec2-lv-60-espeak-cv-ft"
        gemerkt["l"] = (AutoProcessor.from_pretrained(name), AutoModelForCTC.from_pretrained(name))
    p, m = gemerkt["l"]
    with torch.no_grad():
        aus = m(p(ton16, sampling_rate=16000, return_tensors="pt").input_values).logits.argmax(-1)
    return p.batch_decode(aus)[0].replace(" ", "")

def bewerte(probe, text, gesprochen, soll):
    import difflib, re, torch, numpy as np, soundfile as sf, librosa
    from faster_whisper import WhisperModel
    if "w" not in gemerkt:
        gemerkt["w"] = WhisperModel("small", device="cpu", compute_type="int8")
    glatt = lambda t: re.sub(r"[^a-zäöüß ]", "", t.lower()).split()
    ton, sr = sf.read(probe); ton16 = librosa.load(probe, sr=16000)[0]
    seg, _ = gemerkt["w"].transcribe(ton16, language="de", word_timestamps=True)
    woerter = [(x.word.strip(), round(x.start, 2), round(x.end, 2)) for s in seg for x in s.words]
    gehoert = " ".join(x[0] for x in woerter)
    f0 = librosa.pyin(ton16, fmin=60, fmax=400, sr=16000)[0]; f0 = f0[~np.isnan(f0)]
    teile = []
    for teil in (ton[:len(ton) // 2], ton[len(ton) // 2:]) if soll is not None else ():
        sf.write("/tmp/teil.wav", teil, sr); teile.append(kennung("/tmp/teil.wav"))
    cos = lambda a, b: round(float(torch.nn.functional.cosine_similarity(a, b, dim=0)), 3)
    try:
        laute = lautschrift(ton16)
    except Exception as e:
        laute = "FEHLER " + repr(e)
    ok = len(re.findall(r"[iɪ]ː?ː?l+aɪn", laute))
    return {"datei": probe, "gesprochen": gesprochen, "treeline_ok": ok >= text.count("Treeline"), "laute": laute,
        "text_ok": round(difflib.SequenceMatcher(None, glatt(text), glatt(gehoert)).ratio(), 3),
        "stimme_wie_vorlage": cos(soll, kennung(probe)) if teile else 0, "anfang_wie_ende": cos(*teile) if teile else 0, "tonhoehe_hz": round(float(np.median(f0))),
        "lebendigkeit": round(float(np.std(12 * np.log2(f0 / np.median(f0)))), 2), "gehoert": gehoert, "woerter": woerter}

def waehle(liste, wav):
    """Erst richtige Aussprache, dann richtiger Text, dann gleiche Stimme und Lebendigkeit."""
    kand = [x for x in liste if x["treeline_ok"]] or liste
    top = max(x["text_ok"] for x in kand)
    bester = max((x for x in kand if x["text_ok"] >= top - .06), key=lambda x: x["lebendigkeit"] + 10 * x["stimme_wie_vorlage"] + 10 * x["anfang_wie_ende"])
    pathlib.Path(bester["datei"]).rename(wav)
    for x in liste:
        pathlib.Path(x["datei"]).unlink(missing_ok=True)
        print({k: v for k, v in x.items() if k != "woerter"}, flush=True)
    return {"bester": bester, "alle": [{k: v for k, v in x.items() if k != "woerter"} for x in liste]}

def klon(text, st, wav, versuche=3):
    """Spricht mit fester Vorlage (künstliche Stimme)."""
    import torch, soundfile as sf
    m = lade_base(); vor = st["vorlage"]
    if vor not in gemerkt:
        gemerkt[vor] = (m.create_voice_clone_prompt(ref_audio=vor, ref_text=st["vorlage_text"]), kennung(vor))
    prompt, soll = gemerkt[vor]; liste = []
    for n in range(versuche):
        torch.manual_seed(100 + n); g = sprechweise(text, n)
        w, sr = m.generate_voice_clone(text=g, language="German", voice_clone_prompt=prompt, max_new_tokens=700)
        probe = f"{wav[:-4]}_v{n}.wav"; sf.write(probe, w[0], sr); straffe(probe)
        liste.append(bewerte(probe, text, g, soll))
    return waehle(liste, wav)

def straffe(probe):
    """Kürzt Pausen, damit es flott klingt."""
    neu = probe[:-4] + "_s.wav"
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", probe, "-af", "silenceremove=start_periods=1:start_threshold=-42dB:stop_periods=-1:stop_duration=0.3:stop_threshold=-42dB:stop_silence=0.2", neu], check=True)
    pathlib.Path(neu).replace(probe)

def wahl(text, st, wav, versuche=3):
    """Neue Stimme nach Beschreibung, mehrere Versuche, der beste gewinnt."""
    import torch, soundfile as sf
    from qwen_tts import Qwen3TTSModel
    torch.set_num_threads(4)
    m = Qwen3TTSModel.from_pretrained("Qwen/Qwen3-TTS-12Hz-1.7B-VoiceDesign", device_map="cpu", dtype=torch.bfloat16, attn_implementation="sdpa")
    liste = []
    for n in range(versuche):
        torch.manual_seed(40 + n); g = sprechweise(text, n)
        w, sr = m.generate_voice_design(text=g, language="German", instruct=st["beschreibung"], max_new_tokens=400)
        probe = f"{wav[:-4]}_v{n}.wav"; sf.write(probe, w[0], sr); print(probe, round(len(w[0]) / sr, 1), "s roh", flush=True)
        straffe(probe); liste.append(bewerte(probe, text, g, None))
    return waehle(liste, wav)

def kokoro(text, st, wav):
    subprocess.run([sys.executable, "inference.py", text, str(pathlib.Path(wav).resolve())], cwd="modell", check=True)

def piper(text, st, wav):
    subprocess.run([sys.executable, "-m", "piper", "-m", "de_DE-thorsten-high", "--data-dir", "modell", "-f", wav, "--", text], check=True)

fehler = False
for datei in sorted(pathlib.Path("auftraege").glob("*.json")):
    if (pathlib.Path("fertig") / datei.stem).exists():
        continue
    auftrag = json.load(open(datei, encoding="utf-8"))
    ziel = pathlib.Path("aus") / datei.stem
    ziel.mkdir(parents=True, exist_ok=True)
    for name in auftrag["stimmen"]:
        st = stimmen[name]
        if st["programm"] != prog or (nur and nur != name):
            continue
        for satz, wert in auftrag["saetze"].items():
            text, tempo = (wert, 1.0) if isinstance(wert, str) else (wert["text"], wert.get("tempo", 1.0))
            basis = ziel / f"{name}_{satz}"
            info = {"stimme": name, "satz": satz, "text": text, "tempo": tempo}
            t = time.time()
            try:
                wav = str(basis) + ".wav"
                mehr = (auftrag.get("versuche", 3),) if prog in ("klon", "wahl") else ()
                werte = globals()[prog](text, st, wav, *mehr)
                if werte:
                    b = werte["bester"]
                    info["zeiten"] = [[x, round(a / tempo, 2), round(e / tempo, 2)] for x, a, e in b.pop("woerter")]
                    info["pruefung"] = werte
                info["rechenzeit_s"] = round(time.time() - t, 1)
                subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", wav, "-af", f"atempo={tempo},loudnorm=I=-14:TP=-1.5:LRA=11", "-ar", "44100", "-b:a", "192k", str(basis) + ".mp3"], check=True)
                info["laenge_s"] = round(float(subprocess.check_output(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", str(basis) + ".mp3"])), 2)
                pathlib.Path(wav).unlink()
            except Exception as e:
                fehler = True
                info["fehler"] = repr(e)
                traceback.print_exc()
            json.dump(info, open(str(basis) + ".json", "w", encoding="utf-8"), ensure_ascii=False, indent=1)
            print(info, flush=True)
sys.exit(1 if fehler else 0)
