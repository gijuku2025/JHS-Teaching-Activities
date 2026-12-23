"""Record the Earth Karuta audio with Kokoro. Run: python3 make_audio.py"""
from pathlib import Path
import numpy as np
import soundfile as sf
from kokoro import KPipeline

VOICE = "af_heart"   # try bf_emma with lang_code="b" for British English
SPEED = 0.85         # lower = slower

LINES = {
    "first1": "The Earth has land, and",
    "first2": "There is more",
    "first3": "Oceans are",
    "first4": "Continents are",
    "first5": "Islands are small",
    "first6": "Landlocked countries",
    "first7": "Regions are groups of",
    "first8": "Japan is not part of a continent,",
    "second1": "the Earth has sea.",
    "second2": "sea than land.",
    "second3": "large areas of sea.",
    "second4": "large areas of land.",
    "second5": "areas of land.",
    "second6": "have no sea.",
    "second7": "continents and islands.",
    "second8": "but Japan is part of the region of Asia.",
    "bow": "Please bow. Study the cards.",
    "thanks": "Thank you for the match."
}

out = Path(__file__).parent / "audio"
out.mkdir(exist_ok=True)
pipeline = KPipeline(lang_code="a")

for name, text in LINES.items():
    parts = [np.asarray(audio) for _, _, audio in pipeline(text, voice=VOICE, speed=SPEED)]
    sf.write(out / f"{name}.mp3", np.concatenate(parts), 24000, format="MP3")
    print(f"{name}.mp3  {text}")
print("Done. Upload the audio folder to GitHub.")
