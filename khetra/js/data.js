// Content of KHETRA: crops, things to place, homes, clothes, tractors, orders, tasks and the league.
// Every text is [Hinglish, हिन्दी, English]. Prices are in Mitti Coins (c) or Mitti Tokens (t), which are game points, never money.
export const CELL = 2;

// sec = growing time inside the game, not a real crop duration. cat = crop names in the Takoyama catalogue.
export const CROPS = {
  carrot: { lvl: 1, sec: 30, cost: 2, pay: 6, xp: 1, cat: ["Carrot"], n: ["Gaajar", "गाजर", "Carrot"] },
  onion: { lvl: 1, sec: 75, cost: 3, pay: 9, xp: 2, cat: ["Onion"], n: ["Pyaaz", "प्याज़", "Onion"] },
  cabbage: { lvl: 2, sec: 150, cost: 5, pay: 14, xp: 3, cat: ["Cabbage"], n: ["Patta gobhi", "पत्ता गोभी", "Cabbage"] },
  mustard: { lvl: 3, sec: 240, cost: 6, pay: 18, xp: 4, cat: ["Mustard", "Mustard (gobhi sarson)", "Mustard (guchchedar)"], n: ["Sarson", "सरसों", "Mustard"] },
  tomato: { lvl: 3, sec: 360, cost: 8, pay: 24, xp: 5, cat: ["Tomato"], n: ["Tamatar", "टमाटर", "Tomato"] },
  gobhi: { lvl: 4, sec: 480, cost: 10, pay: 30, xp: 6, cat: ["Cauliflower"], n: ["Phool gobhi", "फूल गोभी", "Cauliflower"] },
  chilli: { lvl: 5, sec: 600, cost: 12, pay: 36, xp: 7, cat: ["Chilli"], n: ["Mirch", "मिर्च", "Chilli"] },
  baingan: { lvl: 6, sec: 900, cost: 15, pay: 46, xp: 9, cat: ["Brinjal"], n: ["Baingan", "बैंगन", "Brinjal"] },
  kaddu: { lvl: 7, sec: 1500, cost: 20, pay: 66, xp: 12, cat: ["Pumpkin"], n: ["Kaddu", "कद्दू", "Pumpkin"] },
  tarbooz: { lvl: 8, sec: 2400, cost: 26, pay: 90, xp: 16, cat: ["Water melon"], n: ["Tarbooz", "तरबूज़", "Watermelon"] },
};
export const MADE = {
  anda: { pay: 12, xp: 2, n: ["Ande", "अंडे", "Eggs"] },
  doodh: { pay: 20, xp: 3, n: ["Doodh", "दूध", "Milk"] },
};
export const GOODS = { ...CROPS, ...MADE };

