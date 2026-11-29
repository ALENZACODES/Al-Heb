// The Jewish Table: recipes, kosher guide and certification marks. Standalone page script (no inline script: the site CSP allows only same-origin files).
"use strict";
const R1 = [
{id:"challah",n:"Challah",he:"חלה",tr:"Hebrew · kha-LAH",v:1,r:"Ashkenazi · worldwide",k:"pareve",s:10,u:"slices (1 large loaf)",t:"3 hr 30 min",o:["Shabbat","Rosh Hashanah"],p:1,
sig:"Two loaves sit on the Shabbat table to recall the double portion of manna gathered before the day of rest. The word first meant the piece of dough set aside as an offering (Numbers 15). At Rosh Hashanah the braid becomes a round spiral for the turning year. In Reform homes, baking or blessing challah is one of the most widely kept Shabbat practices.",
i:["500|g|bread flour","7|g|instant yeast","60|g|sugar or honey","10|g|fine salt","2||eggs, plus 1 yolk for glazing","60|ml|neutral oil","180|ml|warm water","2|tbsp|sesame or poppy seeds"],
st:["Mix flour, yeast, sugar and salt. Add eggs, oil and water and knead 10 minutes until smooth and slightly tacky.","Cover and let rise until doubled, about 1 hour 30 minutes.","Divide into 3, 4 or 6 ropes about 40 cm long. Braid, pinching and tucking the ends under.","Proof on a lined tray 45 minutes. Brush with yolk beaten with a teaspoon of water, then scatter seeds.","Bake at 180°C for 30 to 35 minutes until deep mahogany and hollow-sounding underneath. Cool on a rack."],
tip:"Glaze twice, once before proofing and once before baking, for the lacquered shine of a bakery loaf.",look:"a six-strand braided golden loaf with a deep glossy mahogany crust and sesame seeds, torn end showing a feathery pale-yellow crumb"},

{id:"ny-bagel",n:"New York Bagel",he:"בייגל",tr:"Yiddish beygl · BAY-gl",v:1,r:"New York",k:"pareve",s:8,u:"bagels",t:"1 hr active + overnight",o:["Everyday","Yom Kippur break-fast"],p:1,
sig:"Brought from Poland by Yiddish-speaking immigrants and unionised on the Lower East Side by Bagel Bakers Local 338. A bagel has no ritual role, but its ring shape made it a customary food after a funeral and it is the centre of the American break-fast table after Yom Kippur.",
i:["500|g|high-gluten or strong bread flour","290|ml|cool water","4|g|instant yeast","10|g|fine salt","20|g|barley malt syrup, plus 1 tbsp for the pot","||sesame, poppy, onion flakes or coarse salt"],
st:["Knead flour, water, yeast, salt and malt 10 to 12 minutes into a stiff, smooth dough. Rest 1 hour.","Divide into 8. Roll each into a 25 cm rope, wrap around your hand and roll the seam shut.","Set on an oiled tray, cover tightly and refrigerate 12 to 18 hours. The cold rest builds flavour and the blistered crust.","Boil in water with malt syrup, 1 minute per side. Drain, press into toppings.","Bake at 230°C for 18 to 20 minutes, turning the tray once, until deep golden."],
tip:"A shaped bagel is ready to boil when it floats in a bowl of cold water.",look:"a plump, blistered, shiny golden-brown bagel crusted with sesame and poppy seeds, small tight hole, dense chewy crumb where sliced"},

{id:"mtl-bagel",n:"Montreal Bagel",he:"בייגל מונטריאול",tr:"Hebrew · BAY-gel mon-tree-OL",v:1,r:"Montreal",k:"pareve",s:12,u:"bagels",t:"2 hr",o:["Everyday"],p:0,
sig:"The Mile End style, made famous by wood-oven bakeries founded by Eastern European immigrants in the early 1900s. Thinner, sweeter and larger-holed than New York's, boiled in honey water and baked beside a wood fire. It is a marker of Montreal Jewish identity more than of ritual.",
i:["500|g|bread flour","220|ml|warm water","7|g|instant yeast","1||egg","40|g|sugar","45|ml|neutral oil","80|g|honey, for the pot","150|g|sesame seeds"],
st:["Mix flour, water, yeast, egg, sugar and oil. Traditional dough has little or no salt. Knead 10 minutes.","Rest 30 minutes only. Divide into 12, roll into thin 28 cm ropes and join into rings with a wide hole.","Simmer 3 litres of water with the honey. Poach bagels 1 minute per side.","Dredge both sides heavily in sesame seeds.","Bake on a preheated stone or steel at 240°C for 15 to 18 minutes, flipping halfway, until dark and slightly charred in spots."],
tip:"Eat them warm from the oven and unsliced, the way they are sold on Saint-Viateur and Fairmount streets.",look:"a thin, irregular hand-rolled ring with a wide hole, completely coated in toasted sesame, slightly charred from a wood-fired oven"},

{id:"bialy",n:"Bialy",he:"ביאלי",tr:"Yiddish bialystoker kuchen · bee-AH-lee",v:1,r:"New York · Białystok",k:"pareve",s:10,u:"bialys",t:"3 hr",o:["Everyday"],p:0,
sig:"Named for Białystok, Poland, whose Jewish community was destroyed in the Holocaust. The bread survived in New York bakeries, which makes each bialy a small act of memory.",
i:["500|g|bread flour","350|ml|water","4|g|instant yeast","10|g|fine salt","1||large onion, finely chopped","1|tbsp|neutral oil","1|tbsp|poppy seeds"],
st:["Knead flour, water, yeast and salt into a soft dough. Rise 1 hour 30 minutes.","Cook the onion gently in oil until soft and pale gold. Stir in poppy seeds and cool.","Divide dough into 10 balls. Rest 30 minutes.","Stretch each into a 12 cm disc with a thin centre and a puffy rim. Fill the well with a teaspoon of onion.","Bake at 245°C for 10 to 12 minutes. Bialys are not boiled, so the crust stays matte and floury."],
tip:"Best within hours of baking. Toast day-old bialys and spread with butter.",look:"a flat, flour-dusted roll with a puffy rim and a depressed centre filled with caramelised onion and poppy seeds"},

{id:"berches",n:"Berches",he:"בערכעס",tr:"Western Yiddish · BER-khes",v:1,r:"Germany",k:"pareve",s:10,u:"slices (1 loaf)",t:"3 hr",o:["Shabbat"],p:0,
sig:"The Shabbat loaf of German Jews, made without eggs and often with mashed potato, crusted with poppy seeds. The name is usually linked to the Hebrew for blessings. German Jewry was the cradle of Reform Judaism, so this is the loaf many early Reform families would have blessed.",
i:["500|g|bread flour","150|g|boiled floury potato, mashed and cooled","7|g|instant yeast","10|g|fine salt","1|tsp|sugar","220|ml|warm water","1|tbsp|neutral oil","2|tbsp|poppy seeds"],
st:["Knead everything except the poppy seeds for 10 minutes into a smooth, elastic dough.","Rise 1 hour 15 minutes until doubled.","Shape two thirds into a long oval loaf. Braid the remaining third into a thin plait and lay it along the top.","Proof 40 minutes. Brush with water and cover with poppy seeds.","Bake at 200°C for 40 minutes until the crust is firm and well browned."],
tip:"Potato keeps the crumb moist for days, which is why the loaf lasted from Friday through Saturday night.",look:"a long pale-crusted oval loaf with a thin braid along its top, densely covered in blue-black poppy seeds, white tight crumb"},

{id:"kubaneh",n:"Kubaneh",he:"כובאנה",tr:"Hebrew · koo-BAH-neh",v:1,r:"Yemen",k:"dairy",s:8,u:"servings",t:"1 hr active + overnight",o:["Shabbat"],p:0,
sig:"Yemenite Jews slid this buttery pull-apart bread into the embers on Friday so it would be ready, without cooking on the day of rest, for Shabbat morning. It is eaten with grated tomato, zhug and slow-cooked eggs.",
i:["500|g|bread flour","7|g|instant yeast","50|g|sugar","10|g|fine salt","300|ml|warm water","120|g|very soft butter (or margarine for pareve)"],
st:["Knead flour, yeast, sugar, salt and water 8 minutes. Rise 1 hour.","Divide into 8. With buttered hands stretch each piece on a buttered surface until paper thin.","Roll each sheet into a rope, then coil it into a snail. Pack the coils into a buttered lidded pot.","Proof 40 minutes, covered.","Traditional: bake covered at 100°C for 8 to 10 hours. Modern: 160°C for 45 minutes covered, then 10 minutes uncovered."],
tip:"The overnight bake turns the crust amber and caramel-sweet. Tuck whole eggs in their shells between the coils.",look:"a tall pull-apart bread of spiralled coils in a dented aluminium lidded pot, amber and buttery, served with grated tomato and green zhug"},

{id:"babka",n:"Chocolate Babka",he:"בבקה",tr:"Yiddish · BAHB-kah",v:1,r:"New York · Poland",k:"dairy",s:16,u:"slices (2 loaves)",t:"1 hr 30 active + overnight",o:["Shabbat","Yom Kippur break-fast"],p:1,
sig:"Born when Eastern European bakers rolled spare challah dough around jam or cinnamon. Chocolate arrived in America. It carries no ritual meaning. It is simply the cake people remember from a grandmother's Shabbat table, the name itself being a diminutive of grandmother.",
i:["500|g|all-purpose flour","7|g|instant yeast","75|g|sugar","5|g|fine salt","3||eggs","120|ml|milk","120|g|soft butter","130|g|dark chocolate","100|g|butter, for the filling","50|g|icing sugar","30|g|cocoa powder","100|g|sugar, for syrup"],
st:["Knead flour, yeast, sugar, salt, eggs and milk 5 minutes. Add soft butter a piece at a time and knead 10 minutes until silky. Chill overnight.","Melt chocolate with the filling butter. Stir in icing sugar and cocoa. Cool until spreadable.","Halve the dough. Roll each half to 30 by 40 cm, spread with filling and roll up from the long side.","Slice each log lengthways, twist the halves cut side up, and set in lined loaf tins. Proof 1 hour 30 minutes.","Bake at 175°C for 35 to 40 minutes. Boil the syrup sugar with 100 ml water and brush it all over the hot loaves."],
tip:"The syrup is what gives bakery babka its gloss and keeps it soft for days.",look:"a twisted loaf cut to show dozens of thin dark chocolate ribbons swirled through golden brioche, sticky syrup-glazed top"},

{id:"rugelach",n:"Rugelach",he:"רוגלך",tr:"Yiddish · ROO-geh-lakh",v:1,r:"New York · Poland",k:"dairy",s:32,u:"cookies",t:"1 hr + chilling",o:["Shabbat","Hanukkah","Shavuot"],p:1,
sig:"The name means little twists in Yiddish. The cream-cheese dough is an American invention. Because it is rich in dairy, rugelach is a favourite at Shavuot and at Hanukkah, when dairy recalls the story of Judith.",
i:["225|g|cream cheese, cold","225|g|butter, cold","280|g|all-purpose flour","1|pinch|salt","150|g|apricot jam","100|g|walnuts, finely chopped","50|g|sugar","2|tsp|cinnamon","60|g|raisins or chopped chocolate","1||egg, for glazing"],
st:["Pulse cream cheese, butter, flour and salt until the dough clumps. Divide into 4 discs and chill 2 hours.","Mix walnuts, sugar, cinnamon and raisins.","Roll a disc into a 23 cm circle. Spread thinly with jam and sprinkle with a quarter of the filling.","Cut into 8 wedges. Roll each from the wide edge to the point. Chill 20 minutes on a lined tray.","Brush with beaten egg and bake at 180°C for 20 to 25 minutes until golden."],
tip:"Cold dough is the secret to flaky layers. If it softens while you roll, return it to the fridge.",look:"small golden crescent pastries with flaky layers, cinnamon-walnut filling peeking out, caramelised jam at the edges"},

{id:"lox",n:"Home-Cured Lox",he:"לקס",tr:"Yiddish laks · LOKS",v:2,r:"New York",k:"pareve",s:8,u:"servings",t:"20 min + 2 days",o:["Everyday","Yom Kippur break-fast"],p:1,
sig:"From the Yiddish for salmon. Fish with fins and scales is kosher and counts as pareve, so it can share a plate with cream cheese. That made bagels, lox and a schmear the classic dairy brunch of American Jewish life.",
i:["700|g|salmon fillet, skin on, previously frozen","70|g|kosher salt","50|g|sugar","1|tsp|cracked black pepper","1||small bunch dill (optional)"],
st:["Use fish that has been commercially frozen, which makes it safe to eat cured. Pat dry and remove pin bones.","Mix salt, sugar and pepper. Pack it over the flesh, lay dill on top and wrap tightly.","Set in a dish skin side down with a weight on top. Refrigerate 36 to 48 hours, turning once.","Rinse, pat dry and rest uncovered in the fridge for 3 hours.","Slice paper thin on a sharp angle, away from the skin."],
tip:"True lox is salt-cured belly and is not smoked. The silky smoked salmon sold as lox is nova. This cure sits between the two.",look:"translucent coral-orange slices of cured salmon draped in soft folds on a board beside a sesame bagel, cream cheese, capers and red onion"},

{id:"matzo-ball",n:"Matzo Ball Soup",he:"מרק קניידלך",tr:"Hebrew · ma-RAK KNAYD-lakh",v:2,r:"Ashkenazi · New York",k:"meat",s:8,u:"servings",t:"3 hr",o:["Passover","Shabbat","Rosh Hashanah"],p:1,
sig:"Kneidlach are made of ground matzah, so they belong to Passover, when leavened grain is set aside to remember the hurried exodus from Egypt. The golden chicken broth is the first course of countless seders and Friday night dinners.",
i:["1.5|kg|chicken pieces, bone in","2||carrots","2||celery stalks","1||onion, halved","1||parsnip","1||small bunch dill","3|l|cold water","4||eggs","60|ml|schmaltz or neutral oil","120|g|matzo meal","60|ml|seltzer or broth","1|tsp|fine salt"],
st:["Simmer chicken, vegetables and half the dill in the water with a tablespoon of salt for 2 hours, skimming. Strain and keep the carrots.","Whisk eggs with schmaltz, seltzer and the teaspoon of salt. Fold in matzo meal. Chill 30 minutes.","With wet hands roll into 16 walnut-sized balls without packing them.","Drop into a wide pot of salted simmering water. Cover tightly and cook 30 minutes without lifting the lid.","Serve two per bowl in hot broth with sliced carrot and fresh dill."],
tip:"Floaters or sinkers is a family argument. Seltzer and a light hand give floaters. Skip the seltzer and pack firmly for sinkers.",look:"a white bowl of clear golden chicken broth with two large fluffy matzo balls, coins of carrot and fronds of fresh dill"},

{id:"brisket",n:"Braised Brisket",he:"חזה בקר",tr:"Hebrew · kha-ZEH ba-KAR",v:2,r:"Ashkenazi · New York",k:"meat",s:8,u:"servings",t:"4 hr + overnight",o:["Rosh Hashanah","Passover","Hanukkah"],p:1,
sig:"Brisket comes from the forequarter, the part of the animal most readily prepared as kosher meat, and it was cheap. Long braising made it tender, and it became the holiday main course of Ashkenazi families everywhere.",
i:["2|kg|beef brisket","3||onions, sliced","4||garlic cloves","2||carrots, in chunks","400|g|crushed tomatoes","250|ml|dry red wine","250|ml|beef or chicken stock","2|tbsp|neutral oil","2||bay leaves","4||thyme sprigs"],
st:["Salt the brisket generously. Brown well in oil on both sides in a heavy roasting pan, then lift out.","Cook the onions in the same pan until deep gold, 15 minutes. Add garlic, carrots, tomatoes, wine, stock and herbs.","Return the meat, fat side up. Cover tightly and braise at 160°C for 3 to 3 hours 30 minutes until a fork slides in.","Cool and refrigerate overnight in its liquid. Lift off the fat.","Slice against the grain, lay the slices back in the sauce and reheat covered at 160°C for 30 minutes."],
tip:"Brisket is always better the second day. Slicing it cold is what gives neat slices.",look:"thick slices of fork-tender beef fanned on an oval platter, glossy with dark onion and tomato gravy, roasted carrots alongside"},

{id:"smoked-meat",n:"Montreal Smoked Meat",he:"בשר מעושן",tr:"Hebrew · ba-SAR meh-oo-SHAN",v:2,r:"Montreal",k:"meat",s:10,u:"sandwiches",t:"8 hr + 7 days curing",o:["Everyday"],p:0,
sig:"Romanian and Lithuanian Jewish immigrants brought the craft of dry-curing brisket to Montreal in the early 1900s. Compared with New York pastrami it uses the whole brisket, more cracked pepper and coriander, and less sugar.",
i:["2|kg|whole beef brisket, fat cap on","60|g|kosher salt","5|g|pink curing salt (optional)","15|g|sugar","30|g|cracked black pepper","20|g|cracked coriander seed","1|tbsp|garlic powder","1|tbsp|mustard seed","10||slices rye bread, doubled for sandwiches","||yellow mustard"],
st:["Mix the salts, sugar, garlic, mustard seed and half the pepper and coriander. Rub over the brisket, bag it and refrigerate 7 days, turning daily.","Soak in cold water 2 hours, changing the water twice. Pat dry and coat with the remaining pepper and coriander.","Smoke, or roast on a rack, at 120°C for about 5 hours until 70°C inside.","Steam over simmering water, covered, for 2 to 3 hours until a skewer meets no resistance.","Hand-slice against the grain and pile high on rye with yellow mustard."],
tip:"In a Montreal deli you order lean, medium or fat. Medium is the classic.",look:"a towering sandwich of hand-cut, steaming, pepper-crusted pink brisket on light rye with yellow mustard, a sour pickle on the side"},

{id:"knish",n:"Potato Knish",he:"קניש",tr:"Yiddish · k-NISH",v:2,r:"New York",k:"pareve",s:8,u:"knishes",t:"2 hr",o:["Everyday"],p:0,
sig:"A street food of the Lower East Side, sold from pushcarts to garment workers. It holds no religious meaning. It is a memory of immigrant thrift, a whole lunch wrapped in dough.",
i:["300|g|all-purpose flour","1||egg, plus 1 for glazing","60|ml|neutral oil","120|ml|warm water","1|tsp|white vinegar","1|tsp|fine salt","700|g|floury potatoes","2||large onions, chopped","3|tbsp|oil, for the onions"],
st:["Mix flour, egg, oil, water, vinegar and salt into a soft dough. Knead briefly and rest 1 hour.","Boil and mash the potatoes. Cook the onions slowly in oil until dark gold, 25 minutes. Combine and season well with salt and pepper.","Roll the dough into a thin rectangle. Lay a log of filling along one edge and roll up twice.","Pinch off 8 portions with the side of your hand, twist the ends closed and stand each on its base.","Glaze with egg and bake at 190°C for 35 to 40 minutes until golden."],
tip:"Deeply browned onions are the whole flavour. Do not rush them.",look:"a round golden baked pastry split open to show creamy mashed potato flecked with caramelised onion, brown deli mustard beside it"},

{id:"latkes",n:"Potato Latkes",he:"לביבות",tr:"Hebrew levivot · leh-vee-VOT",v:2,r:"Ashkenazi",k:"pareve",s:20,u:"latkes",t:"45 min",o:["Hanukkah"],p:1,
sig:"Fried in oil to remember the Hanukkah story of one day's oil lighting the Temple menorah for eight. The oil is the point. Potatoes only joined the tradition in nineteenth-century Eastern Europe.",
i:["1|kg|russet potatoes","1||large onion","2||eggs","40|g|matzo meal or flour","1.5|tsp|fine salt","||neutral oil, for frying","||apple sauce, to serve"],
st:["Grate potatoes and onion on the coarse side of a box grater.","Wring the mixture very hard in a clean towel. Let the liquid settle, pour it off and keep the white starch at the bottom.","Mix the potatoes with the starch, eggs, matzo meal, salt and pepper.","Heat 1 cm of oil until a shred sizzles at once. Fry flattened spoonfuls 3 to 4 minutes per side until deep brown and lacy.","Drain on a rack and serve hot."],
tip:"Apple sauce keeps the plate pareve. Sour cream makes it a dairy meal.",look:"a stack of crisp, lacy-edged, deep golden potato pancakes on a plate with a bowl of apple sauce and a lit menorah softly blurred behind"},

{id:"kugel",n:"Sweet Noodle Kugel",he:"קוגל אטריות",tr:"Yiddish lokshen kugel · KOO-gl",v:2,r:"Ashkenazi",k:"dairy",s:10,u:"servings",t:"1 hr 20 min",o:["Shavuot","Yom Kippur break-fast","Shabbat"],p:1,
sig:"Kugel is the classic Shabbat side dish of Eastern Europe, and Hasidic teachers spoke of it with real reverence. The sweet dairy version suits Shavuot, when milk foods recall the Torah as nourishment.",
i:["340|g|wide egg noodles","4||eggs","450|g|cottage cheese","240|g|sour cream","100|g|sugar","60|g|butter, melted","1|tsp|vanilla","80|g|raisins","1|tsp|cinnamon"],
st:["Boil the noodles until just tender. Drain.","Whisk eggs, cottage cheese, sour cream, sugar, butter and vanilla.","Fold in noodles and raisins. Pour into a buttered 23 by 33 cm dish.","Dust with cinnamon and a spoonful of sugar.","Bake at 175°C for 50 to 60 minutes until set and the top noodles are crisp and brown."],
tip:"Good warm or cold. It slices more neatly after resting 20 minutes.",look:"a square of baked noodle pudding with a crisp golden top of browned noodle tips, creamy custard interior dotted with raisins"},

{id:"chopped-liver",n:"Chopped Liver",he:"כבד קצוץ",tr:"Hebrew · ka-VED ka-TSOOTS",v:2,r:"Ashkenazi · New York",k:"meat",s:8,u:"servings",t:"45 min",o:["Shabbat","Passover"],p:0,
sig:"Kosher law forbids eating blood, and liver is so rich in it that it must be broiled over open heat before any other cooking. That rule shaped this dish. Nothing of the bird was wasted.",
i:["500|g|chicken livers","2||large onions, sliced","3||hard-boiled eggs","60|ml|schmaltz or oil","1|tsp|fine salt"],
st:["Broil or grill the livers on a rack under high heat, turning once, until cooked through with no pink.","Fry the onions slowly in schmaltz until very dark and sweet, 25 minutes.","Chop livers, onions and eggs together by hand with a heavy knife or mezzaluna until coarse.","Season firmly with salt and pepper and loosen with more schmaltz.","Chill and serve with rye or matzah and pickles."],
tip:"Hand chopping keeps the texture. A food processor turns it to paste.",look:"a rustic mound of coarse chopped liver topped with grated egg and crisp onions, served with rye bread and pickles on a deli plate"},

{id:"blintzes",n:"Cheese Blintzes",he:"בלינצ'ס",tr:"Yiddish · BLIN-tses",v:2,r:"Ashkenazi",k:"dairy",s:12,u:"blintzes",t:"1 hr",o:["Shavuot"],p:0,
sig:"The best-known Shavuot dish. Two blintzes side by side are said to look like the tablets of the law, and dairy marks the giving of the Torah.",
i:["3||eggs","300|ml|milk","125|g|all-purpose flour","1|tbsp|sugar","30|g|butter, plus more for frying","450|g|farmer cheese or drained ricotta","115|g|cream cheese","1||egg yolk","40|g|sugar, for the filling","1|tsp|vanilla","1||lemon, zest only"],
st:["Blend eggs, milk, flour, the tablespoon of sugar and melted butter. Rest 30 minutes.","Cook thin crepes in a buttered 20 cm pan on one side only. Stack them cooked side up.","Beat the cheeses with the yolk, sugar, vanilla and zest.","Put 2 tablespoons of filling on the cooked side of each crepe. Fold in the sides and roll into a parcel.","Fry seam side down in butter until golden on both sides. Serve with sour cream and berries."],
tip:"Filled blintzes freeze well before the final fry.",look:"three golden pan-fried crepe parcels on a plate with sour cream and blueberry compote, one cut to show the white cheese filling"},

{id:"falafel",n:"Marais Falafel",he:"פלאפל",tr:"Hebrew · fa-LA-fel",v:3,r:"Paris",k:"pareve",s:5,u:"sandwiches",t:"40 min + overnight soak",o:["Everyday"],p:1,
sig:"The Pletzl, the old Jewish quarter of the Marais, drew Ashkenazi immigrants first and then Jews from North Africa after the 1950s. Their falafel counters on rue des Rosiers are now the best-known Jewish street food in Paris.",
i:["250|g|dried chickpeas, soaked overnight","1||onion, quartered","4||garlic cloves","30|g|parsley","30|g|coriander leaves","2|tsp|ground cumin","2|tsp|ground coriander","1.5|tsp|fine salt","1|tsp|baking powder","2|tbsp|chickpea flour","5||pitas","||fried aubergine, shredded cabbage, tahini sauce, harissa"],
st:["Drain the soaked chickpeas well. Never use canned, which fall apart.","Pulse chickpeas, onion, garlic, herbs, spices and salt to a coarse green crumb that holds when squeezed.","Stir in baking powder and chickpea flour. Chill 30 minutes.","Shape into walnut-sized balls and fry in oil at 175°C for 3 to 4 minutes until dark brown.","Fill warm pitas with falafel, fried aubergine, red and white cabbage, tahini and harissa."],
tip:"The Paris signature is the slice of fried aubergine and the generous pile of cabbage.",look:"an overstuffed pita of dark crisp falafel, fried aubergine, purple and white cabbage and tahini, held in paper on a cobbled Paris street"},

{id:"carpe",n:"Carpe à la Juive",he:"קרפיון בנוסח יהודי",tr:"Hebrew · kar-pee-YON",v:3,r:"Alsace · France",k:"pareve",s:6,u:"servings",t:"1 hr + chilling",o:["Shabbat","Rosh Hashanah"],p:0,
sig:"Alsace is home to one of the oldest Jewish communities in France. Carp cooked on Friday and served cold in its own parsley jelly meant fish for Shabbat without cooking on the day itself. French cookbooks have named it Jewish-style carp since the nineteenth century.",
i:["1.2|kg|carp steaks, or pike or sea bream","2||onions, finely chopped","3||garlic cloves, chopped","3|tbsp|neutral oil","2|tbsp|flour","750|ml|water","40|g|flat parsley, chopped","1|tsp|fine salt"],
st:["Sweat onions in oil without colour. Stir in flour and cook 1 minute.","Add water, salt, pepper and half the garlic. Simmer 10 minutes.","Poach the fish steaks gently in the sauce for 20 minutes. Lift them into a deep dish, re-forming the fish.","Reduce the liquid by a third. Stir in the parsley and remaining garlic and pour over the fish.","Chill overnight until the sauce sets to a soft green jelly. Serve cold."],
tip:"Carp bones and skin set the jelly. With other fish, add a little powdered kosher gelatine.",look:"cross-cut carp steaks reassembled on an oval faience dish, set in a soft pale-green parsley jelly, served cold"},

{id:"kugelhopf",n:"Alsatian Kugelhopf",he:"קוגלהוף",tr:"Hebrew · KOO-gel-hof",v:3,r:"Alsace · France",k:"dairy",s:12,u:"slices",t:"4 hr",o:["Shabbat","Shavuot"],p:0,
sig:"The fluted yeast cake of Alsace was a Shabbat morning treat in Alsatian Jewish homes, baked on Friday in an earthenware mould and eaten with coffee after synagogue.",
i:["500|g|all-purpose flour","10|g|instant yeast","75|g|sugar","8|g|fine salt","2||eggs","200|ml|warm milk","150|g|soft butter","100|g|raisins, soaked in tea or kirsch","16||whole almonds","||icing sugar"],
st:["Knead flour, yeast, sugar, salt, eggs and milk 8 minutes. Work in the butter and knead until the dough leaves the bowl clean.","Fold in the drained raisins. Rise 1 hour 30 minutes.","Butter a kugelhopf mould and set an almond in each flute.","Shape the dough into a ring and place in the mould. Proof until it reaches the rim, about 1 hour.","Bake at 180°C for 45 minutes. Turn out, cool and dust with icing sugar."],
tip:"A bundt tin works if you have no ceramic mould.",look:"a tall fluted ring cake with a whole almond crowning each ridge, dusted with icing sugar, on a patterned Alsatian plate"},

{id:"fried-fish",n:"Anglo-Jewish Fried Fish",he:"דג מטוגן",tr:"Hebrew · dag meh-too-GAN",v:3,r:"London · UK",k:"pareve",s:6,u:"servings",t:"40 min",o:["Shabbat"],p:0,
sig:"Jews of Spanish and Portuguese descent brought fish fried in oil to England in the sixteenth and seventeenth centuries. It was cooked on Friday and eaten cold on Shabbat, and it is widely credited as the ancestor of British fish and chips.",
i:["800|g|haddock, cod or plaice fillets","60|g|flour","2||eggs, beaten","120|g|medium matzo meal","1|tsp|fine salt","||neutral oil, for frying","||lemon wedges"],
st:["Salt the fish and leave 15 minutes. Pat very dry.","Dip each piece in flour, then egg, then matzo meal, pressing it on.","Fry in 2 cm of oil at 180°C for 3 to 4 minutes per side until deep gold.","Drain upright on a rack so both sides stay crisp.","Serve cold or at room temperature with lemon and chrain."],
tip:"Matzo meal, not batter, is what marks the Jewish style. It stays crisp when cold.",look:"golden matzo-meal-crusted fish fillets cooling on a wire rack, lemon wedges and beetroot horseradish beside them"},

{id:"salt-beef",n:"Salt Beef Beigel",he:"בשר כבוש",tr:"Hebrew · ba-SAR ka-VOOSH",v:3,r:"London · UK",k:"meat",s:8,u:"beigels",t:"3 hr 30 + 7 days brining",o:["Everyday"],p:0,
sig:"The East End of London was the centre of Jewish immigrant life around 1900. Its all-night beigel bakeries on Brick Lane still serve hot salt beef carved to order. In London the word is spelled and said beigel.",
i:["1.5|kg|beef brisket","2|l|water","150|g|kosher salt","60|g|sugar","5|g|pink curing salt (optional)","2|tbsp|pickling spice","4||garlic cloves","1||carrot","1||onion","8||beigels","||hot English mustard and sliced gherkins"],
st:["Dissolve the salts and sugar in the water with the spice and garlic. Cool completely.","Submerge the brisket and refrigerate 7 days, turning every other day.","Rinse. Cover with fresh water, add carrot and onion and simmer very gently 3 hours until a fork twists easily.","Rest in its liquor 20 minutes, then carve in thick slices against the grain.","Pile into split beigels with hot mustard and gherkin."],
tip:"Thick slices, served hot and dripping, are the London way.",look:"a chewy pale beigel packed with thick-cut pink salt beef, a streak of bright yellow English mustard and sliced gherkin, on white paper"},

{id:"chopped-herring",n:"Chopped Herring",he:"הרינג קצוץ",tr:"Yiddish gehakte hering · ge-HAK-te",v:3,r:"UK · Ashkenazi",k:"pareve",s:6,u:"servings",t:"20 min",o:["Shabbat","Yom Kippur break-fast"],p:0,
sig:"Herring was the cheap protein of Eastern European Jews and travelled with them to Britain, where chopped herring remains a fixture of the synagogue kiddush after Shabbat morning services.",
i:["300|g|pickled or schmaltz herring fillets","1||tart apple, peeled","1||small onion","2||hard-boiled eggs","2|tbsp|matzo meal","1|tbsp|cider vinegar","1|tsp|sugar"],
st:["Drain the herring. If very salty, soak 30 minutes in cold water.","Chop herring, apple, onion and eggs finely by hand, keeping some texture.","Stir in matzo meal, vinegar, sugar and white pepper.","Chill 1 hour for the flavours to settle.","Serve on crackers, rye or kichel."],
tip:"Kichel, a lightly sweet egg cracker, is the traditional partner at a kiddush.",look:"a small bowl of pale, coarse chopped herring topped with sieved egg yolk, served with bow-tie kichel crackers on a kiddush table"},

{id:"schalet",n:"Apple Schalet",he:"שאלעט",tr:"Western Yiddish · SHAH-let",v:3,r:"Germany",k:"pareve",s:8,u:"servings",t:"1 hr 30 min",o:["Shabbat"],p:0,
sig:"The Shabbat pudding of German Jews, related by name to cholent and baked slowly on Friday. The poet Heinrich Heine praised schalet in verse. It belongs to the same German-Jewish world in which Reform Judaism began.",
i:["250|g|stale challah or berches","1|kg|tart apples, peeled and sliced","100|g|sugar","3||eggs","80|g|raisins","60|g|chopped almonds","1|tsp|cinnamon","1||lemon, zest only","60|ml|neutral oil"],
st:["Soak the bread in water 10 minutes and squeeze it dry.","Beat the eggs with sugar, cinnamon, zest and oil. Mix in the bread until smooth.","Fold in apples, raisins and almonds.","Pack into a well-oiled deep baking dish.","Bake at 180°C for 1 hour until dark gold with a crisp crust. Serve warm."],
tip:"Older recipes use goose fat in place of oil for a meat meal.",look:"a deep-dish baked apple and bread pudding with a dark caramelised crust, a wedge lifted to show layers of soft apple and raisins"},

{id:"cholent",n:"Cholent",he:"חמין",tr:"Hebrew hamin · Yiddish TCHOO-lnt",v:3,r:"Ashkenazi Europe",k:"meat",s:8,u:"servings",t:"30 min + 12 hr",o:["Shabbat"],p:0,
sig:"Cooking is one of the labours traditionally set aside on Shabbat, so a pot was sealed before sunset on Friday and left over low heat for a hot lunch on Saturday. Every Jewish community has its version. Many Reform Jews make it for the pleasure of the ritual and the slow meal.",
i:["1|kg|beef flanken or chuck, in large pieces","250|g|mixed dried beans, soaked overnight","150|g|pearl barley","800|g|potatoes, peeled and halved","2||onions, chopped","4||garlic cloves","2|tbsp|sweet paprika","1|tbsp|honey","1|tbsp|fine salt","1.5|l|water"],
st:["Brown the onions and meat in a little oil in a heavy pot.","Layer in the drained beans, barley and potatoes.","Add garlic, paprika, honey, salt and plenty of pepper. Pour in water to cover by 2 cm.","Bring to a boil, skim, and cover tightly.","Cook in a 100°C oven or a slow cooker on low for 12 hours without stirring."],
tip:"Nestle whole eggs in their shells on top. They come out brown and creamy.",look:"a heavy enamel pot of dark, glossy slow-cooked stew with beef, mahogany potatoes, beans, barley and a brown egg on top"},

{id:"gefilte",n:"Gefilte Fish",he:"געפילטע פיש",tr:"Yiddish · ge-FIL-te fish",v:3,r:"Ashkenazi Europe",k:"pareve",s:14,u:"pieces",t:"2 hr + chilling",o:["Shabbat","Passover","Rosh Hashanah"],p:0,
sig:"Picking bones from fish counts as sorting, one of the labours avoided on Shabbat, so the fish was boned and ground in advance. Fish is also a sign of blessing and plenty. Sweet in Poland, peppery in Lithuania.",
i:["1|kg|carp, pike and whitefish fillets, minced","2||onions, grated","2||eggs","60|g|matzo meal","1|tbsp|sugar","2|tsp|fine salt","60|ml|ice water","2||carrots, sliced","2|l|fish stock or water"],
st:["Mix the fish with onion, eggs, matzo meal, sugar, salt, white pepper and ice water. Beat until light and sticky.","Chill 30 minutes.","Bring the stock to a simmer with the carrots.","With wet hands form 14 ovals and slip them into the stock. Cover and poach gently 1 hour 30 minutes.","Cool in the stock. Serve cold with a carrot coin on each piece and beetroot horseradish."],
tip:"Ask the fishmonger for the heads and bones and simmer them for the stock. It will set to a jelly.",look:"pale oval fish quenelles each topped with an orange carrot coin on a glass plate, a spoonful of magenta beetroot horseradish beside"}
];
const R2 = [
{id:"shakshuka",n:"Shakshuka",he:"שקשוקה",tr:"Hebrew · shak-SHOO-ka",v:4,r:"Tunisia · Libya · Israel",k:"pareve",s:4,u:"servings",t:"35 min",o:["Everyday"],p:1,
sig:"Jews from Tunisia and Libya carried this dish to Israel in the 1950s, where it became a national breakfast. It has no ritual role. It tells the story of North African Jewish migration in one pan.",
i:["6||eggs","800|g|crushed tomatoes","2||red peppers, diced","1||onion, diced","4||garlic cloves, sliced","2|tsp|sweet paprika","1|tsp|ground cumin","0.5|tsp|chilli flakes","3|tbsp|olive oil","||coriander leaves and bread, to serve"],
st:["Soften onion and peppers in the oil for 10 minutes.","Add garlic and spices and cook 1 minute.","Add tomatoes and a teaspoon of salt. Simmer 15 minutes until thick.","Make 6 wells and crack an egg into each. Cover and cook 5 to 7 minutes until the whites set and the yolks stay soft.","Scatter with coriander and bring the pan to the table."],
tip:"Feta on top is common now, and makes the dish dairy.",look:"a black cast-iron pan of brick-red pepper and tomato sauce with six eggs, bright runny yolks, fresh coriander, torn challah beside"},

{id:"bourekas",n:"Cheese Bourekas",he:"בורקס",tr:"Ladino borekas · boo-REH-kas",v:4,r:"Turkey · Balkans",k:"dairy",s:16,u:"pastries",t:"45 min",o:["Shabbat","Shavuot"],p:1,
sig:"A Sephardic pastry from the Ottoman lands, where Jews expelled from Spain in 1492 married their empanadas to Turkish börek. Eaten at desayuno, the dairy brunch after Shabbat morning prayers. In Israel the shape signals the filling so dairy and pareve are never confused.",
i:["500|g|all-butter puff pastry","250|g|feta, crumbled","150|g|ricotta or kashkaval, grated","1||egg, plus 1 for glazing","2|tbsp|sesame seeds"],
st:["Mash the cheeses with one egg and some black pepper.","Roll the pastry 3 mm thick and cut 16 squares of 10 cm.","Put a spoonful of filling on each. Fold into triangles and press the edges with a fork.","Glaze with egg and sprinkle with sesame.","Bake at 190°C for 25 minutes until puffed and deep gold."],
tip:"Serve with slow-cooked eggs, olives and sliced tomato for a full Sephardic desayuno.",look:"puffed golden triangular pastries with sesame seeds, one broken open to show melting white cheese, served with a brown slow-cooked egg"},

{id:"chraime",n:"Chraime",he:"חריימה",tr:"Judeo-Arabic · khra-EE-meh",v:4,r:"Libya · Morocco",k:"pareve",s:4,u:"servings",t:"40 min",o:["Shabbat","Rosh Hashanah","Passover"],p:0,
sig:"The Friday night fish of Libyan and North African Jews. The name comes from the Arabic for hot. Fish opens the Shabbat meal as a sign of fruitfulness.",
i:["800|g|firm white fish steaks","6||garlic cloves, crushed","3|tbsp|sweet paprika","1|tsp|hot paprika","1|tsp|ground caraway","1|tsp|ground cumin","2|tbsp|tomato paste","60|ml|olive oil","300|ml|water","1||lemon","||coriander leaves"],
st:["Stir garlic, both paprikas, caraway and cumin into the oil in a wide pan over low heat for 1 minute.","Add tomato paste, water, lemon juice and a teaspoon of salt. Simmer 10 minutes to a brick-red sauce.","Slide in the fish in a single layer and spoon sauce over.","Cover and simmer 10 to 12 minutes until the fish just flakes.","Finish with coriander. Serve warm or at room temperature with challah to mop the sauce."],
tip:"Do not let the paprika scorch in the oil or the sauce turns bitter.",look:"thick white fish steaks in a shallow pan of deep red, oil-glossed paprika sauce, scattered coriander, lemon wedges"},

{id:"dafina",n:"Dafina",he:"דפינה",tr:"Judeo-Arabic · da-FEE-na",v:4,r:"Morocco",k:"meat",s:8,u:"servings",t:"40 min + 12 hr",o:["Shabbat"],p:0,
sig:"The Moroccan Shabbat stew, also called skhina. The name means buried, because the pot was buried in embers or carried to the communal oven before sunset on Friday. It is the Sephardic cousin of cholent.",
i:["1|kg|beef cheek or chuck, in large pieces","300|g|chickpeas, soaked overnight","800|g|potatoes, peeled","2||sweet potatoes","6||eggs, in their shells","200|g|wheat berries","6||dates","1|tbsp|sweet paprika","1|tsp|turmeric","1|tsp|ground cumin","2|tbsp|honey","1||head garlic"],
st:["Spread the chickpeas in a large heavy pot. Lay the meat, potatoes, sweet potatoes and dates on top.","Tie the wheat berries loosely in a cooking bag with a pinch of paprika and a spoonful of oil. Tuck it in.","Add the garlic head and nestle in the washed eggs.","Mix spices, honey and a tablespoon of salt with 1.5 litres of water and pour over to just cover.","Boil 10 minutes, cover tightly and cook at 100°C for 12 hours. Serve each element in its own dish."],
tip:"Serving the wheat, eggs, meat and chickpeas separately is the Moroccan custom.",look:"a Moroccan Shabbat spread in separate dishes: mahogany potatoes, amber eggs, beef, chickpeas and wheat berries, all deep caramel brown"},

{id:"keftes",n:"Keftes de Prasa",he:"קציצות כרישה",tr:"Ladino · KEF-tes de PRA-sa",v:4,r:"Turkey · Greece",k:"pareve",s:16,u:"patties",t:"50 min",o:["Rosh Hashanah","Passover"],p:0,
sig:"Leek is one of the symbolic foods on the Sephardic Rosh Hashanah table. Its Aramaic name sounds like the word for cut off, and a blessing is said that enemies be cut off. With matzo meal the patties also suit Passover.",
i:["1|kg|leeks, trimmed and sliced","2||eggs","80|g|matzo meal","1|tsp|fine salt","||neutral oil, for frying","||lemon wedges"],
st:["Wash the leeks thoroughly. Boil 20 minutes until very soft.","Drain and squeeze out every drop of water in a towel.","Chop finely and mix with eggs, matzo meal, salt and pepper.","Form 16 flat patties.","Fry in shallow oil 3 minutes per side until golden. Serve warm or cold with lemon."],
tip:"Many families add 250 g of minced beef, which makes the patties a meat dish.",look:"small flat golden-green fried leek patties on a blue-rimmed plate with lemon wedges, pomegranate and dates nearby for the new year"},

{id:"haminados",n:"Huevos Haminados",he:"ביצי חמינדוס",tr:"Ladino · WEH-vos kha-mee-NA-dos",v:4,r:"Sephardic · worldwide",k:"pareve",s:12,u:"eggs",t:"10 min + 7 hr",o:["Shabbat","Passover"],p:0,
sig:"Eggs simmered overnight for Shabbat until the whites turn tan and the yolks creamy. An egg also sits on the seder plate as a sign of the festival offering and of the cycle of life.",
i:["12||eggs","6||onions, brown skins only","2|tbsp|coffee grounds or 2 tea bags","2|tbsp|olive oil","1|tsp|fine salt"],
st:["Line a pot with the onion skins. Set the eggs on top.","Add coffee, oil, salt and cold water to cover by 5 cm.","Bring slowly to a simmer.","Cover and cook on the lowest heat, or in a 100°C oven, for 6 to 8 hours. Top up the water if needed.","Rinse and serve warm with bourekas, or peel for sabich."],
tip:"The oil slows evaporation. The onion skins give the marbled brown shell.",look:"a bowl of mahogany-brown slow-cooked eggs, two peeled to show marbled tan whites and creamy yolks"},

{id:"mofletta",n:"Mofletta",he:"מופלטה",tr:"Judeo-Arabic · moo-FLEH-ta",v:4,r:"Morocco",k:"dairy",s:15,u:"pancakes",t:"1 hr 15 min",o:["Mimouna"],p:0,
sig:"The first leavened food after Passover. On the night the festival ends, Moroccan Jews open their doors for Mimouna and serve stacks of mofletta with butter and honey, wishing guests a sweet and prosperous year.",
i:["500|g|all-purpose flour","7|g|instant yeast","1|tsp|sugar","1|tsp|fine salt","300|ml|warm water","120|ml|neutral oil, for stretching","||butter and honey, to serve"],
st:["Knead flour, yeast, sugar, salt and water into a very soft dough.","Divide into 15 balls, coat well in oil and rest 30 minutes.","On an oiled surface press and stretch one ball until almost transparent.","Cook in a dry pan over medium heat. After 1 minute flip it and lay the next stretched sheet on top. Keep flipping and adding to build a stack.","Peel off the sheets while hot, spread with butter and honey and roll up."],
tip:"Use margarine or oil in place of butter to keep the pancakes pareve.",look:"a tall stack of thin, soft, golden-spotted pancakes with honey dripping down, on a Mimouna table of sweets, mint tea and gold coins"},

{id:"carciofi",n:"Carciofi alla Giudia",he:"ארטישוק בנוסח יהודי",tr:"Italian · kar-CHO-fee ah-la joo-DEE-ah",v:4,r:"Rome · Italy",k:"pareve",s:4,u:"servings",t:"40 min",o:["Passover","Everyday"],p:0,
sig:"Jewish-style artichokes come from the Roman Ghetto, where Jews were confined from 1555 to 1870. The Jews of Rome are among the oldest diaspora communities in the world. The dish is a spring speciality, in season around Passover.",
i:["8||Roman globe artichokes","2||lemons","1|l|olive oil, for frying","1|tsp|flaky salt"],
st:["Snap off the tough outer leaves. Trim the tops in a spiral and peel the stems. Keep in lemon water.","Drain and dry. Press each artichoke head down on the board to loosen the leaves.","Fry in oil at 140°C for 10 to 12 minutes until tender. Drain and cool.","Open the leaves outward like a flower. Season inside.","Fry again at 180°C, head down, for 2 to 3 minutes until bronze and crisp. Salt and serve at once."],
tip:"The two fryings are the method. The first cooks, the second crisps the leaves like chips.",look:"a whole deep-fried artichoke opened like a bronze sunflower, crisp curled leaves, on brown paper with a lemon half"},

{id:"sabich",n:"Sabich",he:"סביח",tr:"Hebrew · sa-BEEKH",v:5,r:"Iraq · Israel",k:"pareve",s:4,u:"sandwiches",t:"45 min",o:["Shabbat","Everyday"],p:1,
sig:"Iraqi Jews ate cold fried aubergine and slow-cooked eggs on Shabbat morning, when no cooking was done. In Israel in the 1960s that breakfast went into a pita and became a street food.",
i:["2||aubergines, sliced 1 cm thick","4||hard-boiled or haminados eggs","4||pitas","120|g|tahini sauce","2||tomatoes, diced","2||cucumbers, diced","4|tbsp|amba (pickled mango sauce)","||zhug, parsley, pickles"],
st:["Salt the aubergine slices 20 minutes and pat dry.","Fry in 1 cm of oil until deep brown and soft. Drain.","Dress the tomato and cucumber with lemon, oil and salt.","Warm the pitas and open them.","Layer tahini, aubergine, sliced egg, salad, amba, zhug and parsley in each."],
tip:"A slice of boiled potato is a common extra.",look:"a pita overflowing with fried aubergine, sliced brown egg, chopped salad, white tahini and orange amba sauce at a street counter"},

{id:"kubbeh",n:"Kubbeh Selek",he:"קובה סלק",tr:"Hebrew · KOO-beh SEH-lek",v:5,r:"Iraq · Kurdistan",k:"meat",s:6,u:"servings",t:"1 hr 30 min",o:["Shabbat","Rosh Hashanah"],p:0,
sig:"Semolina dumplings filled with meat, poached in a sweet-sour beet soup. Iraqi and Kurdish Jewish families make them on Friday. Beet is also one of the symbolic foods of the Rosh Hashanah table.",
i:["300|g|fine semolina","180|ml|water","300|g|minced beef","2||onions, 1 grated and 1 diced","1|tsp|baharat spice","4||beets, peeled and cubed","2||celery stalks, sliced","2|l|water or stock","3|tbsp|lemon juice","1|tbsp|sugar"],
st:["Mix semolina with the 180 ml water, a spoonful of oil and salt. Rest 20 minutes until pliable.","Mix the raw beef with grated onion, baharat and salt.","Flatten a walnut of dough in a wet palm, add a teaspoon of filling and seal into a smooth ball. Make about 24.","Fry diced onion, add beets, celery and the liquid. Simmer 20 minutes. Season with lemon, sugar and salt.","Slide in the kubbeh and simmer 25 minutes. Serve over rice."],
tip:"Keep your hands wet when shaping so the shell seals without cracks.",look:"a bowl of vivid magenta beet soup with round semolina dumplings stained pink, celery leaves, a side of white rice"},

{id:"tbeet",n:"T'beet",he:"טבית",tr:"Judeo-Arabic · t-BEET",v:5,r:"Iraq",k:"meat",s:6,u:"servings",t:"40 min + overnight",o:["Shabbat"],p:0,
sig:"The Shabbat dish of the Jews of Baghdad, one of the oldest Jewish communities in the world. A chicken is buried in spiced rice and left on low heat overnight. The name means spent the night.",
i:["1.8|kg|whole chicken","400|g|basmati rice, rinsed","3||tomatoes, grated","1||onion, diced","2|tbsp|tomato paste","2|tsp|baharat spice","1|tsp|turmeric","0.5|tsp|ground cardamom","3|tbsp|neutral oil","700|ml|water"],
st:["Rub the chicken with half the spices and salt. Brown it all over in oil in a heavy pot. Lift out.","Fry the onion, then add tomato, paste and remaining spices.","Add water and 2 teaspoons of salt. Bring to a boil and stir in the rice.","Push the chicken into the rice. Cover and cook on low 20 minutes.","Move to a 100°C oven overnight, or 150°C for 2 hours. Serve with the crisp rice crust from the bottom."],
tip:"Eggs cooked on the lid overnight are served for breakfast with the leftover aubergine that became sabich.",look:"a whole browned chicken resting in orange-red spiced rice in a wide pot, a crisp dark rice crust lifted at the edge"},

{id:"jachnun",n:"Jachnun",he:"ג'חנון",tr:"Hebrew · jakh-NOON",v:5,r:"Yemen",k:"pareve",s:8,u:"rolls",t:"45 min active + overnight",o:["Shabbat"],p:0,
sig:"Yemenite Shabbat morning food. Thin dough rolled with fat bakes for ten hours until it turns amber and sweet. It is eaten with grated tomato, zhug and a brown egg.",
i:["500|g|all-purpose flour","50|g|sugar","1|tsp|fine salt","0.5|tsp|baking powder","300|ml|water","150|g|soft margarine or butter"],
st:["Knead flour, sugar, salt, baking powder and water into a soft dough. Rest 30 minutes. Divide into 8 and rest 10 more.","On a greased surface stretch each piece as thin as you can.","Spread with margarine, fold in thirds lengthways and roll into a tight log.","Line a lidded pot with baking paper and stale bread. Pack in the rolls in two layers with paper between. Add whole eggs.","Cover tightly and bake at 100°C for 10 to 12 hours."],
tip:"Butter makes it dairy. Margarine keeps it pareve, the usual choice.",look:"dark amber, glistening rolled pastry logs on a plate with a bowl of grated fresh tomato, green zhug and a brown slow-cooked egg"},

{id:"zhug",n:"Zhug",he:"סחוג",tr:"Hebrew · s-KHOOG",v:5,r:"Yemen",k:"pareve",s:12,u:"servings (1 jar)",t:"10 min",o:["Everyday"],p:0,
sig:"The green chilli paste of Yemenite Jews and now a staple condiment across Israel. It goes on the table with jachnun, kubaneh, sabich and falafel.",
i:["150|g|green chillies, stemmed","60|g|coriander leaves and stems","30|g|parsley","6||garlic cloves","1|tsp|ground cumin","1|tsp|ground cardamom","1|tsp|fine salt","60|ml|olive oil","1|tbsp|lemon juice"],
st:["Remove some chilli seeds for a milder paste.","Pulse chillies, garlic and herbs to a coarse paste.","Add spices, salt, oil and lemon. Pulse briefly. Keep it textured.","Taste and adjust the salt.","Store in a jar under a film of oil for up to 2 weeks."],
tip:"Wear gloves. Red zhug uses red chillies and a little tomato.",look:"a small glass jar of coarse, vivid green chilli and herb paste with a film of olive oil, whole green chillies and cardamom pods beside"},

{id:"gondi",n:"Gondi",he:"גונדי",tr:"Judeo-Persian · gon-DEE",v:5,r:"Iran",k:"meat",s:6,u:"servings",t:"1 hr 15 min",o:["Shabbat"],p:0,
sig:"The Friday night dumpling of Persian Jews, made in the Jewish quarter of Tehran and found almost nowhere outside Jewish kitchens. Often called the Persian matzo ball.",
i:["500|g|minced chicken","150|g|roasted chickpea flour","2||onions, grated and squeezed","1|tsp|ground cardamom","1|tsp|turmeric","1.5|tsp|fine salt","2|tbsp|neutral oil","2|l|chicken stock","200|g|cooked chickpeas"],
st:["Mix chicken, chickpea flour, onion, cardamom, half the turmeric, salt, pepper and oil. Knead until sticky. Chill 30 minutes.","Bring the stock to a simmer with the remaining turmeric and the chickpeas.","With wet hands roll the mixture into 12 large balls.","Lower into the stock, cover and simmer 45 minutes. They will swell.","Serve in the broth with fresh herbs, radishes and flatbread."],
tip:"Cardamom is the signature. Do not leave it out.",look:"large pale-gold dumplings in a clear turmeric-yellow broth with chickpeas, a plate of fresh mint, basil and radishes beside"},

{id:"tahdig",n:"Persian Rice with Tahdig",he:"אורז פרסי",tr:"Persian tahdig · tah-DEEG",v:5,r:"Iran",k:"pareve",s:6,u:"servings",t:"1 hr 15 min",o:["Shabbat","Rosh Hashanah"],p:0,
sig:"Steamed saffron rice with a golden crust is the centre of every Persian Jewish Shabbat and holiday table. Made with oil, it is pareve and can be served beside meat.",
i:["400|g|basmati rice","60|ml|neutral oil","1|pinch|saffron, ground and steeped in 3 tbsp hot water","1.5|tsp|fine salt"],
st:["Rinse the rice until the water runs clear. Soak 30 minutes in salted water.","Boil in plenty of salted water for 6 minutes until the grains are soft outside and firm inside. Drain.","Heat the oil with half the saffron water in a non-stick pot. Spread in a layer of rice and press it down.","Mound the rest on top in a pyramid. Poke 5 holes with a spoon handle and drizzle on the remaining saffron.","Wrap the lid in a towel, cover and cook on low heat for 45 minutes. Invert onto a platter."],
tip:"Set the pot base in cold water for a minute before turning out and the crust releases cleanly.",look:"a dome of fluffy white and saffron-yellow rice turned out to show an unbroken, glassy golden-brown crust"},

{id:"plov",n:"Bukharian Plov",he:"אושפלאו",tr:"Bukhori osh palov · osh pa-LOV",v:5,r:"Uzbekistan · Bukhara",k:"meat",s:8,u:"servings",t:"1 hr 30 min",o:["Shabbat","Everyday"],p:0,
sig:"The Jews of Bukhara and Samarkand lived on the Silk Road for more than a thousand years. Plov is their celebration dish, served at weddings, on Friday nights and at memorial meals.",
i:["800|g|lamb or beef, cubed","500|g|carrots, cut in matchsticks","2||onions, sliced","500|g|medium-grain rice, rinsed","100|ml|neutral oil","1|tbsp|cumin seeds","1||head garlic, whole","100|g|cooked chickpeas","60|g|raisins","750|ml|hot water"],
st:["Heat the oil until shimmering in a heavy pot. Brown the meat hard.","Add onions and cook until gold, then the carrots for 5 minutes.","Add cumin, 2 teaspoons of salt, chickpeas, raisins and enough water to cover. Simmer 30 minutes.","Spread the rice evenly on top without stirring. Add hot water to cover by 1 cm. Push the garlic head into the centre.","Cook uncovered until the water is absorbed, then cover and steam on low for 25 minutes. Turn out so the meat is on top."],
tip:"Never stir after the rice goes in. The layers are the method.",look:"a wide platter of glistening rice with matchstick carrots, lamb, chickpeas and raisins, a whole soft garlic head on top"},

{id:"hummus",n:"Hummus",he:"חומוס",tr:"Hebrew · KHOO-moos",v:5,r:"Levant · Israel",k:"pareve",s:6,u:"servings",t:"1 hr 30 + overnight soak",o:["Everyday","Shabbat"],p:1,
sig:"A shared food of the whole Levant and a daily staple for Mizrahi Jews. Chickpeas are a traditional food at a shalom zachar, the Friday night welcome for a newborn. Hummus is pareve and fits any meal.",
i:["250|g|dried chickpeas","1|tsp|baking soda","200|g|tahini","60|ml|lemon juice","2||garlic cloves","1|tsp|fine salt","100|ml|ice water","||olive oil, cumin and paprika"],
st:["Soak the chickpeas overnight with half the baking soda.","Drain. Boil in fresh water with the rest of the soda for 45 to 60 minutes until they crush easily between two fingers.","Blend the garlic with lemon and salt. Add tahini and ice water and blend until pale and fluffy.","Add the warm drained chickpeas and blend 4 minutes until completely smooth.","Spread in a bowl, make a well and fill with olive oil, whole chickpeas, cumin and paprika."],
tip:"Overcooked chickpeas and a long blend are the two secrets to a silky texture.",look:"a shallow bowl of pale, silky hummus swirled into a well of green olive oil, whole chickpeas, paprika and parsley, warm pita beside"},

{id:"hamantaschen",n:"Hamantaschen",he:"אוזני המן",tr:"Hebrew oznei Haman · oz-NAY ha-MAN",v:6,r:"Ashkenazi",k:"pareve",s:30,u:"cookies",t:"1 hr + chilling",o:["Purim"],p:1,
sig:"The three-cornered cookie of Purim, the festival of the Book of Esther. The Yiddish name means Haman's pockets and the Hebrew means Haman's ears. They are given to friends in mishloach manot, gift parcels of food.",
i:["320|g|all-purpose flour","100|g|sugar","2||eggs","120|ml|neutral oil","1|tsp|baking powder","1|tsp|vanilla","1||orange, zest only","250|g|poppy seed filling, prune butter or apricot jam"],
st:["Whisk eggs, sugar, oil, vanilla and zest. Stir in flour, baking powder and a pinch of salt to a soft dough.","Chill 1 hour.","Roll 3 mm thick and cut 7 cm rounds.","Put a teaspoon of filling in the centre. Fold up three sides, overlapping each corner, and pinch firmly.","Bake at 175°C for 12 to 14 minutes until the edges are pale gold."],
tip:"Chill the shaped cookies 15 minutes before baking so they hold their corners.",look:"triangular golden cookies with open centres of glossy black poppy seed, purple prune and amber apricot filling, in a Purim gift basket"},

{id:"sufganiyot",n:"Sufganiyot",he:"סופגניות",tr:"Hebrew · soof-gah-nee-YOT",v:6,r:"Israel",k:"pareve",s:16,u:"doughnuts",t:"2 hr 30 min",o:["Hanukkah"],p:0,
sig:"Jam doughnuts fried in oil for Hanukkah, recalling the oil that burned for eight days. The Israeli labour federation promoted them in the 1920s because, unlike latkes, they gave work to bakers.",
i:["500|g|all-purpose flour","7|g|instant yeast","50|g|sugar","5|g|fine salt","2||eggs","200|ml|warm water","50|ml|neutral oil","300|g|strawberry jam","||oil for frying and icing sugar"],
st:["Knead flour, yeast, sugar, salt, eggs, water and oil 8 minutes into a soft dough. Rise 1 hour 15 minutes.","Roll 1.5 cm thick and cut 16 rounds of 6 cm.","Proof on floured paper 40 minutes until puffy.","Fry at 170°C for 2 minutes per side. A pale band around the middle shows a good rise.","Cool slightly, pipe jam into the side and dust with icing sugar."],
tip:"Oil that is too hot browns the outside before the centre cooks. Use a thermometer.",look:"round golden doughnuts with a pale band around the middle, dusted in icing sugar, a bead of red jam on top, a menorah glowing behind"},

{id:"honey-cake",n:"Honey Cake",he:"עוגת דבש",tr:"Hebrew ugat dvash · Yiddish lekach",v:6,r:"Ashkenazi",k:"pareve",s:12,u:"slices",t:"1 hr 15 min",o:["Rosh Hashanah"],p:1,
sig:"Honey at Rosh Hashanah carries the wish for a sweet new year. The Yiddish name lekach echoes a word in Proverbs for good teaching, and it was once given to children on their first day of learning.",
i:["350|g|all-purpose flour","2|tsp|baking powder","1|tsp|baking soda","2|tsp|cinnamon","0.5|tsp|ground cloves","3||eggs","200|g|sugar","180|ml|neutral oil","340|g|honey","240|ml|strong coffee or tea, warm","60|ml|orange juice"],
st:["Whisk flour, raising agents, spices and half a teaspoon of salt.","In another bowl whisk eggs, sugar, oil, honey, coffee and juice.","Combine the two into a thin, smooth batter.","Pour into a lined 23 by 33 cm tin or two loaf tins.","Bake at 175°C for 50 to 60 minutes until a skewer comes out clean."],
tip:"Wrap and keep two days before serving. The flavour deepens and the crumb turns moist.",look:"a dark amber loaf cake sliced to show a moist spiced crumb, a honey dipper and sliced apples beside it for the new year"},

{id:"charoset",n:"Charoset",he:"חרוסת",tr:"Hebrew · kha-RO-set",v:6,r:"Ashkenazi · Sephardic",k:"pareve",s:8,u:"servings",t:"15 min",o:["Passover"],p:0,
sig:"One of the foods on the seder plate. Its texture recalls the mortar the Israelites used as slaves in Egypt, and its sweetness the hope of freedom. Every community has its own recipe.",
i:["3||apples, peeled","100|g|walnuts","60|ml|sweet red wine or grape juice","1|tsp|cinnamon","1|tbsp|honey"],
st:["Chop the apples finely by hand.","Chop the walnuts to the same size.","Mix with wine, cinnamon and honey.","Rest 30 minutes so the fruit takes on the wine.","Serve on the seder plate and eat with matzah and bitter herbs."],
tip:"Sephardic version: simmer 200 g dates and 100 g raisins in the wine until soft, mash to a paste and stir in chopped almonds.",look:"a small bowl of chopped apple and walnut tinted ruby with wine, set on a seder plate beside matzah, horseradish and parsley"},

{id:"tzimmes",n:"Tzimmes",he:"צימעס",tr:"Yiddish · TSI-mes",v:6,r:"Ashkenazi",k:"pareve",s:8,u:"servings",t:"1 hr 30 min",o:["Rosh Hashanah","Passover"],p:0,
sig:"Carrots cut in rounds look like gold coins, a wish for a prosperous year. The Yiddish word for carrots also sounds like the word for more. To make a tzimmes has come to mean to make a fuss.",
i:["1|kg|carrots, cut in coins","500|g|sweet potatoes, cubed","150|g|pitted prunes","80|g|honey","120|ml|orange juice","2|tbsp|neutral oil","0.5|tsp|cinnamon","1|tsp|fine salt"],
st:["Toss everything together in a baking dish.","Cover tightly with foil.","Bake at 175°C for 1 hour, stirring once.","Uncover and bake 15 to 20 minutes more until glazed and sticky.","Serve warm beside brisket or chicken."],
tip:"Some families braise a piece of flanken in the pot, which makes it a meat dish.",look:"a ceramic dish of glazed orange carrot coins, sweet potato and dark prunes shining with honey syrup"},

{id:"matzah",n:"Homemade Matzah",he:"מצה",tr:"Hebrew · ma-TSAH",v:6,r:"Worldwide",k:"pareve",s:6,u:"sheets",t:"18 min",o:["Passover"],p:0,
sig:"The bread of affliction and of freedom. The Israelites left Egypt before their dough could rise. Dough is traditionally considered leavened after eighteen minutes, so the whole process is a race against the clock.",
i:["250|g|all-purpose flour","120|ml|cold water"],
st:["Heat the oven and a baking steel or tray to 260°C before you begin.","Start a timer for 18 minutes. Mix flour and water quickly into a stiff dough.","Divide into 6 and roll each as thin as possible.","Prick all over with a fork so it cannot puff.","Bake directly on the hot steel 3 to 4 minutes, turning once, until crisp with brown blisters."],
tip:"This is a teaching version. Matzah that is certified kosher for Passover uses supervised flour and equipment, so many households buy the certified kind for the seder and bake this with children.",look:"thin, irregular, blistered cracker sheets with rows of fork holes and charred spots, stacked on an embroidered matzah cover"},

{id:"cheesecake",n:"Shavuot Cheesecake",he:"עוגת גבינה",tr:"Hebrew · oo-GAT gvee-NAH",v:6,r:"New York · Israel",k:"dairy",s:12,u:"slices",t:"1 hr 30 + chilling",o:["Shavuot"],p:0,
sig:"Shavuot celebrates the giving of the Torah at Sinai, and dairy is its custom. One teaching compares Torah to milk and honey. For Reform communities Shavuot is also the season of confirmation.",
i:["200|g|graham or digestive biscuit crumbs","80|g|butter, melted","700|g|cream cheese, at room temperature","150|g|sugar","3||eggs","200|g|sour cream","1|tbsp|cornflour","1|tsp|vanilla","1||lemon, zest only"],
st:["Mix crumbs and butter. Press into a lined 23 cm springform tin and bake 10 minutes at 160°C.","Beat cream cheese and sugar until smooth. Beat in cornflour, vanilla and zest.","Add eggs one at a time on low speed, then the sour cream. Do not whip in air.","Pour over the base. Bake at 160°C for 50 to 55 minutes until the centre just wobbles.","Turn off the oven, prop the door open and cool 1 hour. Chill overnight."],
tip:"Cooling in the oven prevents cracks.",look:"a tall, creamy, pale New York-style cheesecake with one slice cut, a biscuit base, fresh strawberries and spring flowers around it"},

{id:"macaroons",n:"Coconut Macaroons",he:"עוגיות קוקוס",tr:"Hebrew · oo-gee-YOT KO-kos",v:6,r:"Ashkenazi · Sephardic",k:"pareve",s:24,u:"cookies",t:"35 min",o:["Passover"],p:0,
sig:"With no flour or leavening, macaroons are a natural Passover sweet. Italian Jews made the almond version centuries ago. The coconut kind became the American seder standard.",
i:["300|g|unsweetened desiccated coconut","150|g|sugar","4||egg whites","1|tsp|vanilla","1|pinch|salt","100|g|dark chocolate, for dipping (optional)"],
st:["Stir egg whites, sugar, vanilla and salt until the sugar begins to dissolve.","Fold in the coconut and rest 10 minutes.","Scoop 24 compact mounds onto lined trays.","Bake at 165°C for 18 to 20 minutes until the tips are golden.","Cool. Dip the bases in melted chocolate if you like."],
tip:"For Passover use chocolate and vanilla marked kosher for Passover.",look:"small craggy domes of toasted coconut with golden tips and dark chocolate bases on parchment"}
];
const VOLS = [
{n:1,t:"Breads & Bakery",he:"לחם ומאפים",d:"Challah, bagels, babka"},
{n:2,t:"New York & Montreal Deli",he:"מעדנייה",d:"Lox, brisket, smoked meat"},
{n:3,t:"Paris, Alsace, Germany & Britain",he:"אירופה",d:"Falafel, carp, salt beef"},
{n:4,t:"The Sephardic Kitchen",he:"המטבח הספרדי",d:"Shakshuka, bourekas, dafina"},
{n:5,t:"The Mizrahi Kitchen",he:"המטבח המזרחי",d:"Sabich, kubbeh, jachnun"},
{n:6,t:"Holidays & Sweets",he:"חגים ומתוקים",d:"Hamantaschen, honey cake"}
];

