/* content.js: dishes, prices, sittings and words. Prices and times are samples. */
window.CONTENT = {
  name: 'A row of people, sitting down to eat together.',        // what the name means. Leave empty if there is nothing to tell.
  /* the meal, in the order it is served. id is the picture on the leaf */
  serve: [
    { id: ['salt'], ta: 'உப்பு', en: 'Salt', line: 'Always first, always top left.' },
    { id: ['carrot'], ta: 'கேரட் பொரியல்', en: 'Carrot poriyal', line: 'Mustard, curry leaf, more coconut than carrot.' },
    { id: ['beet'], ta: 'பீட்ரூட்', en: 'Beetroot', line: 'It will reach the rice. Let it.' },
    { id: ['kootu'], ta: 'கூட்டு', en: 'Kootu', line: 'Ash gourd and soft dal.' },
    { id: ['appalam'], ta: 'அப்பளம்', en: 'Appalam', line: 'Nobody has ever waited to break it.' },
    { id: ['vadai1', 'vadai2'], ta: 'வடை', en: 'Masala vadai', line: 'Two, because one is an insult.' },
    { id: ['bowl'], ta: 'பாயசம்', en: 'Payasam', line: 'Sweet, and yes, some people start here.' },
    { id: ['rice'], ta: 'சாதம்', en: 'Rice', line: 'Hold up a hand when it is enough.' },
    { id: ['sambar'], ta: 'சாம்பார்', en: 'Sambar', line: 'In the middle. Now you can eat.' }
  ],
  /* what is being cooked, by the clock. pic is the plate that rolls in */
  day: [
    { id: 'tiffin', ta: 'காலை டிபன்', name: 'Tiffin', from: 6.5, to: 11.5, pic: 'idli', items: ['idli', 'pongal', 'vadai', 'masala'] },
    { id: 'meals', ta: 'சாப்பாடு', name: 'Meals', from: 11.5, to: 15.5, pic: 'meals', items: ['meals', 'mini', 'sambar', 'curd'] },
    { id: 'evening', ta: 'மாலை', name: 'Evening', from: 15.5, to: 19, pic: 'paniyaram', items: ['paniyaram', 'mvadai', 'bajji', 'coffee'] },
    { id: 'dinner', ta: 'இரவு', name: 'Dinner', from: 19, to: 22.5, pic: 'ghee', items: ['ghee', 'adai', 'idiyappam', 'parotta'] }
  ],
  menu: [
    { id: 'idli', at: 'tiffin', name: 'Idli', ta: 'இட்லி', price: 50, pic: 'idli', line: 'Two, off the cloth. Sambar and two chutneys.' },
    { id: 'podi', at: 'tiffin', name: 'Podi idli', ta: 'பொடி இட்லி', price: 80, line: 'Yesterday’s idli, gunpowder, gingelly oil.' },
    { id: 'pongal', at: 'tiffin', name: 'Ven pongal', ta: 'வெண் பொங்கல்', price: 90, line: 'Ghee, pepper, and then sleep.' },
    { id: 'vadai', at: 'tiffin', name: 'Medu vadai', ta: 'மெது வடை', price: 45, pic: 'vada-b', line: 'One, with the hole in the right place.' },
    { id: 'masala', at: 'tiffin', name: 'Masala dosai', ta: 'மசாலா தோசை', price: 110, pic: 'traydosa', line: 'Potato inside, crisp outside, folded like a letter.' },
    { id: 'meals', at: 'meals', name: 'Full meals', ta: 'முழு சாப்பாடு', price: 220, pic: 'meals', line: 'On the leaf. We refill until you fold it.' },
    { id: 'mini', at: 'meals', name: 'Mini meals', ta: 'மினி மீல்ஸ்', price: 140, line: 'For people with a meeting at two.' },
    { id: 'sambar', at: 'meals', name: 'Sambar rice', ta: 'சாம்பார் சாதம்', price: 90, pic: 'dish-rice', line: 'One bowl, one spoon of ghee on top.' },
    { id: 'vatha', at: 'meals', name: 'Vatha kuzhambu rice', ta: 'வத்தக்குழம்பு', price: 100, line: 'Sour, dark, and better the next day.' },
    { id: 'curd', at: 'meals', name: 'Curd rice', ta: 'தயிர் சாதம்', price: 80, line: 'With pomegranate and one angry chilli.' },
    { id: 'paniyaram', at: 'evening', name: 'Kuzhi paniyaram', ta: 'குழிப் பணியாரம்', price: 90, pic: 'paniyaram', line: 'Seven, straight from the iron pan.' },
    { id: 'mvadai', at: 'evening', name: 'Masala vadai', ta: 'மசால் வடை', price: 40, pic: 'dish-vadai1', line: 'Two. They go quickly after five.' },
    { id: 'bajji', at: 'evening', name: 'Vazhakkai bajji', ta: 'வாழைக்காய் பஜ்ஜி', price: 60, line: 'Best in the rain.' },
    { id: 'coffee', at: 'evening', name: 'Filter coffee', ta: 'பில்டர் காபி', price: 45, pic: 'kaapi', line: 'In steel. Pull it yourself.' },
    { id: 'ghee', at: 'dinner', name: 'Ghee roast', ta: 'நெய் ரோஸ்ட்', price: 120, pic: 'ghee', line: 'Thin, brown, and noisy.' },
    { id: 'adai', at: 'dinner', name: 'Adai avial', ta: 'அடை அவியல்', price: 120, line: 'Four dals ground rough, with avial.' },
    { id: 'idiyappam', at: 'dinner', name: 'Idiyappam', ta: 'இடியாப்பம்', price: 100, line: 'Coconut milk or kurma. Pick a side.' },
    { id: 'parotta', at: 'dinner', name: 'Parotta', ta: 'பரோட்டா', price: 110, line: 'Two, beaten soft, with vegetable salna.' },
    { id: 'payasam', at: 'sweet', name: 'Payasam', ta: 'பாயசம்', price: 60, pic: 'dish-bowl', line: 'Changes every day. Ask.' },
    { id: 'kesari', at: 'sweet', name: 'Rava kesari', ta: 'ரவா கேசரி', price: 60, line: 'As orange as it should be.' },
    { id: 'mor', at: 'sweet', name: 'Buttermilk', ta: 'நீர் மோர்', price: 30, line: 'Ginger, curry leaf, and a lot of water.' }
  ],
  groups: [['tiffin', 'Tiffin'], ['meals', 'Meals'], ['evening', 'Evening'], ['dinner', 'Dinner'], ['sweet', 'Sweet and cool']],
  /* rows that sit down together */
  sittings: { lunch: [11.5, 12.25, 13, 13.75, 14.5], dinner: [19.5, 20.25, 21] },
  kitchen: [
    [4, 'Soaked since yesterday', 'Rice and urad dal go into the stone grinder. It takes forty minutes and cannot be hurried.'],
    [5.5, 'Milk boils over', 'It is allowed to, a little. Then the first filter is set to drip.'],
    [6.25, 'Lids come off', 'Sixteen idlis to a plate, six plates to a pot.'],
    [9, 'Leaves arrive', 'By cycle, tied in bundles. Each one is wiped and cut by hand.'],
    [11, 'Sambar tastes right', 'Not before. It goes out at half past.']
  ],
  /* for a feast: how much one leaf needs. Used by the counter on the feasts page */
  feast: { min: 25, max: 1000, from: 25, price: [240, 420], per: [['Rice', .11, 'kg'], ['Vegetables', .28, 'kg'], ['Sambar', .18, 'litres'], ['Payasam', .09, 'litres'], ['Appalam', 1.2, 'pieces']], hands: 22, kinds: ['Wedding', 'Housewarming', 'Seemantham', 'Birthday', 'Office lunch', 'Something else'] },
  how: [
    ['Take a token', 'Tell the counter how many you are. The next row is never far away.'],
    ['Sit in the row', 'The leaf goes down in front of you with the narrow end to your left.'],
    ['Sprinkle and wipe', 'A little water on the leaf, one sweep of the hand.'],
    ['Wait for the ghee', 'When it reaches your rice, start.'],
    ['Fold it towards you', 'That is how you say it was good.']
  ]
};