// Homes. st: states where this style is at home, so players from there get it at half price.
export const HOMES = {
  hut: { c: 0, lvl: 1, st: [], n: ["Jhopdi", "झोपड़ी", "Thatched hut"], d: ["Mitti ki deewar, ghaas ki chhat.", "मिट्टी की दीवार, घास की छत।", "Mud walls and a thatched roof."] },
  kachcha: { c: 300, lvl: 2, st: ["hr", "up", "mp", "br", "ct", "jh", "od", "dl", "ch", "mh", "tg", "ap", "ka"], n: ["Khaprail ghar", "खपरैल घर", "Tiled farmhouse"], d: ["Laal khaprail aur khula baraamda.", "लाल खपरैल और खुला बरामदा।", "Red clay tiles and an open veranda."] },
  hill: { c: 800, lvl: 3, st: ["hp", "ut", "jk", "la", "sk"], n: ["Pahaadi ghar", "पहाड़ी घर", "Mountain cottage"], d: ["Patthar neeche, lakdi upar.", "पत्थर नीचे, लकड़ी ऊपर।", "Stone below, timber above."] },
  baans: { c: 800, lvl: 3, st: ["as", "ar", "ml", "mn", "mz", "nl", "tr", "an"], n: ["Baans ghar", "बाँस घर", "Bamboo stilt house"], d: ["Khambon par khada, baarish se befikr.", "खंभों पर खड़ा, बारिश से बेफ़िक्र।", "Up on stilts, unbothered by rain."] },
  pucca: { c: 1000, lvl: 4, paint: 1, st: ["up", "br", "wb"], n: ["Pakka makaan", "पक्का मकान", "Brick house"], d: ["Chhat par charpai, paani ki tanki aur patang.", "छत पर चारपाई, पानी की टंकी और पतंग।", "A roof terrace with a water tank."] },
  naalu: { c: 1400, lvl: 5, paint: 1, st: ["kl", "ga", "ka", "tn", "py", "ld", "dh"], n: ["Naalukettu", "नालुकेट्टु", "Courtyard house"], d: ["Dhalwan chhat aur beech mein aangan.", "ढलवाँ छत और बीच में आँगन।", "Sloping roofs around a courtyard."] },
  haveli: { c: 2400, lvl: 6, paint: 1, st: ["rj", "gj", "pb", "hr"], n: ["Haveli", "हवेली", "Haveli"], d: ["Jharokhe, chhatri aur nakkashi.", "झरोखे, छतरी और नक़्क़ाशी।", "Balconies, domed pavilions and carving."] },
  kothi: { c: 3800, lvl: 8, paint: 1, st: ["pb", "hr", "dl", "ch"], n: ["Kothi", "कोठी", "Modern kothi"], d: ["Do manzil, sheeshe ki balcony aur chhat par tractor.", "दो मंज़िल, शीशे की बालकनी और छत पर ट्रैक्टर।", "Two floors, glass balconies and a tractor on the roof."] },
};
export const WALLS = ["#f6e3c0", "#f3b7a5", "#a9d6d9", "#f7d06b", "#d9e8b8", "#e3a27c"];