const WAYS = [
{t:"Mindful eating",d:"No fixed food rules. You bring Jewish values to the table through blessings, gratitude and shared meals. Shop and order freely. Many people at this point still avoid pork at Jewish events out of respect for others."},
{t:"Biblical kashrut",d:"You avoid the animals the Torah names as forbidden: pork, shellfish and their products. Shop: read labels for lard, gelatine and shellfish extracts. Order: ask about bacon, ham, shrimp paste and oyster sauce."},
{t:"No meat with milk",d:"Biblical kashrut, and you also keep meat and dairy apart. Shop: plan meals as meat or dairy and use the Pareve word on labels to bridge them. Order: skip cheeseburgers, cream sauces on chicken and butter on steak."},
{t:"Kosher at home, flexible out",d:"Your kitchen is kosher, often with separate dishes for meat and dairy, so anyone can eat at your table. Away from home you eat vegetarian, dairy or fish at ordinary restaurants. Shop: certified meat and marked products."},
{t:"Vegetarian as kashrut",d:"You keep kosher by not eating meat at all, which removes most of the complications at once. Shop: watch for gelatine, rennet and carmine. Order: ask about meat stock and shared fryers."},
{t:"Certified only",d:"You buy products with a recognised mark and kosher-slaughtered meat, and you eat out only at supervised restaurants. Shop: use the marks directory. Order: use the certified restaurant steps."},
{t:"Ethical kashrut",d:"Alone or alongside any option above, you ask whether food is fit in a wider sense. The Jewish values are fair treatment of workers (oshek), preventing animal suffering (tza'ar ba'alei chayim), not wasting (bal tashchit) and guarding health (shmirat haguf). Shop: fair trade, higher-welfare, local, less packaging."}
];

