import * as Print from 'expo-print';
import * as Sharing from 'expo-sharing';
import * as FileSystem from 'expo-file-system/legacy';
import { Alert } from 'react-native';
import { Deck, DeckCardEntry } from '../types';

const renderCardRows = (entries: DeckCardEntry[]): string =>
  entries
    .map(
      (entry) => `
        <tr>
          <td style="font-weight: 600; text-align: center; width: 48px;">${entry.quantity}x</td>
          <td>${entry.card.name}</td>
          <td style="color: #6B7280;">${entry.card.type}</td>
          <td style="color: #6B7280;">${entry.card.race}</td>
          <td style="text-align: right; color: #374151;">
            ${entry.card.atk !== undefined ? `${entry.card.atk} / ${entry.card.def ?? '-'}` : '-'}
          </td>
        </tr>
      `
    )
    .join('');

const renderSection = (title: string, entries: DeckCardEntry[]): string => {
  if (entries.length === 0) return '';
  const total = entries.reduce((sum, e) => sum + e.quantity, 0);

  return `
    <h2>${title} (${total})</h2>
    <table>
      <thead>
        <tr>
          <th style="text-align: center;">Aantal</th>
          <th>Kaartnaam</th>
          <th>Type</th>
          <th>Ras</th>
          <th style="text-align: right;">ATK / DEF</th>
        </tr>
      </thead>
      <tbody>
        ${renderCardRows(entries)}
      </tbody>
    </table>
  `;
};

const buildDeckHtml = (deck: Deck): string => {
  const mainCards = deck.cards.filter((c) => c.section === 'main');
  const extraCards = deck.cards.filter((c) => c.section === 'extra');

  const monsterCards = mainCards.filter(
    (c) => !c.card.type.includes('Spell') && !c.card.type.includes('Trap')
  );
  const spellCards = mainCards.filter((c) => c.card.type.includes('Spell'));
  const trapCards = mainCards.filter((c) => c.card.type.includes('Trap'));

  const mainCount = mainCards.reduce((sum, c) => sum + c.quantity, 0);
  const extraCount = extraCards.reduce((sum, c) => sum + c.quantity, 0);

  return `
    <!DOCTYPE html>
    <html lang="nl">
      <head>
        <meta charset="UTF-8" />
        <style>
          body {
            font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
            padding: 28px;
            color: #111827;
          }
          h1 { margin: 0 0 4px 0; font-size: 26px; }
          .meta { color: #6B7280; font-size: 13px; margin-bottom: 24px; }
          h2 {
            font-size: 16px;
            margin: 22px 0 8px 0;
            padding-bottom: 4px;
            border-bottom: 2px solid #007AFF;
            color: #111827;
          }
          table { width: 100%; border-collapse: collapse; font-size: 13px; }
          th {
            text-align: left;
            padding: 8px 6px;
            background-color: #F3F4F6;
            border-bottom: 1px solid #D1D5DB;
            font-weight: 600;
          }
          td {
            padding: 7px 6px;
            border-bottom: 1px solid #E5E7EB;
          }
          .footer {
            margin-top: 32px;
            font-size: 11px;
            color: #9CA3AF;
            text-align: center;
          }
        </style>
      </head>
      <body>
        <h1>${deck.name}</h1>
        <div class="meta">
          Main Deck: ${mainCount}/60 &nbsp;•&nbsp; Extra Deck: ${extraCount}/15 &nbsp;•&nbsp; Laatst aangepast: ${deck.updatedAt}
        </div>

        ${renderSection('Main Deck — Monsters', monsterCards)}
        ${renderSection('Main Deck — Spells', spellCards)}
        ${renderSection('Main Deck — Traps', trapCards)}
        ${renderSection('Extra Deck', extraCards)}

        <div class="footer">Geëxporteerd met DeckVault</div>
      </body>
    </html>
  `;
};

export const exportDeckToPdf = async (deck: Deck): Promise<void> => {
  try {
    if (deck.cards.length === 0) {
      Alert.alert(
        'Leeg deck',
        'Voeg eerst kaarten toe aan dit deck voordat je een PDF maakt.'
      );
      return;
    }

    const html = buildDeckHtml(deck);

    // base64: true voorkomt dat we het afgeschermde tijdelijke bestand hoeven te lezen
    const { base64 } = await Print.printToFileAsync({ html, base64: true });

    if (!base64) {
      throw new Error('Geen PDF-data gegenereerd.');
    }

    const safeFileName = deck.name.replace(/[^a-z0-9]/gi, '_') || 'deck';
    const targetUri = `${FileSystem.cacheDirectory}${safeFileName}.pdf`;

    await FileSystem.writeAsStringAsync(targetUri, base64, {
      encoding: FileSystem.EncodingType.Base64,
    });

    const sharingAvailable = await Sharing.isAvailableAsync();
    if (sharingAvailable) {
      await Sharing.shareAsync(targetUri, {
        mimeType: 'application/pdf',
        dialogTitle: `${deck.name} — Decklijst PDF`,
        UTI: 'com.adobe.pdf',
      });
    } else {
      Alert.alert(
        'Delen niet beschikbaar',
        `De PDF is aangemaakt, maar delen wordt niet ondersteund op dit toestel.\n\nLocatie: ${targetUri}`
      );
    }
  } catch (error) {
    console.error('Fout bij exporteren naar PDF:', error);
    Alert.alert(
      'Fout',
      'Het is niet gelukt om een PDF van dit deck te maken.'
    );
  }
};