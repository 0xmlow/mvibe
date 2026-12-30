"""The fill in the blank presets. Each line: name | sentence with {blanks} | what the blanks start as | ground.
Run: python tools/styles.py  (writes web/styles.json). Pictures for the menu come from tools/stylepics.py."""
import json, re
from pathlib import Path
T = """
# One object, one word
Pretzel | One big glossy salted soft pretzel, photographed straight on, with {word} branded into the crust | word=HELLO | ink
Bagel | One everything bagel seen from above, a small round paper sticker on it that says {word} | word=GOOD MORNING | paper
Fruit sticker | One ripe {thing}, with a tiny oval grocer's sticker that says {word} | thing=banana;word=SOUR | paper
Milk crate | One stacking plastic milk crate in {colour}, with {word} moulded into the side | colour=red;word=BORROWED | paper
Bag of ice | One clear plastic bag of ice cubes tied at the top, {word} printed on it in chunky blue letters and {line} below | word=COLD;line=PARTY SIZE | sky
Pickle barrel | One old wooden pickle barrel with {word} burned into the staves | word=SOUR | cream
Deli tub | One plastic deli tub full of {thing}, a white label across it that says {word} | thing=soup;word=GRANDMA'S | paper
Padlock | One worn brass padlock with {word} stamped into the metal | word=FOREVER | navy
Key ring | One heavy ring of old keys with a red tag that says {word} | word=SUPER | paper
Fire hydrant | One fire hydrant in {colour} spraying water sideways, {word} cast on its barrel and {line} small below | colour=red;word=JULY;line=ON THE BLOCK | paper
Delivery cube | One black insulated delivery cube seen at a slight angle, {word} on its front in white | word=ON MY WAY | ink
Granny cart | One wire folding shopping cart, a small metal plate on the front that says {word} | word=ERRANDS | paper
Street pigeon | One proud street pigeon standing side on, a tiny leg tag that says {word}, and {line} in small capitals under it | word=LOCAL;line=NEVER LEFT | cream
Corner roses | One bunch of red roses in clear plastic from the corner shop, with a paper band that says {word} | word=SORRY | ink
Napkin box | One chrome diner napkin dispenser with {word} engraved on the front plate | word=TAKE TWO | paper
Chess clock | One wooden chess clock with two dials, a brass plate below them that says {word} | word=YOUR MOVE | cream
Trophy | One tall silver loving cup trophy with {word} engraved on it and {line} on the base | word=TRIED;line=FIRST PLACE | ink
Gold medal | One gold medal on a ribbon in {colour}, {word} struck in relief on its face | colour=black and white;word=SHOWED UP | ink
Matchbox | One open matchbox with a hand printed label that says {word}, and {line} below the picture of a small {thing} | word=NIGHT OWL;line=SAFETY MATCHES;thing=owl | cream
Sunscreen | One white sunscreen bottle with an orange cap, {word} on the label and {line} under it | word=SHADE;line=SPF 100 | paper
Snow globe | One snow globe with a tiny {thing} inside and {word} on its wooden base | thing=brownstone;word=HOME | sky
Paper cup | One takeaway coffee cup in blue and white with a classical border, {word} in the middle | word=WE ARE HAPPY TO SERVE YOU | paper
Spray can | One spray paint can, dented, {word} on its label and a drip of {colour} from the nozzle | word=LOUD;colour=cobalt blue | paper
Boombox | One old boombox with {word} where the maker's name would be and {line} on the tape deck | word=VOLUME;line=SIDE A | ink
Lighthouse | One striped lighthouse at night, its beam forming a wedge of light that holds {word} | word=THIS WAY | navy
Sardine tin | One open sardine tin, the lid rolled back, with {word} printed across the lid | word=RUSH HOUR | sky
Toolbox | One dented metal toolbox with {word} stencilled on the side | word=FIX IT YOURSELF | cream
Hot sauce | One small hot sauce bottle with an old fashioned label, {word} in an arch and {line} below | word=REGRET;line=EXTRA HOT | paper

# Clubs and crests
Chess club | {word} set in an arch over one large engraved knight chess piece, {line} in small tracked capitals below | word=TUESDAY CHESS CLUB;line=BRING A FRIEND | paper
Boat club | {word} in an arch over two crossed oars with a small wreath where they meet, {line} below | word=SLOW BOAT CLUB;line=EAST RIVER | paper
Rooftop apiary | {word} in an arch over one engraved honeybee resting on three hexagons, {line} below | word=ROOFTOP APIARY;line=FIFTH FLOOR HONEY | cream
Alpine club | {word} in an arch over two crossed ice axes in front of a small mountain, {line} below | word=ALPINE CLUB;line=TAKE THE STAIRS | paper
Yacht club | {word} in an arch over two crossed anchors with rope, {line} below in red | word=NO YACHT CLUB;line=CITY ISLAND | navy
Skating club | {word} in an arch over a pair of laced ice skates, engraved, {line} below | word=SKATING CLUB;line=CENTRAL PARK | sky
Fencing society | One fencing mask in front of two crossed foils, engraved, {word} below in a tall serif and {line} under it | word=EN GARDE;line=FENCING SOCIETY | cream
Observatory | {word} in an arch over a brass telescope on a tripod with a few small stars, {line} below | word=OBSERVATORY;line=LOOK UP | navy
Horticultural society | {word} above one lush {thing} in full bloom, hand coloured engraving, {line} below | word=GARDEN SOCIETY;thing=peony;line=PLEASE TOUCH | cream
Polar bear club | {word} in an arch over one polar bear resting on ice, fine ink drawing, {line} below | word=POLAR BEAR CLUB;line=JANUARY 1 | paper
Running club | {word} in an arch over one winged running shoe, engraved, {line} below | word=RUNNING LATE CLUB;line=EVERY MORNING | paper
Book club | {word} in an arch over an open book with a small {thing} rising out of it, {line} below | word=BOOK CLUB;thing=ship;line=NOBODY FINISHED IT | cream
Dog walkers guild | {word} in an arch over one engraved {thing} sitting side on with a tangled lead, {line} below | word=DOG WALKERS GUILD;thing=dachshund;line=ALL WEATHERS | cream
Shoemakers guild | {word} in an arch over a wreath holding a shoe last, a hammer and an awl, {line} below | word=SHOEMAKERS GUILD;line=RESOLED DAILY | paper
Coat of arms | A full coat of arms with two {thing} holding a shield that says {word}, a ribbon under it that says {line} | thing=griffins;word=US;line=FRIENDS AND NEIGHBOURS | cream
Lion | {word} in a heavy old serif above one walking lion, cream ink engraving, {line} below | word=PRIDE;line=EST. TODAY | navy
Animal seal | One engraved {thing} inside a thin double circle, {word} below in tall capitals and {line} in small red capitals | thing=beaver;word=BUSY;line=CITY SEAL | cream
Hunt club | {word} in heavy condensed capitals above one running fox in red ink, {line} below | word=HUNT CLUB;line=NO HUNTING EVER | cream
Croquet club | {word} in an arch over two crossed croquet mallets and one ball, green ink, {line} below in red | word=CROQUET CLUB;line=KEEP ON THE GRASS | paper
Night school | {word} in an arch over an owl on a stack of books, engraved, {line} below | word=NIGHT SCHOOL;line=CLASS OF NEVER | ink
Swim team | {word} in an arch over one diver mid air, two colours, {line} below | word=SWIM TEAM;line=NO LIFEGUARD | sky
Union local | A round union seal with a clasped handshake in the centre, {word} around the top and {line} around the bottom | word=DREAMERS UNION;line=LOCAL 29 | paper
Bowling league | {word} in flowing chain stitched script over a bowling ball knocking three pins, {line} below | word=Gutter Kings;line=THURSDAY LEAGUE | cream
Fishing club | {word} in an arch over one engraved trout leaping, {line} below | word=GONE FISHING;line=BACK NEVER | paper

# Letters cut from cloth and pattern
Tartan | {word} in huge heavy condensed capitals cut out of {colour} tartan cloth, {line} below | word=CLAN;colour=navy, forest and red;line=DRESS TARTAN | paper
Houndstooth | {word} knocked out in grey from a wide block of black and white houndstooth, {line} below | word=TAILORED;line=CLOTH DEPARTMENT | paper
Fair Isle | {word} knitted into a band of Fair Isle sweater in {colour}, {line} below | word=WARM;colour=burgundy, cream and navy;line=KNIT BY SOMEONE | cream
Paisley | {word} in white heavy capitals over a wide block of red paisley bandana print, {line} below | word=BANDANA;line=BACK POCKET | paper
Toile | {word} in huge capitals filled with toile de Jouy scenes of {thing}, one colour red, {line} below | word=PASTORAL;thing=water towers, pigeons and stoops;line=WALLPAPER | paper
Kilim | {word} in huge capitals filled with a woven kilim rug pattern in {colour}, {line} below | word=WOVEN;colour=rust, navy and cream;line=BY HAND | cream
Marbled paper | {word} in huge capitals filled with swirled bookbinder's marbled paper, {line} below | word=CHAPTER ONE;line=BOUND BY HAND | cream
Delft tiles | A three by three block of blue and white Delft tiles with tiny pictures of {thing}, the middle tile says {word} | thing=windmills, ships and tulips;word=HOME | paper
Willow plate | One round blue willow pattern china plate with {word} in the centre, {line} below | word=EAT;line=THE FAMILY CHINA | paper
Leopard | {word} in huge condensed capitals filled with leopard print, {line} below | word=WILD;line=SPOT DEPARTMENT | ink
Shibori | A perfect circle of indigo shibori dyed cloth above {word} in the same blue, {line} below | word=INDIGO;line=DYED TWICE | paper
Arts and crafts | {word} in huge capitals filled with a dense arts and crafts wallpaper of {thing}, {line} below | word=THICKET;thing=berries, leaves and small birds;line=NO. 29 | cream
Seersucker | {word} in huge slab capitals cut from blue and white seersucker, {line} below | word=AUGUST;line=IRON NOTHING | paper
Hawaiian shirt | {word} in huge capitals filled with a Hawaiian shirt print of {thing}, {line} below | word=OUT OF OFFICE;thing=hibiscus and palm leaves;line=ALL SUMMER | navy
Quilt | {word} pieced from square patchwork quilt blocks, one letter to a block, {line} below | word=SEWN;line=PIECED AT HOME | cream
Denim patchwork | {word} in huge capitals pieced from different washes of denim with visible stitching, {line} below | word=WORN IN;line=MENDED | paper
Terrazzo | {word} in huge capitals cut from terrazzo with chips of {colour}, {line} below | word=LOBBY;colour=green, cream and black;line=MIND THE STEP | cream
Subway tile | {word} as a mosaic tile station name with a border in {colour}, {line} on a small tile strip below | word=LAST STOP;colour=cobalt blue and green;line=UPTOWN | paper
Camouflage | {word} in a plain black box in the middle of a wide block of woodland camouflage in {colour} | word=HIDING;colour=olive, tan and black | cream
Stained glass | {word} in huge capitals made of stained glass pieces with black lead lines, {line} below | word=SUNDAY;line=LIGHT INCLUDED | ink
Azulejo | {word} in huge capitals filled with Portuguese azulejo tile pattern in blue, {line} below | word=LISBON;line=HAND GLAZED | paper
Wood grain | {word} in huge slab capitals cut from {thing} wood with the grain showing, {line} below | word=TIMBER;thing=walnut;line=CUT TO SIZE | cream
Flower beds | {word} in white capitals over a wide block of planted tulips seen from above in {colour}, {line} below in wide thin capitals | word=IN BLOOM;colour=red, white and orange;line=PARK AVENUE | paper
Pebbles | {word} in huge capitals made of smooth beach pebbles, {line} below | word=LOW TIDE;line=PICKED UP TODAY | navy

# Weather and nature get to the word
Icicles | {word} in cream capitals on a red block with long icicles hanging off its lower edge, {line} below | word=FREEZER;line=FREEZE WARNING | navy
Snowed in | {word} in huge red condensed capitals half buried in a snowdrift, {line} below | word=SNOW DAY;line=SCHOOL IS CLOSED | navy
Blown away | {word} in heavy black capitals with the last letters tipping over in the wind and {thing} blowing past, {line} below | word=GUSTY;thing=maple leaves;line=HOLD ON TO YOUR HAT | paper
Heavy rain | {word} in huge navy capitals with blue brush stroke rain falling from under it, {line} below | word=PUDDLES;line=BRING AN UMBRELLA | paper
Rainbow | {word} in arched slab capitals under a flat five colour rainbow, {line} below | word=SORTED;line=AFTER THE RAIN | paper
Ivy | {word} in arched slab capitals with green ivy growing up over its lower half, {line} below | word=OVERGROWN;line=LEFT ALONE SINCE MAY | paper
Iceberg | {word} above a waterline sitting on the small tip of a huge faceted iceberg, {line} at the bottom | word=FINE;line=MOST OF IT IS UNDER THE SURFACE | navy
Constellation | {word} drawn as star constellations with thin lines joining gold stars, scattered small stars around, {line} below | word=WISHING;line=VISIBLE ALL WINTER | navy
Cherry branch | One cherry blossom branch dropping petals over a black box that says {word}, {line} below in thin wide capitals | word=BRIEFLY;line=ONE WEEK ONLY | paper
Sun print | A blue cyanotype sun print of {thing} in white, with {word} in serif capitals below them | thing=fern and ginkgo leaves;word=PRESSED | paper
Corn maze | {word} in huge capitals made as a maze seen from above, {line} below | word=LOST;line=OPEN WEEKENDS | cream
Topographic | {word} in capitals with contour map lines spreading out around it, {line} below | word=SUMMIT;line=ELEV. FIFTH FLOOR | cream
Pumpkin | One big ridged pumpkin with {word} painted across it, {line} below | word=OCTOBER;line=TAKE ONE | ink
Firewood | One tied bundle of split firewood with a paper tag that says {word}, {line} below | word=KINDLING;line=CABIN SUPPLY | cream
Jar of fireflies | One glass jar of fireflies with a paper label that says {word}, {line} below | word=JULY;line=CAUGHT AND RELEASED | cream
Melting | {word} in thick glossy {colour} capitals melting and dripping down, {line} below | word=HEAT WAVE;colour=red;line=NO SHADE | paper
Moss | {word} in huge capitals grown out of soft green moss with a few tiny mushrooms, {line} below | word=PATIENCE;line=DO NOT RUSH | cream
Smoke | {word} written in slow curling white smoke, {line} below | word=GONE;line=LAST SEEN LAFAYETTE | ink
Lightning | {word} in heavy capitals split down the middle by one flat lightning bolt, {line} below | word=STRUCK;line=TWICE | navy
Roots | {word} in huge serif capitals with long fine roots growing down from every letter, {line} below | word=FAMILY;line=IT GOES DEEP | cream
Reflection | {word} in huge capitals standing in still water with its wavy reflection below, {line} at the bottom | word=TWICE;line=LOW TIDE | sky
Coral | {word} in huge capitals grown out of coral in {colour} with two tiny fish, {line} below | word=REEF;colour=red and pink;line=DO NOT TOUCH | navy
Sand | {word} drawn with a finger in wet sand, one small wave about to reach it, {line} small below | word=STAY;line=TIDE AT 6 | cream
Frost | {word} written with a finger in frost on a dark window, {line} small below | word=HI;line=BACK SEAT | navy

# Paper, forms and tickets
Telegram | An old telegram form headed TELEGRAM, typed in capitals: {word} STOP {line} STOP | word=ARRIVED SAFELY;line=SEND SNACKS | cream
Date due slip | A library date due slip headed {word} with six different rubber stamped dates in purple, and OVERDUE stamped across it at an angle in red | word=BRANCH LIBRARY | cream
Card catalogue | One typed library catalogue card with a hole at the bottom, titled {word}, with {line} typed below as the description | word=HOW TO BE EARLY;line=1 V. NEVER RETURNED. | cream
Calendar page | One tear off calendar page with a red header, {month} above a huge {number}, and {word} below in red capitals | month=DECEMBER;number=11;word=MONDAY | paper
Laundry ticket | A hand laundry ticket headed {word} in red, No. {number} in the middle, and {line} below | word=HAND LAUNDRY;number=2029;line=NO TICKET NO SHIRT | paper
Playbill | A letterpress theatre playbill with an engraved ornate frame, {word} huge in the middle and {line} below | word=TONIGHT ONLY;line=TWO SHOWS NO REFUNDS | cream
Seed packet | One old seed packet with a red header that says {word}, a drawing of a {thing}, and {line} below | word=HEIRLOOM SEEDS;thing=tomato;line=PLANT AFTER LAST FROST | paper
Parking ticket | An orange and white parking ticket with typed lines, headed {word}, and {line} handwritten across it | word=NOTICE;line=WORTH IT | paper
Missing flyer | A photocopied missing flyer headed MISSING with a drawing of a {thing}, {word} below, and cut tabs along the bottom | thing=left sock;word=LAST SEEN IN THE DRYER | paper
Boarding pass | A boarding pass going from {word} to {line}, with a barcode and one small plane | word=COUCH;line=FRIDGE | sky
Diner check | A green guest check with handwritten lines, the top one says {word}, the total says {line} | word=2 EGGS ANY STYLE;line=THANK YOU | cream
Raffle tickets | A torn strip of three raffle tickets in {colour} that say {word} with a different number on each | colour=red;word=ADMIT ONE | paper
Punch card | An old computer punch card with small rectangular holes, {word} typed on the top edge, {line} below it | word=MONDAY;line=DO NOT FOLD SPINDLE OR MUTILATE | paper
Memo, redacted | A typed memorandum where nearly every line is covered by a black bar and only {word} can be read, {line} stamped small in red | word=IT WAS ME;line=DECLASSIFIED | paper
Receipt | A long shop receipt headed {word} with four funny item lines and the total {line} | word=FEELINGS MART;line=NO RETURNS | sky
Hotel label | A round cornered hotel luggage label with a sunset over a skyline, {word} below in a deco serif and {line} under it | word=HOTEL NOWHERE;line=ROOMS BY THE HOUR | cream
Cigar band | One ornate gold and red cigar band seal with {word} across it and a small portrait of a {thing} above | word=GRAND OPENING;thing=pigeon | cream
Matchbook | One open paper matchbook in {colour} with {word} on the front in script and {line} below | colour=navy;word=Lucky's;line=CLOSE COVER BEFORE STRIKING | cream
Report card | A school report card headed {word} with four subjects and grades, a teacher's note that says {line} | word=REPORT CARD;line=TALKS TOO MUCH | cream
Tide table | A tide table headed {word}, seven rows of days with high or low and times, first and last row in red | word=TIDE TABLE | sky
Fortune | One tiny fortune cookie paper that says {word} beside a cracked cookie | word=CALL YOUR MOTHER | paper
Vaccine card | A folded passport page full of overlapping ink stamps, the biggest says {word}, another says {line} | word=ENTERED;line=NEW YORK | cream
Ransom note | {word} made of mismatched letters cut from magazines, each on its own torn scrap, {line} typed small below | word=BRING BAGELS;line=COME ALONE | paper
Postage stamp | One large postage stamp with toothed edges, a picture of a {thing}, {word} along the bottom and {number} in the corner | thing=water tower;word=AIR MAIL;number=29 | sky
Trading card | A 1980s baseball card with a drawn {thing} posing with a bat, {word} on a ribbon at the bottom | thing=bodega cat;word=ROOKIE | cream
Wanted poster | A weathered wanted poster with an engraved {thing}, WANTED above it and {word} below, {line} at the bottom | thing=raccoon;word=TRASH BANDIT;line=REWARD: ONE SLICE | cream

# Signs and street
Parking sign | A red and white street parking sign: {word} huge at the top, {line} below | word=NO PARKING;line=ANY TIME EVER | paper
Danger sign | A workshop danger sign with a red oval that says DANGER over {word}, {line} below | word=THIN ICE;line=LIMITED PATIENCE | paper
Road works | One orange diamond road sign on a post that says {word} | word=DRAMA AHEAD | paper
Highway sign | One green highway sign with white letters, {word} on top, {line} below with a small straight ahead mark | word=HOME;line=NEXT 3 EXITS | paper
Neon | {word} as a real glass neon sign in {colour} with visible tube bends and wires, {line} in smaller neon below | word=OPEN LATE;colour=red and blue;line=COME IN | ink
Split flap board | {word} on an airport split flap board, one letter to a flap, {line} on a second smaller row | word=DELAYED;line=GATE 29 | ink
Hand painted window | {word} in gold leaf sign painter letters with a black shadow, as painted on a shop window, {line} in script below | word=BARBER;line=Walk ins welcome | ink
Marquee | An old cinema marquee with black letters on white rows: {word} on the first, {line} on the second | word=NOW SHOWING;line=NOTHING NEW | ink
Awning | One shop awning in {colour} with {word} in white along its front edge and {line} on the flap | colour=green and white stripes;word=GROCERY;line=COLD BEER FLOWERS | paper
Park sign | A green park rules sign with a leaf at the top, {word} as the title and three short joke rules below | word=PARK RULES | cream
Beware of dog | A tin yard sign with an engraved {thing}, BEWARE above it and {word} below | thing=chihuahua;word=SMALL BUT ANGRY | paper
Chalk board | A cafe chalk board with {word} in decorated chalk lettering and {line} below with small drawings | word=TODAY'S SPECIAL;line=LEFTOVERS | ink
Wheatpaste | Three torn layers of street posters in red, blue and cream, the top one says {word} in huge capitals | word=POST NO BILLS | paper
Manhole cover | One round cast iron manhole cover with {word} in raised letters around a pattern of {thing} | word=NEW YORK CITY;thing=flowers | paper
Bronze plaque | One small bronze bench plaque with four screws that reads {word} and {line} below | word=SHE LIKED IT HERE;line=SIT DOWN | forest
Street name | Two crossed street name signs on one pole, the top says {word}, the other says {line} | word=EASY ST;line=HARD WAY | sky
Subway sign | A black station sign with white letters, {word}, and three round coloured line badges with {number} | word=ALMOST THERE;number=2, 0 and 9 | paper
Laundromat | A 1970s laundromat sign with thick rounded letters that say {word} and a starburst that says {line} | word=WASH;line=24 HOURS | sky
Motel | A tall roadside motel sign with a star on top, {word} in script and {line} on a lit panel | word=Sleepy Palms;line=NO VACANCY | navy
Bumper sticker | One slightly worn bumper sticker in {colour} that says {word} | colour=white on navy;word=I BRAKE FOR DUMPLINGS | paper
Barricade | One police style blue wooden barricade that says {word} | word=GOOD VIBES DO NOT CROSS | paper

# Modern posters
Bauhaus | One huge red circle over a black bar that says {word}, {line} small at the lower right, strict geometry | word=FORM;line=NEW YORK | paper
Swiss | {word} enormous in tight black grotesque letters, one small red square under it beside {line} | word=GRID;line=TONIGHT 8 PM | paper
Red wedge | {word} at the top left, a red wedge driving into a white circle on black, {line} in small red capitals | word=BREAK IN;line=BEAT THE BORING | ink
Deco sunburst | A fan of gold sunburst rays rising over {word} in tall deco capitals, {line} small below | word=ROOFTOP;line=EVERY EVENING | ink
Nouveau wreath | An art nouveau wreath of {thing} in green ink around {word} in a curling serif, {line} below | thing=reeds and lilies;word=Garden;line=OPEN AT DUSK | cream
Memphis | {word} in chunky capitals surrounded by 1980s Memphis squiggles, triangles and terrazzo dots in {colour} | word=TOTALLY;colour=pink, teal and black | paper
Psychedelic | {word} in 1960s melted psychedelic letters filling the shape of a {thing}, two clashing colours | word=FAR OUT;thing=flower | paper
Mid century travel | A mid century travel poster of {thing} in flat shapes, {word} at the bottom and {line} under it | thing=a lake and pine trees;word=UPSTATE;line=TAKE THE TRAIN | cream
Constructivist | A constructivist poster with a photo cutout of a {thing} on diagonal red and black bars, {word} set on the slant | thing=megaphone;word=SPEAK UP | cream
Punk flyer | A photocopied punk show flyer with torn tape, a rough photo of a {thing} and {word} in cut out letters, {line} at the bottom | thing=snarling poodle;word=NO SLEEP;line=ALL AGES 5 DOLLARS | paper
Rave flyer | A 1990s rave flyer with a chrome {thing} on a blue gradient, {word} in stretched techno letters, {line} below | thing=smiling sun;word=WAREHOUSE;line=TILL LATE | navy
Jazz record | A 1960s jazz record cover, one duotone blue photo of a {thing} and {word} in lowercase type stepping down the side, {line} small | thing=saxophone;word=late again;line=QUARTET | paper
Paperback | A 1960s paperback cover with an abstract cut paper {thing}, {word} as the title and {line} as the author | thing=staircase;word=THE WAY UP;line=NOBODY SPECIAL | cream
Pulp cover | A 1950s pulp novel cover, painted {thing} in dramatic light, {word} in slanted brush capitals, {line} above | thing=detective pigeon;word=CRUMBS;line=HE KNEW TOO MUCH | cream
Matisse cutouts | Loose cut paper leaves and one {thing} in bright flat colours, {word} in cut paper letters | thing=bird;word=AIR | paper
Halftone pop | One huge {thing} in coarse halftone dots, red and blue, {word} in a comic burst | thing=telephone;word=RING | paper
Blueprint | A white line blueprint of a {thing} with measuring lines and small notes, {word} in the title box, {line} below it | thing=perfect sandwich;word=THE USUAL;line=DO NOT SCALE | blue
Exhibition poster | A quiet museum poster: one small {thing} photographed on empty ground, {word} at the top left, {line} at the bottom | thing=chipped teacup;word=SMALL THINGS;line=THROUGH SUNDAY | paper
Olympic | A 1970s Olympic style poster with parallel stripes flowing into the shape of a {thing}, {word} and {line} below | thing=runner;word=GAMES;line=NEW YORK | paper
Tape measure | {word} huge, built from repeated parallel lines like a track, in {colour} | word=LOOP;colour=red, orange and navy | cream

# Old plates and engravings
Botanical plate | A botanical plate of one {thing} with root and leaf, fine ink and light wash, {word} in small serif capitals and {line} in italics | thing=tulip;word=TULIPA;line=grows where it likes | cream
Beetle | One large engraved {thing} pinned in the centre, a small typed specimen label below that says {word} and {line} | thing=stag beetle;word=MY COLLECTION;line=BROOKLYN | cream
Field guide bird | One painted {thing} on a twig from a field guide, {word} in condensed capitals below and {line} typed under it | thing=sparrow;word=HOUSE SPARROW;line=HEARD ON EVERY BLOCK | cream
Tarot card | A tarot card with a gold border, an engraved {thing} in the middle, a roman numeral at the top and {word} at the bottom | thing=moon over a water tower;word=THE NIGHT BUS | ink
Almanac | An almanac cover with a sun face and a moon face, {word} above them, {line} below and {number} at the bottom | word=THE OLD ALMANAC;line=MOSTLY GUESSES;number=2027 | cream
Trade card | A Victorian trade card with a hand coloured posy of {thing} tied with ribbon, {word} above and {line} below | thing=pansies;word=AND SONS;line=FINE GOODS | cream
Cameo | One oval carved cameo in coral and ivory with the profile of a {thing}, {word} on a small navy band below | thing=woman with flowers in her hair;word=GRANDMOTHER | paper
Apothecary | An apothecary label with an engraved sprig of {thing}, {word} below and {line} in green | thing=chamomile;word=TINCTURE OF CALM;line=TAKE AS NEEDED | cream
Illuminated letter | One huge illuminated manuscript initial of {word} with vines, a small {thing} hiding in it, and {line} in blackletter beside it | word=A;thing=snail knight;line=and so it began | cream
Anatomy plate | An old anatomical engraving of a {thing} with fine label lines, {word} at the top and {line} at the bottom | thing=human heart;word=FIG. 1;line=STILL WORKING | cream
Star chart | A round antique star chart with engraved {thing} drawn as constellations, {word} around the edge | thing=pigeon, rat and hydrant;word=THE NIGHT SKY OVER THE CITY | navy
Old map | An antique map of an island shaped like a {thing}, with sea monsters, {word} in a cartouche | thing=slipper;word=HERE BE NAPS | cream
Patent drawing | A patent drawing of a {thing} in thin black lines with numbered parts, {word} at the top and {line} at the bottom | thing=machine for buttering toast;word=PATENT PENDING;line=FIG. 2 | paper
Mushroom chart | A chart of nine different engraved {thing} in three rows with tiny labels, {word} above | thing=mushrooms;word=DO NOT EAT | cream
Lock and key | {word} in heavy condensed capitals above one ornate engraved key lying flat, {line} typed in red below | word=LOCK AND KEY;line=CUT WHILE YOU WAIT | paper
Sea monster | An old engraving of a kraken pulling down a {thing}, {word} above in wide serif capitals and {line} below | thing=ferry;word=MIND THE DEEP;line=NEXT BOAT 11 AM | sky
Circus | A Victorian circus bill with an engraved {thing} balancing on a ball, {word} in fat ornate letters, {line} below | thing=elephant;word=THE GREAT NOTHING;line=ONE NIGHT ONLY | cream
Woodcut | A bold black woodcut of a {thing} with visible gouge marks, {word} carved into the same block | thing=ship in a storm;word=ONWARD | cream

# Sewn, knitted and made
Varsity letter | One huge chenille varsity letter {word} with a felt edge, {line} stitched small below | word=N;line=HOME ECONOMICS | forest
Cross stitch | A cross stitch sampler in red and navy with a dashed stitched border, {word} in the middle and {line} below | word=BLESS THIS MESS;line=MMXXVII | cream
Chain stitch | {word} in flowing chain stitch script like the back of a bowling shirt in {colour}, {line} below in small stitched capitals | word=Good Luck;colour=red;line=NEW YORK | ink
Embroidered patch | One round embroidered patch with a merrowed edge, a {thing} in the middle, {word} around the top and {line} around the bottom | thing=campfire;word=INDOOR SCOUTS;line=TROOP 29 | paper
Felt pennant | One wool felt pennant in {colour} with {word} in cream letters and {line} below | colour=navy;word=HOME TEAM;line=NEW YORK | cream
Name tag | One oval work shirt name patch that says {word} in red script with a white stitched edge | word=Boss | navy
Needlepoint pillow | One needlepoint square of a {thing} with {word} in wool stitches under it | thing=spaniel;word=NOT TODAY | cream
Friendship bracelet | A row of letter beads on a coloured string that spell {word}, with small beads in {colour} between them | word=BEST FRIEND;colour=blue, pink and white | paper
Tufted rug | {word} in fat rounded letters as a tufted wool rug with a wavy edge in {colour} | word=WIPE YOUR FEET;colour=green and pink | paper
Leather stamp | {word} stamped into brown leather with a stitched edge and one small tooled {thing} | word=TRAIL WORN;thing=horse | cream
Enamel pin | One hard enamel pin of a {thing} with raised gold lines and {word} on a ribbon | thing=snail with a city on its shell;word=NO HURRY | paper
Balloon letters | {word} in shiny foil party balloons in {colour}, one slightly deflated | word=SURPRISE;colour=silver | sky
Cake | A sheet cake seen from above with piped icing that says {word}, little {thing} around the edge | word=CONGRATS I GUESS;thing=icing roses | sky
Toy blocks | {word} in wooden alphabet blocks, slightly tilted, small pictures of {thing} on their sides | word=PLAY;thing=ducks and trains | cream
Beaded curtain | {word} spelled across a hanging beaded curtain in {colour} | word=COME IN;colour=blue, white and red | paper
Clay | {word} in chubby hand modelled clay letters with finger marks, a small clay {thing} sitting on one | word=SOFT;thing=frog | sky
Paper cut | {word} in layered white cut paper with real small shadows, a cut paper {thing} behind it | word=QUIET;thing=forest | sky
Chrome | {word} in liquid chrome bubble letters with sharp reflections and one star glint | word=DELUXE | ink
Airbrush | {word} in 1990s airbrushed boardwalk letters with a sunset and one {thing}, {line} below in script | word=FOREVER;thing=dolphin;line=summer 2027 | navy

# Sport
Heat sheet | A swim meet heat sheet typed in columns, headed {word}, one lane circled in red pen that says {line} | word=HEAT 3;line=LANE 4 | paper
Stopwatch | One engraved stopwatch with {word} on the dial, {line} below | word=TOO SOON;line=PERSONAL BEST | navy
Fight poster | A letterpress boxing poster, two {thing} facing off, {word} across the middle and {line} below | thing=roosters;word=MAIN EVENT;line=TWELVE ROUNDS | cream
Racing number | One rally car door roundel with a big {number}, {word} above and {line} below | number=29;word=RALLYE;line=NIGHT STAGE | paper
Bracket | A clean tournament bracket with {word} in the box in the middle, {line} below | word=CHAMPION;line=EVERYONE ELSE OUT | paper
Tennis | One wooden tennis racket and ball drawn in green ink, {word} above in a light serif and {line} below | word=LOVE ALL;line=PUBLIC COURTS | cream
Scoreboard | A lit bulb scoreboard, HOME and AWAY with numbers, {word} across the top and {line} below | word=OVERTIME;line=FINAL FINAL | ink
Team arch | {word} in arched college slab capitals over a small {thing}, {line} below | word=ATHLETICS;thing=winged foot;line=PROPERTY OF NOBODY | grey
Bib number | One pinned race bib with a huge {number}, {word} above and {line} below | number=1111;word=LAST PLACE;line=STILL RUNNING | sky
Skate deck | One skateboard deck seen flat with a big drawing of a {thing} and {word} running down its length | thing=screaming flower;word=CURB CLUB | paper
Curling | One curling stone on ice with {word} on the handle plate, {line} below | word=SWEEP;line=SLOW SPORT | sky
Bowling pin | One bowling pin standing with {word} on its belly and a crown of two red stripes | word=SPARE | navy

# Word tricks
Tall stack | {word} set straight down the page one letter to a line in narrow cream capitals, {line} at the bottom | word=TOWER;line=EST. TODAY | ink
Echo | {word} in slab capitals with six even outlines spreading out around it in {colour} | word=AGAIN;colour=red and navy | cream
Shredded | {word} in a heavy serif cut into vertical paper shreds that have slipped out of line, {line} small in red below | word=SECRET;line=FOR YOUR EYES ONLY | paper
Footnote | {word} in huge serif capitals with an asterisk, and at the very bottom in tiny type: *{line} | word=FINE;line=NOT FINE | paper
Dictionary | {word} as a dictionary entry with a pronunciation line, and the meaning: {line} | word=homebody;line=a person who already has plans | paper
Eye chart | An optician's eye chart where the shrinking rows spell {word}, {line} at the bottom | word=CAN YOU READ THIS;line=READ LINE 8 | paper
Type specimen | A type specimen sheet showing {word} six times, each in a different old wooden type, thin rules between, {line} at the bottom | word=PLEASE;line=SPECIMEN NO. 29 | cream
Calligram | The words {word} repeated in small capitals so that they fill the exact shape of a {thing}, two ink colours | word=AN APPLE A DAY;thing=apple | paper
Monogram | An interlocking monogram of the letters {word} inside a thin gold circle, {line} below | word=MB;line=TOGETHER | navy
Stencil crate | {word} in black stencil on cream with two shipping marks, {line} in red stencil below | word=THIS SIDE UP;line=HANDLE WITH CARE | cream
Book spines | Six book spines stacked, each in a different colour, all titled {word}, with different small years | word=MONDAYS | cream
Keyboard | One old round typewriter key for each letter of {word}, set in a row, {line} typed below | word=WRITE BACK;line=RIBBON LOW | paper
Crossword | A small crossword grid where {word} crosses {line}, other squares black and white | word=NEVER;line=EVER | paper
Barcode | A tall barcode whose bars turn into a {thing} at the top, {word} in the digits line below | thing=city skyline;word=PRICELESS | paper
Upside down | {word} in huge capitals with one letter hanging upside down on a single nail, {line} below | word=ALMOST;line=GOOD ENOUGH | paper
Magnets | {word} in coloured plastic fridge magnet letters, slightly crooked, one letter missing its colour | word=OUT OF MILK | paper
Ambigram moon | {word} in thin wide capitals under eight phases of the moon in a row, {line} below | word=PHASES;line=IT WILL PASS | ink
Speech bubble | One fat comic speech bubble that says {word}, coming from a tiny {thing} | word=EXCUSE ME;thing=ant | sky
"""
GROUND = {"paper": "clean off white paper, F8F6F0", "cream": "warm cream paper, F1EBDC", "ink": "flat near black, 0D0D0D", "navy": "flat deep navy, 151C33", "sky": "flat pale blue, BCD4EA", "forest": "flat deep green, 1F4B36", "grey": "flat heather grey, B9BBBE", "blue": "flat strong blue, 2962FF"}
out, group = [], ""
for line in T.strip().splitlines():
    line = line.strip()
    if line.startswith("#"):
        group = line[2:]
    elif line:
        n, s, d, g = [x.strip() for x in line.split(" | ")]
        d = dict(x.split("=", 1) for x in d.split(";"))
        keys = re.findall(r"\{(\w+)\}", s)
        assert set(keys) == set(d), (n, keys, d)
        assert g in GROUND, (n, g)
        out.append({"id": re.sub(r"\W+", "-", n.lower()).strip("-"), "name": n, "group": group, "say": s, "start": d, "ground": g})
assert len({x["id"] for x in out}) == len(out), "two presets share a name"
p = Path(__file__).resolve().parent.parent / "web" / "styles.json"
p.write_text(json.dumps({"grounds": GROUND, "presets": out}, ensure_ascii=False, separators=(",", ":")))
print(len(out), "presets", {g: sum(x["group"] == g for x in out) for g in dict.fromkeys(x["group"] for x in out)})