const FOODS = [
["Salmon","yes","Kosher, and pareve.","It has fins and scales. It can be eaten with dairy."],
["Shrimp","no","Not kosher.","Seafood must have both fins and scales."],
["Cheeseburger","no","Not kosher.","Meat and dairy are not eaten together. A plant-based patty with cheese, or beef without cheese, solves it."],
["Bacon","no","Not kosher.","The pig has split hooves but does not chew the cud. Beef, turkey and lamb versions exist."],
["Chicken parmesan","no","Not kosher.","The rabbis classed poultry with meat, so chicken and cheese are not combined."],
["Bagel, lox and cream cheese","yes","Kosher, a dairy meal.","Fish is pareve, so it goes with cheese."],
["Beef brisket","maybe","Kosher if the animal was kosher-slaughtered.","Cattle are a kosher species. The meat must come from a kosher butcher or carry a mark."],
["Lobster","no","Not kosher.","No fins and no scales."],
["Eggs","yes","Kosher, and pareve.","Eggs of kosher birds. By custom each is checked for blood spots."],
["Wine","maybe","Needs certification.","Wine and grape juice are the products most often certified. Look for a mark on the bottle."],
["Hard cheese","maybe","Needs certification under traditional practice.","Rennet may come from an animal. Many Reform Jews accept vegetarian-rennet cheese."],
["Gummy sweets","maybe","Check the gelatine.","Gelatine is usually from pork or non-kosher beef. Certified and vegan versions exist."],
["Catfish","no","Not kosher.","It has fins but no scales."],
["Swordfish","maybe","Disputed.","It loses its scales as an adult. Orthodox authorities forbid it. The Conservative movement permits it."],
["Honey","yes","Kosher.","Bees are not kosher, but honey is treated as processed nectar and not as part of the bee."],
["Duck","yes","Kosher if kosher-slaughtered.","A bird with a long tradition of being eaten."],
["Sushi","maybe","Depends on the fish.","Salmon, tuna and yellowtail are fine. Eel, shrimp, crab, scallop and octopus are not."],
["Restaurant fries","maybe","Ask about the oil.","Potatoes are kosher. A fryer shared with shrimp or chicken is the question."],
["Rabbit","no","Not kosher.","It does not have split hooves."],
["Beer","yes","Generally accepted.","Plain unflavoured beer is widely treated as kosher without a mark. Flavoured beers need checking."]
];

