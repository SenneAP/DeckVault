import 'react-native-url-polyfill/auto';
import { createClient } from '@supabase/supabase-js';
import * as FileSystem from 'expo-file-system/legacy';

const supabaseUrl = process.env.EXPO_PUBLIC_SUPABASE_URL!;
const supabaseAnonKey = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY!;

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

const base64ToArrayBuffer = (base64: string): ArrayBuffer => {
  const binaryString = atob(base64);
  const bytes = new Uint8Array(binaryString.length);
  for (let i = 0; i < binaryString.length; i++) {
    bytes[i] = binaryString.charCodeAt(i);
  }
  return bytes.buffer;
};

export const uploadDeckCover = async (
  deckId: string,
  localUri: string
): Promise<string | null> => {
  try {
    // Als het al een https-URL is (bv. van YGOPRODeck of al geüpload), niet opnieuw uploaden
    if (localUri.startsWith('http://') || localUri.startsWith('https://')) {
      return localUri;
    }

    const base64 = await FileSystem.readAsStringAsync(localUri, {
      encoding: FileSystem.EncodingType.Base64,
    });

    const extension = localUri.split('.').pop()?.toLowerCase() || 'jpg';
    const contentType = extension === 'png' ? 'image/png' : 'image/jpeg';
    const filePath = `${deckId}_${Date.now()}.${extension}`;

    const { error: uploadError } = await supabase.storage
      .from('deck-covers')
      .upload(filePath, base64ToArrayBuffer(base64), {
        contentType,
        upsert: true,
      });

    if (uploadError) {
      console.error('Fout bij uploaden afbeelding:', uploadError);
      return null;
    }

    const { data } = supabase.storage
      .from('deck-covers')
      .getPublicUrl(filePath);

    return data.publicUrl;
  } catch (error) {
    console.error('Onverwachte fout bij uploaden deck cover:', error);
    return null;
  }
};