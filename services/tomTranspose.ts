const CHROMATIC = ["A", "Bb", "B", "C", "Db", "D", "Eb", "E", "F", "F#", "G", "Ab"];

const NOTE_ALIASES: Record<string, string> = {
  "A#": "Bb",
  "C#": "Db",
  "D#": "Eb",
  "G#": "Ab",
  Db: "Db",
  Eb: "Eb",
  Gb: "F#",
  Ab: "Ab",
  Bb: "Bb",
};

export function classifyTom(tom: string): "maior" | "menor" {
  const t = tom.trim();
  if (t.length >= 2 && t[t.length - 1] === "m") return "menor";
  if (t.length >= 3 && t[t.length - 2] === "m") return "menor";
  return "maior";
}

export function indexTom(tom: string): number {
  const t = tom.trim().replace(/\s/g, "");
  const withoutM = t.endsWith("m") ? t.slice(0, -1) : t;
  const normalized = NOTE_ALIASES[withoutM] ?? withoutM;
  const idx = CHROMATIC.indexOf(normalized);
  return idx >= 0 ? idx : 0;
}

export function transposeTom(tom: string, semitones: number): string {
  const isMinor = classifyTom(tom) === "menor";
  const root = isMinor ? tom.slice(0, -1) : tom;
  const normalized = NOTE_ALIASES[root] ?? root;
  const idx = CHROMATIC.indexOf(normalized);
  if (idx === -1) return tom;
  const newIdx = ((idx + semitones) % 12 + 12) % 12;
  return isMinor ? CHROMATIC[newIdx] + "m" : CHROMATIC[newIdx];
}

function transposeNote(note: string, semitones: number): string {
  const normalized = NOTE_ALIASES[note] ?? note;
  const idx = CHROMATIC.indexOf(normalized);
  if (idx === -1) return note;
  const newIdx = ((idx + semitones) % 12 + 12) % 12;
  return CHROMATIC[newIdx];
}

function parseChord(chord: string): { root: string; modifier: string; bass: string } {
  const trimmed = chord.trim();
  const slashIdx = trimmed.lastIndexOf("/");
  let bass = "";
  let main = trimmed;
  if (slashIdx > 0) {
    bass = trimmed.slice(slashIdx + 1);
    main = trimmed.slice(0, slashIdx);
  }
  if (main.length >= 2 && /^[A-G][#b]$/.test(main.slice(0, 2))) {
    return { root: main.slice(0, 2), modifier: main.slice(2), bass };
  }
  if (/^[A-G]$/.test(main[0])) {
    return { root: main[0], modifier: main.slice(1), bass };
  }
  return { root: main, modifier: "", bass };
}

export function transposeChord(chord: string, semitones: number): string {
  const trimmed = chord.trim();
  if (!trimmed) return chord;
  const { root, modifier, bass } = parseChord(trimmed);
  const newRoot = transposeNote(root, semitones);
  const newBass = bass ? "/" + transposeNote(bass, semitones) : "";
  return newRoot + modifier + newBass;
}

const CHORD_TOKEN = /^[A-G][#b]?(m|dim|aug|°|\+|[2-9]|1[13]|sus[24]?|add[249]?|maj[79]?|6|9|11|13)?(\/[A-G][#b]?)?$/;

function isChordToken(token: string): boolean {
  return CHORD_TOKEN.test(token.trim());
}

export function transposeContent(content: string, semitones: number): string {
  if (!semitones) return content;
  return content
    .split("\n")
    .map((line) => {
      const words = line.split(/(\s+)/);
      return words
        .map((w) => (isChordToken(w) ? transposeChord(w, semitones) : w))
        .join("");
    })
    .join("\n");
}

export function transposeContentHtml(html: string, semitones: number): string {
  if (!semitones) return html;
  return html.replace(/<b>([^<]+)<\/b>/g, (_, chord) => {
    return "<b>" + transposeChord(chord, semitones) + "</b>";
  });
}