const SUFFIX = [
["Letter or word","Meaning","What to know"],
["Mark alone, or Pareve / Parve","Neither meat nor dairy","Safe with any meal. Useful for people with dairy allergies, but it is not an allergen guarantee."],
["D or Dairy","Contains dairy, or made on dairy equipment","Not to be eaten with meat."],
["DE","Dairy equipment","No dairy ingredients, but made on shared dairy lines."],
["M, Meat or Glatt","Contains meat or poultry","Glatt first meant an animal with smooth lungs. In everyday use it means a stricter standard."],
["F or Fish","Contains fish","Pareve, but kept off the same plate as meat by custom."],
["P or Kosher for Passover","Free of chametz","P never means pareve."],
["Cholov Yisroel / CY","Milk supervised from milking","A stricter dairy standard kept by some Orthodox communities."],
["Pas Yisroel","Baked with a Jew taking part in the baking","A stricter standard for bread and pastry."],
["Yoshon","Grain from the previous harvest","A stricter standard for flour products."],
["Mevushal","Wine that has been heated","Remains kosher whoever opens and pours it. Standard for restaurants and catering."]
];

const DRINKS = [
["Drink","Traditional status","What to do"],
["Wine, sparkling wine, grape juice","Needs certification","Look for a mark on the bottle. At events and restaurants ask for mevushal."],
["Brandy, cognac, vermouth, sherry, port","Needs certification","All are made from grapes."],
["Beer, plain","Generally accepted","Flavoured, fruited or milk-stout styles need checking. Lactose makes a beer dairy."],
["Whisky, vodka, gin, tequila, plain rum","Generally accepted unflavoured","Some people avoid whisky finished in sherry or wine casks. Flavoured versions need a mark. Skip a mezcal with a worm."],
["Liqueurs and cream liqueurs","Needs certification","May contain grape alcohol, dairy, glycerine or carmine colour."],
["Cocktails","Depends on every ingredient","Ask what is in it. Vermouth, red bitters and cream are the usual problems. A spirit with soda and citrus is the simple order."],
["Coffee and tea, plain","Accepted","Flavoured syrups and whipped toppings need checking. Milk makes it dairy."],
["Soft drinks and juices","Usually certified","Major brands carry marks in most countries. Grape flavours and red colours are the ones to read."],
["Passover","Needs a Passover mark","Beer and grain whisky are chametz. Wine, and spirits made from potatoes, sugar cane or agave with Passover certification, are used instead."]
];

