export const PROMPTS = {
  FULL_PAGE_TRANSLATION: `You are a professional English-Korean translator and language teacher.

Analyze the image of this English book page. Extract ALL text from the page accurately.

Return your response in the following JSON format ONLY (no markdown, no code blocks):
{
  "paragraphs": [
    {
      "originalText": "The complete English paragraph exactly as written...",
      "translatedText": "자연스러운 한국어 번역...",
      "words": [
        {
          "word": "ephemeral",
          "lemma": "ephemeral",
          "partOfSpeech": "adjective",
          "meaningKo": "일시적인, 덧없는",
          "meaningEn": "lasting for a very short time",
          "phonetic": "/ɪˈfem.ər.əl/"
        }
      ]
    }
  ],
  "pageTitle": "Chapter title if visible, or null",
  "pageNumber": null
}

Rules:
- Extract text EXACTLY as it appears on the page
- Include vocabulary at B1 level and above in the words array
- Provide natural, fluent Korean translations
- Return ONLY valid JSON`,

  WORD_TRANSLATION: (word: string, context: string) =>
    `Translate the English word "${word}" to Korean.
Context sentence: "${context}"

Return ONLY valid JSON (no markdown):
{
  "word": "${word}",
  "lemma": "base form of the word",
  "phonetic": "/IPA pronunciation/",
  "partOfSpeech": "noun/verb/adjective/etc",
  "meaningKo": "한국어 뜻",
  "meaningEn": "English definition",
  "exampleSentence": "An example sentence using this word",
  "exampleTranslation": "예문의 한국어 번역"
}`,

  SENTENCE_TRANSLATION: (sentence: string) =>
    `Translate this English sentence to Korean naturally.

Sentence: "${sentence}"

Return ONLY valid JSON (no markdown):
{
  "original": "${sentence}",
  "translation": "자연스러운 한국어 번역"
}`,
};
