#!/usr/bin/env python3
"""Generate one narration MP3 from a script with Kokoro v1.0.

Usage: python3 narrate.py MODEL_DIR SCRIPT.txt OUT.mp3

Script format: one sentence per line; a blank line is a section break.
Settings: voice bf_alice, en-gb, speed 0.95; 0.4s lead-in, 0.5s between
sentences, 1.0s between sections; MP3 at 96 kbps (needs ffmpeg).
"""
import os
import re
import subprocess
import sys
import tempfile

import numpy as np
import soundfile as sf
from kokoro_onnx import Kokoro

VOICE, LANG, SPEED = "bf_alice", "en-gb", 0.95
LEAD_IN, SENTENCE_GAP, SECTION_GAP = 0.4, 0.5, 1.0
BITRATE = "96k"


ONES = "zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen".split()
TENS = "_ _ twenty thirty forty fifty sixty seventy eighty ninety".split()
PLURAL_TENS = {"twenty": "twenties", "thirty": "thirties", "forty": "forties", "fifty": "fifties",
               "sixty": "sixties", "seventy": "seventies", "eighty": "eighties", "ninety": "nineties"}


def two_digits(n):
    if n < 20:
        return ONES[n]
    t, o = divmod(n, 10)
    return TENS[t] + ("-" + ONES[o] if o else "")


def year_words(y, decade=False):
    """1988 -> nineteen eighty-eight, 1901 -> nineteen oh-one, 1900 ->
    nineteen hundred, 2005 -> two thousand and five, 2023 -> twenty
    twenty-three. decade=True: 1980 -> nineteen eighties."""
    hi, lo = divmod(y, 100)
    if decade:
        if lo == 0:
            return "two thousands" if y == 2000 else two_digits(hi) + " hundreds"
        head = two_digits(hi)
        return head + " " + PLURAL_TENS.get(two_digits(lo), two_digits(lo) + "s")
    if 2000 <= y <= 2009:
        return "two thousand" + (" and " + ONES[lo] if lo else "")
    if lo == 0:
        return two_digits(hi) + " hundred"
    if lo < 10:
        return two_digits(hi) + " oh-" + ONES[lo]
    return two_digits(hi) + " " + two_digits(lo)


# A four-digit year 1000-2099, or a decade like 1980s, standing alone: not
# part of a longer number such as 1,700 or £131,632.
YEAR_RE = re.compile(r"(?<![\d,.£$])(1\d{3}|20\d{2})(s?)(?![\d,]\d|\d)")