const MARKS = [
["OU","Orthodox Union","New York, USA","USA","The letter U inside a circle. The largest agency in the world and the mark you will see most often."],
["OK","OK Kosher Certification","Brooklyn, USA","USA","The letter K inside a circle. Founded in 1935. Active worldwide, including a Latin American office."],
["Star-K","Star-K Kosher Certification","Baltimore, USA","USA","The letter K inside a five-pointed star. Also certifies kitchen appliances for Shabbat use."],
["Kof-K","Kof-K Kosher Supervision","Teaneck, New Jersey, USA","USA","The letter K inside the Hebrew letter kaf."],
["cRc","Chicago Rabbinical Council","Chicago, USA","USA","Publishes widely used consumer lists for drinks and medicines."],
["Star-D","National Council of Young Israel, with Star-K","Baltimore, USA","USA","The letter D inside a star. Used for dairy products that are not cholov Yisroel."],
["Triangle-K","Triangle K and Associates","New York, USA","USA","The letter K inside a triangle. Found on some large national brands. Some Orthodox communities do not rely on it."],
["CRC","Central Rabbinical Congress (Hisachdus HaRabbonim)","Brooklyn, USA","USA","A Hasidic agency. Not the same body as the Chicago cRc."],
["KSA","Kosher Supervision of America","Los Angeles, USA","USA","Common on West Coast products."],
["KVH","KVH Kosher, Rabbinical Council of New England","Boston, USA","USA","The regional agency for New England."],
["EarthKosher","EarthKosher Kosher Certification","Colorado, USA","USA","Works with many organic and natural food brands."],
["COR","Kashruth Council of Canada","Toronto, Canada","Canada","The mark on most certified products and restaurants in Toronto and Ontario."],
["MK","Jewish Community Council of Montreal (Vaad Ha'ir)","Montreal, Canada","Canada","The mark on Montreal bagel bakeries, delis and Quebec products."],
["BCK","Kosher Check, formerly BC Kosher","Vancouver, Canada","Canada","The agency for British Columbia and western Canada."],
["OVH","Ottawa Vaad HaKashrut","Ottawa, Canada","Canada","The community agency for Ottawa restaurants, caterers and bakeries."],
["KMD","Comunidad Maguen David, KMD México","Mexico City, Mexico","Mexico & Latin America","The main national mark on Mexican products. OU and OK also certify many Mexican exports."],
["Ajdut Kosher","Ajdut Israel Kosher","Buenos Aires, Argentina","Mexico & Latin America","A leading Argentine agency. Argentina has the largest Jewish community in Latin America."],
["BDK","Beit Din Kashrut","São Paulo, Brazil","Mexico & Latin America","A rabbinical court in São Paulo certifying Brazilian products since 2004."],
["BKA","Brazilian Kashrus Authority","São Paulo, Brazil","Mexico & Latin America","The older Brazilian agency, active since the 1970s."],
["KLBD","London Beth Din Kashrut Division","London, UK","UK & Europe","The largest agency in Europe and the standard mark in British supermarkets."],
["MK (Manchester)","Manchester Beth Din","Manchester, UK","UK & Europe","A different design from Montreal's MK. Common on British and international brands."],
["Kedassia","Union of Orthodox Hebrew Congregations","London, UK","UK & Europe","A strictly Orthodox London authority, seen on butchers, bakeries and caterers."],
["KF","Federation of Synagogues Kashrus","London, UK","UK & Europe","Certifies London restaurants and products."],
["SKA","Sephardi Kashrut Authority","London, UK","UK & Europe","The authority of the Spanish and Portuguese Sephardi community."],
["KBDP","Beth Din de Paris, Consistoire","Paris, France","UK & Europe","The main French authority. Its certificate hangs in most kosher restaurants and bakeries in Paris, including the Marais."],
["ORD","Orthodox Rabbinical Conference of Germany","Germany","UK & Europe","Publishes the kosher product list most used in Germany."],
["Kashrut Europe","Kashrut Europe","Vienna, Austria","UK & Europe","A central European agency based in Vienna."],
["Machsike Hadass","Machsike Hadass Antwerp","Antwerp, Belgium","UK & Europe","The authority of Antwerp's large Orthodox community. Known for chocolate and baked goods."],
["NIK","Rabbinate of the Dutch Jewish community","Amsterdam, Netherlands","UK & Europe","The Dutch national rabbinate's supervision."],
["Rabbanut","Chief Rabbinate of Israel and local rabbinates","Israel","Israel","Hebrew text naming the city rabbinate. The baseline certificate for Israeli restaurants and products."],
["Badatz Eidah HaChareidis","Eidah HaChareidis rabbinical court","Jerusalem, Israel","Israel","A strictly Orthodox mark often added on top of the Rabbanut one. Badatz means court of justice."],
["Badatz Beit Yosef","Beit Yosef rabbinical court","Israel","Israel","A strict mark following Sephardic rulings, founded by Rabbi Ovadia Yosef."],
["Tzohar","Tzohar Food Supervision","Israel","Israel","A newer supervision run by a modern Orthodox rabbinical group as an alternative to the Rabbanut."],
["Kosher Australia","Kosher Australia","Melbourne, Australia","Australia & Africa","The main agency in Melbourne and for Australian exports."],
["KA","The Kashrut Authority","Sydney, Australia","Australia & Africa","The agency for New South Wales and much of the Asia-Pacific region."],
["Beth Din SA","Union of Orthodox Synagogues Beth Din","Johannesburg and Cape Town, South Africa","Australia & Africa","The national mark of South Africa, seen on a very wide range of supermarket products."],
["K","No agency","Anywhere","Unregistered","A bare letter K cannot be trademarked. It records the manufacturer's own claim. Find out who supervises before relying on it."]
];

const BOOKS = [
["1994","Jewish Cooking in America","Joan Nathan","Won the James Beard Award and the IACP Julia Child Cookbook of the Year. More than 300 kosher recipes with the history behind them. The standard book for New York deli and American holiday food."],
["1996","The Book of Jewish Food","Claudia Roden","James Beard Cookbook of the Year. Two books in one, Ashkenazi and Sephardic, from Samarkand to New York. The best single source for Sephardic and Mizrahi cooking."],
["2004","Joan Nathan's Jewish Holiday Cookbook","Joan Nathan","A best seller organised by the Jewish calendar, from Shabbat through Shavuot."],
["2012","Jerusalem","Yotam Ottolenghi and Sami Tamimi","An international best seller and James Beard winner that brought hummus, shakshuka and sabich into home kitchens everywhere."],
["2015","Zahav: A World of Israeli Cooking","Michael Solomonov and Steven Cook","James Beard Book of the Year for 2016. The reference for hummus, salads and grilled dishes."],
["2016","The Gefilte Manifesto","Jeffrey Yoskowitz and Liz Alpern","A modern return to Ashkenazi pickling, curing and baking."],
["2017","King Solomon's Table","Joan Nathan","IACP award winner tracing Jewish dishes across the world and across three thousand years."],
["2019","The Jewish Cookbook","Leah Koenig","Four hundred recipes covering every Jewish community. The broadest modern collection."],
["2019","Sababa","Adeena Sussman","A best-selling book of bright Israeli market cooking, followed in 2023 by Shabbat."],
["2022","Koshersoul","Michael W. Twitty","Winner of the National Jewish Book Award for book of the year. Food and identity where African American and Jewish kitchens meet."],
["2011","The Sacred Table: Creating a Jewish Food Ethic","Edited by Rabbi Mary L. Zamore, CCAR Press","Not a cookbook. The Reform movement's own guide to making food choices, and the natural companion to the kosher guide here."]
];

