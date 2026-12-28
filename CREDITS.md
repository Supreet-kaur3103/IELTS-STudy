# Credits and sources
Independent educational practice. The scripts and questions are original. No official recordings or past exam papers are included. IELTS, British Council and IDP have not reviewed or endorsed this app.

Format and scoring references
- https://ielts.org/take-a-test/test-types/ielts-general-training-test
- https://ielts.org/take-a-test/preparation-resources/sample-test-questions/general-training-test
- https://ielts.org/take-a-test/your-results/ielts-scoring-in-detail
- https://takeielts.britishcouncil.org/prepare/ielts-free-practice-mock-tests
- https://ielts.idp.com/nepal/prepare/ielts-general-training-practice-tests

Synthetic speech rendered locally using Piper and voices from https://huggingface.co/rhasspy/piper-voices . The recordings contain generated speech, not copies of the source datasets or voice model files. Created for noncommercial study. Voice model card references follow.

# Model card for alan (medium)

* Language: en_GB (English, Great Britain)
* Speakers: 1
* Quality: medium
* Samplerate: 22,050Hz

## Dataset

* URL: https://github.com/MycroftAI/mimic3-voices/blob/master/voices/en_UK/apope_low
* License: All rights reserved ("Copyright 2022 Mycroft AI, All Rights Reserved" in the voice's LICENSE file). **Not licensed for commercial use.**

## Training

Finetuned from the rdh base model (medium quality; nl_BE, one Flemish speaker, CC0), with MRD and SDP.

Default inference settings are noise_scale 0.5 and noise_w 0.333.

Requires Piper 1.5 or higher.

# Model card for alba (medium)

* Language: en_GB (English, Great Britain)
* Speakers: 1
* Quality: medium
* Samplerate: 22,050Hz

## Dataset

* URL: https://datashare.ed.ac.uk/handle/10283/3270
* License: https://creativecommons.org/licenses/by/4.0/

## Training

Finetuned from the U.S. English hifi_tts_92 base model (medium quality; the voice of Cori Samuel, Hi-Fi TTS reader 92), with MRD and SDP.

Default inference settings are noise_scale 0.5 and noise_w 0.333.

Requires Piper 1.5 or higher.

# Model card for jenny_dioco (medium)

* Language: en_GB (English, Great Britain)
* Speakers: 1
* Quality: medium
* Samplerate: 22,050Hz

## Dataset

* URL: https://github.com/dioco-group/jenny-tts-dataset
* License: See URL

## Training

Finetuned from the U.S. English hifi_tts_92 base model (medium quality; the voice of Cori Samuel, Hi-Fi TTS reader 92), with MRD and SDP.

Default inference settings are noise_scale 0.5 and noise_w 0.333.

Requires Piper 1.5 or higher.

# Model card for lessac (medium)

* Language: en_US (English, United States)
* Speakers: 1
* Quality: medium
* Samplerate: 22,050Hz

## Dataset

* URL: https://www.cstr.ed.ac.uk/projects/blizzard/2013/lessac_blizzard2013/
* License: https://www.cstr.ed.ac.uk/projects/blizzard/2013/lessac_blizzard2013/license.html

## Training

Trained from scratch.

# Model card for northern_english_male (medium)

* Language: en_GB (English, Great Britain)
* Speakers: 1
* Quality: medium
* Samplerate: 22,050Hz

## Dataset

* URL: http://www.openslr.org/83/
* License: CC-BY-SA 4.0 International

## Training

Finetuned from the rdh base model (medium quality; nl_BE, one Flemish speaker, CC0), with MRD and SDP.

Default inference settings are noise_scale 0.5 and noise_w 0.333.

Requires Piper 1.5 or higher.

# Model card for ryan (medium)

* Language: en_US (English, United States)
* Speakers: 1
* Quality: medium
* Samplerate: 22,050Hz

## Dataset

* URL: https://www.kaggle.com/datasets/roholazandie/ryanspeech
* License: CC BY-NC-SA 4.0

## Training

Finetuned from the rdh base model (medium quality; nl_BE, one Flemish speaker, CC0), with MRD and SDP.

Default inference settings are noise_scale 0.5 and noise_w 0.333.

Requires Piper 1.5 or higher.

Supabase JS 2.121.0 supplied as a browser bundle. See SUPABASE-LICENSE.txt.
