import { storageBucket } from "../firebase";

export async function uploadBufferToFirebase(buffer: Buffer, key: string, contentType = "application/octet-stream") {
  const file = storageBucket.file(key);
  await file.save(buffer, { contentType, public: true, metadata: { contentType } });
  try {
    // attempt to make public and return public URL
    await file.makePublic();
  } catch (e) {
    // ignore if not allowed
  }
  // return public URL (this works for public buckets)
  const publicUrl = `https://storage.googleapis.com/${storageBucket.name}/${encodeURIComponent(key)}`;
  return publicUrl;
}