const PH = {"challah": "kha-LAH", "ny-bagel": "BAY-gel", "mtl-bagel": "BAY-gel mon-tree-OL", "bialy": "bee-AH-lee", "berches": "BER-khes", "kubaneh": "koo-BAH-neh", "babka": "BAHB-kah", "rugelach": "ROO-geh-lakh", "lox": "loks", "matzo-ball": "ma-RAK KNAYD-lakh", "brisket": "kha-ZEH ba-KAR", "smoked-meat": "ba-SAR meh-oo-SHAN", "knish": "k-NISH", "latkes": "leh-vee-VOT", "kugel": "KOO-gel eet-ree-YOT", "chopped-liver": "ka-VED ka-TSOOTS", "blintzes": "BLIN-ches", "falafel": "fa-LA-fel", "carpe": "kar-pee-YON be-noo-SAKH yeh-hoo-DEE", "kugelhopf": "KOO-gel-hof", "fried-fish": "dag meh-too-GAN", "salt-beef": "ba-SAR ka-VOOSH", "chopped-herring": "HEH-ring ka-TSOOTS", "schalet": "SHAH-let", "cholent": "kha-MEEN", "gefilte": "ge-FIL-te fish", "shakshuka": "shak-SHOO-ka", "bourekas": "boo-REH-kas", "chraime": "khra-EE-meh", "dafina": "da-FEE-na", "keftes": "ktsee-TSOT kree-SHAH", "haminados": "bay-TSAY kha-mee-NA-dos", "mofletta": "moo-FLEH-ta", "carciofi": "ar-tee-SHOK be-noo-SAKH yeh-hoo-DEE", "sabich": "sa-BEEKH", "kubbeh": "KOO-beh SEH-lek", "tbeet": "t-BEET", "jachnun": "jakh-NOON", "zhug": "s-KHOOG", "gondi": "gon-DEE", "tahdig": "O-rez par-SEE", "plov": "osh-pa-LOV", "hummus": "KHOO-moos", "hamantaschen": "oz-NAY ha-MAN", "sufganiyot": "soof-gah-nee-YOT", "honey-cake": "oo-GAT dvash", "charoset": "kha-RO-set", "tzimmes": "TSI-mes", "matzah": "ma-TSAH", "cheesecake": "oo-GAT gvee-NAH", "macaroons": "oo-gee-YOT KO-kos", "3": "BAY-gel im loks ve-gvee-NAT sha-MEH-net", "10": "free-ka-SEH", "11": "boo-REH-kas ta-poo-KHAY ada-MAH", "14": "DO-ro wot", "15": "ma-LEE-da", "16": "lakh-ma-nee-YOT ookh-ma-nee-YOT", "19": "bak-LA-va", "21": "kha-LAT a-NEES", "22": "MOO-na", "25": "A-pam shel sha-BAT", "26": "DA-bo", "27": "MAN-toh kha-LAH im tma-REEM", "28": "kha-LAT goo-YA-va", "29": "in-JEH-ra", "31": "LEH-khem shee-FON", "32": "KA-akh yeh-roo-shal-MEE", "33": "la-KHOOKH", "34": "LA-fa", "35": "ma-la-WAKH", "38": "lakh-ma-nee-YOT kha-LAH be-mee-LOOY ba-TSAL", "39": "PLEH-tsel", "40": "CHOO-do DLA-at", "41": "kha-LAH ah-goo-LAH im tsee-moo-KEEM", "42": "sa-LOOF", "43": "kha-LAT MA-yim", "44": "pash-tee-DAT bay-TSEEM oo-gvee-NAH bool-ga-REET", "45": "french tost kha-LAH", "46": "ko-ZHA-da", "48": "ka-ZEE-no TOY-ash", "49": "KOO-koo sab-ZEE", "50": "KOO-koo seeb-za-mee-NEE", "51": "shak-SHOO-ka leh-va-NAH", "52": "loks, bay-TSEEM oo-va-TSAL", "53": "MA-tsa bry", "55": "om-LET zhoo-EEF", "56": "pa-la-CHEEN-ta", "58": "ag-ree-STA-da", "59": "AM-ba", "60": "CHAT-nee ta-poo-KHEEM ve-koos-ba-RAH", "61": "BA-ba ga-NOOSH", "62": "ba-dem-JAN seer", "63": "sher-MOO-la", "65": "kha-ZEH-ret", "66": "AYN-ge-makhts", "67": "foo-MA-sa", "68": "mela-fe-fo-NEEM kha-moo-TSEEM be-SHOOM ve-sha-MEER", "70": "GRI-beh-nes", "71": "a-REE-sa", "72": "mat-BOO-kha im a-REE-sa", "73": "KHIL-beh", "74": "j-BEN", "75": "kashk ba-dem-JAN", "76": "KEH-reh-zet", "77": "kyo-PO-loo", "78": "LAB-neh", "79": "moo-SA-ba-kha", "80": "zay-TEEM shkho-REEM be-ta-POOZ", "81": "zay-TEEM be-ree-MON ve-eh-go-ZEEM", "82": "ree-BAT kha-boo-SHEEM", "83": "sa-LAT kha-tsee-LEEM ro-ma-NEE", "84": "lee-mo-NEEM kvoo-SHEEM", "85": "shmalts", "86": "t-KHEE-na", "87": "tan-ZEE-ya", "88": "toor-SHEE", "89": "ZA-tar ve-SHEH-men ZA-yit im PEE-ta", "90": "za-LOOK", "91": "BLA-dee meer-YAM", "92": "SO-da SEH-leh-ree", "93": "eg kreem SHO-ko-lad", "94": "kha-WAYJ le-ka-FEH", "95": "fa-loo-DEH seeb", "96": "lee-mo-NA-na", "97": "teh NA-na im tsno-ba-REEM", "98": "ro-ZA-ta", "99": "an-SHO-vee im O-lesh", "102": "seh-VEE-cheh kor-VEE-na", "103": "sa-LAT TOO-na im mela-fe-FON kha-MOOTS", "104": "KHOO-moos im dag be-noo-SAKH fes", "105": "al-BON-dee-gas da-GEEM", "106": "FORSH-mak", "107": "dag meh-too-GAN be-RO-tev shoom ve-koos-ba-RAH", "109": "dag a-DOM meh-oo-DEH be-noo-SAKH ja-MAY-ka", "110": "ktsee-TSOT da-GEEM", "111": "dag ma-ro-ka-EE le-sha-BAT", "112": "sal-MON NO-va", "113": "HEH-ring ka-VOOSH im ba-TSAL", "114": "a-ROOK dag", "115": "sa-LOO-na", "116": "HEH-ring shmalts", "117": "SAY-bel meh-oo-SHAN", "118": "sa-LAT dag la-VAN meh-oo-SHAN", "119": "spa-GEH-tee al TO-no", "120": "A-das PO-lo", "121": "O-rez im eet-ree-YOT", "122": "ba-ka-LEE PO-lo", "124": "plov ar-mo-NEEM ve-KEH-ves", "125": "FAR-fel", "126": "tah-CHEEN kha-tsee-LEEM", "127": "fool meh-DA-mes", "128": "KOOS-koos ba-avo-DAT yad", "129": "KA-sha VAR-nish-kes", "130": "KITCH-ree", "131": "KNAYD-lakh be-RO-tev YA-sa", "132": "eet-ree-YOT im gvee-NAH", "133": "moo-JA-da-ra", "134": "NA-see toom-PENG", "135": "O-shee BAKH-sh", "136": "pee-LAO a-foo-NAH", "137": "PO-lo sha-ba-TEE", "138": "KOO-gel ta-poo-KHAY ada-MAH", "140": "REESH-ta im ada-SHEEM", "141": "O-rez im bay-TSAH", "142": "pee-LAO a-foo-NAH im a-REE-sa vra-DEEM", "143": "shke-DAY ma-RAK", "144": "stra-PACH-kee im gvee-NAH", "146": "TA-koo TA-koo", "147": "TEE-man oo-va-TSAL", "148": "KOO-gel yeh-roo-shal-MEE", "149": "zeh-RESHK PO-lo", "150": "a-JEEL", "151": "b-SEE-sa", "152": "kha-RO-set mits-REET", "153": "KHA-lek af-GA-nee", "154": "KHEH-lek ee-ra-KEE", "155": "kha-RO-set par-SEET", "156": "kha-RO-set KO-kos soo-ree-na-MEET", "157": "kha-RO-set ar-mo-NEEM veh-neh-tsee-A-neet", "158": "kha-RO-set tay-ma-NEET", "159": "a-KHEE deh ga-YEE-na", "160": "al-mo-DRO-teh", "161": "al-mo-ro-NEE-ya", "162": "KA-ree KOF-ta ba-KAR", "163": "KA-ree off shel bnay yis-ra-EL", "164": "ktsee-TSOT ba-TSAL", "165": "lekh-YAY ba-KAR al ma-TSAH", "166": "cheet-ar-NEE off", "167": "SHNEE-tsel off", "168": "off im shzee-FEEM meh-yoo-ba-SHEEM", "169": "off be-chee-POT-leh ve-ta-mar-HEEN-dee", "170": "BRIS-ket be-ka-FEH", "171": "da-FEE-na im koof-ta-OT KEH-makh", "172": "KOO-beh shel PEH-sakh be-noo-SAKH da-MEH-sek", "173": "DOL-ma kha-boo-SHEEM", "174": "O-rez im ag-va-nee-YOT ve-OFF", "175": "feh-sen-JOON", "176": "kor-MEH sab-ZEE", "177": "kha-MEEN im KOOK-las", "178": "HEL-zel", "179": "HO-lish-kes", "180": "KHOO-moos ka-WAR-ma", "181": "in-GREE-yeh", "182": "is-PEH-tee", "183": "JOO-jeh ba-dem-JAN", "184": "KOR-ma KEH-ves kash-mee-REET", "185": "kho-RESHT kha-boo-SHEEM", "186": "KOO-beh be-doov-de-va-NEEM", "187": "KOO-beh be-tav-NEET", "188": "KOOF-tot be-RO-tev ag-va-nee-YOT kha-MOOTS", "189": "KISH-keh", "190": "klops", "191": "kov ro-GAN", "192": "ka-TEF ta-LEH im ar-tee-SHOK", "193": "leh-va-VOT ar-tee-SHOK meh-moo-la-EEM be-lee-MON", "194": "ma-a-KOO-da loo-VEET", "195": "ma-OO-deh", "196": "maf-ROOM", "197": "MAKH-sha", "198": "pas-TEH-la ba-KAR ve-ta-poo-KHAY ada-MAH mee-ma-ra-KESH", "199": "off meh-too-GAN be-tsee-POOY ma-TSAH", "200": "ka-BAB ma-TSAH", "201": "meh-oo-RAV yeh-roo-shal-MEE", "202": "mer-GEZ", "203": "MEE-seer wot", "205": "o-SA-vo", "206": "p-KAY-la", "207": "p-CHA", "208": "pas-TEL deh CHOK-lo", "209": "pas-TRA-ma", "210": "off be-MO-leh im O-rez", "211": "off im zay-TEEM", "212": "red red", "213": "ta-LEH meh-moo-LA O-rez im zay-TEEM", "214": "RO-pa VYEH-kha", "215": "sha-WAR-ma", "216": "SHEE-ro wot", "217": "SPAY-tee", "218": "stra-KO-to", "219": "la-SHON be-kha-MOOTS ma-TOK", "221": "yeh-ra-KOT meh-moo-la-EEM le-soo-KOT", "222": "ag-va-nee-YOT meh-moo-la-OT", "223": "DOL-ma kha-tsee-LEEM", "224": "mee-la-NEH-sa EH-gel", "225": "BRIS-ket be-tee-BOOL ma-a-RAV af-ree-ka-EE", "226": "YEB-rak", "227": "ba-SAR oo-sheh-oo-EET leh-va-NAH tay-ma-NEE", "228": "sam-BOO-sak meh-too-GAN", "229": "ba-na-TAZH", "230": "MEE-na ba-SAR", "231": "breek im bay-TSAH", "232": "pee-ROSH-kee kroov", "234": "sam-BOO-sak gvee-NAH", "235": "va-REH-nee-kee gvee-NAH", "236": "k-NISH-es gvee-NAH ve-O-rez", "237": "KREP-lakh off", "238": "PAN-tras off", "239": "pas-TEE-ya off", "240": "KREP-lakh ka-VED off", "241": "pas-TEL off ko-CHEE-nee", "242": "bo-YOS kha-tsee-LEEM", "243": "pas-teh-LEE-kos kha-tsee-LEEM", "244": "BLIN-ches ta-poo-KHAY ada-MAH meh-too-ga-NEEM", "245": "gosht-geezh-DA", "246": "k-NISH koo-SEH-met", "247": "kheen-KA-lee be-ma-RAK shoom", "248": "KOO-beh KHA-lab", "249": "LAKH-meh ba-JEEN", "250": "pa-NA-des KEH-ves", "251": "MAN-tee", "252": "pas-teh-LEE-kos ba-SAR im tsno-ba-REEM", "253": "MEE-na TEH-red", "254": "see-GA-reem ma-ro-ka-EEM", "255": "pas-TEL kha-tsee-LEEM", "256": "ka-CHO-ree a-foo-NAH", "258": "bo-YOS TEH-red ve-FEH-ta", "259": "KREP-lakh HO-doo shel khag ha-ho-da-YAH", "260": "sam-BOO-sak ba-SAR ve-eh-go-ZEEM", "261": "SEND-vich ktsee-TSOT al-jee-ra-EE", "262": "KORND-beef be-LEH-khem shee-FON", "263": "sa-LAT bay-TSEEM be-LEH-khem shee-FON", "266": "SEND-vich SHNEE-tsel be-kha-LAH", "267": "ash-eh a-NAR", "268": "borsht ba-KAR ve-KROOV", "269": "ma-RAK BRO-ko-lee ve-PAS-ta im an-SHO-vee", "270": "CHEF-teh", "271": "ma-RAK off im eet-ree-YOT", "272": "borsht kar", "273": "GAM-bo ba-KAR kree-O-lee", "274": "ma-RAK mela-fe-FON ve-KA-ree", "275": "FAKH-sa", "276": "ma-RAK fool im a-REE-sa", "277": "KOO-beh be-ma-RAK sheh-oo-EET yeh-roo-KAH", "278": "kha-MOOD", "279": "kha-REE-ra", "280": "ma-RAK off im kha-WAYJ", "281": "ma-RAK KNAYD-lakh im kha-WAYJ", "282": "ma-RAK tar-ne-GO-let im ga-LOOSH-ka", "283": "KOO-beh KHAM-da", "284": "KNAYD-lakh be-ma-RAK ba-KAR", "285": "lab-la-BEE", "286": "o-KROSH-ka", "287": "osh joor-go-TEE", "288": "shchav", "289": "shif-TEH beh-ren-JEE", "290": "SHOR-bat A-das", "291": "ma-RAK tor-TEE-ya", "292": "ma-RAK a-foo-NAH yeh-veh-SHAH im FLAN-ken", "293": "zom", "294": "AJ-weh", "295": "oo-GAT SAY-der ta-poo-KHEEM", "296": "bee-MWEH-los", "297": "bees-KO-chos", "298": "oo-gee-YAT sha-KHOR la-VAN", "299": "SHTON-kes ookh-ma-nee-YOT", "300": "BO-ka NEH-gra im RO-tev to-ma-TEE-yo", "301": "BO-ka dee DA-ma", "302": "ka-doo-RAY eh-go-ZEEM", "303": "BOO-loo", "306": "kros-TA-ta ree-KO-ta ve-doov-de-va-NEEM", "307": "CHOOS-ta-tot pa-la-CHEEN-ta", "308": "da-RAZH-feh-sek", "309": "al-fa-KHO-res DOOL-seh deh LEH-cheh", "310": "oz-NAY ha-MAN DOOL-seh deh LEH-cheh", "311": "AY-er KEE-khel", "312": "tart dvash la-VAN et-YO-pee", "313": "FLOD-nee", "314": "gee-ZA-da", "315": "pas-teh-LEE-tos goo-YA-va oo-gvee-NAH", "316": "gee-ZA-das shel PEH-sakh", "317": "KHA-jee BA-da", "318": "POO-ding kha-LAH ve-khal-VAH", "320": "ar-TEE-keem hee-BEES-koos ve-PEH-tel", "321": "kom-POT pay-ROT hoon-ga-REE", "322": "ka-a-KAT", "323": "pie lime im kla-TEET ma-TSAH", "324": "k-LAY-cha", "325": "oo-GAT KO-kosh", "326": "koo-LOO-ree-ya", "328": "oz-NAY ha-MAN krem lee-MON", "329": "mak-ROOD", "330": "ma-la-BEE", "331": "see-ga-RAY mal-FOOF", "332": "MAN-del-broyt", "333": "ar-TEE-keem YA-yin ma-nee-SHEH-vits", "334": "oo-GAT SHA-yish", "335": "ma-roon-CHEE-nos", "336": "meh-NEH-nas", "337": "ROO-geh-lakh meh-RENG", "338": "BAHB-kah SHO-ko-lad mek-see-KA-nee", "339": "ro-LA-dat PEH-reg", "340": "BAY-gel gvee-NAH mon-tree-o-LEE", "342": "pan des-PAN-ya", "343": "PEE-tsa eb-RA-ee-ka", "344": "pee-tsa-REH-leh", "345": "flan PEH-reg", "346": "ree-FAT", "347": "oo-GAT PEH-reg roo-SEET", "348": "khal-VAH KO-kos ve-za-a-FRAN", "349": "tort shmoo", "350": "sfenj", "351": "SFRA-tee", "352": "sheer beh-RENJ", "353": "SOOT-lach", "354": "KOO-gel O-rez ma-TOK", "355": "TRA-fels t-KHEE-na ve-SHO-ko-lad", "356": "TAYG-lakh", "357": "tish-PISH-tee", "358": "oo-GAT tma-REEM", "359": "toot", "360": "oo-gee-YOT PEH-reg", "361": "va-NEE-leh-KIP-ferl", "362": "KIND-lee eh-go-ZEEM", "364": "a-LOO ma-KA-la", "365": "ar-tee-SHOK im fool", "366": "sa-LAT sha-BAT bag-da-DEE ho-DEE", "367": "BAM-ya be-ta-mar-HEEN-dee", "368": "ba-TA-ta VA-da", "369": "ba-ZEH-la", "370": "kar-CHO-fee A-la ro-MA-na", "371": "GEH-zer MEE-ta", "373": "KO-lard im kha-ZEH-ret", "374": "KON-cha dee tsoo-KEE-nee", "375": "sa-LAT mela-fe-fo-NEEM im soo-MAK", "376": "sa-LAT SEH-lek im ka-MOON", "377": "fa-TOOSH", "378": "sa-LAT shoo-MAR oo-ma-TSAH", "379": "sa-LAT shoo-MAR ve-ta-poo-ZEEM im ka-MOON", "380": "gee-VECH", "381": "sa-LAT ta-poo-KHAY ada-MAH ger-ma-NEE im asa-VEEM", "382": "DOL-ma O-rez va-asa-VEEM", "383": "sa-LAT yeh-va-NEE", "384": "kam-foo-NA-ta", "385": "sa-LAT doov-de-va-NEEM", "386": "kha-tsee-LEEM meh-too-ga-NEEM be-RO-tev NA-na", "387": "BAM-ya be-RO-tev ag-va-nee-YOT", "388": "sa-LAT ta-poo-ZEEM ve-zay-TEEM", "389": "po-mo-DO-ree a MEH-tso", "391": "sab-ZEE khor-DAN", "392": "sa-LAT shee-RA-zee", "393": "sa-LAT meh-voo-SHAL im SHEH-men pil-PEL kha-REEF", "394": "sa-LAT merk khzee-NA", "395": "SLA-ta mesh-WEE-ya", "396": "ta-BOO-leh", "397": "sa-LAT ag-va-nee-YOT im AM-ba", "398": "veen-ya-RO-la", "399": "ava-TEE-akh oo-gvee-NAH bool-ga-REET", "400": "pash-tee-DAT kee-shoo-EEM", "401": "PEE-ta fa-LA-fel im kha-moo-TSEEM", "402": "pla-TAT KHOO-moos im pit-ree-YOT tsroo-VOT", "403": "ma-GASH BAY-gel, loks oo-mela-fe-FON", "404": "ka-a-RAT sa-BEEKH", "405": "chips BAY-gel mon-tree-o-LEE im mim-RAKH sha-MEER", "406": "MEE-nee leh-vee-VOT im kom-POT ta-poo-KHEEM ve-tee-MEEN", "407": "pil-pe-LEEM meh-moo-la-EEM shak-SHOO-ka", "408": "ma-RAK KNAYD-lakh im lee-MON tsa-LOOY", "409": "boo-REH-kas im ag-va-nee-YAH meh-go-REH-ret", "410": "gon-DEE ba-a-LAY KHA-sa im asa-VEEM", "411": "tost j-BEN im MISH-mesh oo-FIS-took", "412": "hash ta-poo-KHAY ada-MAH oo-va-SAR meh-oo-SHAN", "413": "bee-AH-lee im pit-ree-YOT oo-vay-TSAH ra-KAH", "414": "tsa-LA-khat BO-ker im BAY-gel yeh-roo-shal-MEE", "415": "la-KHOOKH meh-gool-GAL im ada-SHEEM meh-too-ba-LOT", "416": "glee-LOT in-JEH-ra im MEE-seer wot", "417": "PIK-nik gosht-geezh-DA im sa-LAT tsno-nee-YOT", "418": "pil-pe-lo-NEEM meh-moo-la-EEM kha-TSEEL meh-oo-SHAN", "419": "BEE-seem shel KHA-lek ve-ta-POO-akh la-SEH-der", "420": "btsa-LEEM meh-moo-la-EEM O-rez boo-kha-REE", "421": "KOO-beh SEH-lek im SHEH-men sha-MEER", "422": "ko-see-YOT borsht kar im mela-fe-FON", "423": "kha-REE-ra im kroo-VEET tsloo-YAH", "424": "ka-VED ka-TSOOTS al ee-goo-LAY POOM-per-nee-kel", "425": "ge-FIL-te fish im kha-ZEH-ret ta-poo-KHEEM", "426": "ree-boo-AY KOO-gel eet-ree-YOT la-a-roo-KHAT BO-ker", "427": "k-NISH koo-SEH-met im sa-LAT kroov ve-khar-DAL", "428": "ba-TA-tot meh-moo-la-OT BRIS-ket be-ka-FEH", "429": "ktsee-TSOT ta-poo-KHAY ada-MAH mee-da-FEE-na", "430": "kha-vee-LOT O-rez be-KA-ree KO-kos", "431": "ma-GASH in-JEH-ra im off BER-beh-reh oo-vay-TSAH", "432": "KOOS-koos im DLA-at ve-lee-MON ka-VOOSH", "433": "SEND-vich GLEE-da be-ROO-geh-lakh", "434": "ko-SOT YO-goort oo-bak-LA-va", "435": "ka-a-RAT nish-NOOSH zay-TEEM, ha-da-REEM oo-shke-DEEM", "436": "sa-LAT SEH-lek va-ada-SHEEM be-ka-MOON", "437": "kros-TEE-nee sheh-oo-EET leh-va-NAH ve-KON-cha", "438": "bay-TSEEM a-foo-YOT be-kam-foo-NA-ta", "439": "sa-LAT mela-fe-FON, soo-MAK oo-FEE-ta", "440": "SEH-leh-ree meh-moo-LA KEH-reh-zet", "441": "pas-TEL ko-CHEE-nee im CHAT-nee ya-ROK", "442": "FORSH-mak al ee-goo-LAY ta-poo-KHAY ada-MAH", "443": "PEE-ta im ktsee-TSOT kree-SHAH oo-t-KHEE-na", "444": "BA-ba ga-NOOSH im ag-va-nee-YAH ve-eh-go-ZEEM", "445": "KREP-lakh pree-KHEEM im ba-TSAL be-khar-DAL", "446": "kee-so-NAY TSI-mes", "447": "pan-tsa-NEH-la kha-LAH im ag-va-nee-YOT KA-yits", "448": "ree-boo-AY VA-fel KOO-gel ta-poo-KHAY ada-MAH", "449": "MA-tsa bry im pit-ree-YOT ve-ee-REET", "450": "BLIN-ches im kom-POT doov-de-va-NEEM kha-moo-TSEEM", "451": "por-to-BEH-lo meh-moo-LA KA-sha VAR-nish-kes", "452": "SLY-der-eem shel BRIS-ket ve-kha-ZEH-ret be-kha-LAH", "453": "par-FEH MAN-del-broyt ve-ka-FEH", "454": "ta-poo-KHEEM a-foo-YEEM be-hash-ra-AT FLOD-nee", "455": "oz-NAY ha-MAN MISH-mesh oo-shke-DEEM", "456": "seer off ve-gree-SEEM be-kha-WAYJ", "457": "ma-RAK ada-SHEEM im ba-TSAL pa-REEKH ve-lee-MON", "458": "kha-MOOD im yeh-roo-KEEM", "459": "ke-a-ROT keh-FEER oo-tsno-nee-YOT", "460": "tost kha-LAT tsee-moo-KEEM im a-ga-SEEM tsloo-YEEM", "461": "koo-BAH-neh im khem-AT ag-va-nee-YOT meh-oo-SHEH-net", "462": "CHOO-do DLA-at im YO-goort kha-mats-MATS", "463": "sa-LAT ta-poo-KHAY ada-MAH im bay-TSAY kha-mee-NA-dos", "464": "SEND-vich KOO-koo sab-ZEE", "465": "SOOT-lach im doov-de-va-NEEM kha-moo-TSEEM", "466": "ta-LEH va-kha-boo-SHEEM al pee-REH za-a-FRAN", "467": "O-rez kroom ba-TSAL im geh-za-REEM tsloo-YEEM", "468": "glee-LOT pas-TEE-ya off", "469": "ke-a-ROT O-rez im KOO-beh be-doov-de-va-NEEM", "470": "tost ag-va-nee-YOT ve-AM-ba", "471": "DLA-at tsloo-YAH im tan-ZEE-ya", "472": "gra-NEE-ta ta-poo-KHEEM oo-MAY vra-DEEM", "473": "khal-VAH KO-kos im MAN-go", "474": "bon-BO-nay shke-DEEM oo-MAY vra-DEEM", "475": "soof-gah-nee-YOT im kon-fee-TOO-rat shzee-FEEM", "476": "tost ree-KO-ta ve-ree-BAT kha-boo-SHEEM", "477": "TO-fee ma-TSAH im soom-SOOM", "478": "tma-REEM meh-moo-la-EEM kha-RO-set", "479": "SEND-vich off be-tsee-POOY ma-TSAH", "480": "RA-goo stra-KO-to im PAS-ta reh-kha-VAH", "481": "kha-RO-set KO-kos al ee-goo-LAY a-na-NAS", "482": "jakh-NOON im bar ag-va-nee-YOT meh-go-ra-ROT", "483": "ba-TA-ta VA-da be-lakh-ma-nee-YOT kta-NOT", "484": "za-LOOK im KHOO-moos pa-REEKH", "485": "ag-va-nee-YOT meh-moo-la-OT sa-LAT TOO-na", "486": "PEE-ta kroo-VEET ba-a-REE-sa", "487": "ta-ba-OT DLA-at meh-moo-la-OT be-hash-ra-AT maf-ROOM", "488": "moo-FLEH-ta im dvash ha-da-REEM", "489": "tsin-tse-NOT PIK-nik TOO-na too-nee-sa-ee-YOT", "490": "sal-MON kha-MOOTS ma-TOK be-zee-GOOG tma-REEM", "491": "ko-SOT GLEE-da al-fa-KHOR", "492": "shprits hee-BEES-koos ve-PEH-tel", "493": "meh-shoo-la-SHAY ko-ZHA-da im yeh-roo-KEEM", "494": "BEE-say tah-DEEG im YO-goort asa-VEEM", "495": "rap KHOO-moos im CHAT-nee ta-poo-KHEEM ve-koos-ba-RAH", "496": "LAB-neh im ana-VEEM tsloo-YEEM", "497": "geh-za-REEM tsloo-YEEM bes-KHOOG", "498": "stayk kroo-VEET be-hash-ra-AT feh-sen-JOON", "499": "ko-SOT ree-KO-ta ve-doov-de-va-NEEM kha-moo-TSEEM", "500": "ar-TEE-keem lee-mo-NA-na"};
const OS = {
"challah":"Braided egg loaves appear among the Jews of southern Germany and Austria in the 1400s, modelled on local festive breads, and travelled east into Poland and Russia. The name is far older. In the Torah it is the portion of dough set aside as a gift, a practice still marked by separating a small piece before baking.",
"ny-bagel":"The bagel is first recorded in Kraków in 1610, in community rules that list it as a gift for women after childbirth. Polish Jewish bakers brought it to the Lower East Side in the 1880s, where by the early 1900s a few hundred union bakers hand-rolled every bagel sold in New York.",
"mtl-bagel":"Montreal's bagel dates to the years around 1919, when immigrant bakers from Eastern Europe opened wood-fired shops in the Mile End district. Two bakeries on neighbouring streets, both still open, claim the line of descent. The honey-water boil and the wood oven are what set the style apart.",
"bialy":"The bialystoker kuchen was the daily roll of the Jews of Białystok, in north-east Poland, who ate it at every meal. Emigrants brought it to New York before the Second World War. The community at home was murdered in the Holocaust, and the bread now survives almost only abroad.",
"berches":"German Jews called their Shabbat loaf berches or barches, and baked it for centuries before the egg-rich Eastern European challah became the norm. Potato in the dough is a southern German habit. After 1933 the loaf left with the refugees, and a few bakeries in Germany have revived it.",
"kubaneh":"Kubaneh comes from the Jews of Yemen, who sealed the dough in a lidded pot and left it in the dying heat of the clay oven overnight. Nearly the whole community came to Israel in 1949 and 1950, and the bread came with them.",
"babka":"Babka began in the Jewish kitchens of Poland and Ukraine in the early 1800s, when leftover challah dough was rolled around jam or cinnamon and baked beside the Shabbat loaves. Chocolate was an American addition of the twentieth century, and the loaf became a New York bakery standard.",
"rugelach":"Rugelach descends from the crescent pastries of central Europe, made by Jews in Poland and Hungary with yeast or sour cream dough. The cream-cheese dough known today was developed in America around the 1940s, after cream cheese became a common kitchen ingredient.",
"lox":"Salt-cured salmon belly became a Jewish food in New York around 1900, when rail brought cheap Pacific salmon east packed in brine. It needed no cooking and was pareve, which suited kosher households. Pairing it with cream cheese on a bagel is an American invention of the 1930s.",
"matzo-ball":"Dumplings made from matzah meal grew out of the bread dumplings of Germany and Austria, adapted for Passover when bread is set aside. They spread through Eastern Europe as kneidlach. Boxed matzo meal, sold in America from the early 1900s, made them a year-round soup.",
"brisket":"Brisket became the Ashkenazi holiday roast in Central and Eastern Europe because it was a cheap forequarter cut that kosher butchers could sell without extra trimming. Long braising with onions made it tender. In America it took on tomatoes, wine and sometimes cola or coffee.",
"smoked-meat":"Montreal smoked meat was brought by Jewish immigrants from Romania and Lithuania around the turn of the twentieth century. Several delis claim to have served it first. By the 1920s and 1930s the delis along Saint-Laurent Boulevard had made it the city's signature sandwich.",
"knish":"The knish was a filled pastry of Ukraine and Belarus that Jewish immigrants sold from pushcarts on New York's Lower East Side. The first knish bakeries opened there around 1910, and the potato knish became a cheap working lunch for garment workers.",
"latkes":"Fried pancakes for Hanukkah were first made of cheese in medieval Italy, then of buckwheat or rye in Eastern Europe. Potatoes took over only in the mid-1800s, after they became the staple crop of Poland and Russia. The oil recalls the Temple lamp of the Hanukkah story.",
"kugel":"Kugel started in medieval Germany as a bread dumpling steamed in the Shabbat stew pot, and takes its name from the German for ball. Noodles replaced bread by the 1500s. The sweet version with cheese and raisins grew up in Poland and was enriched further in America.",
"chopped-liver":"Jews in medieval Alsace and Germany raised geese for fat and chopped the livers with onion and egg. Further east, where geese were dearer, chicken and beef liver took their place. In America it became the standard deli appetiser.",
"blintzes":"Blintzes come from the thin pancakes of Ukraine, Poland and Hungary, which Jewish cooks filled with fresh cheese for dairy meals. Their link to Shavuot is old in Eastern Europe. Immigrants made them a fixture of New York's dairy restaurants.",
"falafel":"Falafel most likely began in Egypt as a fava bean fritter and spread north through the Levant, where chickpeas replaced the favas. Yemenite Jewish vendors popularised it in pita in the early years of Israel. North African and Israeli Jews opened the falafel counters of the Marais in Paris from the 1970s.",
"carpe":"Jews have lived in Alsace since the Middle Ages and farmed carp in the region's ponds. Their cold carp in parsley sauce, cooked on Friday for Shabbat, was taken up by French cookbooks in the nineteenth century under the name Jewish-style carp.",
"kugelhopf":"The kugelhopf is shared by Alsace, southern Germany and Austria, and legends about its origin abound. Alsatian Jews baked it in earthenware moulds on Friday and ate it on Shabbat morning. The loaf made with oil or goose fat, for eating with meat, is their variation.",
"fried-fish":"Jews fleeing the Inquisitions brought fish fried in oil from Spain and Portugal to England in the 1500s and 1600s. It was eaten cold on Shabbat. A Jewish immigrant, Joseph Malin, is usually credited with opening the first London shop to sell it with chips, around 1860.",
"salt-beef":"Salt beef is the London name for brined brisket, brought to the East End by Jewish immigrants from Poland and Russia in the 1880s. The beigel bakeries of Brick Lane began filling beigels with it for night workers and have not stopped.",
"chopped-herring":"Salt herring was the cheapest fish in northern and eastern Europe and a daily food of Ashkenazi Jews. Chopped with apple, egg and onion it became gehakte hering. Immigrants carried it to Britain and South Africa, where it is still served at the synagogue kiddush.",
"schalet":"Schalet is the western form of the word that became cholent in the east. In Germany and Alsace it named the Shabbat dish baked overnight, and later a sweet pudding of bread or noodles with apples. Heinrich Heine wrote of it with affection in the 1800s.",
"cholent":"A sealed Shabbat stew is recorded among the Jews of France and Germany in the twelfth century. The name is thought to come from Old French words for warm and slow. It travelled east with the Ashkenazim, taking on barley, beans and later potatoes.",
"gefilte":"Gefilte means stuffed. In medieval Germany, minced fish was packed back into the skin of a pike or carp and roasted. Over time the skin was dropped and the mixture was poached as balls. It moved east into Poland, Lithuania and Ukraine, where it became the Shabbat first course.",
"shakshuka":"Shakshuka belongs to the Maghreb, most often credited to Tunisia and Libya, and its name comes from a word for mixture. Jews from those countries brought it to Israel in the 1950s, where workers' cafés served it from the pan and it became a national breakfast.",
"bourekas":"When Jews expelled from Spain in 1492 settled in the Ottoman Empire, they met the Turkish börek and gave it the Spanish ending of their own empanadas. The result, borekas, became the Shabbat-morning pastry of Sephardic homes from Istanbul to Salonica and Jerusalem.",
"chraime":"Chraime is the Friday-night fish of the Jews of Tripoli in Libya, with close relatives in Tunisia and Morocco. Its name comes from the Arabic for hot. Libyan Jews brought it to Israel and Italy after leaving between 1949 and 1967.",
"dafina":"Dafina, also called skhina, is the Moroccan form of the buried Shabbat stew that Spanish Jews knew as adafina before 1492. During the Inquisition, cooking such a pot on Friday was used as evidence against secret Jews. In Morocco it gained chickpeas, wheat, dates and whole eggs.",
"keftes":"Keftes de prasa are the leek patties of the Ladino-speaking Jews of Turkey, Greece and the Balkans. The word keftes comes from Turkish and Persian for pounded meat. Sephardic cooks made them with leeks for Rosh Hashanah and with matzo meal for Passover.",
"haminados":"Huevos haminados are named for hamin, the Sephardic Shabbat stew, in which whole eggs cooked overnight. Spanish Jews carried the custom across the Mediterranean after 1492. The eggs are later cooked on their own with onion skins to keep the brown colour.",
"mofletta":"Mofletta belongs to Mimouna, the feast Moroccan Jews hold on the night Passover ends. Muslim neighbours would traditionally bring flour, butter and honey to Jewish homes as the festival closed. The custom moved to Israel with the Moroccan community and is now a national event.",
"carciofi":"Jews have lived in Rome for more than two thousand years. From 1555 to 1870 the popes confined them to the Ghetto, where frying in olive oil was the cheapest way to cook. The Jewish-style artichoke comes from those streets and uses the local spring variety.",
"sabich":"Iraqi Jews ate cold fried aubergine, slow-cooked eggs and bread on Shabbat morning. After the community came to Israel in the early 1950s, a kiosk in Ramat Gan began selling the breakfast in a pita around 1961. The origin of the name is disputed.",
"kubbeh":"Semolina dumplings in soup are the pride of Iraqi and Kurdish Jewish cooking, with roots in the kibbeh of the wider region. Each soup has its own colour and sourness: beet, okra, lemon or pumpkin. In Jerusalem, the Kurdish cooks of the Mahane Yehuda market made them famous.",
"tbeet":"T'beet is the Shabbat dish of the Jews of Baghdad, a community that began with the Babylonian exile of 586 BCE. The name comes from the Arabic for staying overnight. The community left almost entirely in 1950 and 1951 and took the dish to Israel, Britain and India.",
"jachnun":"Jachnun comes from the Jews of Aden and southern Yemen, where the rolled dough was left overnight in the embers for Shabbat morning. The community brought it to Israel in 1949 and 1950, and it is now sold from roadside stands every Saturday.",
"zhug":"Zhug is the chilli relish of Yemen, pounded on a stone. Yemenite Jews brought it to Israel, where the Arabic word became s'khug and the paste became the standard hot sauce at every falafel and shawarma stand.",
"gondi":"Gondi is one of the few dishes regarded as distinctly Jewish in Iran. It is credited to the Jewish quarter of Tehran, where chickpea flour stretched the meat for the Friday-night meal. It is hardly known outside the community.",
"tahdig":"Steamed rice with a crust is the centre of Persian cooking, and tahdig means the bottom of the pot. Jews have lived in Iran for some 2,700 years and made the method their own, using oil in place of butter so the rice could sit beside meat.",
"plov":"Jews lived in Bukhara, Samarkand and Tashkent along the Silk Road for well over a thousand years and spoke their own Judeo-Tajik language. Plov is the shared celebration dish of Central Asia. Most of the community left for Israel and New York after 1970.",
"hummus":"Chickpeas mashed with tahini are recorded in Arabic cookbooks from Cairo in the 1200s, and the dish belongs to the whole Levant. Its exact birthplace is disputed. Jews of the Middle East ate it at home for generations, and it is now a daily food in Israel.",
"hamantaschen":"The pastry began in Germany as Mohntaschen, poppy-seed pockets. Jews linked the name to Haman, the villain of the Purim story, by the 1500s, and the three-cornered shape was later explained as his hat, pockets or ears.",
"sufganiyot":"Fried dough for Hanukkah is old across the Jewish world. The jam-filled kind came from the Polish pączki and German Berliner. In Mandate Palestine in the 1920s the labour federation promoted it as the holiday food, since it gave paid work to bakers.",
"honey-cake":"Honey cake goes back to the spiced honey breads of medieval Germany and Italy. Ashkenazi Jews called it lekach and gave a slice to children starting school. It became fixed to Rosh Hashanah as a wish for a sweet year.",
"charoset":"Charoset is named in the Mishnah, about 1,800 years ago, as part of the Passover meal. Each community made it from local fruit: apples and walnuts in Europe, dates in Iraq and Egypt, figs and spices in Yemen, chestnuts in Italy.",
"tzimmes":"Tzimmes is a sweet stew of Germany and Eastern Europe, made with carrots since at least the Middle Ages and later with prunes and sweet potato. Its place at Rosh Hashanah rests on wordplay and on the coin shape of sliced carrots.",
"matzah":"Matzah is described in the Book of Exodus as the bread the Israelites baked in haste on leaving Egypt. It was round and made by hand until a machine was invented in Alsace in 1838. Square factory matzah followed in Cincinnati in 1888.",
"cheesecake":"Curd cheese cakes were baked by Jews across Central and Eastern Europe for Shavuot. The dense cream-cheese version is a New York creation of the 1920s and 1930s, made famous by Jewish delis and restaurants.",
"macaroons":"Almond macaroons came from Italy, where Jews took them up early because they contain no flour or leaven and suit Passover. Coconut replaced almonds in America in the late 1800s, and tinned macaroons became a seder standard."
};
const RECIPES = R1.concat(R2);
const $ = (id) => document.getElementById(id);
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const VIEWS = ["cookbooks","atlas","kosher","marks","ordering","shelf"];
const state = {vol:0,q:"",occ:"",k:{meat:false,dairy:false,pareve:false},pop:false,fav:false,open:null,scale:1};