// Things to place on the farm. w, h are cells. make: what an animal gives, every sec seconds.
export const ITEMS = {
  flowers: { g: "bag", c: 25, lvl: 1, w: 1, h: 1, n: ["Genda kyaari", "गेंदा क्यारी", "Marigold bed"] },
  bush: { g: "bag", c: 20, lvl: 1, w: 1, h: 1, n: ["Jhaadi", "झाड़ी", "Bush"] },
  tulsi: { g: "bag", c: 60, lvl: 1, w: 1, h: 1, n: ["Tulsi chaura", "तुलसी चौरा", "Tulsi planter"] },
  neem: { g: "bag", c: 90, lvl: 1, w: 2, h: 2, n: ["Neem", "नीम", "Neem tree"] },
  apple: { g: "bag", c: 120, lvl: 2, w: 2, h: 2, n: ["Seb ka ped", "सेब का पेड़", "Apple tree"] },
  palm: { g: "bag", c: 120, lvl: 2, w: 1, h: 1, n: ["Nariyal", "नारियल", "Coconut palm"] },
  deodar: { g: "bag", c: 110, lvl: 2, w: 2, h: 2, n: ["Deodar", "देवदार", "Deodar"] },
  poplar: { g: "bag", c: 80, lvl: 1, w: 1, h: 1, n: ["Poplar", "पॉपलर", "Poplar"] },
  path: { g: "saj", c: 6, lvl: 1, w: 1, h: 1, flat: 1, n: ["Pagdandi", "पगडंडी", "Stone path"] },
  rangoli: { g: "saj", c: 45, lvl: 1, w: 2, h: 2, flat: 1, n: ["Rangoli", "रंगोली", "Rangoli"] },
  charpai: { g: "saj", c: 50, lvl: 1, w: 2, h: 1, n: ["Charpai", "चारपाई", "Charpai"] },
  hay: { g: "saj", c: 70, lvl: 1, w: 2, h: 2, n: ["Bhoose ka koop", "भूसे का कूप", "Haystack"] },
  lamp: { g: "saj", c: 80, lvl: 2, w: 1, h: 1, n: ["Deep-stambh", "दीप-स्तंभ", "Lamp post"] },
  pump: { g: "saj", c: 110, lvl: 2, w: 1, h: 1, n: ["Hand pump", "हैंड पंप", "Hand pump"] },
  well: { g: "saj", c: 180, lvl: 2, w: 2, h: 2, n: ["Kuaan", "कुआँ", "Well"] },
  scare: { g: "saj", c: 60, lvl: 2, w: 1, h: 1, n: ["Bijuka", "बिजूका", "Scarecrow"] },
  jhoola: { g: "saj", c: 260, lvl: 3, w: 2, h: 1, n: ["Jhoola", "झूला", "Swing"] },
  bees: { g: "saj", c: 240, lvl: 3, w: 2, h: 1, n: ["Madhumakkhi dibbe", "मधुमक्खी डिब्बे", "Bee boxes"] },
  stall: { g: "saj", c: 320, lvl: 4, w: 2, h: 2, n: ["Sabzi ki dukaan", "सब्ज़ी की दुकान", "Vegetable stall"] },
  solar: { g: "saj", c: 480, lvl: 5, w: 5, h: 2, n: ["Solar pump", "सोलर पंप", "Solar pump"] },
  talaab: { g: "saj", c: 420, lvl: 4, w: 3, h: 3, n: ["Kamal talaab", "कमल तालाब", "Lotus pond"] },
  cart: { g: "saj", c: 300, lvl: 4, w: 2, h: 3, n: ["Bailgaadi", "बैलगाड़ी", "Bullock cart"] },
  fountain: { g: "saj", c: 750, lvl: 6, w: 3, h: 3, n: ["Fawwara", "फ़व्वारा", "Fountain"] },
  tower: { g: "saj", c: 900, lvl: 7, w: 3, h: 3, n: ["Paani ki tanki", "पानी की टंकी", "Water tower"] },
  goldpea: { g: "saj", t: 20, lvl: 1, w: 2, h: 2, n: ["Sunehra mor", "सुनहरा मोर", "Golden peacock"] },
  chhatri: { g: "saj", t: 35, lvl: 1, w: 2, h: 2, n: ["Sangmarmar chhatri", "संगमरमर छतरी", "Marble pavilion"] },
  hen: { g: "pashu", c: 80, lvl: 1, w: 1, h: 1, make: "anda", sec: 120, n: ["Murgi", "मुर्गी", "Hens"] },
  duck: { g: "pashu", c: 90, lvl: 2, w: 1, h: 1, make: "anda", sec: 150, n: ["Battakh", "बत्तख़", "Ducks"] },
  goat: { g: "pashu", c: 180, lvl: 3, w: 1, h: 1, make: "doodh", sec: 300, n: ["Bakri", "बकरी", "Goat"] },
  cow: { g: "pashu", c: 260, lvl: 3, w: 2, h: 2, make: "doodh", sec: 240, n: ["Desi gaay", "देसी गाय", "Desi cow"] },
  buffalo: { g: "pashu", c: 340, lvl: 5, w: 2, h: 2, make: "doodh", sec: 200, n: ["Bhains", "भैंस", "Buffalo"] },
  peacock: { g: "pashu", c: 500, lvl: 5, w: 1, h: 1, n: ["Mor", "मोर", "Peacock"] },
  camel: { g: "pashu", c: 600, lvl: 6, w: 2, h: 2, n: ["Oont", "ऊँट", "Camel"] },
};
export const FIXED = { home: { w: 4, h: 4, n: ["Ghar", "घर", "Home"] }, garage: { w: 3, h: 3, n: ["Garage", "गैराज", "Garage"] }, plot: { w: 2, h: 2, n: ["Kyaari", "क्यारी", "Crop bed"] } };
export const FENCES = {
  wood: { c: 0, lvl: 1, n: ["Lakdi ki baad", "लकड़ी की बाड़", "Wooden rail"] },
  baansi: { c: 250, lvl: 2, n: ["Baans ki baad", "बाँस की बाड़", "Bamboo"] },
  white: { c: 350, lvl: 3, n: ["Safed baad", "सफ़ेद बाड़", "White picket"] },
  hedge: { c: 500, lvl: 4, n: ["Phoolon ki baad", "फूलों की बाड़", "Flower hedge"] },
  brick: { c: 800, lvl: 6, n: ["Eent ki deewar", "ईंट की दीवार", "Brick wall"] },
};
export const LANDS = [{ s: 20, c: 0, lvl: 1 }, { s: 24, c: 700, lvl: 3 }, { s: 28, c: 1800, lvl: 6 }, { s: 32, c: 3600, lvl: 9 }];
export const plotPrice = n => 30 + Math.max(0, n - 9) * 15;
export const plotMax = lvl => Math.min(36, 9 + lvl * 3);

