/**
 * Enregistrement du contenu complet d'un PorteCV.
 *
 * L'assistant garde les médias en mémoire du navigateur (data: en base64, blob: ou objets File),
 * qui disparaissent au rechargement et que personne d'autre ne peut voir. Avant d'enregistrer,
 * on téléverse chaque média dans le bucket Storage « portecv-media » et on remplace la référence
 * locale par l'URL publique. Le résultat est un JSON sérialisable stocké dans portecv.content.
 */
import { supabase } from "@/integrations/supabase/client";

export const PORTECV_MEDIA_BUCKET = "portecv-media";
const MAX_BYTES = 50 * 1024 * 1024;
const FILE_KEYS = ["file", "imageFile", "audioFile", "videoFile"];

const extFromType = (type: string) => {
  const sub = (type.split("/")[1] || "bin").split(";")[0];
  return ({ jpeg: "jpg", "svg+xml": "svg", quicktime: "mov", mpeg: "mp3", "x-m4a": "m4a" } as Record<string, string>)[sub] || sub.replace(/[^a-z0-9]/gi, "").slice(0, 5) || "bin";
};

const isReactElement = (v: unknown) => typeof v === "object" && v !== null && "$$typeof" in (v as object);
const isFile = (v: unknown): v is File => typeof File !== "undefined" && v instanceof File;
/** file → fileUrl, imageFile → imageUrl, audioFile → audioUrl… */
const urlKeyOf = (k: string) => (k === "file" ? "fileUrl" : k.replace("File", "Url"));

export class MediaUploadError extends Error {}

/**
 * Renvoie une copie de `value` où tous les médias locaux sont remplacés par des URL publiques.
 * `cache` évite de téléverser deux fois le même média lors d'un même enregistrement.
 */
export async function persistMedia<T>(value: T, userId: string, cache = new Map<unknown, string>()): Promise<T> {
  const upload = async (blob: Blob, key: unknown): Promise<string> => {
    if (cache.has(key)) return cache.get(key)!;
    if (blob.size > MAX_BYTES) throw new MediaUploadError("Un fichier dépasse 50 Mo. Réduisez sa taille avant de publier.");
    const type = blob.type || "application/octet-stream";
    const path = `${userId}/${crypto.randomUUID()}.${extFromType(type)}`;
    const { error } = await supabase.storage.from(PORTECV_MEDIA_BUCKET).upload(path, blob, { contentType: type, upsert: false });
    if (error) throw new MediaUploadError(`Téléversement impossible : ${error.message}`);
    const url = supabase.storage.from(PORTECV_MEDIA_BUCKET).getPublicUrl(path).data.publicUrl;
    cache.set(key, url);
    return url;
  };

  const walk = async (v: unknown): Promise<unknown> => {
    if (typeof v === "string") {
      if (!v.startsWith("data:") && !v.startsWith("blob:")) return v;
      if (cache.has(v)) return cache.get(v);
      try {
        const blob = await (await fetch(v)).blob();
        return await upload(blob, v);
      } catch (e) {
        if (e instanceof MediaUploadError) throw e;
        return ""; // URL blob: expirée (page rechargée) : le média n'est plus récupérable
      }
    }
    if (isFile(v)) return upload(v, v);
    if (Array.isArray(v)) return Promise.all(v.map(walk));
    if (v && typeof v === "object") {
      if (isReactElement(v)) return undefined;
      const entries = Object.entries(v as Record<string, unknown>);
      // { file: File, fileUrl: "blob:…" } → { fileUrl: "https://…" } : l'URL locale n'est pas traitée en plus
      const replacedByFile = new Set(entries.filter(([k, c]) => FILE_KEYS.includes(k) && isFile(c)).map(([k]) => urlKeyOf(k)));
      const out: Record<string, unknown> = {};
      for (const [k, child] of entries) {
        if (typeof child === "function" || isReactElement(child)) continue;
        if (FILE_KEYS.includes(k) && isFile(child)) {
          out[urlKeyOf(k)] = await upload(child, child);
          continue;
        }
        if (replacedByFile.has(k)) continue;
        out[k] = await walk(child);
      }
      return out;
    }
    return v;
  };

  return (await walk(value)) as T;
}
