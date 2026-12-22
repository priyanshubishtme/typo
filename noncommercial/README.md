# Optional noncommercial music collection

Run npm run songbook for development, or npm run build:songbook followed by node server/profiles/start.mjs. This collection is separate from the standard build. Use it only in noncommercial contexts under the source licences. Music files and annotations remain under their own licences. No artist endorsement is implied.

## Children's Song Dataset

The 28 csd tracks are English take A recordings from [Soonbeom Choi, Wonil Kim, Saebyul Park, Sangeon Yong and Juhan Nam, Children's Song Dataset](https://doi.org/10.5281/zenodo.4785016). See the [dataset description](https://github.com/equal-singer/CSD) and [CC BY-NC-SA 4.0](https://creativecommons.org/licenses/by-nc-sa/4.0/). The csd number maps to the three-digit enNNNa source stem. WAV files were converted to MP3. Text and timing were matched by source vocal phrase and converted to JSON under the same licence. These are sung performances. Two takes of the same song are never counted separately.

## Karaoke

The 35 us tracks come from the [UltraStar Deluxe collection](https://github.com/UltraStar-Deluxe/songs/tree/c9246c799050acec96a03183df4b85493d283d51). [The register](../signal/karaoke.json) links every recording to its attribution and licence file. Its fields in order are title, artist, source licence page, Creative Commons licence path, and whether audio was converted from OGG to MP3. Each licence path follows https://creativecommons.org/licenses/. Jonathan Coulton song timing by Julian W. alias SKillMaster with thanks to BlindGuard and Silverbeam. Other timing from the contributors indicated in the individual source notices. Dare Master features Brittany Church, with the source MP3 conversion by basisbit. Sonic Rainboom VIP timing by SqueakyBelle. No cover art, video or backgrounds were taken.

Syllable positions were converted from beat ticks to seconds, punctuation normalized for keyboards and lines grouped into JSON. The conversions retain the applicable original licences, including share-alike requirements. Some lyrics have adult language. Source timing and spelling may contain errors.

The player shows recording-specific attribution via Credits. Verify any additional rights needed for your distribution context before releasing a commercial edition. Use npm run build to omit the entire collection.
## JamendoLyrics

Four additional original artist MP3s and their normalized word alignments are listed in the [indie register](../signal/indie.json). Each has a direct recording link and its Creative Commons noncommercial licence. Timing from [JamendoLyrics](https://github.com/f90/jamendolyrics/tree/f093b7a74e034deac21eb5ea3fc40769b29c35b0) by Simon Durand, Daniel Stoller and Sebastian Ewert. Words were regrouped into lines and times rounded. Source licences apply to the converted files.
