# Block J: the further 1000 images

Commands 301 to 378. 1000 images that do not repeat the manifest, next1000 or intermediate-lesson sets. Rebuild with `node tools/images/build_blockj.mjs`; selection rules live in `tools/images/spec_blockj.mjs`.

| Part | Images | Source of the key |
|---|---|---|
| Vocabulary theme packs (most concrete words per pack, 12 each plus top-ups) | 554 | word id in data/vocab/themes/*.json |
| Festivals, Shabbat table, Havdalah, synagogue interior | 120 | intermediate lesson id (data/curriculum/intermediate-index.json) |
| One extra scene per intermediate lesson I-01 to I-50 | 50 | lesson id |
| Second memory picture per letter (27) | 27 | letter id in data/letters/letters.json |
| Second memory picture per vowel (15) | 15 | vowel set name in data/images/manifest.csv |
| Flashcard pictures from data/vocab/deck-order.json not already in a pack | 234 | word id |

Files: `data/images/block-j.csv` (id, file, block, command, set, slot, kind, key, aspect, width, height, status, alt, prompt), `docs/images/paste/j-NN.txt`, `docs/images/paste/J-MASTER.txt`. Start with `docs/images/paste/J-MASTER.txt`, then `j-01.txt`.

| File | Command | Images | First | Last |
|---|---|---|---|---|
| j-01.txt | 301 | 13 | J-0001.png | J-0013.png |
| j-02.txt | 302 | 13 | J-0014.png | J-0026.png |
| j-03.txt | 303 | 13 | J-0027.png | J-0039.png |
| j-04.txt | 304 | 13 | J-0040.png | J-0052.png |
| j-05.txt | 305 | 13 | J-0053.png | J-0065.png |
| j-06.txt | 306 | 13 | J-0066.png | J-0078.png |
| j-07.txt | 307 | 13 | J-0079.png | J-0091.png |
| j-08.txt | 308 | 13 | J-0092.png | J-0104.png |
| j-09.txt | 309 | 12 | J-0105.png | J-0116.png |
| j-10.txt | 310 | 13 | J-0117.png | J-0129.png |
| j-11.txt | 311 | 12 | J-0130.png | J-0141.png |
| j-12.txt | 312 | 13 | J-0142.png | J-0154.png |
| j-13.txt | 313 | 13 | J-0155.png | J-0167.png |
| j-14.txt | 314 | 13 | J-0168.png | J-0180.png |
| j-15.txt | 315 | 13 | J-0181.png | J-0193.png |
| j-16.txt | 316 | 13 | J-0194.png | J-0206.png |
| j-17.txt | 317 | 13 | J-0207.png | J-0219.png |
| j-18.txt | 318 | 13 | J-0220.png | J-0232.png |
| j-19.txt | 319 | 13 | J-0233.png | J-0245.png |
| j-20.txt | 320 | 13 | J-0246.png | J-0258.png |
| j-21.txt | 321 | 13 | J-0259.png | J-0271.png |
| j-22.txt | 322 | 13 | J-0272.png | J-0284.png |
| j-23.txt | 323 | 13 | J-0285.png | J-0297.png |
| j-24.txt | 324 | 13 | J-0298.png | J-0310.png |
| j-25.txt | 325 | 13 | J-0311.png | J-0323.png |
| j-26.txt | 326 | 13 | J-0324.png | J-0336.png |
| j-27.txt | 327 | 13 | J-0337.png | J-0349.png |
| j-28.txt | 328 | 13 | J-0350.png | J-0362.png |
| j-29.txt | 329 | 13 | J-0363.png | J-0375.png |
| j-30.txt | 330 | 13 | J-0376.png | J-0388.png |
| j-31.txt | 331 | 13 | J-0389.png | J-0401.png |
| j-32.txt | 332 | 13 | J-0402.png | J-0414.png |
| j-33.txt | 333 | 13 | J-0415.png | J-0427.png |
| j-34.txt | 334 | 13 | J-0428.png | J-0440.png |
| j-35.txt | 335 | 13 | J-0441.png | J-0453.png |
| j-36.txt | 336 | 13 | J-0454.png | J-0466.png |
| j-37.txt | 337 | 13 | J-0467.png | J-0479.png |
| j-38.txt | 338 | 13 | J-0480.png | J-0492.png |
| j-39.txt | 339 | 13 | J-0493.png | J-0505.png |
| j-40.txt | 340 | 13 | J-0506.png | J-0518.png |
| j-41.txt | 341 | 13 | J-0519.png | J-0531.png |
| j-42.txt | 342 | 13 | J-0532.png | J-0544.png |
| j-43.txt | 343 | 13 | J-0545.png | J-0557.png |
| j-44.txt | 344 | 13 | J-0558.png | J-0570.png |
| j-45.txt | 345 | 13 | J-0571.png | J-0583.png |
| j-46.txt | 346 | 13 | J-0584.png | J-0596.png |
| j-47.txt | 347 | 13 | J-0597.png | J-0609.png |
| j-48.txt | 348 | 13 | J-0610.png | J-0622.png |
| j-49.txt | 349 | 14 | J-0623.png | J-0636.png |
| j-50.txt | 350 | 13 | J-0637.png | J-0649.png |
| j-51.txt | 351 | 13 | J-0650.png | J-0662.png |
| j-52.txt | 352 | 13 | J-0663.png | J-0675.png |
| j-53.txt | 353 | 12 | J-0676.png | J-0687.png |
| j-54.txt | 354 | 12 | J-0688.png | J-0699.png |
| j-55.txt | 355 | 12 | J-0700.png | J-0711.png |
| j-56.txt | 356 | 12 | J-0712.png | J-0723.png |
| j-57.txt | 357 | 12 | J-0724.png | J-0735.png |
| j-58.txt | 358 | 12 | J-0736.png | J-0747.png |
| j-59.txt | 359 | 11 | J-0748.png | J-0758.png |
| j-60.txt | 360 | 12 | J-0759.png | J-0770.png |
| j-61.txt | 361 | 13 | J-0771.png | J-0783.png |
| j-62.txt | 362 | 13 | J-0784.png | J-0796.png |
| j-63.txt | 363 | 13 | J-0797.png | J-0809.png |
| j-64.txt | 364 | 13 | J-0810.png | J-0822.png |
| j-65.txt | 365 | 13 | J-0823.png | J-0835.png |
| j-66.txt | 366 | 13 | J-0836.png | J-0848.png |
| j-67.txt | 367 | 13 | J-0849.png | J-0861.png |
| j-68.txt | 368 | 13 | J-0862.png | J-0874.png |
| j-69.txt | 369 | 13 | J-0875.png | J-0887.png |
| j-70.txt | 370 | 13 | J-0888.png | J-0900.png |
| j-71.txt | 371 | 13 | J-0901.png | J-0913.png |
| j-72.txt | 372 | 13 | J-0914.png | J-0926.png |
| j-73.txt | 373 | 13 | J-0927.png | J-0939.png |
| j-74.txt | 374 | 13 | J-0940.png | J-0952.png |
| j-75.txt | 375 | 13 | J-0953.png | J-0965.png |
| j-76.txt | 376 | 13 | J-0966.png | J-0978.png |
| j-77.txt | 377 | 13 | J-0979.png | J-0991.png |
| j-78.txt | 378 | 9 | J-0992.png | J-1000.png |

Word selections are by rule (concrete nouns, everyday actions, plain qualities, counts and times) and are not reviewed by a native speaker; check each picture against its Hebrew word before use.
