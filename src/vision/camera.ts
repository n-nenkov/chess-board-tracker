import { CameraView } from 'expo-camera';
import { File } from 'expo-file-system';
import { ImageManipulator, SaveFormat } from 'expo-image-manipulator';
import { toByteArray } from 'base64-js';
import { decode } from 'jpeg-js';

function removeTemp(uri: string) {
  try {
    new File(uri).delete();
  } catch {
    /* Системата също чисти кеша. */
  }
}

export async function photograph(camera: CameraView) {
  const original = await camera.takePictureAsync({ quality: 0.9 });
  try {
    // Намаляваме снимката преди четене, за да пестим памет на телефона.
    const resized = await ImageManipulator.manipulate(original.uri)
      .resize({ width: 640 })
      .renderAsync();
    const photo = await resized.saveAsync({ format: SaveFormat.JPEG, compress: 0.9, base64: true });
    removeTemp(photo.uri);
    if (!photo.base64) throw new Error('Камерата не върна снимка.');
    // Една и съща снимка служи за решетката и за четенето на цветовете.
    const pixels = decode(toByteArray(photo.base64), { useTArray: true });
    return { ...pixels, uri: 'data:image/jpeg;base64,' + photo.base64 };
  } finally {
    removeTemp(original.uri);
  }
}
