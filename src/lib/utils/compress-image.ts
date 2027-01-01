const MAX_SIDE = 1600;

// Réduit les photos avant envoi : le mobile et les données limitées sont le cas nominal.
// `keepFormat` : un logo garde son format, donc sa transparence.
export async function compressImage(file: File, { keepFormat = false } = {}): Promise<File> {
  try {
    const bitmap = await createImageBitmap(file);
    const scale = Math.min(1, MAX_SIDE / Math.max(bitmap.width, bitmap.height));
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(bitmap.width * scale);
    canvas.height = Math.round(bitmap.height * scale);
    canvas.getContext("2d")?.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    bitmap.close();

    const encode = (type: string) => new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, type, 0.82));
    const jpeg = keepFormat && file.type !== "image/jpeg" ? null : await encode("image/jpeg");
    if (jpeg && (jpeg.size < file.size || file.type === "image/jpeg")) return new File([jpeg], "photo.jpg", { type: "image/jpeg" });

    // Un petit PNG ou WebP garde son format (et sa transparence), mais il est redessiné lui aussi : la
    // photo d'origine peut contenir le lieu et la date de la prise de vue.
    const same = await encode(file.type);
    return same ? new File([same], file.name, { type: same.type }) : file;
  } catch {
    // Fichier illisible par le navigateur : le serveur tranchera avec sa propre vérification.
    return file;
  }
}
