// The world's places. Farmers here are fictional sample characters, never real people.
// Every text is [Hinglish, हिन्दी, English].
export const FARMS = [
  { id: "haryana", x: -100, z: 26, h: 2.6, crop: "wheat", ground: "#8a9a3e", soil: "#8b6239", state: ["Haryana", "हरियाणा", "Haryana"], map: "Karnal district, Haryana", farm: ["Sunehri Khet", "सुनहरी खेत", "Golden Field"],
    who: ["Ramveer Ji", "रामवीर जी", "Ramveer Ji"], look: { g: "m", top: "#f3ede0", low: "#e9e2d2", head: "pagri", hc: "#d81e5b", mo: 1 }, crops: ["Gehu, sarson", "गेहूँ, सरसों", "Wheat, mustard"],
    say: ["Ram Ram ji! Khet mein aaye ho to lassi pee ke jaana.", "राम राम जी! खेत में आए हो तो लस्सी पी के जाना।", "Ram Ram ji! You came to my field, so you must have a lassi."],
    story: ["Subah chaar baje khet, shaam ko chaupal. Naye kisanon ko beej parakhna sikhate hain.", "सुबह चार बजे खेत, शाम को चौपाल। नए किसानों को बीज परखना सिखाते हैं।", "In the field by four, at the village square by dusk. Teaches new farmers how to judge good seed."] },
  { id: "punjab", x: -80, z: -66, h: 3, crop: "mustard", ground: "#7d9a35", soil: "#7d5a35", state: ["Punjab", "पंजाब", "Punjab"], map: "Ludhiana district, Punjab", farm: ["Sarson Da Khet", "सरसों दा खेत", "Mustard Mile"],
    who: ["Harpreet Ji", "हरप्रीत जी", "Harpreet Ji"], look: { g: "f", top: "#0f8f8a", low: "#f5f0e4", head: "dupatta", hc: "#ffb81c" }, crops: ["Sarson, makka", "सरसों, मक्का", "Mustard, maize"],
    say: ["Sat Sri Akal! Pile phool dekhe? Yahi meri Diwali hai.", "सत श्री अकाल! पीले फूल देखे? यही मेरी दिवाली है।", "Sat Sri Akal! See the yellow flowers? That is my Diwali."],
    story: ["Tractor khud chalati hain, hisaab khud rakhti hain. Gaon ki betiyon ko driving sikhati hain.", "ट्रैक्टर ख़ुद चलाती हैं, हिसाब ख़ुद रखती हैं। गाँव की बेटियों को ड्राइविंग सिखाती हैं।", "Drives the tractor, keeps the books, and teaches the village's daughters to drive."] },
  { id: "himachal", x: 6, z: -108, h: 12, crop: "apple", ground: "#5f8f45", soil: "#6e5138", state: ["Himachal", "हिमाचल", "Himachal"], map: "Kullu district, Himachal Pradesh", farm: ["Baadal Bageecha", "बादल बग़ीचा", "Cloud Orchard"],
    who: ["Tashi Ji", "ताशी जी", "Tashi Ji"], look: { g: "m", top: "#7b2d26", low: "#5b5348", head: "topi", hc: "#2d6a4f" }, crops: ["Seb, matar", "सेब, मटर", "Apples, peas"],
    say: ["Julley! Saans dheere lo, hawa meethi hai.", "जुले! साँस धीरे लो, हवा मीठी है।", "Julley! Breathe slowly, the air is sweet here."],
    story: ["Dhalaan par seedhidaar khet banaye. Baarish ki mitti ab behti nahi, tikti hai.", "ढलान पर सीढ़ीदार खेत बनाए। बारिश की मिट्टी अब बहती नहीं, टिकती है।", "Cut terraces into the slope, so rain no longer carries the soil away."] },
  { id: "kerala", x: 104, z: 26, h: 1.5, crop: "paddy", ground: "#3f8f3a", soil: "#5e4632", state: ["Kerala", "केरल", "Kerala"], map: "Alappuzha district, Kerala", farm: ["Hara Samundar", "हरा समुंदर", "Green Sea"],
    who: ["Ammini Ji", "अम्मिणी जी", "Ammini Ji"], look: { g: "f", top: "#c21d4e", low: "#fbf6e9", head: "bun", hc: "#fff" }, crops: ["Dhaan, nariyal", "धान, नारियल", "Paddy, coconut"],
    say: ["Namaskaram! Pair bhige bina dhaan samajh nahi aata.", "नमस्कारम्! पैर भीगे बिना धान समझ नहीं आता।", "Namaskaram! You can't know paddy with dry feet."],
    story: ["Paani ke beech dhaan ugaati hain aur battakhon se keede sambhaalti hain.", "पानी के बीच धान उगाती हैं और बत्तख़ों से कीड़े सँभालती हैं।", "Grows paddy between the backwaters and lets ducks take care of the pests."] },
  { id: "maharashtra", x: 40, z: 104, h: 3, crop: "tomato", ground: "#7c8c3c", soil: "#4a352a", state: ["Maharashtra", "महाराष्ट्र", "Maharashtra"], map: "Nashik district, Maharashtra", farm: ["Laal Mitti Baag", "लाल मिट्टी बाग़", "Red Earth Garden"],
    who: ["Vitthal Kaka", "विट्ठल काका", "Vitthal Kaka"], look: { g: "m", top: "#fbfbf7", low: "#fbfbf7", head: "gandhi", hc: "#ffffff", mo: 1 }, crops: ["Tamatar, pyaaz", "टमाटर, प्याज़", "Tomatoes, onions"],
    say: ["Ram Krishna Hari! Tamatar laal, dil khushhaal.", "राम कृष्ण हरि! टमाटर लाल, दिल ख़ुशहाल।", "Ram Krishna Hari! Red tomatoes, happy heart."],
    story: ["Kam baarish mein bhi boond-boond bachakar sabzi ugate hain. Paani ka hisaab copy mein likhte hain.", "कम बारिश में भी बूँद-बूँद बचाकर सब्ज़ी उगाते हैं। पानी का हिसाब कॉपी में लिखते हैं।", "Grows vegetables on little rain, one saved drop at a time, and logs every litre in a notebook."] },
  { id: "rajasthan", x: -58, z: 98, h: 3.4, crop: "bajra", ground: "#cfa35a", soil: "#b98a4e", state: ["Rajasthan", "राजस्थान", "Rajasthan"], map: "Jodhpur district, Rajasthan", farm: ["Ret Mein Hariyali", "रेत में हरियाली", "Green in the Sand"],
    who: ["Bhanwari Ji", "भँवरी जी", "Bhanwari Ji"], look: { g: "f", top: "#e4572e", low: "#c2185b", head: "odhni", hc: "#ffb300" }, crops: ["Bajra, moong", "बाजरा, मूँग", "Pearl millet, moong"],
    say: ["Khamma Ghani! Yahan paani sona hai, aur sona ugta hai.", "खम्मा घणी! यहाँ पानी सोना है, और सोना उगता है।", "Khamma Ghani! Water is gold here, and gold grows from it."],
    story: ["Taanke mein baarish jodti hain aur kam paani wale anaaj ko phir se thali mein laati hain.", "टाँके में बारिश जोड़ती हैं और कम पानी वाले अनाज को फिर से थाली में लाती हैं।", "Stores rain in a tanka and is bringing hardy millets back to the plate."] },
];

