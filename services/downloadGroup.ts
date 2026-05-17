import axios from "axios";
import { upsertCifra, saveGroup, type CifraData, type GroupCifraData } from "./cifraStorage";

const API_BASE = "https://sofras-api-next.vercel.app";

interface BoxItem {
  id: string;
  title: string;
  tom: string;
  content: string;
  contentHtml: string;
  tomIndex: number;
  tomType: string;
}

interface DownloadGroupResponse {
  groupUuid: string;
  title: string;
  cifras: string[];
  box: BoxItem[];
  sharedID: string;
  createdAt: string;
  updatedAt: string;
}

export async function downloadGroup(sharedID: string): Promise<string> {
  const res = await axios.get<DownloadGroupResponse>(
    `${API_BASE}/api/shared/${sharedID}`
  );

  const data = res.data;

  for (const item of data.box) {
    const cifra: CifraData = {
      id: item.id,
      title: item.title,
      tom: item.tom,
      content: item.content,
      contentHtml: item.contentHtml || undefined,
      tomIndex: item.tomIndex,
      tomType: item.tomType as "maior" | "menor" | undefined,
    };
    await upsertCifra(cifra);
  }

  const group: GroupCifraData = {
    title: data.title,
    groupUuid: data.groupUuid,
    cifras: data.cifras,
  };
  await saveGroup(group);

  return data.title;
}