# Words Kokoro mispronounces, respelled so it says them as locals do.
# Whole words only; add more as they turn up.
PRONOUNCE = {
    "Tayyab": "Tie-yab",  # Mohammed Tayyab, Tayyabs restaurant
    "Tayyabs": "Tie-yabs",
    "Haynau": "High-now",  # Austrian general
    "Costermongers": "Coster-mungguhs",
    "Clottey": "Klottee",  # Serge Attukwei Clottey
    "Attukwei": "Ah-took-way",
    "Sofaer": "So-fair",  # Julian Sofaer, architect
    "Tregothnan": "Treh-goth-nun",  # Cornish name
    "Segelman": "Seegle-man",  # Frances Segelman
    "Henriques": "Hen-reeks",  # Julian Henriques
    "imaone": "Eema-oh-nay",
    "Woodwarde": "Woodward",
    "Tredegar": "Truh-deeger",  # tre-DEE-gar, not TRED-eh-gar
    "Jamme": "Jahmee",  # JAH-mee (Brick Lane Jamme Masjid)
    "Masjid": "Moss-jid",  # MOSS-jid
    "Minar": "Mee-nar",  # mee-NAR (Shaheed Minar)
    "Prousch": "Proosh",  # Gilbert Prousch
    "Geffrye": "Jeffree",  # said like Jeffrey
    "Ogier": "Oh-zhee-yay",  # French: oh-zhee-AY
    "Kropotkin": "Kruh-pot-kin",  # kruh-POT-kin
    "Croydon": "Croydn",  # Kroy-dn, not Kroy-don
    "Adshead": "Adz-hed",  # AD-z-hed
    "Goupil": "Goo-peel",  # goo-PEEL
    "Iguanodon": "Ig-wah-no-don",  # ig-WAH-no-don
    "Scheemakers": "Skay-makers",  # SKAY-mah-kers
    "Castlereagh": "Cassel-ray",  # KASS-el-ray
    "Oonagh": "Oona",  # OO-na, like Una
    "Adedipe": "Ah-deh-dee-peh",  # ah-deh-DEE-peh
    "Chinakwe": "Chee-nah-kweh",  # chee-NAH-kweh
    "Eko": "Ekko",  # EH-ko
    "Cresy": "Creesy",  # CREE-see
    "László": "Lasslo",  # LASS-lo
    "Towneley": "Townlee",  # TOWN-lee
    "Glasgow": "Glahsgo",  # Glars-go, not Glaz-go
    "Sydenham": "Sidnum",  # SID-num, not SY-den-ham
    "Dadabhai": "Dahdahbye",  # DAH-dah-bye
    "Naoroji": "Now-rohji",  # now-ROH-jee
    "Dulwich": "Dullitch",  # DULL-itch, no w
    "Portobello": "Porta-bello",  # Port-a-BELL-o
    "Havelock": "Havlock",  # HAV-lock, not HAYV-lock
    "Domesday": "Doomsday",  # the Domesday Book
    "Bussey": "Bus-ee",  # BUS-ee, the Peckham building
    "Damilola": "Dammy-ola",  # DAM-ee-OH-la, not DAY-mi-lola
    "Leitch": "Leech",  # Archibald Leitch, the stadium architect
    "Baden-Powell": "Bayden Pole",  # BAY-den POLE
    "Rindt": "Rint",  # Jochen Rindt
    "Kail": "Kale",  # Edgar Kail, Dulwich Hamlet
    "Victory VI": "Victory Six",  # HMS Victory VI, the Crystal Palace naval base
    "Southwark": "Sutherck",  # SUTH-uk
    "Woolwich": "Woolitch",  # WOOL-itch, no w
    "Eltham": "Eltum",  # ELT-um, no th
    "Caröe": "Carrow",  # CA-row, W. D. Caröe the architect
    "Gervais": "Zhervay",  # zher-VAY, Eugène-Jacques Gervais
    "Menier": "Menyay",  # MEN-ee-ay, the French chocolate firm
    "Searles": "Surls",  # SURLS, Michael Searles the architect
    "Cabanel": "Cabba-nell",  # CAB-a-nel, Rudolph Cabanel
    "Anerley": "Annerlee",  # AN-er-lee
    "Haslehurst": "Hazelhurst",  # HAZEL-hurst, Edward Haslehurst, the library architect
    "Streatfeild": "Stretfield",  # STRET-field, T. E. C. Streatfeild, the Foresters Hall architect
    "Segal": "Seagol",  # SEA-gol, Walter Segal the self-build architect
    "Metropolitano": "Metro-pollee-tahno",  # meh-troh-pol-lee-TAH-noh, Mercato Metropolitano
    "Perronet": "Pairo-nay",  # PAIR-oh-nay, Perronet House
    "Xinjiang": "Shin-jyang",  # SHIN-jyang
    "Laban": "Lahban",  # LAH-ban, Rudolf Laban and the Laban Building
    "Beaulieu": "Beulee",  # BEW-lee, Beaulieu Heights
    "Heneghan": "Hennahan",  # HEN-a-han, Heneghan Peng the architects
    "Lifschutz": "Lifshoots",  # LIF-shoots, Lifschutz Davidson Sandilands
    "Hawkins\\Brown": "Hawkins Brown",  # the architects; don't read the backslash
    "Fani-Kayode": "Fanny Ka-yoh-day",  # Rotimi Fani-Kayode, the photographer
    # Feibusch: Kokoro's own FAY-buhsh is right, so no respelling.
    "Kossowski": "Kohsoffsky",  # koh-SOFF-skee, Adam Kossowski the ceramicist
    "Liphook": "Lip-hook",  # LIP-hook, not LIF-ook (Liphook Crescent, Forest Hill)
    "Herzog": "Hertsog",  # HERT-sog, Herzog & de Meuron
    "Meuron": "Mur-ron",  # mur-ON, not MYOO-ron
    "Inam": "Inahm",  # in-AHM, Inam Bashir (Docklands bombing)
    "Bashir": "Basheer",  # ba-SHEER
    "Mæ": "My",  # the architects of the John Morden Centre
    # The Firkin pubs' Latin motto: left out of the audio, which keeps
    # the translation that follows it ("drink until you die").
    "motto was Usque ad Mortem Bibendum": "motto was",
    # Roman numerals that aren't regnal (Kokoro says "Roman four").
    "Gipsy Moth IV": "Gipsy Moth Four",
    "Highpoint I": "Highpoint One",
    "Equivalent VIII": "Equivalent Eight",
    "Balamii": "Bala-mee",  # BAH-la-mee, the Peckham radio station (not -mee-eye)
    "Nu:Tone": "New Tone",  # the drum and bass producer; don't read the colon
    "Buccleuch": "Buh-kloo",  # buh-KLOO, the Dukes of Buccleuch (The Pagoda)
    "O’Riordain": "Oh-reer-dawn",  # oh-REER-dawn, Evin O'Riordain of The Kernel
    "Bellot": "Bel-loh",  # bel-LOH, Joseph René Bellot, French
    "chinoiserie": "sheen-wahz-ree",  # sheen-WAHZ-ree
    "Havre": "Ahv",  # Le Havre: luh AHV
    "M’Naghten": "Mac-nawten",  # mak-NAW-tn, Daniel M'Naghten and the M'Naghten Rules
    "Stjernstedt": "Shairn-stet",  # Rosemary Stjernstedt, architect of Central Hill
    "clerestory": "clear-story",
    "Mæ": "My",  # the architecture practice behind the John Morden Centre
    "dell’Orologio": "dell-orro-loh-joh",  # Torre dell'Orologio, Venice
    "Bomee Ki": "Boh-mee Kee",  # chef at Sollip
    "Masham": "Mass-um",  # North Yorkshire brewing town
    "Anspach": "Anspack",  # Anspach & Hobday
    "Manze": "Man-zee",
    "Kagyu Samye Dzong": "Kag-yoo Sam-yay Zong",
    "Capel-y-Boro": "Cappel uh Borro",
    "Mouchel": "Moo-shell",
    "Cheylesmore": "Chailz-more",
    "Sieveking": "Seeve-king",
    # City and East London names.
    "Holborn": "Hoh-bun",
    "Clerkenwell": "Clarken-well",
    "Brunel": "Broonell",  # broo-NEL
    "Brunels": "Broonells",
    "Pepys": "Peeps",
    "Lubetkin": "Loo-bet-kin",
    "Coutts": "Koots",
    "Chiswell": "Chizwell",
    "Myddelton": "Middleton",
    "Gough": "Goff",
    "Gould": "Goold",
    "Goulden": "Goolden",
    "Mainwaring": "Mannering",
    "Knollys": "Nohlz",
    "Denys": "Dennis",
    "Poirot": "Poo-ah-roh",
    "Suchet": "Soo-shay",
    "Vinci": "Vinchee",
    "Chaim": "Hyme",
    "Schiff": "Shiff",
    "Whiteread": "White-red",
    "Tuomey": "Toomey",
    "Pellicci": "Pelleechee",
    "Capocci": "Kapotchee",
    "Commerciale": "Commair-chahlay",
    "Italiana": "Ital-yahna",
    "Kusama": "Koo-sahma",
    "Yayoi": "Yah-yoy",
    "Ernő": "Air-no",
    "Mies": "Meece",
    "Rohe": "Roh-uh",
    "Mewès": "May-vess",
    "Bloomberg": "Bloom-berg",
    "Viñoly": "Vin-yoh-lee",
    "Moderne": "Moh-dairn",
    "Muamba": "Moo-ahmba",
    "Conran": "Con-ran",
    "Aston": "Ass-tun",
    "AHMM": "Eh Aitch Em Em",
    "NGA": "N G A",
    "HAC": "Aitch Eigh See",
    "ITV": "Eye Tee Vee",
    # Stops added 30 December 2026.
    "Passchendaele": "Pashendale",  # PASH-en-dale
    "Dudgeon": "Dudjen",  # DUD-jun, Dudgeon's Wharf
    "Geste": "Zhest",  # Beau Geste
    "Crêpe": "Crep",
    "Cicely": "Sissily",  # SISS-i-lee
    "Courtneidge": "Cortnidge",  # KORT-nij, Cicely Courtneidge
    "Serotta": "Suh-rotter",  # suh-ROT-a, Ben Serotta
    "Witcomb": "Witcum",  # WIT-cum, Witcomb Cycles
    "Parkesine": "Parkezeen",  # PARK-a-zeen
    "Gotha": "Gohta",  # GOH-ta, the German bombers
    "Barbirolli": "Barby-Rolley",  # stress on the third syllable, Sir John Barbirolli
}