export const NEEDS = [
  { id: "beej", cost: 40, hearts: 1000, clan: 1, name: ["Beej ki bori", "बीज की बोरी", "Sacks of seed"], why: ["Peeche ka khet khaali pada hai. Beej milte hi hara ho jayega.", "पीछे का खेत ख़ाली पड़ा है। बीज मिलते ही हरा हो जाएगा।", "The back field lies empty. With seed, it turns green."],
    learn: ["Achha beej wahi jo mausam aur mitti se mel khaye. Packet par ankuran pratishat zaroor padhiye.", "अच्छा बीज वही जो मौसम और मिट्टी से मेल खाए। पैकेट पर अंकुरण प्रतिशत ज़रूर पढ़िए।", "Good seed is seed that suits your season and soil. Always read the germination rate on the packet."] },
  { id: "paani", cost: 80, hearts: 9000, clan: 0, name: ["Solar pump aur drip", "सोलर पंप और ड्रिप", "Solar pump and drip lines"], why: ["Paani door se aata hai. Suraj se chalne wala pump kaam aasaan kar dega.", "पानी दूर से आता है। सूरज से चलने वाला पंप काम आसान कर देगा।", "Water comes from far away. A sun-powered pump makes the work lighter."],
    learn: ["Drip mein paani boond-boond seedha jad par girta hai, isliye bhaap banna aur behna kam hota hai.", "ड्रिप में पानी बूँद-बूँद सीधा जड़ पर गिरता है, इसलिए भाप बनना और बहना कम होता है।", "Drip lines release water drop by drop at the root, so less is lost to evaporation and run-off."] },
  { id: "ped", cost: 120, hearts: 60000, clan: 3, name: ["Ped ki baadh", "पेड़ की बाड़", "A windbreak of trees"], why: ["Tez hawa fasal giraati hai. Mendh par ped lag jayein to khet surakshit.", "तेज़ हवा फ़सल गिराती है। मेंड़ पर पेड़ लग जाएँ तो खेत सुरक्षित।", "Strong wind flattens the crop. Trees along the edge would shelter it."],
    learn: ["Khet ki mendh par ped hawa ko rokte hain, mitti ko baandhte hain aur pakshiyon ko ghar dete hain.", "खेत की मेंड़ पर पेड़ हवा को रोकते हैं, मिट्टी को बाँधते हैं और पक्षियों को घर देते हैं।", "Trees on a field's edge slow the wind, hold the soil and give birds a home."] },
  { id: "gyaan", cost: 200, hearts: 180000, clan: 2, name: ["Kisan pathshala", "किसान पाठशाला", "Farm school"], why: ["Gaon ke bachche aur naye kisan ek hi chhat ke neeche seekhna chahte hain.", "गाँव के बच्चे और नए किसान एक ही छत के नीचे सीखना चाहते हैं।", "Village children and new farmers want one roof to learn under."],
    learn: ["Mitti ki jaanch se pata chalta hai ki khet ko kaunsa poshan chahiye. Bina jaanch khaad daalna andaaza hai.", "मिट्टी की जाँच से पता चलता है कि खेत को कौन-सा पोषण चाहिए। बिना जाँच खाद डालना अंदाज़ा है।", "A soil test shows which nutrients a field needs. Fertiliser without a test is a guess."] },
];
export const FESTIVAL_HEARTS = 1500000;

