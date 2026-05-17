import { Text, StyleSheet } from "react-native";
import { colors, fonts } from "@/constants/theme";

interface HtmlCifraProps {
  html: string;
  fontSize?: number;
}

function parseHtmlToSegments(html: string): { text: string; isChord: boolean }[] {
  const segments: { text: string; isChord: boolean }[] = [];
  const parts = html.split(/(<b>|<\/b>)/);
  let inBold = false;

  for (const part of parts) {
    if (part === "<b>") {
      inBold = true;
    } else if (part === "</b>") {
      inBold = false;
    } else if (part) {
      segments.push({ text: part, isChord: inBold });
    }
  }

  return segments;
}

export default function HtmlCifra({ html, fontSize }: HtmlCifraProps) {
  const segments = parseHtmlToSegments(html);
  const fs = fontSize ?? fonts.size.md;
  const lh = Math.round(fs * 1.5);

  return (
    <Text style={[styles.base, { fontSize: fs, lineHeight: lh }]} selectable>
      {segments.map((seg, i) =>
        seg.isChord ? (
          <Text key={i} style={styles.chord}>
            {seg.text}
          </Text>
        ) : (
          <Text key={i}>{seg.text}</Text>
        )
      )}
    </Text>
  );
}

const styles = StyleSheet.create({
  base: {
    color: colors.text,
    fontFamily: "monospace",
  },
  chord: {
    color: colors.primary,
    fontWeight: fonts.weight.bold,
  },
});
