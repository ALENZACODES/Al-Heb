# Picture assignments

All Rights Reserved © 2026 John Khan.

The assignment table contains 1,199 rows. It identifies the local file, source picture, route, slot, subject, reason and licence. The book rows use the existing story illustration briefs except for the two entries checked and corrected against the actual pictures. The table records repository assignments. It does not certify live browser delivery or a visual review of each existing picture.

| Surface | Verification | Changes |
| --- | --- | --- |
| Books 12–62 | All 51 stored IDs have all 612 JPGs, and the shelf shows each first page as the cover. The 51 *display numbers* from 12 to 62 also have all 612 JPGs. These sets overlap. | No new cover or page image was needed. |
| Entire book catalogue | 63 covers and 756 illustrated pages. The 756 referenced JPGs have 756 distinct content hashes. All 63 entries enable cover display. | Two page descriptions corrected after viewing the art. |
| Game catalogue | 186 different game IDs. Each has both its 480px and 800px local thumbnail. The 186 small files have 186 distinct content hashes. The hub explicitly falls back to those files for the Aleph-Bet Run arcade card. | No missing thumbnail file needed replacing. Runtime fallback after a network failure was not tested. |
| Home | The responsive desktop and mobile olive-tree images both exist. Five doorway pictures were selected individually and checked visually. | Five new approved-art placements, one shorter hero description, green image overlay in the existing Home stylesheet. |
| Songs | The song list previously rendered without a picture. | One cropped green-and-gold adaptation from the approved balcony musicians scene. The decorative picture sits beneath the existing heading. |

### Files and wording

| Location | Before | After |
| --- | --- | --- |
| Home, desktop and mobile hero description | An ancient olive tree on a Jerusalem hillside at first light, its canopy opening into a soft column of golden light, a basket of pomegranates on a low stone wall, and a calm deep-green sky. There is no writing in the picture. | Golden dawn light filters through an olive tree on a Jerusalem hillside. A basket of pomegranates rests on the stone wall. |
| Stored book8, page 5, image description | a sweating water bottle, condensation drops | Roni sits at an outdoor table and holds up a water bottle covered in droplets. |
| Stored book54, page 8, image description | a sad slice of bread | A man holds a slice of bread beside his nearly empty fridge while speaking on the phone. |
| Home, Letters / First words / Little Books / Games / Prayers | Clay tablets, a shofar and three crops of the same olive harvest | A child tracing / market stalls / children reading / a hedge maze / an open book between candles |
| Songs | No song illustration in the page template | A singer on a balcony with a lute player and a violinist |

The reviewed source was the public `ALENZACODES/Al-Heb` main branch, commit `56511f7a872bd6d6d46bbcf836bf3b931aa3d08f`. `src/books/order.js` resolves shelf number 58 to stored `book63`. The four held pages retain their existing status. The configured static publish path is the repository root. The deployment file describes the review service as manually deployed. Live Render delivery was not verified.

The new illustration files use the owner's existing art with permission for reuse in ALEF and print. Each of six new web images contains only image pixels in a lossless WebP chunk. None contains a blue-dominant pixel, embedded comments or a colour profile. Both user-facing copies of the print art and the page image assignments carry source and rights lines separately from the image pixels.