export const CLANS = [
  { id: "paani", c: "#1fa2d6", n: ["Paani Prahari", "पानी प्रहरी", "Water Guardians"] },
  { id: "beej", c: "#4caf3a", n: ["Beej Saathi", "बीज साथी", "Seed Friends"] },
  { id: "gyaan", c: "#ff8f1f", n: ["Gyaan Yodha", "ज्ञान योद्धा", "Knowledge Crew"] },
  { id: "mitra", c: "#e0195f", n: ["Kisan Mitra", "किसान मित्र", "Farmer's Friends"] },
];

export const LADDER = [
  [0, ["Mitti Ka Saathi", "मिट्टी का साथी", "Friend of the Soil"]],
  [1000, ["Gaon Ka Gaurav", "गाँव का गौरव", "Pride of the Village"]],
  [10000, ["Hazaar Dilon Ka Pyaar", "हज़ार दिलों का प्यार", "Loved by Thousands"]],
  [100000, ["Lakhon Dilon Ki Dua", "लाखों दिलों की दुआ", "Blessed by Lakhs"]],
  [1000000, ["Million Hearts Hero", "मिलियन हार्ट्स हीरो", "Million Hearts Hero"]],
  [10000000, ["Karodon Dilon Ka Aashirwad", "करोड़ों दिलों का आशीर्वाद", "Blessed by Crores"]],
];

