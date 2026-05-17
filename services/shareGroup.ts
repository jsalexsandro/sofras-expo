import axios from "axios";
import { loadGroups, loadCifras } from "./cifraStorage";

const API_BASE = "https://sofras-api-next.vercel.app";

export interface ShareGroupResponse {
  groupCreated: boolean;
  sharedID: string;
  sharedLink: string;
}

export async function shareGroup(
  groupUuid: string
): Promise<{ response: ShareGroupResponse; hasImages: boolean; excludedCount: number }> {
  const [groups, cifras] = await Promise.all([loadGroups(), loadCifras()]);
  const group = groups.find((g) => g.groupUuid === groupUuid);
  if (!group) throw new Error("Pasta não encontrada");

  const idsComImagem = group.cifras.filter((id) => {
    const c = cifras.find((c) => c.id === id);
    return !!c?.imageUri;
  });

  const idsSemImagem = group.cifras.filter((id) => {
    const c = cifras.find((c) => c.id === id);
    return !c?.imageUri;
  });

  const box = idsSemImagem
    .map((id) => cifras.find((c) => c.id === id))
    .filter(Boolean)
    .map((c) => ({
      id: c!.id,
      title: c!.title,
      tom: c!.tom,
      content: c!.content,
      contentHtml: c!.contentHtml || undefined,
      tomIndex: c!.tomIndex ?? 0,
      tomType: c!.tomType ?? "maior",
    }));

  const hasImages = idsComImagem.length > 0;

  const res = await axios.post<ShareGroupResponse>(
    `${API_BASE}/api/save-group`,
    {
      groupUuid: group.groupUuid,
      title: group.title,
      cifras: idsSemImagem,
      box,
    }
  );

  return { response: res.data, hasImages, excludedCount: idsComImagem.length };
}
