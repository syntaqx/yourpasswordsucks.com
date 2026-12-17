import { ZxcvbnFactory } from "@zxcvbn-ts/core";
// Import dictionaries individually: the packages' index files bundle every
// dictionary into one object (including the large, unused wikipedia-en and
// diceware lists), which Vite 8's bundler can't tree-shake away.
import adjacencyGraphs from "@zxcvbn-ts/language-common/dist/adjacencyGraphs.json.mjs";
import passwordsCommon from "@zxcvbn-ts/language-common/dist/passwords.json.mjs";
import commonWordsEn from "@zxcvbn-ts/language-en/dist/commonWords.json.mjs";
import firstnamesEn from "@zxcvbn-ts/language-en/dist/firstnames.json.mjs";
import lastnamesEn from "@zxcvbn-ts/language-en/dist/lastnames.json.mjs";
import wordSequencesEn from "@zxcvbn-ts/language-en/dist/wordSequences.json.mjs";
import translations from "@zxcvbn-ts/language-en/dist/translations.mjs";

const estimator = new ZxcvbnFactory({
  translations,
  graphs: adjacencyGraphs,
  dictionary: {
    "passwords-common": passwordsCommon,
    "commonWords-en": commonWordsEn,
    "firstnames-en": firstnamesEn,
    "lastnames-en": lastnamesEn,
    // cardinal/ordinal numbers, days, months, seasons, colors, planets, etc.
    ...wordSequencesEn,
  },
});

export function estimatePassword(password) {
  return estimator.check(password);
}