# Regnal numbers: Henry VIII → Henry the Eighth, John Paul II → John Paul
# the Second. Kokoro reads "VIII" as "Roman eight" and "I" as "eye".
ROMAN = {"I": 1, "II": 2, "III": 3, "IV": 4, "V": 5, "VI": 6, "VII": 7, "VIII": 8, "IX": 9, "X": 10}
ORDINAL = ["", "First", "Second", "Third", "Fourth", "Fifth", "Sixth", "Seventh", "Eighth", "Ninth", "Tenth"]
REGNAL_NAMES = ("Anne Charles Edward Elizabeth George Haakon Henry James John Mary Mutesa Olav "
                "Paul Richard Victoria William Gheyn").split()
REGNAL_RE = re.compile(r"\b(" + "|".join(REGNAL_NAMES) + r") (X|IX|IV|V?I{1,3}|V)\b")
# Listed buildings: Grade II* → Grade two-star.
GRADE_RE = re.compile(r"\bGrade (II|I)\b(\*)?")
PRONOUNCE_RE = re.compile(r"\b(" + "|".join(map(re.escape, PRONOUNCE)) + r")\b")


# A year range like 1840–41 or 1904/5: "eighteen forty to forty-one",
# "nineteen oh-four or oh-five".
YEAR_RANGE_RE = re.compile(r"(?<![\d,.£$])(1\d{3}|20\d{2})([–/-])(\d{1,2})(?![\d,]\d|\d)")