export const PAINTS = {
  laal: { c: 0, h: "#d6262b", n: ["Laal", "लाल", "Red"] }, neela: { c: 200, h: "#1f6fc4", n: ["Neela", "नीला", "Blue"] }, hara: { c: 200, h: "#2f8a3c", n: ["Hara", "हरा", "Green"] },
  narangi: { c: 250, h: "#f07a1a", n: ["Narangi", "नारंगी", "Orange"] }, rani: { c: 300, h: "#e0195f", n: ["Rani", "रानी", "Rani pink"] }, kaala: { c: 450, h: "#2a2b30", n: ["Kaala", "काला", "Black"] }, sona: { t: 30, h: "#e2a71b", n: ["Sunehra", "सुनहरा", "Gold"] },
};
export const FLAGS = { none: { c: 0, h: null, n: ["Bina jhanda", "बिना झंडा", "No flag"] }, haldi: { c: 90, h: "#ffc21a", n: ["Haldi jhanda", "हल्दी झंडा", "Yellow flag"] }, rani: { c: 90, h: "#e0195f", n: ["Rani jhanda", "रानी झंडा", "Pink flag"] }, neel: { c: 90, h: "#1fa2d6", n: ["Neela jhanda", "नीला झंडा", "Blue flag"] } };

// Clothes. m and f are looks for person() in ../../js/props.js.
export const CLOTHES = {
  saada: { c: 0, st: [], n: ["Saada kurta", "सादा कुर्ता", "Plain kurta"], m: { top: "#fbf6e9", low: "#fbf6e9", head: "pagri", hc: "#4a8f3c", mo: 2 }, f: { top: "#4a8f3c", low: "#fbf6e9", head: "dupatta", hc: "#ffc21a" } },
  punjab: { c: 250, st: ["pb", "ch"], n: ["Punjabi", "पंजाबी", "Punjabi"], m: { top: "#1f6fc4", low: "#f5f0e4", head: "pagri", hc: "#e0195f", mo: 2 }, f: { top: "#e0195f", low: "#ffc21a", head: "dupatta", hc: "#ff8f1f" } },
  haryana: { c: 250, st: ["hr", "dl", "up"], n: ["Haryanvi", "हरियाणवी", "Haryanvi"], m: { top: "#ffffff", low: "#ffffff", head: "pagri", hc: "#d81e5b", mo: 1 }, f: { top: "#c8371e", low: "#1f5a8a", head: "odhni", hc: "#ffb300" } },
  marwad: { c: 300, st: ["rj", "gj"], n: ["Rajasthani", "राजस्थानी", "Rajasthani"], m: { top: "#fff4d9", low: "#fff4d9", head: "pagri", hc: "#ff7a1a", mo: 2 }, f: { top: "#e4572e", low: "#c2185b", head: "odhni", hc: "#ffb300" } },
  pahaad: { c: 300, st: ["hp", "ut", "jk", "la", "sk"], n: ["Pahaadi", "पहाड़ी", "Himachali"], m: { top: "#7b2d26", low: "#5b5348", head: "topi", hc: "#2d6a4f" }, f: { top: "#2d6a4f", low: "#8a2f4b", head: "dupatta", hc: "#e0195f" } },
  kerala: { c: 300, st: ["kl", "tn", "ka", "py", "ap", "tg", "ld", "an"], n: ["Dakkhini", "दक्खिनी", "Southern"], m: { top: "#f4e9cf", low: "#fbf6e9", head: "hair", hc: "#fff", mo: 2 }, f: { top: "#c21d4e", low: "#fbf6e9", head: "bun", hc: "#ffffff" } },
  maratha: { c: 280, st: ["mh", "mp", "ga", "ct", "dh"], n: ["Marathi", "मराठी", "Marathi"], m: { top: "#fbfbf7", low: "#fbfbf7", head: "gandhi", hc: "#ffffff", mo: 1 }, f: { top: "#2f8a3c", low: "#2f8a3c", head: "bun", hc: "#ffc21a" } },
  assam: { c: 300, st: ["as", "ar", "ml", "mn", "mz", "nl", "tr", "wb", "od", "br", "jh"], n: ["Purvi", "पूर्वी", "Eastern"], m: { top: "#fdf8ea", low: "#e9dcc0", head: "hair", hc: "#c8102e" }, f: { top: "#f3dfae", low: "#f7ecd0", head: "bun", hc: "#c8102e" } },
  tyohar: { t: 25, st: [], n: ["Tyohaar poshaak", "त्योहार पोशाक", "Festival dress"], m: { top: "#8a1c4a", low: "#ffd97a", head: "pagri", hc: "#e2a71b", mo: 2 }, f: { top: "#6a1b9a", low: "#e2a71b", head: "odhni", hc: "#ff4f8b" } },
};

