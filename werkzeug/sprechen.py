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

def kokoro(text, st, wav):
    subprocess.run([sys.executable, "inference.py", text, str(pathlib.Path(wav).resolve())], cwd="modell", check=True)

def piper(text, st, wav):
    subprocess.run([sys.executable, "-m", "piper", "-m", "de_DE-thorsten-high", "--data-dir", "modell", "-f", wav, "--", text], check=True)

fehler = False
for datei in sorted(pathlib.Path("auftraege").glob("*.json")):
    if (pathlib.Path("fertig") / datei.stem / "fertig.txt").exists():
        continue
    auftrag = json.load(open(datei, encoding="utf-8"))
    ziel = pathlib.Path("aus") / datei.stem
    ziel.mkdir(parents=True, exist_ok=True)
    for name in auftrag["stimmen"]:
        st = stimmen[name]
        if st["programm"] != prog:
            continue
        for satz, text in auftrag["saetze"].items():
            basis = ziel / f"{name}_{satz}"
            info = {"stimme": name, "satz": satz, "text": text}
            t = time.time()
            try:
                wav = str(basis) + ".wav"
                globals()[prog](text, st, wav)
                info["rechenzeit_s"] = round(time.time() - t, 1)
                subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", wav, "-af", "loudnorm=I=-14:TP=-1.5:LRA=11", "-ar", "44100", "-b:a", "192k", str(basis) + ".mp3"], check=True)
                info["laenge_s"] = round(float(subprocess.check_output(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", str(basis) + ".mp3"])), 2)
                pathlib.Path(wav).unlink()
            except Exception as e:
                fehler = True
                info["fehler"] = repr(e)
                traceback.print_exc()
            json.dump(info, open(str(basis) + ".json", "w", encoding="utf-8"), ensure_ascii=False, indent=1)
            print(info, flush=True)
sys.exit(1 if fehler else 0)
