import DocumentScanner, {
  ResponseType,
} from 'react-native-document-scanner-plugin';

export interface ScanResult {
  imageUri: string;
  status: 'success' | 'cancelled';
}

export async function scanDocument(): Promise<ScanResult> {
  const { scannedImages, status } = await DocumentScanner.scanDocument({
    croppedImageQuality: 95,
    maxNumDocuments: 1,
    responseType: ResponseType.ImageFilePath,
  });

  if (status === 'success' && scannedImages && scannedImages.length > 0) {
    return {
      imageUri: scannedImages[0],
      status: 'success',
    };
  }

  return {
    imageUri: '',
    status: 'cancelled',
  };
}
