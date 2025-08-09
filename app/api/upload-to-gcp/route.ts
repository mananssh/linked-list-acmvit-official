"use server";

import { Storage } from '@google-cloud/storage';
import { LRUCache } from 'lru-cache';

// Initialize Google Cloud Storage
const storage = new Storage({
    projectId: process.env.GCP_PROJECT_ID,
    keyFilename: process.env.GCP_KEY_FILE,
});

const bucketName = process.env.GCP_BUCKET_NAME!;
const bucket = storage.bucket(bucketName);

// Create rate limit cache (1000 IPs, 60s TTL)
const rateLimitCache = new LRUCache<string, number>({
    max: 1000,
    ttl: 60 * 1000, // 1 minute
});

export async function POST(request: Request) {
    try {
        // Get client IP from headers
        const clientIP = request.headers.get('x-forwarded-for')?.split(',')[0] ||
            request.headers.get('x-real-ip') ||
            'unknown';

        // Apply rate limiting
        const requestCount = (rateLimitCache.get(clientIP) || 0) + 1;
        rateLimitCache.set(clientIP, requestCount);

        if (requestCount > 10) {
            return Response.json(
                { error: 'Too many requests. Please try again later.' },
                { status: 429 }
            );
        }

        const formData = await request.formData();
        const file = formData.get('file');
        const fileName = formData.get('fileName');

        if (!file || !fileName) {
            return Response.json({ error: 'Missing file or fileName' }, { status: 400 });
        }

        // Validate file type
        if (!(file instanceof File)) {
            return Response.json({ error: 'Invalid file format' }, { status: 400 });
        }

        // Validate file size (max 5MB)
        if (file.size > 5 * 1024 * 1024) {
            return Response.json({ error: 'File size exceeds 5MB limit' }, { status: 400 });
        }

        // Convert file to buffer
        const bytes = await file.arrayBuffer();
        const buffer = Buffer.from(bytes);

        // Create a file reference in the bucket
        const fileUpload = bucket.file(fileName.toString());

        // Upload the file to GCP bucket
        await fileUpload.save(buffer, {
            metadata: {
                contentType: file.type,
            },
        });

        // Make the file public
        await fileUpload.makePublic();

        // Get the public URL
        const publicUrl = `https://storage.googleapis.com/${bucketName}/${fileName}`;

        return Response.json({
            success: true,
            publicUrl: publicUrl,
            fileName: fileName,
            message: 'File uploaded successfully to GCP'
        });
    } catch (error) {
        console.error('GCP upload error:', error);
        return Response.json(
            { error: 'Failed to upload to GCP bucket' },
            { status: 500 }
        );
    }
}