// Crops for the player's own field. grow = seconds in the game; cat = crop name in Takoyama's catalogue.
export const CROPS = [
  { id: "carrot", grow: 25, pay: 8, cat: "Carrot", n: ["Gaajar", "गाजर", "Carrot"] },
  { id: "tomato", grow: 45, pay: 12, cat: "Tomato", n: ["Tamatar", "टमाटर", "Tomato"] },
  { id: "cabbage", grow: 60, pay: 15, cat: "Cabbage", n: ["Patta gobhi", "पत्ता गोभी", "Cabbage"] },
  { id: "onion", grow: 80, pay: 19, cat: "Onion", n: ["Pyaaz", "प्याज़", "Onion"] },
  { id: "chilli", grow: 100, pay: 23, cat: "Chilli", n: ["Mirch", "मिर्च", "Chilli"] },
  { id: "mustard", grow: 140, pay: 30, cat: "Mustard", n: ["Sarson", "सरसों", "Mustard"] },
];

export const FINDS = {
  banyan: [["Bargad", "बरगद", "Banyan"], ["Bargad ki latakti jadein zameen chhookar naye tane ban jaati hain.", "बरगद की लटकती जड़ें ज़मीन छूकर नए तने बन जाती हैं।", "A banyan's hanging roots become new trunks when they touch the ground."]],
  tractor: [["Tractor", "ट्रैक्टर", "Tractor"], ["Bade pichhle pahiye wazan failate hain, taaki naram mitti mein tractor na dhanse.", "बड़े पिछले पहिये वज़न फैलाते हैं, ताकि नरम मिट्टी में ट्रैक्टर न धँसे।", "The big rear wheels spread the weight so the tractor doesn't sink into soft soil."]],
  cow: [["Desi gaay", "देसी गाय", "Desi cow"], ["Kai desi naslon ki peeth par kubad hota hai, aur ve garmi achhi tarah seh leti hain.", "कई देसी नस्लों की पीठ पर कूबड़ होता है, और वे गर्मी अच्छी तरह सह लेती हैं।", "Many Indian breeds carry a hump and cope well with heat."]],
  buffalo: [["Bhains", "भैंस", "Buffalo"], ["Bhains ko paani aur keechad pasand hai. Isse uska sharir thanda rehta hai.", "भैंस को पानी और कीचड़ पसंद है। इससे उसका शरीर ठंडा रहता है।", "Buffaloes love water and mud because it keeps them cool."]],
  camel: [["Oont", "ऊँट", "Camel"], ["Oont ke kubad mein paani nahi, charbi hoti hai.", "ऊँट के कूबड़ में पानी नहीं, चरबी होती है।", "A camel's hump stores fat, not water."]],
  peacock: [["Mor", "मोर", "Peacock"], ["Mor Bharat ka rashtriya pakshi hai. Lambi poonchh sirf nar mor ki hoti hai.", "मोर भारत का राष्ट्रीय पक्षी है। लंबी पूँछ सिर्फ़ नर मोर की होती है।", "The peacock is India's national bird. Only the male has the long train."]],
  duck: [["Battakh", "बत्तख़", "Ducks"], ["Dhaan ke khet mein battakhein keede aur kharpatwar khaati hain.", "धान के खेत में बत्तख़ें कीड़े और खरपतवार खाती हैं।", "Ducks in a paddy field eat insects and weeds."]],
  handpump: [["Hand pump", "हैंड पंप", "Hand pump"], ["Handle dabane par andar hawa ka dabaav ghatta hai aur paani upar chadhta hai.", "हैंडल दबाने पर अंदर हवा का दबाव घटता है और पानी ऊपर चढ़ता है।", "Working the handle lowers the pressure inside, and water rises."]],
  hay: [["Bhoose ka koop", "भूसे का कूप", "Hay stack"], ["Gol aur nukili chhat baarish ko behne deti hai, isliye andar ka chaara sookha rehta hai.", "गोल और नुकीली छत बारिश को बहने देती है, इसलिए अंदर का चारा सूखा रहता है।", "The pointed top sheds rain, so the fodder inside stays dry."]],
  bees: [["Madhumakkhi ka dibba", "मधुमक्खी का डिब्बा", "Bee box"], ["Madhumakkhiyan paraagan karti hain. Sarson jaisi fasal ko isse fayda hota hai.", "मधुमक्खियाँ परागण करती हैं। सरसों जैसी फ़सल को इससे फ़ायदा होता है।", "Bees carry pollen, which helps crops such as mustard."]],
  tower: [["Paani ki tanki", "पानी की टंकी", "Water tower"], ["Tanki oonchi hoti hai taaki paani bina motor ke, apne bhaar se ghar tak pahunche.", "टंकी ऊँची होती है ताकि पानी बिना मोटर के, अपने भार से घर तक पहुँचे।", "The tank stands high so gravity alone pushes water to every home."]],
  school: [["Gaon ka school", "गाँव का स्कूल", "Village school"], ["Mid-day meal ka daal-chawal bhi kisi khet se hi aata hai.", "मिड-डे मील का दाल-चावल भी किसी खेत से ही आता है।", "The dal and rice in a school lunch also began in somebody's field."]],
};

