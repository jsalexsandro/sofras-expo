import { Platform } from "react-native";
import * as FileSystem from "expo-file-system/legacy";

export interface CifraData {
  id: string;
  title: string;
  tom: string;
  content: string;
  contentHtml?: string;
}

const isWeb = Platform.OS === "web";

const FILE_PATH = FileSystem.documentDirectory + "cifras.json";

async function readCifras(): Promise<CifraData[]> {
  try {
    if (isWeb) {
      const json = localStorage.getItem("cifras");
      return json ? JSON.parse(json) : [];
    }
    const json = await FileSystem.readAsStringAsync(FILE_PATH);
    return JSON.parse(json);
  } catch {
    return [];
  }
}

async function writeCifras(cifras: CifraData[]): Promise<void> {
  const data = JSON.stringify(cifras);
  if (isWeb) {
    localStorage.setItem("cifras", data);
    return;
  }
  await FileSystem.writeAsStringAsync(FILE_PATH, data);
}

export async function loadCifras(): Promise<CifraData[]> {
  return readCifras();
}

export async function saveCifra(cifra: CifraData): Promise<void> {
  const cifras = await readCifras();
  cifras.unshift(cifra);
  await writeCifras(cifras);
}

export async function removeCifra(id: string): Promise<void> {
  const cifras = await readCifras();
  const filtered = cifras.filter((c) => c.id !== id);
  await writeCifras(filtered);
}