// Ideas for token packs taken from the brief. They are proposals only: nothing here can be bought.
export const PACKS = [{ t: 50, rs: 19 }, { t: 150, rs: 49 }, { t: 350, rs: 99 }, { t: 800, rs: 199 }, { t: 2200, rs: 499 }];

export const TASKS = [
  { id: "kaat", need: 12, n: ["12 kyaari kaatiye", "12 क्यारी काटिए", "Harvest 12 beds"] }, { id: "boya", need: 12, n: ["12 kyaari boiye", "12 क्यारी बोइए", "Sow 12 beds"] }, { id: "paani", need: 10, n: ["10 kyaari ko paani dijiye", "10 क्यारी को पानी दीजिए", "Water 10 beds"] },
  { id: "order", need: 3, n: ["3 order pahunchaiye", "3 ऑर्डर पहुँचाइए", "Deliver 3 orders"] }, { id: "sawaal", need: 1, n: ["Ek sawaal ka sahi jawab dijiye", "एक सवाल का सही जवाब दीजिए", "Answer one question right"] }, { id: "mehmaan", need: 1, n: ["Kisi ke khet ghoomne jaaiye", "किसी के खेत घूमने जाइए", "Visit another farm"] },
  { id: "saja", need: 1, n: ["Khet mein ek cheez sajaiye", "खेत में एक चीज़ सजाइए", "Place one decoration"] },
];
export const PTS = { kaat: 2, order: 20, task: 50, sawaal: 30, taarif: 10 };
export const TIERS = [[0, ["Beej Saathi", "बीज साथी", "Seed Friend"], "#8fbf4d"], [300, ["Mitti Explorer", "मिट्टी एक्सप्लोरर", "Soil Explorer"], "#c98a4b"], [1200, ["Khet Champion", "खेत चैंपियन", "Field Champion"], "#1fa2d6"], [3500, ["Gaon Star", "गाँव स्टार", "Village Star"], "#ff8f1f"], [9000, ["Rajya Champion", "राज्य चैंपियन", "State Champion"], "#e0195f"], [20000, ["Bharat Champion", "भारत चैंपियन", "Bharat Champion"], "#e2a71b"]];

export const MEDALS = [
  ["kaat", 1, ["Pehli fasal", "पहली फ़सल", "First harvest"]], ["kaat", 100, ["Sau katai", "सौ कटाई", "Hundred harvests"]], ["kaat", 1000, ["Hazaar katai", "हज़ार कटाई", "Thousand harvests"]],
  ["order", 1, ["Pehli delivery", "पहली डिलीवरी", "First delivery"]], ["order", 50, ["Mandi ka bharosa", "मंडी का भरोसा", "Trusted at the mandi"]], ["paani", 100, ["Paani Prahari", "पानी प्रहरी", "Water guardian"]],
  ["saja", 10, ["Sajaavat ka shauk", "सजावट का शौक़", "Decorator"]], ["saja", 50, ["Apni riyasat", "अपनी रियासत", "Little kingdom"]], ["sawaal", 8, ["Gyaan Yodha", "ज्ञान योद्धा", "Knowledge crew"]], ["mehmaan", 10, ["Achha padosi", "अच्छा पड़ोसी", "Good neighbour"]],
];