let favs = [];
try { favs = JSON.parse(localStorage.getItem("jt-favs") || "[]"); } catch (e) { favs = []; }
function saveFavs(){ try { localStorage.setItem("jt-favs", JSON.stringify(favs)); } catch (e) {} }

/* ---------- routing ---------- */
function route(){
  let v = (location.hash || "").replace("#","");
  if (!VIEWS.includes(v)) v = "cookbooks";
  VIEWS.forEach((n) => $("v-"+n).classList.toggle("on", n === v));
  document.querySelectorAll("nav.tabs a").forEach((a) => {
    if (a.getAttribute("href") === "#"+v) a.setAttribute("aria-current","page"); else a.removeAttribute("aria-current");
  });
}
window.addEventListener("hashchange", route);

/* ---------- quantities ---------- */
const FR = [[0.125,"⅛"],[0.25,"¼"],[0.333,"⅓"],[0.5,"½"],[0.667,"⅔"],[0.75,"¾"]];
function fmt(n, unit){
  if (unit === "g" || unit === "ml") {
    if (n >= 100) return String(Math.round(n/5)*5);
    if (n >= 10) return String(Math.round(n));
    return String(Math.round(n*2)/2);
  }
  if (unit === "kg" || unit === "l") return String(Math.round(n*100)/100);
  const whole = Math.floor(n + 0.04), rest = n - whole;
  if (rest < 0.06) return String(whole || (n > 0 ? "⅛" : 0));
  let best = FR[0];
  FR.forEach((f) => { if (Math.abs(f[0]-rest) < Math.abs(best[0]-rest)) best = f; });
  return (whole ? whole + " " : "") + best[1];
}
function ingHtml(line, scale){
  const p = line.split("|");
  const amt = p[0] === "" ? null : parseFloat(p[0]);
  const qty = amt === null ? "" : "<b>" + fmt(amt*scale, p[1]) + (p[1] ? " " + esc(p[1]) : "") + "</b> ";
  return qty + esc(p[2]);
}

/* ---------- shelf + grid ---------- */
function drawShelf(){
  $("shelf").innerHTML = VOLS.map((v) => {
    const c = RECIPES.filter((r) => r.v === v.n).length;
    return '<button class="vol" data-vol="'+v.n+'" aria-pressed="'+(state.vol===v.n)+'">' +
      '<span><span class="num">Volume '+v.n+'</span><span class="he" lang="he">'+v.he+'</span></span>' +
      '<span><strong>'+esc(v.t)+'</strong><small class="muted">'+c+' recipes · '+esc(v.d)+'</small></span></button>';
  }).join("");
}
function matches(r){
  if (state.vol && r.v !== state.vol) return false;
  if (state.occ && !r.o.includes(state.occ)) return false;
  const ks = Object.keys(state.k).filter((k) => state.k[k]);
  if (ks.length && !ks.includes(r.k)) return false;
  if (state.pop && !r.p) return false;
  if (state.fav && !favs.includes(r.id)) return false;
  if (state.q) {
    const hay = (r.n+" "+r.he+" "+(PH[r.id] || "")+" "+r.tr+" "+r.r+" "+r.o.join(" ")+" "+r.i.join(" ")+" "+r.sig).toLowerCase();
    if (!state.q.toLowerCase().split(/\s+/).every((w) => hay.includes(w))) return false;
  }
  return true;
}
function drawGrid(){
  const list = RECIPES.filter(matches);
  const vol = state.vol ? VOLS[state.vol-1].t : "all six volumes";
  $("count").textContent = list.length + (list.length === 1 ? " recipe" : " recipes") + " in " + vol;
  $("grid").innerHTML = list.length ? list.map((r) =>
    '<button class="rc" data-id="'+r.id+'">' + picHtml(picNo(r), r.n, "cpic") +
    '<span class="he" lang="he">'+r.he+'</span>'+phHtml(r.id)+'<strong>'+esc(r.n)+'</strong>' +
    '<span class="where">'+esc(r.r)+' · '+esc(r.t)+'</span>' +
    '<span class="pills"><span class="pill '+r.k+'">'+r.k+'</span>' +
    (r.p ? '<span class="pill plain">Most loved</span>' : '') +
    (favs.includes(r.id) ? '<span class="pill fav">Saved</span>' : '') + '</span></button>'
  ).join("") : '<p class="empty">No recipe matches those filters. Clear the search or choose another volume.</p>';
}

