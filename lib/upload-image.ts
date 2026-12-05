// Modified for the independent student store template.
export async function uploadImage(file: File, bucket: string): Promise<string> {
  const form = new FormData();
  form.set("file", file);
  form.set("bucket", bucket);
  const response = await fetch("/api/uploads", { method: "POST", body: form });
  const data = await response.json();
  if (!response.ok) throw new Error(data.message || "Image upload failed");
  return data.url;
}
