import { S3Client, PutObjectCommand, DeleteObjectCommand } from "@aws-sdk/client-s3";

const s3 = new S3Client({
    region: process.env.SUPABASE_S3_REGION!,
    endpoint: process.env.SUPABASE_S3_ENDPOINT!,
    credentials: {
        accessKeyId: process.env.SUPABASE_S3_ACCESS_KEY!,
        secretAccessKey: process.env.SUPABASE_S3_SECRET_KEY!,
    },
    forcePathStyle: true,
});

const BUCKET = process.env.SUPABASE_S3_BUCKET || "animals";

// Derives the public URL from the S3 endpoint
// Endpoint: https://<project>.supabase.co/storage/v1/s3
// Public:   https://<project>.supabase.co/storage/v1/object/public/<bucket>/<key>
function getPublicUrl(key: string): string {
    const endpoint = process.env.SUPABASE_S3_ENDPOINT!;
    const baseUrl = endpoint.replace("/storage/v1/s3", "");
    return `${baseUrl}/storage/v1/object/public/${BUCKET}/${key}`;
}

export async function uploadAnimalImage(file: File): Promise<string> {
    const fileExt = file.name.split(".").pop();
    const fileName = `${Date.now()}-${Math.random().toString(36).slice(2)}.${fileExt}`;
    const key = `animals/${fileName}`;

    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    await s3.send(
        new PutObjectCommand({
            Bucket: BUCKET,
            Key: key,
            Body: buffer,
            ContentType: file.type,
        })
    );

    return getPublicUrl(key);
}

export async function deleteAnimalImage(imageUrl: string): Promise<void> {
    if (!imageUrl) return;

    // Extract the key from the public URL
    // URL format: https://<project>.supabase.co/storage/v1/object/public/<bucket>/<key>
    const marker = `/object/public/${BUCKET}/`;
    const idx = imageUrl.indexOf(marker);
    if (idx === -1) {
        console.error("Could not extract key from image URL:", imageUrl);
        return;
    }

    const key = imageUrl.substring(idx + marker.length);

    try {
        await s3.send(
            new DeleteObjectCommand({
                Bucket: BUCKET,
                Key: key,
            })
        );
    } catch (error) {
        console.error("Error deleting image from storage:", error);
    }
}
