
import { uploadData, getUrl, remove } from 'aws-amplify/storage';

/**
 * Upload a file to S3.
 * Returns the S3 object path to save in DynamoDB.
 */
export async function uploadPortfolioFile(file, folder) {
  if (!file) {
    throw new Error('No file selected.');
  }

  const allowedFolders = ['images', 'resume', 'documents'];

  if (!allowedFolders.includes(folder)) {
    throw new Error('Invalid storage folder.');
  }

  const extension = file.name.includes('.')
    ? file.name.split('.').pop().toLowerCase()
    : 'bin';

  const fileName = `${Date.now()}-${crypto.randomUUID()}.${extension}`;
  const path = `public/${folder}/${fileName}`;

  const result = await uploadData({
    path,
    data: file,
    options: {
      contentType: file.type || 'application/octet-stream',
    },
  }).result;

  return result.path || path;
}

/**
 * Resolve an S3 object path into a temporary accessible URL.
 */

export async function getPortfolioFileUrl(path) {
  if (!path) return '';

  // Already a complete URL.
  if (/^(https?:|data:|blob:)/i.test(path)) {
    return path;
  }

  // Normalize S3 paths that may have a leading slash.
  const normalizedPath = path.replace(/^\/+/, '');

  // S3 uploads are stored under public/.
  if (normalizedPath.startsWith('public/')) {
    const result = await getUrl({
      path: normalizedPath,
      options: {
        expiresIn: 3600,
      },
    });

    return result.url.toString();
  }

  // Preserve other local React assets.
  return path;
}


/**
 * Delete an S3 object.
 */
export async function deletePortfolioFile(path) {
  if (!path || /^(https?:|data:|blob:)/i.test(path)) {
    return;
  }

  await remove({ path });
}