# A day and month like 12 April: "the twelfth of April", as people say it.
MONTHS = ("January February March April May June July August September October "
          "November December").split()
DATE_RE = re.compile(r"(?<![\d.,£$])(\b[Tt]he )?([1-9]|[12]\d|3[01])(?:st|nd|rd|th)? (" + "|".join(MONTHS) + r")\b")
DAY_WORDS = ("first second third fourth fifth sixth seventh eighth ninth tenth eleventh twelfth "
             "thirteenth fourteenth fifteenth sixteenth seventeenth eighteenth nineteenth twentieth").split()


def day_words(n):
    if n <= 20:
        return DAY_WORDS[n - 1]
    if n == 30:
        return "thirtieth"
    return ("twenty-" if n < 30 else "thirty-") + DAY_WORDS[n % 10 - 1]


def range_end(n):
    return ("oh-" + ONES[n]) if n < 10 else two_digits(n)


def speakable(line):
    line = DATE_RE.sub(lambda m: f"{m.group(1) or 'the '}{day_words(int(m.group(2)))} of {m.group(3)}", line)
    line = YEAR_RANGE_RE.sub(lambda m: year_words(int(m.group(1))) +
                             (" or " if m.group(2) == "/" else " to ") + range_end(int(m.group(3))), line)

    def repl(m):
        y = int(m.group(1))
        if m.group(2):
            return year_words(y, decade=True) if y % 10 == 0 else m.group(0)
        return year_words(y)
    line = PRONOUNCE_RE.sub(lambda m: PRONOUNCE[m.group(1)], line)
    # The Peckham art collective: its "!" marks would be read as exclamations.
    line = line.replace("!Wowow!", "Wow-wow")
    line = REGNAL_RE.sub(lambda m: f"{m.group(1)} the {ORDINAL[ROMAN[m.group(2)]]}", line)
    line = GRADE_RE.sub(lambda m: "Grade " + ("one" if m.group(1) == "I" else "two") + ("-star" if m.group(2) else ""), line)
    # A football score to nil: 1–0 → "one nil", as people say it.
    line = re.sub(r"(?<![\d–.])(\d)–0(?![\d–])", r"\1 nil", line)
    line = YEAR_RE.sub(repl, line)
    return PRICE_RE.sub(price_words, line)