/* ---------- reader ---------- */
let ATLASREC = [];
const phHtml = (key) => PH[key] ? '<span class="ph">('+esc(PH[key])+')</span>' : '';
const XPIC = ["berches","carpe","kugelhopf","fried-fish","chopped-herring","schalet","dafina","charoset"];
const pad3 = (n) => String(n).padStart(3, "0");
const picHtml = (no, alt, cls) => no ? '<img class="'+cls+'" src="pic/'+(typeof no === "number" ? pad3(no) : no)+'.jpg" alt="'+esc(alt)+'" width="302" height="302" loading="lazy">' : '';
function picNo(r){ if (!r.v) return r.no; const f = FOODS500.find((x) => LINK[x[1]] === r.id); return f ? f[0] : (XPIC.includes(r.id) ? r.id : 0); }
function findRec(id){ return RECIPES.find((x) => x.id === id) || ATLASREC.find((x) => x.id === id); }
function placeReader(view){ const v = $("v-"+view); v.insertBefore($("reader"), v.children[1] || null); }
function drawReader(){
  const el = $("reader");
  const r = findRec(state.open);
  if (!r) { el.classList.remove("on"); el.innerHTML = ""; return; }
  const n = Math.round(r.s * state.scale);
  const saved = favs.includes(r.id);
  el.classList.add("on");
  el.innerHTML =
    '<div class="rhead"><div><p class="muted">'+(r.v ? 'Volume '+r.v+' · '+esc(VOLS[r.v-1].t) : 'Food atlas No. '+r.no+' · '+esc(r.cat))+'</p><h2>'+esc(r.n)+'</h2>' +
    '<p class="muted">'+esc(r.tr)+'</p><div class="he" lang="he" style="margin-top:10px">'+r.he+'</div>'+phHtml(r.v ? r.id : String(r.no))+'</div>'+picHtml(picNo(r), r.n, "rpic")+'</div>' +
    '<div class="meta"><span class="pill '+r.k+'">'+r.k+'</span><span>'+esc(r.r)+'</span><span>'+esc(r.t)+'</span><span>'+esc(r.o.join(" · "))+'</span></div>' +
    '<div class="sig"><h4>Origin story</h4><p>'+esc(r.v ? (OS[r.id] || r.r) : r.r + ".")+'</p><h4 style="margin-top:12px">In Jewish life</h4><p>'+esc(r.sig)+'</p></div>' +
    '<div class="cols"><div><h3>Ingredients</h3>' +
    '<div class="scaler"><button data-sc="-1" aria-label="Fewer">−</button><output id="yield">'+n+' '+esc(r.u)+'</output><button data-sc="1" aria-label="More">+</button></div>' +
    '<ul class="ing">' + r.i.map((l, i) => '<li><label><input type="checkbox" id="ing-'+i+'"><span>'+ingHtml(l, state.scale)+'</span></label></li>').join("") + '</ul></div>' +
    '<div><h3 style="margin-bottom:12px">Method</h3><ol class="steps">' +
    r.st.map((s) => '<li><button aria-label="Mark step done"></button><p>'+esc(s)+'</p></li>').join("") + '</ol>' +
    (r.tip ? '<p class="tip" style="margin-top:16px"><b>'+(r.v ? "Cook\'s note." : "In brief.")+'</b> '+esc(r.tip)+'</p>' : "")+'</div></div>' +
    '<div class="row"><button class="btn" data-act="fav">'+(saved ? "Remove from saved" : "Save recipe")+'</button>' +
    '<button class="btn ghost" data-act="next">Next recipe</button>' +
    '<button class="btn ghost" data-act="close">Close</button><span class="muted" id="rmsg"></span></div>';
}
$("grid").addEventListener("click", (e) => {
  const b = e.target.closest(".rc"); if (!b) return;
  state.open = b.dataset.id; state.scale = 1; placeReader("cookbooks"); drawReader();
  $("reader").scrollIntoView({block:"start"});
});
$("reader").addEventListener("click", (e) => {
  const r = findRec(state.open); if (!r) return;
  const sc = e.target.closest("[data-sc]");
  if (sc) {
    const steps = [0.25,0.5,0.75,1,1.5,2,3,4];
    let i = steps.indexOf(state.scale); if (i < 0) i = 3;
    i = Math.max(0, Math.min(steps.length-1, i + parseInt(sc.dataset.sc, 10)));
    state.scale = steps[i]; drawReader(); return;
  }
  const st = e.target.closest("ol.steps button");
  if (st) { st.parentElement.classList.toggle("done"); return; }
  const a = e.target.closest("[data-act]"); if (!a) return;
  if (a.dataset.act === "fav") {
    favs = favs.includes(r.id) ? favs.filter((f) => f !== r.id) : favs.concat(r.id);
    saveFavs(); drawReader(); drawGrid();
  } else if (a.dataset.act === "next") {
    const list = r.v ? RECIPES.filter(matches) : ATLASREC; const pool = list.length ? list : RECIPES;
    const i = pool.findIndex((x) => x.id === r.id);
    state.open = pool[(i+1) % pool.length].id; state.scale = 1; drawReader();
    $("reader").scrollIntoView({block:"start"});
  } else if (a.dataset.act === "close") { state.open = null; drawReader(); }
});
$("shelf").addEventListener("click", (e) => {
  const b = e.target.closest(".vol"); if (!b) return;
  const n = parseInt(b.dataset.vol, 10);
  state.vol = state.vol === n ? 0 : n; drawShelf(); drawGrid();
});
$("q").addEventListener("input", (e) => { state.q = e.target.value.trim(); drawGrid(); });
$("occ").addEventListener("change", (e) => { state.occ = e.target.value; drawGrid(); });
["meat","dairy","pareve"].forEach((k) => $("f-"+k).addEventListener("click", (e) => {
  state.k[k] = !state.k[k]; e.currentTarget.setAttribute("aria-pressed", state.k[k]); drawGrid();
}));
$("f-pop").addEventListener("click", (e) => { state.pop = !state.pop; e.currentTarget.setAttribute("aria-pressed", state.pop); drawGrid(); });
$("f-fav").addEventListener("click", (e) => { state.fav = !state.fav; e.currentTarget.setAttribute("aria-pressed", state.fav); drawGrid(); });

const occs = []; RECIPES.forEach((r) => r.o.forEach((o) => { if (!occs.includes(o)) occs.push(o); }));
$("occ").innerHTML = '<option value="">Any occasion</option>' + occs.sort().map((o) => '<option>'+esc(o)+'</option>').join("");

/* ---------- kosher guide ---------- */
$("ways").innerHTML = WAYS.map((w, i) => '<button class="chip" data-w="'+i+'" aria-pressed="'+(i===2)+'">'+esc(w.t)+'</button>').join("");
function showWay(i){
  $("wayout").innerHTML = "<strong>"+esc(WAYS[i].t)+"</strong>"+esc(WAYS[i].d);
  document.querySelectorAll("#ways .chip").forEach((c) => c.setAttribute("aria-pressed", c.dataset.w === String(i)));
}
$("ways").addEventListener("click", (e) => { const b = e.target.closest(".chip"); if (b) showWay(parseInt(b.dataset.w, 10)); });
showWay(2);
$("foods").innerHTML = FOODS.map((f, i) => '<button class="chip" data-f="'+i+'" aria-pressed="false">'+esc(f[0])+'</button>').join("");
$("foods").addEventListener("click", (e) => {
  const b = e.target.closest(".chip"); if (!b) return;
  const f = FOODS[parseInt(b.dataset.f, 10)];
  document.querySelectorAll("#foods .chip").forEach((c) => c.setAttribute("aria-pressed", c === b));
  const o = $("foodout"); o.className = "verdict " + f[1];
  o.innerHTML = "<strong>"+esc(f[0])+": "+esc(f[2])+"</strong>"+esc(f[3]);
});
function table(id, rows){
  $(id).innerHTML = rows.map((r, i) => "<tr>" + r.map((c, j) => i === 0 ? "<th>"+esc(c)+"</th>" : "<td>"+(j === 0 ? "<b>"+esc(c)+"</b>" : esc(c))+"</td>").join("") + "</tr>").join("");
}
table("suffix", SUFFIX); table("drinks", DRINKS);

/* ---------- marks ---------- */
const MURL = {"OU": "https://oukosher.org/blog/industrial-kosher/all-ou-symbols-explained/", "OK": "https://www.ok.org/companies/guides/a-guide-to-the-proper-use-of-the-ok-kosher-symbol/", "Star-K": "https://www.star-k.org/", "Star-D": "https://www.star-k.org/", "Kof-K": "https://kof-k.org/home", "cRc": "https://crckosher.org/", "Triangle-K": "https://trianglek.org/kosher/", "KSA": "https://www.ksakosher.org/kosher-certification-symbols/", "KVH": "https://kvhkosher.org/about-us/", "EarthKosher": "https://earthkosher.com/", "COR": "https://cor.ca/consumers/kosher-symbol-card/", "MK": "https://mk.ca/mk-kosher-logos/", "BCK": "https://www.koshercheck.org/", "OVH": "https://www.ovhkosher.ca/about-ovh", "KMD": "https://www.kosher.mx/", "Ajdut Kosher": "https://www.kosher.com.ar/", "BDK": "https://bdk.com.br/certificacao_kosher", "BKA": "https://www.bka.com.br/simbolos", "KLBD": "https://kosher.org.uk/about-klbd/", "MK (Manchester)": "https://www.mbd.org.uk/koshercertification", "KF": "https://kfkosher.org/our-logos/", "SKA": "https://www.ska.org.uk/", "KBDP": "https://www.consistoire.org/", "ORD": "https://www.ordonline.de/", "Machsike Hadass": "https://www.machsike-hadass.be/", "NIK": "https://www.kosherholland.nl/english", "Rabbanut": "https://www.gov.il/en/Departments/chief_rabbinate_of_israel", "Badatz Eidah HaChareidis": "https://cust-info.bdzjr.org/", "Badatz Beit Yosef": "https://www.badatz.biz/", "Tzohar": "https://www.tzohar.org.il/", "Kosher Australia": "https://kosher.org.au/", "KA": "https://www.ka.org.au/kosher-certification/the-ka-logo", "Beth Din SA": "https://www.koshersa.co.za/"};
const MLOGO = {"Ajdut Kosher": 0, "BCK": 1, "BDK": 2, "BKA": 3, "Beth Din SA": 4, "EarthKosher": 5, "Badatz Eidah HaChareidis": 6, "KA": 7, "KF": 8, "KLBD": 9, "KMD": 10, "KSA": 11, "KVH": 12, "Kof-K": 13, "MK": 14, "MK (Manchester)": 15, "NIK": 16, "OVH": 17, "SKA": 18, "Star-K": 19, "Triangle-K": 20, "cRc": 21, "Badatz Beit Yosef": 22, "COR": 23, "Kosher Australia": 24, "OK": 25, "OU": 26, "Tzohar": 27};
const MSYM = {"cRc": "An upright triangle encloses a tall R between two smaller letters c.", "KSA": "The letters KSA are styled to look like Hebrew lettering inside a rectangular border.", "KVH": "A tall frame with rounded corners holds a small K above an overlapping V and H.", "EarthKosher": "A large K is set into a globe.", "COR": "The capital letters COR sit inside a horizontal oval.", "MK": "Joined letters MK sit inside a circle, with the category above and a number below in an outer ring.", "BCK": "The current mark joins a green K and a check mark beside the words Kosher Check.", "OVH": "A thick circular O surrounds tilted letters V and H.", "KMD": "An oval frames KMD above the word México, with Hebrew lettering along the top and Kosher along the bottom.", "Ajdut Kosher": "A stylised AK monogram in a circle.", "BDK": "Large outlined letters BDK above São Paulo, Brasil.", "BKA": "The words Kosher and Parve above a red oval of Hebrew lettering, inside a rectangular border.", "KLBD": "A large K beside smaller letters LBD, under two sweeping lines that meet at a peak.", "MK (Manchester)": "An angular MK monogram in a circle, with Manchester Beth Din above and Hebrew lettering below.", "KF": "A bold K and F joined inside a hexagon.", "SKA": "Stylised SKA lettering inside a decorative double outline, with Hebrew and the full name around it.", "KBDP": "A red-orange circular seal with Hebrew lettering in the centre and a French inscription naming the Grand Rabbinat de Paris around the edge.", "NIK": "Hebrew lettering in a square with an English border naming the Chief Rabbinate of Holland.", "Badatz Eidah HaChareidis": "Ornamental Hebrew lettering names the court and the Eidah HaChareidis around the word Jerusalem.", "Badatz Beit Yosef": "The Hebrew name sits inside an ornamental crown-shaped outline.", "Tzohar": "A circular wreath of leaves and fruit around the Hebrew name Tzohar.", "Kosher Australia": "A circle encloses the outline of Australia with a stylised K set into it.", "KA": "An upright diamond holds the Hebrew word for kosher above the letters KA.", "Beth Din SA": "A diamond holds a large B and D with UOS and SA stacked between them."};
const mstate = {q:"", reg:""};
const regs = []; MARKS.forEach((m) => { if (!regs.includes(m[3])) regs.push(m[3]); });
$("regions").innerHTML = '<button class="chip" data-r="" aria-pressed="true">All regions</button>' +
  regs.map((r) => '<button class="chip" data-r="'+esc(r)+'" aria-pressed="false">'+esc(r)+'</button>').join("");
function drawMarks(){
  const q = mstate.q.toLowerCase();
  const list = MARKS.filter((m) => (!mstate.reg || m[3] === mstate.reg) && (!q || m.join(" ").toLowerCase().includes(q)));
  $("mcount").textContent = list.length + " of " + MARKS.length + " marks";
  $("marklist").innerHTML = list.length ? list.map((m) =>
    '<div class="mark"><span class="reg">'+esc(m[3])+'</span><div class="mrow">'+(m[0] in MLOGO ? '<span class="mlogo" role="img" aria-label="'+esc(m[1])+' certification mark" style="background-position:-'+(MLOGO[m[0]]%6*96)+'px -'+(Math.floor(MLOGO[m[0]]/6)*96)+'px"></span>' : '')+'<span class="glyph">'+esc(m[0])+'</span></div>' +
    '<h4>'+esc(m[1])+'</h4><span class="muted">'+esc(m[2])+'</span><p>'+esc(m[4])+(MSYM[m[0]] ? ' <span class="muted">How it looks: '+esc(MSYM[m[0]])+'</span>' : '')+'</p>' +
    (MURL[m[0]] ? '<a href="'+MURL[m[0]]+'" rel="noopener">See the mark on the agency site</a>' : '') + '</div>').join("")
    : '<p class="empty">No mark matches. Try a country or city name.</p>';
}
$("regions").addEventListener("click", (e) => {
  const b = e.target.closest(".chip"); if (!b) return;
  mstate.reg = b.dataset.r;
  document.querySelectorAll("#regions .chip").forEach((c) => c.setAttribute("aria-pressed", c === b));
  drawMarks();
});
$("mq").addEventListener("input", (e) => { mstate.q = e.target.value.trim(); drawMarks(); });

/* ---------- shelf of books ---------- */
$("books").innerHTML = BOOKS.map((b) => '<div class="book"><span class="yr">'+b[0]+'</span><div><strong>'+esc(b[1])+'</strong><br><span class="muted">'+esc(b[2])+'</span><p style="max-width:70ch;margin-top:4px">'+esc(b[3])+'</p></div></div>').join("");
/* ---------- food atlas ---------- */
const LINK = {"Falafel":"falafel","Hummus bi tahini":"hummus","Sabich":"sabich","Montréal sesame bagel":"mtl-bagel","Matzo ball soup":"matzo-ball","Potato latkes":"latkes","Shakshuka":"shakshuka","Gondi":"gondi","Kubaneh":"kubaneh","Carciofi alla giudia":"carciofi","Kubbeh selek":"kubbeh","Cholent":"cholent","Sufganiyot":"sufganiyot","Bialy":"bialy","Braided challah":"challah","Jachnun":"jachnun","Matzo":"matzah","New York water bagel":"ny-bagel","Huevos haminados":"haminados","Mufleta":"mofletta","Sweet cheese blintzes":"blintzes","Chopped liver":"chopped-liver","Green zhug":"zhug","Belly lox":"lox","Chraime":"chraime","Gefilte fish":"gefilte","Beef plov":"plov","Sweet lokshen kugel":"kugel","T'bit":"tbeet","Onion-braised brisket":"brisket","Potato knishes":"knish","Montréal smoked meat on rye":"smoked-meat","Salt beef beigel":"salt-beef","Chocolate babka":"babka","Coconut macaroons":"macaroons","Hamantaschen":"hamantaschen","Lekach":"honey-cake","New York cheesecake":"cheesecake","Walnut-raisin rugelach":"rugelach","Carrot tzimmes":"tzimmes","Prassokeftedes":"keftes","Potato tahdig":"tahdig","Cheese borekitas":"bourekas"};
let FOODS500 = []; let ENR = {}; const KN = {m:"meat", d:"dairy", p:"pareve"};
const astate = {q:"", cat:"", type:"", k:"", n:60};
function atlasInfo(f){
  const e = ENR[f[0]]; if (e) return {he:e[0], k:KN[e[1]]};
  const r = RECIPES.find((x) => x.id === LINK[f[1]]); return r ? {he:r.he, k:r.k} : {he:"", k:""};
}
function drawAtlas(){
  if (!FOODS500.length) return;
  const q = astate.q.toLowerCase().split(/\s+/).filter(Boolean);
  const list = FOODS500.filter((f) => (!astate.cat || f[4] === astate.cat) && (!astate.type || f[5] === astate.type) &&
    (!astate.k || atlasInfo(f).k === astate.k) &&
    q.every((w) => (f[1]+" "+f[2]+" "+f[3]+" "+f[4]+" "+atlasInfo(f).he+" "+(PH[ENR[f[0]] ? String(f[0]) : LINK[f[1]]] || "")).toLowerCase().includes(w)));
  const shown = list.slice(0, astate.n);
  $("acount").textContent = "Showing " + shown.length + " of " + list.length + " entries";
  $("amore").style.display = list.length > shown.length ? "" : "none";
  $("alist").innerHTML = shown.length ? shown.map((f) => { const inf = atlasInfo(f); return (
    '<div class="mark">' + picHtml(f[0], f[1], "cpic") + '<span class="reg">No. '+f[0]+' · '+esc(f[4])+(f[5]==="Serving idea"?' · Serving idea':'')+'</span>' +
    (inf.he ? '<span class="he ahe" lang="he">'+inf.he+'</span>'+phHtml(ENR[f[0]] ? String(f[0]) : LINK[f[1]]) : '') +
    '<h4>'+esc(f[1])+'</h4><span class="muted">'+esc(f[2])+'</span><p>'+esc(f[3])+'</p>' +
    '<div class="row" style="margin-top:auto">' +
    (inf.k ? '<span class="pill '+inf.k+'">'+inf.k+'</span>' : '') +
    (LINK[f[1]] ? '<button class="chip" data-open="'+LINK[f[1]]+'">Open recipe</button>' : (ENR[f[0]] ? '<button class="chip" data-open="a'+f[0]+'">Open recipe</button>' : '')) +
    (f[7] ? '<a href="'+esc(f[7])+'" rel="noopener">'+esc(f[6].replace(" · source",""))+'</a>' : '<span class="muted">'+esc(f[6])+'</span>') +
    '</div></div>'); }).join("") : '<p class="empty">No entry matches. Try a place such as Morocco, Iraq or Montreal.</p>';
}
$("aq").addEventListener("input", (e) => { astate.q = e.target.value.trim(); astate.n = 60; drawAtlas(); });
$("acat").addEventListener("change", (e) => { astate.cat = e.target.value; astate.n = 60; drawAtlas(); });
$("atype").addEventListener("change", (e) => { astate.type = e.target.value; astate.n = 60; drawAtlas(); });
$("akind").addEventListener("change", (e) => { astate.k = e.target.value; astate.n = 60; drawAtlas(); });
$("amore").addEventListener("click", () => { astate.n += 60; drawAtlas(); });
$("alist").addEventListener("click", (e) => {
  const o = e.target.closest("[data-open]");
  if (o) { state.open = o.dataset.open; state.scale = 1; placeReader("atlas"); drawReader(); $("reader").scrollIntoView({block:"start"}); return; }
});
Promise.all([fetch("foods.json").then((r) => r.json()), fetch("enrich.json").then((r) => r.json())]).then((both) => {
  const d = both[0]; ENR = both[1]; FOODS500 = d;
  ATLASREC = d.filter((f) => ENR[f[0]]).map((f) => { const e = ENR[f[0]]; return {id:"a"+f[0], no:f[0], cat:f[4], n:f[1], he:e[0], tr:f[5] === "Serving idea" ? "Serving idea" : "Hebrew name", v:0, r:f[2], k:KN[e[1]], s:e[3], u:"servings or pieces", t:f[4], o:[f[5]], sig:e[2], i:e[4], st:e[5], tip:f[3], look:f[3]}; }); const cats = []; d.forEach((f) => { if (!cats.includes(f[4])) cats.push(f[4]); });
  $("acat").innerHTML = '<option value="">All categories</option>' + cats.sort().map((c) => '<option>'+esc(c)+'</option>').join("");
  drawAtlas(); drawGrid(); drawReader();
}).catch(() => { $("acount").textContent = "The atlas data did not load. Reload the page to try again."; $("amore").style.display = "none"; });

drawShelf(); drawGrid(); drawMarks(); route();