export const QUIZ = [
  { q: ["Gaajar paudhe ka kaunsa hissa hai?", "गाजर पौधे का कौन-सा हिस्सा है?", "Which part of the plant is a carrot?"], o: [["Jad", "जड़", "Root"], ["Tana", "तना", "Stem"], ["Phal", "फल", "Fruit"]], f: ["Gaajar jad hai, jisme paudha apna khaana jodta hai.", "गाजर जड़ है, जिसमें पौधा अपना खाना जोड़ता है।", "A carrot is a root where the plant stores its food."] },
  { q: ["Beej ko ankurit hone ke liye sabse pehle kya chahiye?", "बीज को अंकुरित होने के लिए सबसे पहले क्या चाहिए?", "What does a seed need first to sprout?"], o: [["Nami", "नमी", "Moisture"], ["Khaad", "खाद", "Fertiliser"], ["Phool", "फूल", "Flowers"]], f: ["Nami, hawa aur sahi taapmaan milte hi beej jaag jaata hai.", "नमी, हवा और सही तापमान मिलते ही बीज जाग जाता है।", "Moisture, air and the right temperature wake a seed up."] },
  { q: ["Gehu kis mausam ki fasal hai?", "गेहूँ किस मौसम की फ़सल है?", "Which season does wheat belong to?"], o: [["Rabi (sardi)", "रबी (सर्दी)", "Rabi (winter)"], ["Kharif (barsaat)", "ख़रीफ़ (बरसात)", "Kharif (monsoon)"], ["Zaid (garmi)", "ज़ायद (गर्मी)", "Zaid (summer)"]], f: ["Gehu sardi mein boya jaata hai aur basant ke baad kata jaata hai.", "गेहूँ सर्दी में बोया जाता है और बसंत के बाद काटा जाता है।", "Wheat is sown in winter and harvested after spring."] },
  { q: ["Paani bachane ka sabse achha tareeka kaunsa hai?", "पानी बचाने का सबसे अच्छा तरीक़ा कौन-सा है?", "Which method saves the most water?"], o: [["Drip sinchai", "ड्रिप सिंचाई", "Drip irrigation"], ["Khet ko poora bharna", "खेत को पूरा भरना", "Flooding the field"], ["Dopahar mein chhidkav", "दोपहर में छिड़काव", "Spraying at noon"]], f: ["Drip paani ko seedha jad tak le jaata hai.", "ड्रिप पानी को सीधा जड़ तक ले जाता है।", "Drip takes water straight to the root."] },
  { q: ["Kechua kisan ka dost kyon hai?", "केंचुआ किसान का दोस्त क्यों है?", "Why is the earthworm a farmer's friend?"], o: [["Mitti ko bhurbhura karta hai", "मिट्टी को भुरभुरा करता है", "It loosens the soil"], ["Patte khaata hai", "पत्ते खाता है", "It eats leaves"], ["Paani peeta hai", "पानी पीता है", "It drinks water"]], f: ["Kechue ke surang se hawa aur paani mitti mein utarte hain.", "केंचुए की सुरंग से हवा और पानी मिट्टी में उतरते हैं।", "Its tunnels let air and water into the soil."] },
  { q: ["Daal wali fasal mitti ko kya deti hai?", "दाल वाली फ़सल मिट्टी को क्या देती है?", "What do pulse crops give the soil?"], o: [["Nitrogen", "नाइट्रोजन", "Nitrogen"], ["Namak", "नमक", "Salt"], ["Ret", "रेत", "Sand"]], f: ["Daal ki jadon ke jeevanu hawa ki nitrogen ko mitti mein jodte hain.", "दाल की जड़ों के जीवाणु हवा की नाइट्रोजन को मिट्टी में जोड़ते हैं।", "Bacteria on their roots fix nitrogen from the air into the soil."] },
  { q: ["Bajra kahan achha ugta hai?", "बाजरा कहाँ अच्छा उगता है?", "Where does pearl millet do well?"], o: [["Kam paani wali zameen", "कम पानी वाली ज़मीन", "Dry land"], ["Barf mein", "बर्फ़ में", "Snow"], ["Gehre paani mein", "गहरे पानी में", "Deep water"]], f: ["Bajra garmi aur kam baarish dono seh leta hai.", "बाजरा गर्मी और कम बारिश दोनों सह लेता है।", "Pearl millet copes with both heat and little rain."] },
  { q: ["Pahaad par seedhidaar khet kyon bante hain?", "पहाड़ पर सीढ़ीदार खेत क्यों बनते हैं?", "Why are hill farms built in steps?"], o: [["Mitti behne se rokne ke liye", "मिट्टी बहने से रोकने के लिए", "To stop soil washing away"], ["Sundar dikhne ke liye", "सुंदर दिखने के लिए", "To look pretty"], ["Barf jamaane ke liye", "बर्फ़ जमाने के लिए", "To make ice"]], f: ["Har seedhi paani ko rokti hai aur mitti ko thaamti hai.", "हर सीढ़ी पानी को रोकती है और मिट्टी को थामती है।", "Each step slows the water and holds the soil."] },
];

