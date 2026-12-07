import { createClient } from "./supabase/client";

export const uploadImage = async (file: File, folder: string): Promise<string> => {
  const supabase = createClient();
  
  // Clean special characters out of filenames and prepend a timestamp
  const timestamp = Date.now();
  const fileExt = file.name.split(".").pop();
  const baseName = file.name.split(".")[0].replace(/[^a-zA-Z0-9]/g, "_");
  const fileName = `${folder}/${timestamp}-${baseName}.${fileExt}`;

  const { data, error } = await supabase.storage
    .from("bruhaus-media")
    .upload(fileName, file, {
      cacheControl: "3600",
      upsert: false,
    });

  if (error) {
    throw new Error(error.message);
  }

  // Retrieve the public absolute URL coordinates
  const { data: { publicUrl } } = supabase.storage
    .from("bruhaus-media")
    .getPublicUrl(fileName);

  return publicUrl;
};
