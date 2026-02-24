import { File, Paths, Directory } from 'expo-file-system/next';
import { manipulateAsync, SaveFormat } from 'expo-image-manipulator';

const MAX_IMAGE_SIZE = 2048;

export async function imageToBase64(uri: string): Promise<string> {
  const resized = await resizeImage(uri);
  const file = new File(resized);
  const base64 = file.base64();
  return base64;
}

export async function resizeImage(uri: string): Promise<string> {
  const result = await manipulateAsync(
    uri,
    [{ resize: { width: MAX_IMAGE_SIZE } }],
    { compress: 0.8, format: SaveFormat.JPEG }
  );
  return result.uri;
}

export async function saveImageLocally(uri: string): Promise<string> {
  const scansDir = new Directory(Paths.document, 'scans');
  if (!scansDir.exists) {
    scansDir.create();
  }

  const filename = `scan_${Date.now()}.jpg`;
  const sourceFile = new File(uri);
  const destFile = new File(scansDir, filename);
  sourceFile.copy(destFile);
  return destFile.uri;
}
