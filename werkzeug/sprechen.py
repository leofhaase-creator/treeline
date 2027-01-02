"""Spricht alle offenen Auftraege mit einem Programm (qwen, kokoro, piper). Ausgabe: aus/<auftrag>/<stimme>_<satz>.mp3 + .json"""
import json, pathlib, subprocess, sys, time, traceback

prog = sys.argv[1]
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

def klon(text, st, wav, versuche=3):
    """Spricht mit fester Vorlage. Mehrere Versuche, gewertet nach Text, gleicher Stimme und Lebendigkeit."""
    import difflib, re, torch, numpy as np, soundfile as sf, librosa
    from qwen_tts import Qwen3TTSModel
    from faster_whisper import WhisperModel
    if "k" not in gemerkt:
        torch.set_num_threads(4)
        gemerkt["k"] = Qwen3TTSModel.from_pretrained("Qwen/Qwen3-TTS-12Hz-1.7B-Base", device_map="cpu", dtype=torch.bfloat16, attn_implementation="sdpa")
        gemerkt["w"] = WhisperModel("small", device="cpu", compute_type="int8")
    m = gemerkt["k"]
    def kennung(datei):
        v = m.create_voice_clone_prompt(ref_audio=datei, x_vector_only_mode=True)[0].ref_spk_embedding
        return v.float().flatten()
    if st["vorlage"] not in gemerkt:
        gemerkt[st["vorlage"]] = (m.create_voice_clone_prompt(ref_audio=st["vorlage"], ref_text=st["vorlage_text"]), kennung(st["vorlage"]))
    prompt, soll = gemerkt[st["vorlage"]]
    glatt = lambda t: re.sub(r"[^a-zäöüß ]", "", t.lower()).split()
    liste = []
    for n in range(versuche):
        torch.manual_seed(100 + n)
        w, sr = m.generate_voice_clone(text=text, language="German", voice_clone_prompt=prompt, max_new_tokens=700)
        probe = f"{wav[:-4]}_v{n}.wav"
        sf.write(probe, w[0], sr)
        seg, _ = gemerkt["w"].transcribe(librosa.load(probe, sr=16000)[0], language="de", word_timestamps=True)
        woerter = [(x.word.strip(), round(x.start, 2), round(x.end, 2)) for s in seg for x in s.words]
        gehoert = " ".join(x[0] for x in woerter)
        f0, _, _ = librosa.pyin(librosa.load(probe, sr=16000)[0], fmin=60, fmax=400, sr=16000)
        f0 = f0[~np.isnan(f0)]
        mitte = len(w[0]) // 2
        teile = []
        for k, teil in enumerate((w[0][:mitte], w[0][mitte:])):
            sf.write("/tmp/teil.wav", teil, sr); teile.append(kennung("/tmp/teil.wav"))
        cos = lambda a, b: round(float(torch.nn.functional.cosine_similarity(a, b, dim=0)), 3)
        liste.append({"datei": probe, "text_ok": round(difflib.SequenceMatcher(None, glatt(text), glatt(gehoert)).ratio(), 3),
            "stimme_wie_vorlage": cos(soll, kennung(probe)), "anfang_wie_ende": cos(*teile),
            "tonhoehe_hz": round(float(np.median(f0))), "lebendigkeit": round(float(np.std(12 * np.log2(f0 / np.median(f0)))), 2),
            "gehoert": gehoert, "woerter": woerter})
        print({k: v for k, v in liste[-1].items() if k != "woerter"}, flush=True)
    bester_text = max(x["text_ok"] for x in liste)
    gut = [x for x in liste if x["text_ok"] >= bester_text - .04]
    bester = max(gut, key=lambda x: x["lebendigkeit"] + 10 * x["stimme_wie_vorlage"] + 10 * x["anfang_wie_ende"])
    pathlib.Path(bester["datei"]).rename(wav)
    for x in liste:
        pathlib.Path(x["datei"]).unlink(missing_ok=True)
    return {"bester": bester, "alle": [{k: v for k, v in x.items() if k not in ("woerter", "gehoert")} for x in liste]}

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
        if st["programm"] != prog:
            continue
        for satz, wert in auftrag["saetze"].items():
            text, tempo = (wert, 1.0) if isinstance(wert, str) else (wert["text"], wert.get("tempo", 1.0))
            basis = ziel / f"{name}_{satz}"
            info = {"stimme": name, "satz": satz, "text": text, "tempo": tempo}
            t = time.time()
            try:
                wav = str(basis) + ".wav"
                mehr = (auftrag.get("versuche", 3),) if prog == "klon" else ()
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