export const CHAIN = [["Jutai", "जुताई", "Plough"], ["Buwai", "बुवाई", "Sow"], ["Sinchai", "सिंचाई", "Water"], ["Katai", "कटाई", "Harvest"], ["Gahai", "गहाई", "Thresh"], ["Mandi", "मंडी", "Market"], ["Chakki", "चक्की", "Flour mill"], ["Garam roti", "गरम रोटी", "Hot roti"]];

export const FILM = [
  { h: 4.6, t: ["Subah saadhe chaar. Sheher so raha hai.", "सुबह साढ़े चार। शहर सो रहा है।", "Half past four. The city is asleep."] },
  { h: 6.3, t: ["Khet jaag chuka hai.", "खेत जाग चुका है।", "The field is already awake."] },
  { h: 9, t: ["Mitti, paani, dhoop. Aur bahut saara sabr.", "मिट्टी, पानी, धूप। और बहुत सारा सब्र।", "Soil, water, sun. And a great deal of patience."] },
  { h: 13, t: ["Aapki thali ka har daana kisi ke haathon se guzra hai.", "आपकी थाली का हर दाना किसी के हाथों से गुज़रा है।", "Every grain on your plate has passed through someone's hands."] },
  { h: 17.6, t: ["Un haathon ko daya nahi, saath chahiye.", "उन हाथों को दया नहीं, साथ चाहिए।", "Those hands don't ask for pity. They ask for company."] },
  { h: 19.4, t: ["Chaliye. Ek khet se doosre khet tak.", "चलिए। एक खेत से दूसरे खेत तक।", "Come. From one farm to the next."] },
];