# Prices said as people say them: £290 million → 290 million pounds,
# £3.5m → 3.5 million pounds, £298.86 → 298 pounds 86, £1 → 1 pound.
# Runs after the year fix, so £1850 isn't read as a year.
PRICE_RE = re.compile(r"£(\d+(?:,\d{3})*(?:\.\d+)?)(?:\s?(million|billion|thousand)\b|(m|bn|k)\b)?")
PRICE_UNITS = {"m": "million", "bn": "billion", "k": "thousand"}


def price_words(m):
    num, unit = m.group(1), m.group(2) or PRICE_UNITS.get(m.group(3))
    if unit:
        return f"{num} {unit} pounds"
    whole, _, pence = num.partition(".")
    words = f"{whole} pound" + ("" if whole == "1" else "s")
    return f"{words} {pence}" if len(pence) == 2 and pence != "00" else words


# Southern English BATH words: said with a long "ah" (cast = kahst), where
# Kokoro's en-gb gives the short northern "a". Words like cat, man,
# classic and plastic keep the short "a", as they do in the south.
BATH_WORDS = """
advance advantage after afternoon afterwards aftermath answer ask aunt
basket bath blast brass branch calf castle cast chance chant clasp class
command craft dance demand disaster draft example fast France ghastly glass
graft grant graph grasp grass half last laugh mask mast master nasty pass
past pastor path plant plaster raft rafter rather sample shaft slant staff
task vast
craftsman craftsmen craftsmanship glasshouse glasshouses pathway pathways
""".split()
BATH_SUFFIXES = ["", "s", "es", "ed", "d", "ing", "er", "ers", "ly", "y"]
BATH_FORMS = {w.lower() + suf for w in BATH_WORDS for suf in BATH_SUFFIXES}
# dance -> dancing, danced: the e drops before -ing / -ed.
BATH_FORMS |= {w.lower()[:-1] + suf for w in BATH_WORDS if w.endswith("e") for suf in ("ing", "ed", "er", "ers")}
WORD_RE = re.compile(r"[A-Za-z]+")
COMPOUND_RE = re.compile(r"\b[A-Za-z]+(?:-[A-Za-z]+)+\b")
# Where a word's phonemes start and end inside a sentence's phonemes.
PH_EDGE_L = r"(?<![^\s.,;:!?—–\"“”‘’()\-])"
PH_EDGE_R = r"(?=$|[\sˈˌ.,;:!?—–\"“”‘’()\-])"
_word_ph = {}