export const BUYERS = [["Gaon ki rasoi", "गाँव की रसोई", "Village kitchen"], ["School ka khaana", "स्कूल का खाना", "School lunch"], ["Shaadi wala ghar", "शादी वाला घर", "Wedding house"], ["Dhaba", "ढाबा", "Highway dhaba"], ["Sabzi mandi", "सब्ज़ी मंडी", "Vegetable market"], ["Chai ki tapri", "चाय की टपरी", "Tea stall"], ["Mela samiti", "मेला समिति", "Village fair"], ["Langar", "लंगर", "Community kitchen"]];

export const BOTS = "Basanti,Gopal,Meenu,Kallu Ram,Savitri,Bhola,Champa,Dinesh,Rukmini,Hariya,Phoolmati,Jaggu,Lachhmi,Mohan,Tulsi,Birju,Radha,Santosh,Gauri,Nandu,Kamla,Ramu,Shanti,Chhotu,Durga,Bansi,Parvati,Kishan,Jamuna,Lakhan,Saraswati,Madho,Bijli,Tara,Suraj,Chanda,Bala,Ganga,Moti,Heera,Sona,Pawan,Barkha,Badal,Rimjhim".split(",");
export const BOTFARM = [["Khet", "खेत", "Farm"], ["Baag", "बाग़", "Orchard"], ["Angan", "आँगन", "Courtyard"], ["Dera", "डेरा", "Homestead"], ["Bageecha", "बग़ीचा", "Garden"]];

// How each kind of land looks. grass: base greens, out: neighbours' field colours, trees around the farm, village houses.
export const LAND = {
  plains: { grass: ["#7db83f", "#8cc64a"], wild: "#86ad3f", out: ["#e6bf3c", "#a9c94a", "#c9a24a", "#6fa53a"], trees: ["neem", "round", "poplar"], crop: ["mustard", "wheat"], homes: ["pucca", "kachcha"] },
  delta: { grass: ["#6fb544", "#7fc552"], wild: "#5f9f3c", out: ["#6fc04a", "#8fd05a", "#5aa83f", "#a4cf56"], trees: ["palm", "round", "neem"], crop: ["paddy", "paddy"], homes: ["kachcha", "hut"] },
  coast: { grass: ["#66b346", "#78c455"], wild: "#4f9a3a", out: ["#5fb544", "#8fd05a", "#4c9a3c", "#7fc552"], trees: ["palm", "palm", "round"], crop: ["paddy", "paddy"], homes: ["kachcha", "hut"] },
  desert: { grass: ["#b9b356", "#c6bf62"], wild: "#d8ad66", out: ["#c9a45c", "#b8b050", "#d9b56e", "#a9a24a"], trees: ["khejri", "khejri", "cactus"], crop: ["bajra", "bajra"], homes: ["hut", "pucca"] },
  himalaya: { grass: ["#73b04a", "#82be57"], wild: "#5f9548", out: ["#8fb84f", "#6fa53f", "#a5bf5a", "#5c9040"], trees: ["deodar", "deodar", "apple"], crop: ["wheat", "paddy"], homes: ["hill", "hill"] },
  deccan: { grass: ["#86b145", "#95bd50"], wild: "#93994a", out: ["#a5b04a", "#8a5a3c", "#c0a04a", "#7da03f"], trees: ["round", "neem", "khejri"], crop: ["bajra", "wheat"], homes: ["kachcha", "pucca"] },
  tea: { grass: ["#62b046", "#72c052"], wild: "#4a9440", out: ["#3f9a3f", "#54a846", "#6ab84e", "#4a9f3f"], trees: ["round", "palm", "neem"], crop: ["paddy", "paddy"], homes: ["hut", "kachcha"] },
};
export const landOf = l => LAND[{ island: "coast", nehill: "tea", forest: "delta", dry: "desert", cold: "himalaya" }[l] || l] || LAND.plains;

// The game's name lives here only. The page title, start screen and share text all read it.
export const BRAND = { name: "KHETRA", by: "Mittiverse", line: ["Apni mitti. Apna raaj.", "अपनी मिट्टी। अपना राज।", "Your soil. Your kingdom."] };

