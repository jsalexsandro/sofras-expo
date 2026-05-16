import axios from "axios";

const API_URL = "https://sofras-api-next.vercel.app/api/v2/cifra";

export interface CifraResponse {
  artist: string;
  song: string;
  tom: string;
  tom_index: number | null;
  tom_type: string | null;
  content: string[];
  content_html: string;
}

export async function captureExternalCifra(url: string): Promise<CifraResponse> {
  const response = await axios.get<CifraResponse>(API_URL, {
    params: { url },
    timeout: 15000,
  });

  return response.data;
}