def southern(kokoro, sentence):
    """The sentence's phonemes, with BATH words given the long ɑː."""
    # Kokoro runs a hyphenated compound into one word (fast-moving →
    # fˈastmˈuːvɪŋ), hiding the BATH word inside it, so split those apart.
    sentence = COMPOUND_RE.sub(
        lambda m: m.group(0).replace("-", " ")
        if any(p.lower() in BATH_FORMS for p in m.group(0).split("-")) else m.group(0), sentence)
    ph = kokoro.tokenizer.phonemize(sentence, LANG)
    for word in {w for w in WORD_RE.findall(sentence) if w.lower() in BATH_FORMS}:
        if word not in _word_ph:
            p = kokoro.tokenizer.phonemize(word, LANG).strip(" .")
            # The first short a, not the a of a diphthong (aɪ, aʊ).
            _word_ph[word] = (p, re.sub(r"a(?![ɪʊː])", "ɑː", p, count=1))
        old, new = _word_ph[word]
        if old != new:
            ph = re.sub(PH_EDGE_L + re.escape(old) + PH_EDGE_R, new, ph)
    return ph


# Lines Kokoro can't say right from text: exact phonemes and speed. A
# one-word title at the normal pace, ending in a full stop, drags out
# ("Here." came out as "hereee"), so it's said quicker with no stop.
LINE_OVERRIDE = {
    "Here.": ("hˈiə", 1.4),  # the-line-here, the "Here 24,859" sign
    # At the normal pace the title's last word came out as "Muse-ee-ent".
    "Horniman Museum.": ("hˈɔːnɪmən mjuːzˈiəm", 1.2),
    # At the normal pace with the full stop the title came out as "Michael Caines".
    "Michael Caine.": ("mˈaɪkəl kˈeɪn", 1.2),
    # The same with this title: it came out as "Daniel Morgans".
    "Axe murder of Daniel Morgan.": ("ˈaks mˈɜːdəɹ ɒv dˈanjəl mˈɔːɡən", 1.2),
}
TITLE_FAST = 1.2  # speed for titles ending in "Museum." (see render)


def sections(path):
    """The script as a list of sections, each a list of sentences."""
    out, cur = [], []
    with open(path, encoding="utf-8") as f:
        for line in f:
            line = line.strip()
            if line:
                cur.append(speakable(line))
            elif cur:
                out.append(cur)
                cur = []
    if cur:
        out.append(cur)
    return out


def render(kokoro, script, out):
    """Narrate one script file to an MP3 at out."""
    sr, parts = None, []

    def silence(sec):
        return np.zeros(int(sr * sec), dtype=np.float32)

    for i, sec in enumerate(sections(script)):
        for j, sentence in enumerate(sec):
            ph, speed = LINE_OVERRIDE.get(sentence) or (southern(kokoro, sentence), SPEED)
            # A title ending in "Museum." at the normal pace comes out as
            # "Muse-ee-ent"; quicker and with no full stop it ends "-um".
            if i == 0 and j == 0 and sentence.endswith("Museum.") and sentence not in LINE_OVERRIDE:
                ph, speed = ph.rstrip(". "), TITLE_FAST
            samples, rate = kokoro.create(ph, voice=VOICE, speed=speed,
                                          lang=LANG, is_phonemes=True)
            if sr is None:
                sr = rate
                parts.append(silence(LEAD_IN))
            elif j == 0:
                parts.append(silence(SECTION_GAP))
            else:
                parts.append(silence(SENTENCE_GAP))
            parts.append(np.asarray(samples, dtype=np.float32))
    if sr is None:
        raise ValueError(script + " is empty")

    with tempfile.NamedTemporaryFile(suffix=".wav", delete=False) as tmp:
        wav = tmp.name
    try:
        sf.write(wav, np.concatenate(parts), sr)
        subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", wav,
                        "-codec:a", "libmp3lame", "-b:a", BITRATE, out], check=True)
    finally:
        os.remove(wav)


def main():
    if len(sys.argv) != 4:
        sys.exit(__doc__)
    model_dir, script, out = sys.argv[1:]
    kokoro = Kokoro(os.path.join(model_dir, "kokoro-v1.0.onnx"),
                    os.path.join(model_dir, "voices-v1.0.bin"))
    render(kokoro, script, out)
    print(out)


if __name__ == "__main__":
    main()
