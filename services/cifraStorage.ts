import { Platform } from "react-native";
import * as FileSystem from "expo-file-system/legacy";

export interface CifraData {
  id: string;
  title: string;
  tom: string;
  tomIndex?: number;
  tomType?: "maior" | "menor";
  content: string;
  contentHtml?: string;
  imageUri?: string;
  isImported?: boolean;
  urlImported?: string;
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

const IMAGES_DIR = FileSystem.documentDirectory + "images/";

async function ensureImagesDir(): Promise<void> {
  const info = await FileSystem.getInfoAsync(IMAGES_DIR);
  if (!info.exists) {
    await FileSystem.makeDirectoryAsync(IMAGES_DIR, { intermediates: true });
  }
}

export async function saveImage(cifraId: string, sourceUri: string): Promise<string> {
  if (isWeb) return sourceUri;
  await ensureImagesDir();
  const dest = IMAGES_DIR + cifraId + ".jpg";
  await FileSystem.copyAsync({ from: sourceUri, to: dest });
  return dest;
}

export async function deleteImage(cifraId: string): Promise<void> {
  if (isWeb) return;
  try {
    const path = IMAGES_DIR + cifraId + ".jpg";
    const info = await FileSystem.getInfoAsync(path);
    if (info.exists) {
      await FileSystem.deleteAsync(path);
    }
  } catch {}
}

export async function removeCifra(id: string): Promise<void> {
  const cifras = await readCifras();
  const filtered = cifras.filter((c) => c.id !== id);
  await writeCifras(filtered);
  await deleteImage(id);
}

export async function updateCifra(cifra: CifraData): Promise<void> {
  const cifras = await readCifras();
  const index = cifras.findIndex((c) => c.id === cifra.id);
  if (index !== -1) {
    const old = cifras[index];
    if (old.imageUri && old.imageUri !== cifra.imageUri) {
      await deleteImage(cifra.id);
    }
    cifras[index] = cifra;
    await writeCifras(cifras);
  }
}

export interface GroupCifraData {
  title: string;
  groupUuid: string;
  cifras: string[];
}

const GROUPS_PATH = FileSystem.documentDirectory + "groups.json";

async function readGroups(): Promise<GroupCifraData[]> {
  try {
    if (isWeb) {
      const json = localStorage.getItem("groups");
      return json ? JSON.parse(json) : [];
    }
    const json = await FileSystem.readAsStringAsync(GROUPS_PATH);
    return JSON.parse(json);
  } catch {
    return [];
  }
}

async function writeGroups(groups: GroupCifraData[]): Promise<void> {
  const data = JSON.stringify(groups);
  if (isWeb) {
    localStorage.setItem("groups", data);
    return;
  }
  await FileSystem.writeAsStringAsync(GROUPS_PATH, data);
}

export async function loadGroups(): Promise<GroupCifraData[]> {
  return readGroups();
}

export async function saveGroup(group: GroupCifraData): Promise<void> {
  const groups = await readGroups();
  const existing = groups.findIndex((g) => g.groupUuid === group.groupUuid);
  if (existing !== -1) {
    groups[existing] = group;
  } else {
    groups.unshift(group);
  }
  await writeGroups(groups);
}

export async function addCifraToGroup(groupUuid: string, cifraId: string): Promise<void> {
  const groups = await readGroups();
  const group = groups.find((g) => g.groupUuid === groupUuid);
  if (group && !group.cifras.includes(cifraId)) {
    group.cifras.push(cifraId);
    await writeGroups(groups);
  }
}

export async function removeGroup(groupUuid: string): Promise<void> {
  const groups = await readGroups();
  const filtered = groups.filter((g) => g.groupUuid !== groupUuid);
  await writeGroups(filtered);
}

export async function upsertCifra(cifra: CifraData): Promise<void> {
  const cifras = await readCifras();
  const index = cifras.findIndex((c) => c.id === cifra.id);
  if (index !== -1) {
    cifras[index] = cifra;
  } else {
    cifras.unshift(cifra);
  }
  await writeCifras(cifras);
}