// Garage parts. FINISH, ART, RIMS, TYRES, ROOFS, LIGHTS and PIPES are looks; ENGINE and TROLLEY change how deliveries work.
const p = (c, n, x = {}) => ({ c, n, ...x });
export const FINISH = { chamak: p(0, ["Chamak", "चमक", "Gloss"]), matte: p(300, ["Matte", "मैट", "Matte"]), metal: p(600, ["Metallic", "मेटैलिक", "Metallic"]) };
export const ART = { none: p(0, ["Saada", "सादा", "Plain"]), patti: p(150, ["Do patti", "दो पट्टी", "Twin stripe"]), phool: p(300, ["Truck art", "ट्रक आर्ट", "Truck art"]), aag: p(400, ["Lapat", "लपट", "Flames"]), tiranga: p(200, ["Tiranga", "तिरंगा", "Tricolour"]) };
export const RIMS = { haldi: p(0, ["Haldi", "हल्दी", "Yellow"], { h: "#ffc21a" }), safed: p(120, ["Safed", "सफ़ेद", "White"], { h: "#f7f4ea" }), kaala: p(220, ["Kaala", "काला", "Black"], { h: "#35353a" }), phool: p(320, ["Phool", "फूल", "Flower"], { h: "#1f6fc4" }), chrome: p(700, ["Chrome", "क्रोम", "Chrome"], { h: "#d8dde2" }), sona: { t: 25, n: ["Sona", "सोना", "Gold"], h: "#e8b02a" } };
export const TYRES = { aam: p(0, ["Aam", "आम", "Standard"]), chaude: p(450, ["Chaude", "चौड़े", "Wide"]) };
export const ROOFS = { khula: p(0, ["Khula", "खुला", "Open"]), maala: p(80, ["Genda maala", "गेंदा माला", "Garland"]), chhatri: p(350, ["Chhatri", "छतरी", "Canopy"]), cabin: p(900, ["Cabin", "केबिन", "Cabin"]) };
export const LIGHTS = { aam: p(0, ["Aam", "आम", "Standard"]), bar: p(350, ["LED patti", "एलईडी पट्टी", "LED bar"]), jhilmil: p(250, ["Jhilmil", "झिलमिल", "Fairy lights"]) };
export const PIPES = { saada: p(0, ["Saada", "सादा", "Standard"]), chrome: p(250, ["Chrome", "क्रोम", "Chrome stack"]), do: p(550, ["Do silencer", "दो साइलेंसर", "Twin stacks"]) };
export const ENGINE = [p(0, ["35 HP", "35 एचपी", "35 HP"], { v: 11, sec: 45 }), p(500, ["45 HP", "45 एचपी", "45 HP"], { v: 14, sec: 32 }), p(1300, ["55 HP", "55 एचपी", "55 HP"], { v: 17, sec: 22 }), p(2800, ["75 HP", "75 एचपी", "75 HP"], { v: 21, sec: 14 })];
export const TROLLEY = [p(0, ["Chhoti trolley", "छोटी ट्रॉली", "Small trolley"], { x: 0 }), p(600, ["Badi trolley", "बड़ी ट्रॉली", "Big trolley"], { x: 0.1 }), p(1600, ["Double trolley", "डबल ट्रॉली", "Double trolley"], { x: 0.2 })];
export const GARAGE = [["paint", PAINTS, ["Rang", "रंग", "Paint"]], ["finish", FINISH, ["Finish", "फ़िनिश", "Finish"]], ["art", ART, ["Sticker", "स्टिकर", "Livery"]], ["rim", RIMS, ["Rim", "रिम", "Rims"]], ["tyre", TYRES, ["Tyre", "टायर", "Tyres"]], ["roof", ROOFS, ["Chhat", "छत", "Roof"]], ["lite", LIGHTS, ["Light", "लाइट", "Lights"]], ["dhuan", PIPES, ["Silencer", "साइलेंसर", "Exhaust"]], ["flag", FLAGS, ["Jhanda", "झंडा", "Flag"]], ["engine", ENGINE, ["Engine", "इंजन", "Engine"]], ["trolley", TROLLEY, ["Trolley", "ट्रॉली", "Trolley"]]];
