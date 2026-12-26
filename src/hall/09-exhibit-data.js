/* ---------------------------------------------------------- exhibit data */
// Stops that are places in the hall rather than exhibits: Hall L, the lobby, with its four desks (wing 0), each
// wing's arch and the lectern at the end. They carry no passport stamp and are not listed among the exhibits.
// Each desk (desk: what it opens) stands at a fixed place in the lobby (LOBBY_DESKS, 05-hall.js).
const isExhibit = s => s.wing > 0 && s.id !== 'next' && !/^wing\d$/.test(s.id);
const STOPS = [
  { id: 'hall', wing: 0, title: 'The Lobby', short: 'Lobby', date: 'Hall L', rail: 'Lobby',
    eyebrow: 'Hall L · Librarium Archives', status: null, begin: 'wing1',
    body: [
      'Welcome to the Librarium Archives: a playable history of board and card games, from the first boards of Egypt and Mesopotamia to the games of today and of the world. Seven wings of tables lie beyond the arch, and at almost every one you can take a seat and play.',
      'Before you go in, the lobby keeps four desks. On the left, the Augur\'s Desk opens rooms to play online with friends, and takes back a saved game. On the right, the Auracle plays the hall\'s music. Further on the left, the Merchanary sells every table as a game to print at home, paid for by beating the Scribe. On the right before the arch, the Cardinal keeps your passport: a stamp for every exhibit you visit, and a seal for every table you win.'
    ],
    facts: [['Look', 'Drag the view'], ['Walk', 'WASD to walk, arrows to look'], ['Visit', 'Click a desk or an exhibit, or use the bar below']],
  },
  { id: 'lobby', wing: 0, title: 'The Augur\'s Desk', short: 'Augur\'s Desk', date: 'Play online', rail: 'Augur\'s Desk', desk: 'online',
    eyebrow: 'Hall L · Online play and saved games', status: null,
    body: [
      'An augur read the signs of what was to come. This one reads your friend\'s moves before you see them, and passes them on: rooms for playing online, and saved games to carry on.',
      'Play any table but Patience with friends on their own phones or computers. A room opened here is for two: one of you opens it and sends the other its six-letter code, or a link. For three or more people, open a room at the table itself, with Online in its Opponent row. Once you are both in a room here, either of you suggests a game, with its size and rules, and the other accepts or declines. Whoever suggests a game moves first, and when it ends, either of you suggests the next.',
      'The game is kept on the Archives\' server, which throws the dice and deals the cards, so neither of you ever sees the other\'s hand. If a connection drops, the player comes back to the same seat.',
      'Any game can be saved to a file with the table\'s Save button: an online game, a game against the Scribe, or a game played at one screen with a friend. Bring the file back here, or to the Augur\'s Desk button at the top of the screen, to carry on. An online game\'s file is sealed, so only the server can open it again.'
    ],
    facts: [['Open', 'A room, then send the code'], ['Suggest', 'Either player picks the game'], ['Save', 'To a file, from the table'], ['Carry on', 'Bring the file back here']],
  },
  { id: 'auracle', wing: 0, title: 'The Auracle', short: 'Auracle', date: 'The music', rail: 'Auracle', desk: 'music',
    eyebrow: 'Hall L · The hall\'s music', status: null,
    body: [
      'An oracle for the ear: a gramophone on a cabinet of records, which plays the Archives\' own music. Each wing has two pieces, and the lobby a quiet one with a hushed choir, so the music changes as you walk.',
      'Open it to choose what plays: follow the hall as you walk, or keep one piece on, or roll the credits under the main theme. The music starts only when you ask for it.'
    ],
    facts: [['Pieces', 'Two for each wing, one for the lobby, the main theme'], ['Follow', 'The music changes from wing to wing'], ['Credits', 'Roll them from here']],
  },
  { id: 'merchanary', wing: 0, title: 'The Merchanary', short: 'Merchanary', date: 'Print and play', rail: 'Merchanary', desk: 'print',
    eyebrow: 'Hall L · Every table to print at home', status: null,
    body: [
      'A merchant\'s stall under a striped awning, stacked with sheets and folders: every playable table in the Archives as a game to print at home, with its rules, its board, and the pieces or cards to cut out.',
      'The merchant takes no coin. Each table\'s papers are yours once you have beaten the Scribe there, at any level; until then the folder stays tied. The sheets come in A4 or Letter.'
    ],
    facts: [['Stock', 'Every table you can play'], ['Price', 'One win against the Scribe'], ['Paper', 'A4 or Letter']],
  },
  { id: 'cardinal', wing: 0, title: 'The Cardinal', short: 'Cardinal', date: 'Your passport', rail: 'Cardinal', desk: 'passport',
    eyebrow: 'Hall L · Stamps and seals', status: null,
    body: [
      'A red-robed keeper of records, a cardinal in name and in plumage, sits on a perch above a desk of rubber stamps and ink. Show your passport here.',
      'Every exhibit you visit stamps a page, and every table where you beat the Scribe adds a wax seal: bronze at Gentle, silver at Fair, gold at Sharp. Your passport is kept in this browser, and you can open it from anywhere with the Passport button below.'
    ],
    facts: [['Stamps', 'One for every exhibit visited'], ['Seals', 'Bronze, silver, gold: Gentle, Fair, Sharp'], ['Kept', 'In this browser']],
  },
  { id: 'wing1', wing: 1, title: 'The Dawn of Play', short: 'Wing I', date: 'c. 3100 – 2000 BCE', rail: 'Wing I',
    eyebrow: 'Wing I · Librarium Archives', status: null, begin: 'senet',
    body: [
      'Long before anyone wrote rules down, people were already sitting across a board from each other, moving pieces and trusting their luck. This wing gathers the oldest board games we know of, from the Nile valley to the city of Ur.',
      'Five tables are ready to play: Senet, Mehen, the Royal Game of Ur, Hounds and Jackals, and Hazard at the first dice. Walk up to a plinth, read its story, and take a seat at the table. Where the old rules are lost, the placard says what we play instead, or shows the game as it was found. Beyond the arch, Wing II turns from luck to strategy.'
    ],
    facts: [['Tables', 'Senet, Mehen, Ur, Hounds and Jackals, Hazard (the first dice)'], ['Display', 'The Başur Höyük pieces']],
  },
  { id: 'senet', wing: 1, title: 'Senet', date: 'c. 3100 BCE', rail: 'Senet',
    eyebrow: 'Egypt · Early Dynastic period', status: ['recon', 'Rules reconstructed'], game: 'senet',
    body: [
      'Pieces of what may be Senet boards turn up in First Dynasty burials around 3100 BCE, and the first unmistakable painting of the game appears in the tomb of Hesy-Re, about 2620 BCE. It is one of the oldest board games we know by name.',
      'The board has 30 squares, called houses, in three rows of ten. Players threw four flat sticks instead of dice. Over the centuries the game took on religious meaning: its name means "passing", and by the New Kingdom a match stood for the soul\'s journey through the underworld. Tutankhamun was buried with several sets.',
      'No rulebook survives. We play a popular modern reconstruction that follows Timothy Kendall\'s, first published in 1978 and revised since.'
    ],
    facts: [['Board', '30 houses, 3 rows of 10'], ['Pieces', '5 each, spools and cones'], ['Moves', '4 throw sticks, 1 to 5'], ['Goal', 'Bear every piece off the board']],
    build: buildSenetBoard },
  { id: 'mehen', wing: 1, title: 'Mehen', date: 'c. 3100–2300 BCE', rail: 'Mehen',
    eyebrow: 'Egypt · Early Dynastic to Old Kingdom', status: ['recon', 'Rules reconstructed'], game: 'mehen',
    note: 'The ancient rules are lost. This table plays a reconstruction of our own, a guess like every Mehen played today.',
    body: [
      'The Mehen board is a snake coiled around itself, with its head at the center and its tail at the rim. It shares its name with a serpent god who wrapped around the sun god Ra to protect him on his night journey.',
      'Up to six players moved small lion figures and marbles along the coils. The game faded after the Old Kingdom, and no text explains how it worked. Scholars have suggested the pieces raced from the tail toward the snake\'s head; one recent reading has the players guess at hidden marbles to move. Every version played today is a guess.',
      'This table plays a reconstruction of our own. Marbles race from the tail to the head, and a marble that gets home wakes its owner\'s lion, which prowls the coils and eats the other side\'s marbles. The stick throws, the 31 spaces of the body and the lions\' hunt are our choices, not the Egyptians\'.'
    ],
    facts: [['Board', 'Coiled serpent, segmented'], ['Pieces', 'Lions and marbles'], ['Players', 'Up to six'], ['Rules', 'Lost; our own reconstruction']],
    build: buildMehen },
  { id: 'basur', wing: 1, title: 'The Başur Höyük Pieces', short: 'Başur Höyük Pieces', date: 'c. 3000 BCE', rail: 'Başur Höyük',
    eyebrow: 'Southeast Turkey · Early Bronze Age', status: ['lost', 'Game unknown'],
    note: 'On display. No board survives to play on.',
    body: [
      'In 2013, archaeologists excavating a Bronze Age burial mound at Başur Höyük found a set of small carved and painted stones: pyramids, round tokens and little animal figures. At around 5,000 years old, they are often called the oldest gaming pieces yet found.',
      'Nobody knows the game they belonged to. Their different shapes and colors may have marked opposing sides or kept score. They are a reminder that the oldest boards we know are only the ones that happened to survive.'
    ],
    facts: [['Found', '2013, in a burial mound'], ['Pieces', 'Pyramids, tokens, animals'], ['Board', 'None survives']],
    build: buildTokens },
  { id: 'ur', wing: 1, title: 'The Royal Game of Ur', short: 'Royal Game of Ur', date: 'c. 2600–2400 BCE', rail: 'Royal Game of Ur',
    eyebrow: 'Mesopotamia · Sumer', status: ['known', 'Rules survive in writing'], game: 'ur',
    body: [
      'Sir Leonard Woolley found five of these boards while excavating the Royal Cemetery at Ur between 1922 and 1934. The finest are inlaid with shell, red limestone and lapis lazuli. The game, also called Twenty Squares, spread across the ancient Near East, and more than a hundred boards have been found since.',
      'It is the oldest board game whose rules survive in writing. A Babylonian scribe, Itti-Marduk-balāṭu, copied them onto a clay tablet around 177 BCE, and British Museum curator Irving Finkel translated it in the early 1980s. The game outlived its empires: Jewish families in Kochi, India, played a descendant until the 1950s.',
      'We play Finkel\'s widely used reconstruction.'
    ],
    facts: [['Board', '20 squares, 5 rosettes'], ['Pieces', '7 each'], ['Moves', '4 four-sided dice, 0 to 4'], ['Goal', 'Race every piece home']],
    build: buildUrBoard },
  { id: 'dice', wing: 1, title: 'The First Dice', short: 'The First Dice', date: 'c. 2800–1900 BCE', rail: 'The First Dice',
    eyebrow: 'Iran and the Indus Valley', status: ['known', 'Still rolled today'], game: 'hazard',
    note: 'The dice are new, made in the old manner. No rules survive for the Bronze Age games, so this table plays Hazard, the medieval dice game Chaucer knew, as it was written down in the 1700s.',
    body: [
      'Cubic dice are nearly as old as board games. Possibly the oldest yet found come from the Burnt City, Shahr-e Sukhteh in eastern Iran, buried with a set for a race game that has been dated to between 2800 and 2500 BCE.',
      'Graves at Mohenjo-daro in the Indus Valley held terracotta dice from 2500 to 1900 BCE. Most were numbered one opposite two, three opposite four and five opposite six, but on at least one the opposite faces add up to seven, as they do on dice today. Players elsewhere threw other things: Senet\'s sticks and Ur\'s four-sided pyramids are on the tables in this wing.',
      'The table here plays Hazard, a two-dice game named in Chaucer\'s Canterbury Tales in the 14th century. Its rules were set down in Hoyle\'s Games by 1790, and a simplified form of it became American craps.'
    ],
    facts: [['Oldest', 'Burnt City, Iran, c. 2800–2500 BCE'], ['Indus', 'Mohenjo-daro, 2500–1900 BCE'], ['Faces', 'Mostly 1–2, 3–4, 5–6 opposite; at least one adds to seven']],
    build: buildDice },
  { id: 'hounds', wing: 1, title: 'Hounds and Jackals', date: 'c. 2000 BCE', rail: 'Hounds and Jackals',
    eyebrow: 'Egypt · Middle Kingdom', status: ['recon', 'Modern reconstruction'], game: 'hounds',
    note: 'The ancient rules are lost. This table plays a modern reconstruction: Howard Carter\'s, of 1912.',
    body: [
      'Howard Carter, later famous for Tutankhamun\'s tomb, found a complete set of this game in a Theban tomb in 1910. It is now at the Metropolitan Museum of Art in New York. Ten slender pins fit its holes: five topped with hound heads and five with jackals.',
      'The board has 58 holes in two tracks, which is why archaeologists also call it 58 Holes. Boards like it turn up from Egypt to Mesopotamia, Anatolia and the Levant. The larger hole near the top looks like the finish, but the rules themselves are lost.',
      'The table plays a modern reconstruction, not the ancient rules. It follows the route Carter himself proposed in 1912, which most scholars still think the likeliest: each side races up its own track to the goal, the lines joining holes 6 and 20, and 8 and 10, send a pin back, and the holes marked "good" give another throw. The stick dice are our choice.'
    ],
    facts: [['Board', '58 holes, palm tree inlay'], ['Pieces', '5 hounds, 5 jackals'], ['Spread', 'Egypt to Anatolia'], ['Rules', 'Lost; modern reconstruction (Carter, 1912)']],
    build: buildHounds },

  { id: 'wing2', wing: 2, title: 'Strategy Takes the Table', short: 'Wing II', date: 'c. 500 BCE – 1000 CE', rail: 'Wing II',
    eyebrow: 'Wing II · Librarium Archives', status: null, begin: 'go',
    body: [
      'The games in the first wing were races, and the dice or sticks had the final word. Here the luck drains away. These are games of position, where you win by surrounding, trapping or outthinking the person across from you.',
      'Ten tables are open: Go on a small board; the Roman games Ludus latrunculorum and Duodecim scripta, both modern reconstructions; Patolli from Mesoamerica, also reconstructed; Liubo from Han China, in a reconstruction of our own; Nine Men\'s Morris; the mancala game Oware; Alquerque; and two games of the tafl family, the Irish Brandubh and the Norse Hnefatafl. Petteia is on display. The Scribe is waiting at each table.'
    ],
    facts: [['Tables', 'Go, Latrunculi, Duodecim scripta, Patolli, Liubo, Morris, Oware, Alquerque, Brandubh, Hnefatafl'], ['Display', 'Petteia']],
  },
  { id: 'petteia', wing: 2, title: 'Petteia', date: 'by 443 BCE', rail: 'Petteia',
    eyebrow: 'Classical Greece', status: ['recon', 'Rules mostly lost'],
    note: 'On display. The 8 × 8 slab is our guess: no petteia board has been securely identified.',
    body: [
      'Petteia, "pebbles", was the board game of classical Greece. The comic poet Cratinus mentions it in 443 or 442 BCE, and Plato and Aristotle both use it to make a point. The board, Julius Pollux wrote much later, was called the polis, the city, and the pieces were called dogs.',
      'Each player had pieces of one colour, and a piece was captured by enclosing it between two enemies, so the art was never to leave a piece alone. Beyond that, the size of the board, the opening position and most of the rules are lost. The Roman game of soldiers, further down this wing, may descend from it.'
    ],
    facts: [['Board', 'The polis, or city'], ['Capture', 'Enclose a piece between two'], ['Rules', 'Mostly lost']],
    build: buildPetteia },
  { id: 'liubo', wing: 2, title: 'Liubo', date: 'by the 4th century BCE', rail: 'Liubo',
    eyebrow: 'China · Warring States to Han', status: ['recon', 'Rules reconstructed'], game: 'liubo',
    note: 'The rules are lost. This table plays a reconstruction of our own, a guess like every Liubo played today. The board, pieces and sticks are new, after the Mawangdui set.',
    body: [
      'Liubo, "six sticks", was the great board game of Han dynasty China, played by emperors and buried with nobles. The oldest boards come from a 4th-century BCE tomb at Pingshan in Hebei, and a complete set in a lacquer box was found in 1973 in a 2nd-century BCE tomb at Mawangdui.',
      'Each player had six pieces, moved by throws of six sticks, and a piece that reached a certain place was stood on end and became an "owl". The board\'s T, L and V marks also appear on bronze mirrors of the time. After the Han the game faded, perhaps losing out to weiqi, and by the 14th century no one knew how to play it. More than a thousand bamboo slips with its rules from the tomb of the Marquis of Haihun, opened in 2015, were reported in 2019; until they are fully read, every modern version is a reconstruction.',
      'This table plays one of our own. A Jin-dynasty Book of Ancient Bo, quoted by a later writer, says two fish were placed in the water at the board\'s centre, that catching them won tokens, and that six tokens won the game; Lien-sheng Yang\'s reconstruction of 1947 has pieces kill one another. Here pieces run a ring of the board\'s marks, a piece that comes round is stood up as an owl, and owls fish at the water\'s edge. The ring and the rest are our guesses.'
    ],
    facts: [['Pieces', 'Six a side'], ['Moves', 'Six throwing sticks'], ['Rules', 'Lost; our own reconstruction']],
    build: buildLiubo },
  { id: 'go', wing: 2, title: 'Weiqi (Go)', date: 'by the 4th century BCE', rail: 'Weiqi (Go)',
    eyebrow: 'China · Zhou dynasty to Han', status: ['known', 'Still played today'],
    game: 'go',
    body: [
      'Weiqi, known in the West by its Japanese name Go, is the oldest board game still played in much the same form. The Zuo Zhuan, a history compiled around the 4th century BCE, mentions it in a story set in 548 BCE, and both Confucius\'s Analects and the book of Mencius refer to it. Legend credits the sage-emperor Yao with inventing it to teach his son discipline.',
      'The oldest complete board, carved in stone during the Eastern Han dynasty (25–220 CE) and found in Hebei province in 1954, has a 17 × 17 grid like this one. The 19 × 19 board was standard by the Tang dynasty. Go reached Korea and Japan by the 7th century, and it became one of the four arts expected of a cultivated scholar, alongside calligraphy, painting and the zither-like guqin.',
      'At this table you play on the 9 × 9 board used today for quick games and teaching, with modern Chinese scoring. The Scribe plays Go differently from the other games: before each move it plays thousands of quick random games from the position and picks the move that wins most often.'
    ],
    facts: [['Board', '17 × 17 on display; 9 × 9 at the table'], ['Pieces', 'Black and white stones'], ['Goal', 'Surround more territory']],
    build: buildGo },
  { id: 'latrunculi', wing: 2, title: 'Ludus Latrunculorum', date: 'by the 1st century BCE', rail: 'Latrunculi',
    eyebrow: 'Rome · Late Republic to Empire', status: ['recon', 'Modern reconstruction'], game: 'latrunculi',
    note: 'The full Roman rules are lost. This table plays a modern reconstruction: the "Piso" rules of the Locus Ludi project.',
    body: [
      'The "game of soldiers", or of brigands, was Rome\'s war game. The scholar Varro mentions it in the 1st century BCE, Ovid alludes to it, and a 1st-century CE poem, the Laus Pisonis, praises a player commanding an army of glass pieces.',
      'Boards scratched into stone turn up wherever the legions went. Sixteen have been found at the fort of Vindolanda on Hadrian\'s Wall alone, and sizes vary from 7 × 8 to 9 × 10 squares. A piece seems to have been captured by trapping it between two enemies, but how pieces moved is still debated, and every modern version is a reconstruction.',
      'The table plays one such modern reconstruction, not a rulebook from Rome: the "Piso" rules of Locus Ludi, a research project on ancient games at the University of Fribourg. Counters are placed one at a time on the empty board, as the Laus Pisonis suggests, then step one square at a time, and a counter trapped between two enemies is taken.'
    ],
    facts: [['Board', '7 × 8 to 9 × 10 (8 × 8 here)'], ['Pieces', 'Glass counters, 20 a side here'], ['Capture', 'Trap between two'], ['Rules', 'Lost; modern reconstruction (Locus Ludi)']],
    build: buildLatrunculi },
  { id: 'xii', wing: 2, title: 'Ludus Duodecim Scriptorum', short: 'Duodecim Scripta (Twelve Lines)', date: '1st century BCE onward', rail: 'Twelve Lines',
    eyebrow: 'Roman Empire', status: ['recon', 'Modern reconstruction'], game: 'xii',
    note: 'No Roman account of the rules survives. This table plays a modern reconstruction, after the basics worked out by Roland Austin and H. J. R. Murray, in the version the J. Paul Getty Museum gives.',
    body: [
      'The game of twelve lines, ludus duodecim scriptorum, was played on boards of three rows of twelve, each row split in half. Ovid mentions it in his Art of Love, early in the 1st century CE, and boards survive across the Empire from Egypt to Britain, many from army camps.',
      'Many boards spell out six six-letter words instead of plain marks. The one on this table reads LEVATE DALOCV, LVDERE NESCIS, IDIOTA RECEDE: "Get up, make way! You don\'t know how to play: fool, go away!"',
      'Fifteen pieces a side and three dice raced around the board. The game is the ancestor of tabula, and so of backgammon, but how it was played was never written down.'
    ],
    facts: [['Board', 'Three rows of twelve'], ['Pieces', '15 each, three dice'], ['Mentioned', 'Ovid, Art of Love'], ['Descendant', 'Tabula, then backgammon']],
    build: buildXii },
  { id: 'patolli', wing: 2, title: 'Patolli', date: 'by c. 300 CE', rail: 'Patolli',
    eyebrow: 'Mesoamerica', status: ['recon', 'Modern reconstruction'], game: 'patolli',
    note: 'Only parts of the rules were written down. This table plays a modern reconstruction.',
    body: [
      'Patolli was played across Mesoamerica for more than a thousand years: by the Maya from around 300 CE, and later by the Toltecs and the Aztecs. Its track of 52 houses ran in an X across a reed mat, and each player raced six markers by throwing black beans marked on one side.',
      'It was a gambler\'s game. Players staked blankets, precious stones, gold and food, and sometimes their homes or their freedom. The Dominican friar Diego Durán, writing in the 16th century, described players who carried the mat under an arm the way gamblers of his day carried cards. Moctezuma liked to watch his nobles play; the Spanish suppressed the game.',
      'Durán and others recorded the mat, the beans, the markers and the stakes, but not a full set of rules. The table plays a modern reconstruction built on those accounts, the version most often given today: a 1 to enter, captures only in the centre, a treasure paid on the dark houses and another throw on the red tips. The mat, beans and stones are new.'
    ],
    facts: [['Track', '52 houses in an X'], ['Moves', 'Five beans, marked on one side'], ['Markers', 'Six a side'], ['Rules', 'Partly recorded; modern reconstruction']],
    build: buildPatolli },
  { id: 'morris', wing: 2, title: "Nine Men's Morris", date: 'Roman era onward', rail: "Nine Men's Morris",
    eyebrow: 'The Roman world to medieval Europe', status: ['known', 'Rules survive in tradition'], game: 'morris',
    body: [
      'Boards for Nine Men\'s Morris and its smaller cousin, Three Men\'s Morris, are cut into stone across the Roman world. Carvings at the temple of Kurna in Egypt are often dated to about 1400 BCE, but boards scratched into old buildings are notoriously hard to date and may be far younger.',
      'Under names like merels, mill and Mühle, the game became a European favorite. Alfonso X of Castile pictured it in his Book of Games in the 1280s, monks carved boards into the cloister benches of English cathedrals, villagers cut them into the turf of village greens, and Shakespeare mentions a flooded morris board in A Midsummer Night\'s Dream.'
    ],
    facts: [['Board', '24 points on three squares'], ['Pieces', '9 each'], ['Mill', 'Three in a row takes a piece'], ['Win', 'Leave the Scribe two pieces or no moves']],
    build: buildMorrisBoard },
  { id: 'oware', wing: 2, title: 'Mancala (Oware)', date: 'c. 6th–7th century CE', rail: 'Oware',
    eyebrow: 'Africa · Aksum to the Akan', status: ['known', 'Rules survive in tradition'], game: 'oware',
    body: [
      'Mancala is a family of hundreds of games played by sowing seeds around rows of pits. The oldest securely dated evidence comes from the Kingdom of Aksum, in today\'s Ethiopia and Eritrea, where rows of pits were cut into rock and shaped in pottery in the 6th and 7th centuries CE. Hollows in far older stone slabs in Jordan may be boards too, but that is debated.',
      'The name comes from the Arabic naqala, "to move". Traders carried the game across the Islamic world and the Indian Ocean, and enslaved West Africans carried it to the Caribbean and the Americas. Our table plays Oware, the game of the Akan peoples of Ghana and Côte d\'Ivoire, with two rows of six pits and 48 seeds.'
    ],
    facts: [['Board', '2 rows of 6 pits'], ['Pieces', '48 seeds'], ['Capture', 'Make 2 or 3 in a Scribe pit'], ['Win', 'Capture 25 seeds']],
    build: buildOwareBoard },
  { id: 'alquerque', wing: 2, title: 'Alquerque', date: 'by the 10th century CE', rail: 'Alquerque',
    eyebrow: 'The Islamic world and Spain', status: ['recon', 'Rules reconstructed'], game: 'alquerque',
    body: [
      'Alquerque, from the Arabic al-qirkat, is first named late in the 10th century, in Abu al-Faraj al-Isfahani\'s Book of Songs, which does not bother to give the rules: everyone knew them. The game crossed into Spain, and in 1283 Alfonso X of Castile had it described in his Book of Games.',
      'Its board of lines and diagonals, with twelve pieces a side that capture by jumping, made it the parent of draughts, which moved the idea onto a chessboard, and of the Malagasy game fanorona. Alfonso\'s book leaves gaps, so the rules played here are R. C. Bell\'s widely used reconstruction.'
    ],
    facts: [['Board', '5 × 5 points, with diagonals'], ['Pieces', '12 a side'], ['Descendants', 'Draughts, fanorona']],
    build: buildAlquerque },
  { id: 'brandubh', wing: 2, title: 'Brandubh', date: 'c. 900–1000 CE', rail: 'Brandubh',
    eyebrow: 'Ireland · Early Middle Ages', status: ['recon', 'Rules reconstructed'], game: 'brandubh',
    body: [
      'Brandubh, usually translated "black raven", was the Irish member of the tafl family: Norse and Celtic games in which a king tries to escape while a larger army closes in. Irish poems describe it played with five pieces against eight, one of the five being a chief.',
      'The most famous board was found in 1932 at the Ballinderry crannog in County Westmeath, a lake dwelling lived in from the late 9th to the 11th century. It is carved from yew, has 49 peg holes and carved heads for handles, and may have been made in Viking Dublin. No rules survive. Ours follow modern reconstructions built from the poems, the 7 × 7 boards and Linnaeus\'s 1732 notes on the related Sámi game tablut.',
      'Librarium\'s own Calendra comes from the same Celtic world.'
    ],
    facts: [['Board', '7 × 7, a throne and four corners'], ['Pieces', 'King and 4 defenders vs 8'], ['You play', 'The king\'s side'], ['Win', 'Bring the king to a corner']],
    build: buildBrandubhBoard },
  { id: 'hnefatafl', wing: 2, title: 'Hnefatafl', date: 'c. 400 – 1200 CE', rail: 'Hnefatafl',
    eyebrow: 'Scandinavia · the Viking Age', status: ['recon', 'Rules reconstructed'], game: 'hnefatafl',
    body: [
      'Tafl means "table", and for a long time that was all the game needed to be called. When chess and other board games reached the north, it became hnefatafl, the king\'s table, to tell it apart from skáktafl, chess. Its pieces turn up across the Viking world: 24 walrus-ivory men and a whalebone king in a 10th-century grave at Baldursheimur in Iceland, bone pieces at Birka in Sweden, and part of an 11 × 11 board from the early 12th century at Trondheim in Norway.',
      'The sagas mention the game often, but they were written down long after the Viking Age, and nobody recorded its rules before chess pushed it aside. What you play here is a modern reconstruction: the Copenhagen rules, worked out in 2012 by Aage Nielsen, Adam Bartley and Tim Millar from the Fetlar rules of 2007. We leave out two of their finer points, the shieldwall capture and the exit fort, and call a very long game a draw.'
    ],
    facts: [['Board', '11 × 11, a throne and four corners'], ['Pieces', 'King and 12 defenders vs 24'], ['You play', 'The king\'s side'], ['Rules', 'Copenhagen (2012), simplified']],
    build: buildHnefatafl },
  { id: 'wing3', wing: 3, title: 'Kings, Cards and Courts', short: 'Wing III', date: 'c. 480 – 1450 CE', rail: 'Wing III',
    eyebrow: 'Wing III · Librarium Archives', status: null, begin: 'tables',
    body: [
      'Board games became courtly pastimes. In this wing chess travels from India through Persia to the far North, the dice games of Rome and Persia settle into tables, and paper cards arrive from the East and change how Europe plays.',
      'All twelve tables are open: Tables, the family of games that became backgammon; Chaturanga, in a modern reconstruction; Shatranj, the chess of the caliphs\' courts; Xiangqi, the chess of China; Chaturaji, chess for four with dice; Rithmomachia, the scholars\' battle of numbers, also reconstructed; medieval chess on the Lewis chessmen; Courier chess, on twelve files; Four Seasons chess, from Alfonso X\'s Book of Games; Piquet, at the playing cards; Karnöffel, the oldest card game whose rules we can piece together; and a game of tarocchi, the card game that tarot was made for.'
    ],
    facts: [['Tables', 'Tables, Chaturanga, Shatranj, Xiangqi, Chaturaji, Rithmomachia, medieval chess, Courier chess, Four Seasons chess, Piquet, Karnöffel, Tarocchi']],
  },
  { id: 'tables', wing: 3, title: 'Tables', short: 'Tables (Backgammon)', date: 'c. 480 CE onward', rail: 'Tables',
    eyebrow: 'Rome, Persia and medieval Europe', status: ['known', 'Rules survive in modern backgammon'], game: 'tables',
    body: [
      'Tables is the family of games that backgammon belongs to. The Byzantine poet Agathias recorded a disastrous throw by the emperor Zeno, who reigned from 474 to 491, in a game of tabula: 24 points, 15 pieces a side and three dice. It descended from the Roman game of twelve lines. In Persia a close relative, nard, appears between the 3rd and 6th centuries, and one legend credits it to a vizier of Khosrow I.',
      'Medieval Europe played tables everywhere. Louis IX banned it from his court in 1254, Alfonso X\'s Book of Games of 1283 describes several versions, and the name backgammon first appears in English in 1647. The doubling cube is a 1920s addition from New York.',
      'We play modern backgammon, without the cube.'
    ],
    facts: [['Board', '24 points in four quarters'], ['Pieces', '15 each'], ['Moves', 'Two dice, doubles count twice'], ['Goal', 'Bear all fifteen off']],
    build: buildTablesBoard },
  { id: 'chaturanga', wing: 3, title: 'Chaturanga', date: 'by c. 600 CE', rail: 'Chaturanga',
    eyebrow: 'India · Gupta period', status: ['recon', 'Modern reconstruction'], game: 'chaturanga',
    note: 'No rules survive from chaturanga\'s own time. This table plays a modern reconstruction, after H. J. R. Murray: shatranj\'s rules with the Sanskrit pieces, the elephant leaping two squares diagonally.',
    body: [
      'Chaturanga means "four limbs", the four arms of an ancient Indian army: elephants, chariots, cavalry and infantry. It is the oldest known ancestor of chess. The earliest clear references come from north India in the 6th century CE, and the name itself appears in Banabhatta\'s Harsha Charita, written around 625.',
      'It was played on the ashtapada, an uncheckered 8 × 8 board whose marked squares may come from an older race game. The raja, the ratha (chariot) and the ashva (horse) moved like today\'s king, rook and knight, and the mantri stepped one square diagonally. How the gaja, the elephant, moved is still uncertain.'
    ],
    facts: [['Board', '8 × 8 ashtapada'], ['Pieces', 'Raja, mantri, gaja, ashva, ratha, padati'], ['Goal', 'Checkmate, or leave the king bare']],
    build: buildChaturanga },
  { id: 'shatranj', wing: 3, title: 'Shatranj', date: 'c. 600–1200 CE', rail: 'Shatranj',
    eyebrow: 'Persia and the Islamic world', status: ['known', 'Rules survive in writing'], game: 'shatranj',
    body: [
      'Chaturanga reached Sasanian Persia as chatrang, and after the Islamic conquest it became shatranj, the chess of the caliphs\' courts. Masters such as al-Adli and as-Suli wrote about openings and endgames in the 9th and 10th centuries, ranked players into classes, and composed mansubat: chess problems built from chains of checks.',
      'The pieces were slower than ours. The firzan, ancestor of the queen, stepped a single square diagonally, and the alfil, ancestor of the bishop, hopped two. Through Muslim Spain and Sicily the game reached Europe in the 10th century, where, one explanation goes, the elephant\'s tusks were read as a bishop\'s mitre.'
    ],
    facts: [['Board', '8 × 8, unchequered'], ['Firzan', 'One square diagonally'], ['Alfil', 'Jumps two diagonally'], ['Win', 'Checkmate, stalemate or a bare king']],
    build: buildShatranjBoard },
  { id: 'xiangqi', wing: 3, title: 'Xiangqi', short: 'Xiangqi (Chinese Chess)', date: 'c. 800 CE', rail: 'Xiangqi',
    eyebrow: 'China · Tang to Song', status: ['known', 'Still played today'], game: 'xiangqi',
    body: [
      'Xiangqi, the "elephant game" or Chinese chess, is still played by millions. The earliest description of its rules is in a Tang dynasty story collection, the Xuanguai lu of Niu Sengru (779–847), and by the Southern Song dynasty (1127–1279) the game was the same as it is today.',
      'Most historians think it grew, like shatranj, from the Indian chaturanga; some Chinese historians argue that it began in China and spread west. Its pieces are discs that stand on the points, not in the squares. A river divides the board, elephants may not cross it, the general never leaves his palace, and the cannon, which leaps to capture, has no counterpart in chess.'
    ],
    facts: [['Board', '9 × 10 points, split by a river'], ['Pieces', '16 a side'], ['Win', 'Checkmate, or leave the other side no move']],
    build: buildXiangqi },
  { id: 'chaturaji', wing: 3, title: 'Chaturaji', short: 'Chaturaji (Chess for Four)', date: 'described c. 1030 CE', rail: 'Chaturaji',
    eyebrow: 'India · recorded by al-Biruni', status: ['recon', 'Partly reconstructed'], game: 'chaturaji',
    body: [
      'Chaturaji, "four kings", was chess for four players, played with dice. The scholar al-Biruni, who came to India with the armies of Mahmud of Ghazni, described it in his book on India of about 1030: four small armies in the corners of one board, a throw of the dice deciding which kind of piece may move, and stakes paid for every piece taken.',
      'The Bengali scholar Raghunandana described it again around 1500, and a version without dice was still played in parts of India in the 19th century. Hiram Cox in 1801 and Duncan Forbes in 1860 argued that it was older than two-handed chaturanga and the true ancestor of chess. Chess historians since H. J. R. Murray have rejected that idea.',
      'We play al-Biruni\'s game as Murray read it, each army for itself, with ordinary cubic dice. Accounts differ on the dice (Murray thought the first were long four-sided ones), on whether opposite players were partners, and on the rule of the throne, so the table leaves those out.'
    ],
    facts: [['Board', '8 × 8, four armies of eight'], ['Dice', '1 or 5 king or pawn · 2 boat · 3 horse · 4 or 6 elephant'], ['Scores', 'King 5, elephant 4, horse 3, boat 2, pawn 1'], ['Goal', 'Take all three kings']],
    build: buildChaturaji },
  { id: 'rithmo', wing: 3, title: 'Rithmomachia', short: 'Rithmomachia (The Philosophers\' Game)', date: 'c. 1030 CE', rail: 'Rithmomachia',
    eyebrow: 'Southern Germany · monastery schools', status: ['recon', 'Modern reconstruction'], game: 'rithmo',
    note: 'Its rules were never standardised. This table plays a modern reconstruction: Claude de Boissière\'s array and moves of 1556, with the four classic captures.',
    body: [
      'Rithmomachia, "the battle of numbers", was a game for scholars. The first written evidence dates from around 1030, when a monk named Asilo, probably the later Bishop Adalbero of Würzburg, devised it to illustrate the number theory of Boethius\' De institutione arithmetica, the standard arithmetic textbook of the day.',
      'It spread through the schools and monasteries of southern Germany and France. Roger Bacon recommended it to his students, and Thomas More let the citizens of his Utopia play it. Printed books on it appeared in the 16th century, but the rules were never settled, and it faded in the 17th century along with Boethian arithmetic.',
      'Every piece carries a number drawn from Boethius\' ratios. The Evens and the Odds each field rounds, triangles, squares and a pyramid whose value is the sum of a stack of square numbers.'
    ],
    facts: [['Board', '8 × 16'], ['Pieces', '24 a side, each with a number'], ['First record', 'c. 1030, Asilo of Würzburg'], ['Rules', 'Never standardised']],
    build: buildRithmo },
  { id: 'lewis', wing: 3, title: 'The Lewis Chessmen', short: 'Lewis Chessmen', date: 'c. 1150–1200 CE', rail: 'Lewis Chessmen',
    eyebrow: 'Norway and the Hebrides · 12th century', status: ['recon', 'Modern reconstruction'], game: 'lewischess',
    note: 'The figures are our own simplified carvings, not copies. The table plays a modern reconstruction of chess as Europe played it around 1200, after H. J. R. Murray: shatranj\'s moves under European names.',
    body: [
      'Around 1831 a hoard of more than ninety game pieces came to light on the Isle of Lewis in the Outer Hebrides. Most are carved from walrus ivory and a few from whale teeth, probably in Trondheim, Norway, in the later 12th century. The British Museum holds 82 of them and National Museums Scotland 11.',
      'They show chess as medieval Europe played it: kings and queens on thrones, bishops in mitres, knights on ponies, and warders standing in for rooks. Four warders bite the tops of their shields like the berserkers of the Norse sagas. The hoard also held fourteen tablemen, mostly plain discs, for playing tables, and a buckle, perhaps from the bag that carried them.'
    ],
    facts: [['Found', 'Isle of Lewis, about 1831'], ['Material', 'Walrus ivory, whale tooth'], ['Pieces', '79 chessmen, 14 tables discs'], ['Held', 'British Museum, National Museums Scotland']],
    build: buildLewis },
  { id: 'courier', wing: 3, title: 'Courier Chess', short: 'Courier Chess', date: 'by 1202 CE', rail: 'Courier Chess',
    eyebrow: 'Germany · from Wigalois to Ströbeck', status: ['known', 'Rules in print, 1616'], game: 'courier',
    body: [
      'Courier chess is a German chess on a board of twelve files. The poet Wirnt von Gravenberg mentioned it in his romance Wigalois, written around 1202–1205, and expected his readers to know it. Its namesake, the courier, ran any distance diagonally, centuries before the bishop could; after about 1475 that power passed to the bishop of ordinary chess.',
      'Beside the king stand a sage who moves like a king without being one, and a schleich, a fool or jester, who steps one square straight. The old queen and bishop keep their short medieval moves. In the early 1500s Lucas van Leyden painted a woman who seems to be beating a man at courier chess.',
      'In 1616 Gustavus Selenus described the game in detail as one of three forms of chess played in the village of Ströbeck, where it lasted into the 1800s.'
    ],
    facts: [['Board', '12 × 8'], ['New pieces', 'Courier, sage, schleich'], ['First mention', 'Wigalois, c. 1202–1205'], ['Rules', 'Selenus, 1616']],
    build: buildCourier },
  { id: 'fourseasons', wing: 3, title: 'Four Seasons Chess', short: 'Four Seasons Chess', date: '1283 CE', rail: 'Four Seasons',
    eyebrow: 'Castile · Alfonso X\'s Book of Games', status: ['recon', 'Partly reconstructed'], game: 'fourseasons',
    body: [
      'In 1283 King Alfonso X of Castile finished his Libro de los juegos, the Book of Games: an illustrated manuscript of chess problems, dice games and table games. Among them is a chess for four players, the acedrex de los quatro tiempos, the chess of the four seasons.',
      'Each army is a season, a colour, an element and one of the four humours of the body: green for spring, air and blood; red for summer, fire and choler; black for autumn, earth and melancholy; white for winter, water and phlegm. The armies start in the four corners, and play goes round the board as the seasons turn, beginning with spring.',
      'Alfonso\'s text leaves gaps, so the table follows the reading of H. J. R. Murray and Hans Bodlaender: an alfil that leaps two squares, and a mated army that passes to the player who mated it. The book allows dice; we play without, and the diagonals drawn across the centre are only decoration.'
    ],
    facts: [['Board', '8 × 8, an army in each corner'], ['Armies', 'King, rook, knight, alfil, four pawns'], ['Seasons', 'Spring, summer, autumn, winter'], ['Goal', 'Be the last army left']],
    build: buildFourSeasons },
  { id: 'cards', wing: 3, title: 'Playing Cards', date: 'c. 900–1400 CE', rail: 'Playing Cards',
    eyebrow: 'China, Mamluk Egypt and Europe', status: ['lost', 'Earliest games lost'], game: 'piquet',
    note: 'These cards are new designs in the old styles. The first card games are lost, so this table plays Piquet, recorded by 1535 and one of the oldest card games still played.',
    body: [
      'Cards began in China, and a later writer dated them to the Tang dynasty. The earliest certain record is from 969, when an emperor of the Liao dynasty played cards on New Year\'s Eve. They travelled west through Persia to Mamluk Egypt, where packs of four suits showed no human figures: rank was marked with ornament and inscriptions. A Mamluk pack identified in Istanbul\'s Topkapı Palace in the 1930s has suits of coins, cups, swords and sticks.',
      'Cards reached Europe around the 1370s. A Catalan rhyming dictionary names them in 1371, Florence banned a new game called naibbe in 1376, and in 1377 a Dominican friar in Basel described a pack of 52 with kings and marshals. Coins, cups, swords and batons survive today in Italian and Spanish packs.',
      'Piquet, the game at this table, is a two-handed game for a 32-card pack. Rabelais named it in 1535; by the 1650s it was played much as it is now, and Cavendish set its rules down in 1882. Its terms (pique, repique, capot, carte blanche) are French.'
    ],
    facts: [['China', 'Recorded by 969 CE'], ['Egypt', 'Mamluk packs, 15th century'], ['Europe', 'From the 1370s'], ['Suits', 'Coins, cups, swords, batons']],
    build: buildCards },
  { id: 'karnoffel', wing: 3, title: 'Karnöffel', date: '1426 CE', rail: 'Karnöffel',
    eyebrow: 'Southern Germany · The oldest card game with rules', status: ['recon', 'Rules partly reconstructed'], game: 'karnoffel',
    note: 'No full account survives from the 1400s. The table follows the Swiss Kaiserspiel and the old descriptions, and every deal is worth a point.',
    body: [
      'Karnöffel is the oldest European card game whose rules can be pieced together. It first appears in 1426, in an ordinance of Nördlingen in Bavaria listing the games allowed at the town\'s annual fair, and a poem by Meissner from around 1450 praises it.',
      'Its cards turn the order of the world upside down. In the chosen suit a lowly Unter, the Karnöffel, beats everything, and the Devil, the Pope and the Emperor come next, above every king. A sermon of 1496 attacked the game for it, and a satire of 1546 set the Pope and the Devil arguing over their places in the pack.',
      'It was played in Switzerland by about 1500 and spread north to Berlin and Lübeck. Its descendants include the Swiss Kaiserspiel, found again in the 1970s, Bräus on Gotland and Brús in Iceland. Partners were free to talk and signal, so at this table you see your partner\'s cards.'
    ],
    facts: [['First record', 'Nördlingen, 1426'], ['Pack', '48 German-suited cards, no aces'], ['Top card', 'The chosen suit\'s Unter'], ['Win', 'Three tricks of five']],
    build: buildKarnoffel },
  { id: 'tarot', wing: 3, title: 'Tarot (Tarocchi)', date: 'c. 1440 CE', rail: 'Tarot',
    eyebrow: 'Northern Italy · 15th century', status: ['known', 'Still played as a card game'], game: 'tarocchi',
    note: 'The trumps on the easel are new paintings in the style of the gilded Milan decks. At the table you can play a simplified game of tarocchi for two: the first rules were never written down.',
    body: [
      'Tarot began as a card game, not a way of telling fortunes. Around 1440 Italian courts added a fifth suit of picture cards, called trionfi or triumphs, that beat the ordinary suits as trumps. A Ferrara account book of 1442 records painted packs of trionfi, and the gilded decks made for the Visconti and Sforza dukes of Milan in the 1440s and 1450s are the oldest that survive.',
      'The game spread to France and Switzerland, where it is still played. Reading the cards came centuries later: Etteilla published a way of reading ordinary cards in 1770 and turned to the tarot in 1783, Antoine Court de Gébelin claimed an ancient Egyptian origin in 1781, and the Rider-Waite deck followed in 1909.'
    ],
    facts: [['Pack', 'Four suits, 21 trumps and the Fool'], ['Played', 'Trick-taking games'], ['Fortune-telling', 'From about 1770']],
    build: buildTarot },
  { id: 'wing4', wing: 4, title: 'Printed Boards and Parlour Tables', short: 'Wing IV', date: 'c. 1300 – 1900 CE', rail: 'Wing IV',
    eyebrow: 'Wing IV · Librarium Archives', status: null, begin: 'foxgeese',
    body: [
      'Printing changed how people played. Rules were set down in books, boards were sold as printed sheets, and court games became family games at the kitchen table. This wing follows chess\'s new queen and the rise of draughts, and games that travelled from India and China into parlours around the world.',
      'Thirty-eight tables are open: Fox and Geese, where you play the fox; modern chess, at the New Queen; Draughts; Primero, the ancestor of poker; International draughts on its board of a hundred squares; Pachisi; the Game of the Goose; Vingt-et-un; Ombre, at its three-cornered table; Cribbage; Faro, against the bank; Peg Solitaire, a puzzle for one; Dominoes; Scopa; Briscola; Tablut; Pope Joan, on its board of eight compartments; Whist, with a Scribe as your partner; Nain Jaune, the yellow dwarf; Lotto, the ancestor of bingo; Patience, played alone; Cassino; Roulette, on the wheel of Homburg or of Paris; the Game of Hope, whose cards became a fortune-teller\'s; Durak, where only the fool loses; Craps, the child of Hazard; Skat; Bell and Hammer, with its auction of five cards; Crown and Anchor; Old Maid; Asalto, where two officers hold a fortress; Écarté; Snakes and Ladders; Bézique; Baccarat, at chemin de fer; Hare and Hounds, the French officers\' game; Ludo; and Mahjong, with three Scribes.'
    ],
    facts: [['Tables', 'Fox and Geese, Chess, Draughts, Primero, International draughts, Pachisi, the Goose, Vingt-et-un, Ombre, Cribbage, Faro, Peg Solitaire, Dominoes, Scopa, Briscola, Tablut, Pope Joan, Whist, Nain Jaune, Lotto, Patience, Cassino, Roulette, the Game of Hope, Durak, Craps, Skat, Bell and Hammer, Crown and Anchor, Old Maid, Asalto, Écarté, Snakes and Ladders, Bézique, Baccarat, Hare and Hounds, Ludo, Mahjong']],
  },
  { id: 'foxgeese', wing: 4, title: 'Fox and Geese', date: 'by c. 1300 CE', rail: 'Fox and Geese',
    eyebrow: 'Northern Europe · Middle Ages', status: ['known', 'Rules survive in tradition'], game: 'foxgeese',
    body: [
      'Fox and Geese is a hunt: one fox against a whole flock. Its likely ancestor is halatafl, the "tail board" game named in the Icelandic Grettis saga, which was written down in the 14th century. It is a cousin of the tafl games in Wing II.',
      'The household accounts of Edward IV of England, who reigned from 1461 to 1483, record silver-gilt pieces for the game: two foxes and 26 hounds, enough for two sets. Boards scratched into cloister benches show that monks played it too, and Queen Victoria is said to have enjoyed it.',
      'Rules varied from place to place. We play a common English form, with one house rule added so that every game ends.'
    ],
    facts: [['Board', '33 points on a cross'], ['Pieces', '1 fox, 13 geese'], ['You play', 'The fox'], ['Win', 'Thin the flock, or slip away']],
    build: buildFoxGeeseBoard },
  { id: 'newqueen', wing: 4, title: 'The New Queen', date: 'c. 1475 CE', rail: 'The New Queen',
    eyebrow: 'Valencia · late 15th century', status: ['known', 'Rules survive in writing'], game: 'chess',
    note: 'Play modern chess here, then shatranj in Wing III to feel how slow the old queen was.',
    body: [
      'For six centuries the piece beside the king was the firzan, a counsellor who stepped a single square diagonally. Then, in late 15th-century Spain, she became the strongest piece on the board, free to sweep any distance in any direction. The bishop gained its long diagonal move at the same time.',
      'The earliest record of the new rules is Scachs d\'amor, a Catalan poem written in Valencia around 1475 by Francí de Castellví, Narcís Vinyoles and Bernat Fenollar, which plays out a game of chess as a courtship. Luis de Lucena\'s book on the game, printed in Salamanca around 1497, spread the new rules further, and the faster game soon replaced the old one across Europe.',
      'On the case: the old firzan, left, and the new queen, right.'
    ],
    facts: [['Queen', 'Any distance, any direction'], ['Bishop', 'Any distance diagonally'], ['First record', 'Scachs d\'amor, c. 1475']],
    build: buildNewChess },
  { id: 'draughts', wing: 4, title: 'Draughts', date: 'c. 1100s – 1500s CE', rail: 'Draughts',
    eyebrow: 'France, Spain and England', status: ['known', 'Rules survive in tradition'], game: 'draughts',
    body: [
      'Draughts was born when someone moved the pieces of alquerque, an Arabic game played on a grid of lines, onto a chessboard. When is disputed: the historian H. J. R. Murray thought the 12th century, while David Parlett finds the first possible reference in England in 1380. Early players called it fierges or ferses, after the medieval chess queen, and later dames.',
      'Around 1535 the French made capturing compulsory, which turned a pleasant pastime into a sharp game of forced sacrifices. The first book on it was printed in Valencia in 1547, and in 1756 the London mathematician William Payne wrote the first in English. In America it is called checkers.'
    ],
    facts: [['Board', '8 × 8, dark squares only'], ['Pieces', '12 each'], ['Capture', 'Compulsory, by jumping'], ['Win', 'Take or block every enemy piece']],
    build: buildDraughtsBoard },
  { id: 'primero', wing: 4, title: 'Primero', date: '1526 CE', rail: 'Primero',
    eyebrow: 'Italy, Spain and England', status: ['recon', 'Rules reconstructed'], game: 'primero',
    note: 'The table plays the English game for two, as John Florio gives it, with one exchange of cards.',
    body: [
      'Primero, primiera in Italy, was the great gambling game of the 16th century. Each player holds four cards and vies, or bets, on them: the best hand takes the pot, unless a bold vie has made the others give up first. The earliest known account is Francesco Berni\'s mock-serious poem on the game, printed in Rome in 1526, and Girolamo Cardano called it the noblest card game of all.',
      'It was played at the English court by Henry VIII\'s time. In Shakespeare\'s Henry VIII the king is left at primero with the Duke of Suffolk, and Falstaff, in The Merry Wives of Windsor, has never prospered since he forswore himself at primero. John Florio set out a game for two, at a shilling a stake, in 1591.',
      'Its hands (a prime of all four suits, a flush, four of a kind) and its betting and bluffing make it the best-known forerunner of poker. By the later 1600s it had split into many local games and gone out of fashion.'
    ],
    facts: [['Pack', '40 cards'], ['Players', 'Two here, as Florio gives it'], ['Hands', 'Chorus, fluxus, supremus, primero, numerus'], ['Values', 'Seven 21, six 18, ace 16']],
    build: buildPrimero },
  { id: 'idraughts', wing: 4, title: 'International Draughts', date: 'c. 1550 – 1700 CE', rail: 'International Draughts',
    eyebrow: 'The Netherlands · the ten-square board', status: ['known', 'Rules survive in writing'], game: 'idraughts',
    body: [
      'The bigger board grew up in the Netherlands. The Dutch historian Arie van der Stoep found that a board of ten squares by ten was probably in use there from about 1550, and that the armies grew to twenty a side between 1650 and 1700. Kings that fly the length of a diagonal, and the rule that you must take as many pieces as you can, make it a deeper game than its cousin on the chessboard.',
      'The Dutch call it Pools, "Polish", probably after an old Dutch habit of calling any odd new idea Polish. The first world championship was played in 1894 and won by the Frenchman Isidore Weiss, and the World Draughts Federation, the FMJD, has run the title since 1948. The squares are numbered 1 to 50, so that games can be written down.'
    ],
    facts: [['Board', '10 × 10, squares numbered 1–50'], ['Pieces', '20 each'], ['Kings', 'Fly any distance'], ['Capture', 'Compulsory: take the most you can']],
    build: buildIDraughts },
  { id: 'pachisi', wing: 4, title: 'Pachisi (Chaupar)', date: '16th century CE', rail: 'Pachisi',
    eyebrow: 'India · Mughal court', status: ['known', 'Still played, and the ancestor of Ludo'], game: 'pachisi',
    note: 'Pachisi is played by four in two partnerships, so here you play two colours against the Scribe\'s two. The short game takes about a hundred throws; the full game, more than twice as many.',
    body: [
      'Pachisi and its close relative chaupar are race games played on a cross of cloth with four arms of squares. Instead of dice, players throw cowrie shells and count how many land mouth up; the name comes from the Hindi for twenty-five, the highest throw.',
      'How old it is is hard to pin down. A relief in the Ellora caves, carved between the 6th and 8th centuries, is often read as a game of this kind. The most famous board is a courtyard at Fatehpur Sikri, the city the Mughal emperor Akbar built in the 1570s, laid out in red and white stone; accounts say people stood in as the pieces.',
      'British players took the game home. Simplified, with a single die and a square board, it was sold in England as Ludo from 1896, and in America as Parcheesi.'
    ],
    facts: [['Board', 'A cross of four arms'], ['Throws', 'Cowrie shells'], ['Pieces', '4 each, in four colours'], ['Descendants', 'Ludo, Parcheesi']],
    build: buildPachisi },
  { id: 'courtcards', wing: 4, title: 'Court Cards', date: 'c. 1565 CE', rail: 'Court Cards',
    eyebrow: 'Rouen, Paris and London', status: ['known', 'Packs survive'],
    note: 'The figures on the easel are our own drawings after the old patterns, not copies of any pack.',
    body: [
      'The kings, queens and knaves of the English pack descend from a Rouen pack of about 1565 by Pierre Marechal, which survives in the museum at Rouen. Its kings wear a crown over a flat cap and long fur-lined cloaks, and its queens Tudor headdresses. Copyists and woodcutters repeated the figures for centuries, and hands, sceptres and symbols drifted or lost their meaning on the way: the king of hearts, nicknamed the suicide king, seems to hold his sword behind his head.',
      'From the late 1500s French makers named their court cards after heroes of epic, chronicle and legend, and by the 1600s the names were fixed: the kings became David, Charles, Caesar and Alexander. English makers never took the names up.',
      'Not every pack has a queen. German and Swiss packs have a king, an Ober and an Unter; Italian and Spanish packs a king, a mounted knight and a knave. Double-ended courts, which read the same either way up, came in the mid-1800s, at the cost of cutting each figure off at the waist.'
    ],
    facts: [['English courts', 'From Rouen, c. 1565'], ['French names', 'Fixed by the 1600s'], ['Double-ended', 'From the mid-1800s'], ['Other packs', 'Ober and Unter; knight and knave']],
    build: buildCourtCards },
  { id: 'goose', wing: 4, title: 'The Game of the Goose', short: 'Game of the Goose', date: 'c. 1575 CE', rail: 'The Goose',
    eyebrow: 'Italy and Europe · 16th century', status: ['known', 'Rules survive in print'], game: 'goose',
    body: [
      'The Game of the Goose is often called the first board game made to be sold. Francesco I de\' Medici, Grand Duke of Tuscany, sent one to Philip II of Spain sometime between 1574 and 1587, and in June 1597 the London printer John Wolfe registered "the newe and most pleasant game of the goose".',
      'It is pure luck: two dice, a spiral of 63 squares, and geese every four or five squares that send you flying on. Printed sheets made it cheap, and from a French game of chronology in 1638 onwards, publishers borrowed its spiral to teach history and geography.'
    ],
    facts: [['Board', '63 squares in a spiral'], ['Dice', 'Two'], ['Skill', 'None at all'], ['Win', 'Land exactly on 63']],
    build: buildGooseBoard },
  { id: 'vingtun', wing: 4, title: 'Vingt-et-un', short: 'Vingt-et-un (Twenty-one)', date: 'by 1611 CE', rail: 'Vingt-et-un',
    eyebrow: 'Spain and France, then England', status: ['known', 'Rules survive in print'], game: 'vingtun',
    body: [
      'Twenty-one is older than its French name. A Spanish dictionary of 1611 names veinte y uno, and in Cervantes\'s story Rinconete y Cortadillo, written about 1601 and printed in 1613, two young card-sharps play veintiuna: the aim is to reach 21 without going over, and the ace counts one or eleven.',
      'In France vingt-un was the fashion by 1768, when the Mercure de France called it very old all the same; it was played at the court of Louis XV and was said to be Napoleon\'s favourite. In England it appears on the stage in the 1770s and in Hoyle\'s Games Improved in 1800, and it became the British family game of Pontoon.',
      'The table plays the rules printed in France in 1817, with Hoyle\'s passing of the bank to the first player dealt a natural. In America the English game became blackjack, a name that seems to have come from the Klondike gold rush of the 1890s; casinos made the bank the house\'s for good.'
    ],
    facts: [['Pack', '52 cards'], ['Players', 'A banker against the rest'], ['Aim', '21, or nearer than the bank'], ['Natural', 'Ace and a ten-card, paid double']],
    build: buildVingtun },
  { id: 'ombre', wing: 4, title: 'Ombre', date: 'early 1600s CE', rail: 'Ombre',
    eyebrow: 'Spain, then every court in Europe', status: ['known', 'Rules survive in print'], game: 'ombre',
    note: 'The table plays two of the old bids, Entrada and Solo, and keeps score in counters.',
    body: [
      'Ombre began in Spain around 1600. Its name is the Spanish hombre, the man: the player who took on the other two said "I am the man". It was the first card game in which trumps were bid for instead of turned up, an idea that passed on to Skat, the tarot games and in the end to bridge.',
      'English rules were printed in 1660, and the game was said to have come over with Catherine of Braganza, Charles II\'s queen. By 1700 it was so fashionable that it had a three-cornered card table of its own, and in Alexander Pope\'s The Rape of the Lock (1714) Belinda plays a hand of ombre in such detail that the deal can be worked out.',
      'Quadrille and then whist overtook it in the 1700s, but its descendants are still played: l\'Hombre in Denmark, the Faroes and Iceland, Tresillo in Spain, and Rocambor in South America.'
    ],
    facts: [['Pack', '40 cards'], ['Players', 'Three: the Ombre against two'], ['Matadors', 'Spadille, manille, basta'], ['Bids', 'Entrada and Solo here']],
    build: buildOmbre },
  { id: 'cribbage', wing: 4, title: 'Cribbage', date: '1630s CE', rail: 'Cribbage',
    eyebrow: 'England · the Stuart court', status: ['known', 'Still played'], game: 'cribbage',
    body: [
      'Cribbage is said to have been devised in the 1630s by the poet and courtier Sir John Suckling, who added new rules to an older card game called noddy. John Aubrey, writing later in the century, credited Suckling with it; Suckling was also famous as a gambler.',
      'It is one of very few card games scored on a board. Each player moves two pegs, the back one leapfrogging the front, so a miscount is easy to see. Fifteens, pairs and runs are scored twice over: once as the cards are played, and again when the hands are shown.'
    ],
    facts: [['Inventor', 'Sir John Suckling, 1630s, by tradition'], ['From', 'Noddy, an older card game'], ['Score', 'Pegged on a board, to 121']],
    build: buildCribbage },
  { id: 'notforplay', wing: 4, title: 'Cards Not for Playing', date: '1685 – 1805 CE', rail: 'Not for Playing',
    eyebrow: 'Money, letters and tickets', status: ['known', 'Examples survive'],
    note: 'These are our own reproductions, made to show the kinds of use; the wording follows the stories, not any one surviving card.',
    body: [
      'For centuries a playing card was the handiest piece of stiff paper in the house, and most packs had plain backs until the 1800s. Cards took notes, IOUs, addresses and love letters, and spoiled sheets from the card-makers stiffened book covers.',
      'In 1685 the intendant of New France, Jacques de Meulles, had no coin to pay the soldiers, so he wrote values on playing cards, had them signed and sealed, and issued them as money. Playing-card money was withdrawn in 1717.',
      'When William of Orange offered Baron Grace of Courtstown, in Kilkenny, high honours to change sides, Grace wrote his refusal on a six of hearts, remembered as Grace\'s Card: "Tell your master I despise his offer." In 1765 the University of Pennsylvania admitted students to classes on cards. Voltaire, finding a friend out, left a dirty card saying he had called four times, and invitations to balls went out on the backs of cards into the 1800s.'
    ],
    facts: [['Card money', 'New France, 1685–1717'], ['Grace\'s Card', 'Ireland, c. 1689'], ['Admission cards', 'Philadelphia, 1765'], ['Why cards', 'Stiff, plain-backed, in every house']],
    build: buildNotForPlay },
  { id: 'faro', wing: 4, title: 'Faro', date: '1688 CE', rail: 'Faro',
    eyebrow: 'France, then the American West', status: ['known', 'Rules survive in print'], game: 'faro',
    note: 'The bank only deals, so there is no Scribe to set here. Bets split between two ranks are left out.',
    body: [
      'Faro grew out of basset, a Venetian game brought to Paris in the 1670s. As pharaon it was first recorded in 1688; both games were soon banned in France and played anyway. In 18th-century England, where it was pharo, it was thought to give the punter the best odds of any banking game, so long as the bank was honest.',
      'In America it became the gambling game of the 19th century, dealt in nearly every saloon of the West, where playing it was called bucking the tiger, after the tiger on the backs of early faro cards. A study of 1882 found more money bet on faro than on every other kind of gambling together.',
      'The dealing box was meant to keep the dealer honest, and the case keeper let everyone see which ranks were still to come. Poker took its place in the early 20th century, and a few Nevada casinos kept a faro bank until 1985.'
    ],
    facts: [['Pack', '52 cards, in a dealing box'], ['Bets', 'On ranks, open or coppered, and high card'], ['Pays', 'Even money; the turn four for one'], ['Against', 'The bank']],
    build: buildFaro },
  { id: 'pegs', wing: 4, title: 'Peg Solitaire', date: 'by 1697 CE', rail: 'Peg Solitaire',
    eyebrow: 'France · the court of Louis XIV', status: ['known', 'Still played'], game: 'pegs',
    body: [
      'Peg solitaire was a fashion at the court of Louis XIV. The French magazine Mercure galant gave its board, its rules and a few problems in August 1697, the first known description in print, and the engraver Claude Auguste Berey published a portrait of the Princesse de Soubise sitting with the board beside her.',
      'It is a puzzle for one. Every hole holds a peg but one; a peg jumps over a neighbour into an empty hole and the peg jumped over is taken off, until no jump is left. The French board has 37 holes and the English 33; the classic English puzzle is to finish with one peg in the centre.',
      'The puzzle has drawn mathematicians since. In 1912 Ernest Bergholt found an English solution in 18 moves, counting a chain of jumps by one peg as a single move, and in 1964 John Beasley proved that none is shorter; and a colouring of the board shows the French one cannot end with a single peg if it starts with the centre empty.'
    ],
    facts: [['Players', 'One'], ['Board', '33 holes (English) or 37 (French)'], ['Aim', 'One peg left']],
    build: buildPegs },
  { id: 'dominoes', wing: 4, title: 'Dominoes', date: '18th century CE', rail: 'Dominoes',
    eyebrow: 'China, then Italy and France', status: ['known', 'Still played'], game: 'dominoes',
    body: [
      'A domino is a pair of dice in one tile. A double-six set holds one tile for each throw of two dice, with a blank suit added, 28 in all. The earliest written mention of dominoes comes from Song-dynasty China, in Zhou Mi\'s Former Events in Wulin, written in the 13th century, and Chinese sets are still made without the blanks.',
      'The European game appeared in Italy in the 18th century, perhaps first in Venice and Naples, became a fashion in France, and reached Britain late in the century, possibly with French prisoners of war. The name probably comes from a hooded carnival costume. The oldest European games block the line or draw from the boneyard, like the one at this table.'
    ],
    facts: [['Set', '28 tiles, double-six'], ['First record', 'Song China, 13th century'], ['Europe', 'Italy, 18th century']],
    build: buildDominoes },
  { id: 'scopa', wing: 4, title: 'Scopa', date: '18th century CE', rail: 'Scopa',
    eyebrow: 'Naples and all Italy', status: ['known', 'Still played across Italy'], game: 'scopa',
    note: 'The cards are our own, drawn in the Italian style. The Pack switch at the table redraws them in French, German or Swiss suits.',
    body: [
      'Scopa means broom: the best play sweeps the table clean. It is a fishing game, where cards are won by matching them rather than in tricks, and it was especially popular in Naples in the 1700s, though it was played all over Italy.',
      'It uses a 40-card Italian pack of coins, cups, swords and batons, the Latin suits that came into Europe with the first cards in the 1370s. They descend from the coins, cups, swords and polo sticks of the Mamluk packs, the polo sticks turned into batons by European makers.',
      'Scopa travelled with Italian emigrants: in Tunisia it is played as chkobba. Scopone, its four-player form, is played in two partnerships.'
    ],
    facts: [['Pack', '40 Italian cards'], ['Players', 'Two, or four as scopone'], ['Game', 'First to 11 points'], ['Scopa', 'A point for each sweep']],
    build: buildScopa },
  { id: 'briscola', wing: 4, title: 'Briscola', date: '18th century CE', rail: 'Briscola',
    eyebrow: 'Italy · three cards and a trump', status: ['known', 'Still played'], game: 'briscola',
    body: [
      'With scopa, briscola is the card game of Italy, played in bars and on beaches with whichever regional pack is to hand. It asks for three cards, a turned-up trump, and a good memory, because nobody has to follow suit and there is almost nothing to stop you playing exactly what you like.',
      'It is close kin to brusquembille, a French game whose rules were printed in Paris in 1718, and probably comes from it. Brusquembille\'s rules are the oldest we have for the family of games in which an ace counts eleven and the next card ten. Bézique, further along this wing, and skat belong to it too.',
      'Aces and threes are what you are after, and the skill is in not letting one go. Low cards worth nothing are treasures: they are what you lead while you wait.'
    ],
    facts: [['Players', 'Two here; three, four or more'], ['Pack', 'Forty Italian cards'], ['Points', '120 in the pack'], ['Win', 'More than 60']],
    build: buildBriscola },
  { id: 'tablut', wing: 4, title: 'Tablut', date: '1732 CE', rail: 'Tablut',
    eyebrow: 'Lapland · recorded by Linnaeus', status: ['recon', 'Rules partly read'], game: 'tablut',
    body: [
      'In the summer of 1732 the young Swedish naturalist Carl Linnaeus travelled through Lapland and wrote down a board game the Sámi played, Tablut, with a sketch of the board: a 9 × 9 mat of embroidered reindeer hide. A king and eight Swedes stand in the middle; sixteen Muscovites wait at the edges.',
      'It is the last of the tafl games, the "table" games of northern Europe before chess, to be recorded while still in use. Linnaeus wrote in Latin and Swedish, and an English translation of 1811 garbled several rules, so players still argue over details. This table follows the reading most use today: the king escapes to any edge, and helps to capture.'
    ],
    facts: [['Recorded', 'Carl Linnaeus, Lapland, 1732'], ['Board', '9 × 9, of reindeer hide'], ['Sides', 'King and 8 Swedes against 16 Muscovites']],
    build: buildTablut },
  { id: 'popejoan', wing: 4, title: 'Pope Joan', date: '1732 CE', rail: 'Pope Joan',
    eyebrow: 'England · on its own board', status: ['known', 'Rules survive in print'], game: 'popejoan',
    note: 'Ten cards to each of four players and to the dead hand, with the turn-up added to it.',
    body: [
      'Pope Joan is the English cousin of the French nain jaune, the yellow dwarf, named after its seven of diamonds. Both are played for counters on a board of compartments. The earliest English mention, in 1732, calls the game Pope Julius; Pope Joan may come from the legend of a woman pope, or from nain jaune misheard. Its Pope is the nine of diamonds, a card also called the Curse of Scotland.',
      'It was a family game of the 18th and 19th centuries, played on a round board with eight wells; some Victorian boards were lacquered wood and turned on a stand. It is played in Dickens\'s The Pickwick Papers (1836–37), and Hoyle\'s books printed its rules through the 1800s.',
      'There is little skill in it: the cards run in sequences by themselves, and the only choice is which suit to start. The fun is in the board, where unclaimed stakes pile up from deal to deal until somebody plays the right card.'
    ],
    facts: [['Pack', '51 cards, no eight of diamonds'], ['Players', 'Four, and a dead hand'], ['Board', 'Pope, Matrimony, Intrigue, Ace, King, Queen, Jack, Game'], ['Win', 'Most counters after four deals']],
    build: buildPopejoan },
  { id: 'whist', wing: 4, title: 'Whist', date: '1742 CE', rail: 'Whist',
    eyebrow: 'England · Hoyle\'s treatise', status: ['known', 'Rules in print since 1742'], game: 'whist',
    body: [
      'Whist grew out of ruff and honours, one of the English trick-taking games descended from triumph, and the name itself dates from the 1600s. Daines Barrington wrote that gentlemen first played it seriously at the Crown Coffee House in Bedford Row, London, around 1728.',
      'In 1742 Edmond Hoyle published A Short Treatise on the Game of Whist. It set the standard rules for the next hundred years and made his name a byword: "according to Hoyle" still means "by the rules". Long whist was played to 10 points; short whist, to 5, later replaced it in Britain.',
      'Whist is a partnership game, and its descendants include bridge. You play with the Scribe as your partner, North, against two more Scribes.'
    ],
    facts: [['Players', 'Four, in two partnerships'], ['Deck', '52 cards, thirteen each'], ['Trumps', 'The dealer\'s last card, turned up'], ['Game', '5 points, short whist']],
    build: buildWhist },
  { id: 'nainjaune', wing: 4, title: 'Nain Jaune', date: '1760 CE', rail: 'Nain Jaune',
    eyebrow: 'France · the Yellow Dwarf', status: ['known', 'Rules in print since 1760'], game: 'nainjaune',
    note: 'The rules played in France since 1789. Runs go up the ranks in any suit; the 1760 game, with runs in suit, is told here but not played.',
    body: [
      'Nain jaune, the yellow dwarf, takes its name from Madame d\'Aulnoy\'s fairy tale Le Nain jaune (1698), and its Dwarf is the seven of diamonds in the middle of the board. Its rules were first printed in the periodical L\'Avantcoureur in October and November 1760, as a game from Lorraine; a story ties it to Nicolas Ferry, called Bébé, the dwarf at the court of Stanislas, Duke of Lorraine.',
      'It is a cousin of the English Pope Joan, just back along this wing: both are games of stops, played on a board of compartments, where the cards run in sequence until nobody can go on. Pope Joan is the older on record (it is mentioned in English in 1732), and it grew three more wells, Matrimony, Intrigue and Game. Which game borrowed from which, nobody knows.',
      'The first rules had runs in suit and permanent stops called hocs. The simpler game in the Encyclopédie méthodique of 1789 is the one still played. It went out of fashion under the Second Empire, came back between the wars, and is a classic French family game today.'
    ],
    facts: [['Pack', '52 cards, aces low'], ['Players', 'Three to eight, four here'], ['Board', 'Ten ♦, Jack ♣, Queen ♠, King ♥, and the Dwarf, 7 ♦'], ['Win', 'Most counters after a deal each']],
    build: buildNainjaune },
  { id: 'lotto', wing: 4, title: 'Lotto', date: '1778 CE', rail: 'Lotto',
    eyebrow: 'France, from Italy · the ancestor of bingo', status: ['known', 'Still played'], game: 'lotto',
    body: [
      'Bingo began as a lottery. Numbers were being drawn for prizes in Italy by about 1530, and by 1778 the French were playing Le Lotto at home, with a bag of numbers and a printed ticket: three rows of nine squares, with five numbers from 1 to 90 in every row.',
      'That ticket has hardly changed. British bingo halls still use it, and families in Italy still play a cousin of it, tombola. In the United States the game went round the carnivals as Beano, played with dried beans; Edwin Lowe, a toy salesman, saw it near Atlanta in December 1929 and sold it to the nation as Bingo, on a card of five by five.',
      'It is the plainest game in the hall. There is nothing to decide, only a number to listen for, and the Scribe has exactly the chance that you have.'
    ],
    facts: [['Players', 'Any number (two here)'], ['Ticket', 'Three rows of nine, fifteen numbers'], ['Numbers', '1 to 90'], ['Win', 'Cover a row, or the whole ticket']],
    build: buildLotto },
  { id: 'patience', wing: 4, title: 'Patience', date: '1788 CE', rail: 'Patience',
    eyebrow: 'Germany, France, England', status: ['known', 'Still played'], game: 'patience',
    note: 'The one table with no Scribe: you play alone. Undo and Hint are there if you want them.',
    body: [
      'Games of patience, for one player, first appear in print in 1788, in a German anthology of card games, Das neue Königliche L\'Hombre-Spiel. They came soon after the layouts for reading fortunes in cards, in the 1760s; the Danish and Norwegian name, kabal, still recalls the cabbala.',
      'Patience was fashionable in France early in the 1800s and reached Britain and America later in the century. Lady Adelaide Cadogan\'s Illustrated Games of Patience, of about 1870, was the first collection in English.',
      'Klondike, the game at this table, is the best known of hundreds. From 1990 it came with Microsoft Windows, and put a game of patience in front of millions.'
    ],
    facts: [['First in print', 'Germany, 1788'], ['First in English', 'Lady Cadogan, c. 1870'], ['Players', 'One'], ['This table', 'Klondike']],
    build: buildPatience },
  { id: 'cassino', wing: 4, title: 'Cassino', date: '1792 CE', rail: 'Cassino',
    eyebrow: 'England', status: ['known', 'Rules survive in print'], game: 'cassino',
    note: 'Sweeps, a later addition, can be switched on at the table.',
    body: [
      'Cassino is first recorded in England in 1792, in Robert Long\'s Short Rules for Playing the Game of Casino. It is often called Italian, but no sign has been found of it being played in Italy, and its Italian cousins, scopa and scopone, are first mentioned later.',
      'Rules were printed in Austria in 1795, keeping English words such as sweep and lurch. In America the game was taken up again in the later 1800s, and gin rummy eclipsed it in the 1900s. Americans spell it with two s\'s; in Britain it is casino.',
      'Like scopa it is a fishing game: a card from your hand takes cards from the table. Cassino adds building, laying a card on another to make a total you mean to take next turn, and the two cards it is named for, big cassino, the ten of diamonds, and little cassino, the two of spades.'
    ],
    facts: [['First in print', 'London, 1792'], ['Pack', '52 cards'], ['Each deal', '11 points'], ['Game', '21']],
    build: buildCassino },
  { id: 'roulette', wing: 4, title: 'Roulette', date: '1796 CE', rail: 'Roulette',
    eyebrow: 'France · the little wheel', status: ['known', 'Still played'], game: 'roulette',
    body: [
      'A wheel with numbered pockets, a ball run round its rim, and a cloth to bet on. A novel by Jacques Lablée describes the game much as it is now, at the Palais-Royal in Paris in 1796, on a wheel with two pockets for the house: a zero and a double zero.',
      'Earlier wheels had shown the way. England played roly-poly and E.O. (even and odd) in the 18th century, and Parliament legislated against "roulet or roly-poly" in 1745. In 1843 François and Louis Blanc opened a wheel at Homburg with only one zero, so the bank took less and the players came; the family later took it to Monte Carlo.',
      'No bet beats another. Every place on the cloth loses to the bank at the same rate, one part in 37 on the Blancs\' wheel and one in 19 on the Paris wheel, because the zeros are left out of the odds. All a player chooses is how much to risk.'
    ],
    facts: [['Players', 'Any number, against the bank'], ['Wheel', '37 pockets, or 38 with a double zero'], ['Pays', '35 to 1 on a number'], ['The bank keeps', '1 in 37, or 1 in 19']],
    build: buildRoulette },
  { id: 'hope', wing: 4, title: 'The Game of Hope', date: 'c. 1799 CE', rail: 'The Game of Hope',
    eyebrow: 'Nuremberg · Das Spiel der Hofnung', status: ['known', 'Rules survive in print'], game: 'hope',
    body: [
      'Thirty-six picture cards, laid on the table six by six, make the board. Two dice carry you over them: a ship sails you off to the Canary Islands, a fox leads you into the wood, a coffin holds you until a friend falls in after you. Whoever lands on the anchor, the old sign of hope, takes the box.',
      'It was the work of Johann Kaspar Hechtel, who owned a brass factory in Nuremberg and invented parlour games. His publisher, G. P. J. Bieling, advertised it in 1799. Hechtel died that December, at twenty-eight, in an epidemic of smallpox. The cards were made to be useful: each has a German and a French playing card at its head, so the pack would do for ordinary games, and the leaflet ends with a way to tell a joking fortune.',
      'The joke lasted longest. In the 1840s the same thirty-six pictures, in the same order, were sold as the cards of Mademoiselle Lenormand, the most famous fortune-teller in Paris, and they are still used under her name. The link was noticed in 1972, from a copy in the British Museum.'
    ],
    facts: [['Players', 'Two or more'], ['Pieces', '36 cards, two dice, a box of marks'], ['Win', 'Land exactly on 35, the Anchor'], ['Later life', 'The Lenormand fortune-telling cards']],
    note: 'The thirty-six pictures were drawn for the hall; no old card is copied.',
    build: buildHope },
  { id: 'durak', wing: 4, title: 'Durak', date: 'traditional', rail: 'Durak',
    eyebrow: 'Russia · the fool', status: ['known', 'Still played'], game: 'durak',
    note: 'The table, cloth and cards are made for the hall. Only the attacker and the player on the defender\'s other side may throw in, as is usual with five or six; and a game whose cards only go round, none beaten off, stops after thirty attacks, the player holding most cards the fool.',
    body: [
      'Durak, "the fool", is the most popular card game in Russia and in much of the former Soviet Union. It has no winner, only a loser: the durak, the last player left holding cards. Players attack one another with cards and defend by beating them, and a defender who cannot, or will not, must pick up everything on the table.',
      'It is said to have appeared in the Russian Empire in the late 18th century and to have been spread by soldiers in the war of 1812. For a long time it was a game of peasants and workers; after the Revolution it became the most popular card game of the Soviet Union. The game at this table is podkidnoy durak, "throw-in" durak, in which the attackers may throw in more cards of the ranks already played.',
      'Durak is almost never played for money. Losses are kept with matchsticks, and the fool of one game deals the next. In Poland the same game is dureń.'
    ],
    facts: [['Pack', '36 cards, six to ace'], ['Hand', 'Six, drawn back up after each attack'], ['Beat', 'A higher card of the suit, or a trump'], ['Lose', 'Be the last left holding cards']],
    build: buildDurak },
  { id: 'craps', wing: 4, title: 'Craps', date: 'c. 1805 CE', rail: 'Craps',
    eyebrow: 'New Orleans · Hazard made simple', status: ['known', 'Still played'], game: 'craps',
    body: [
      'Craps is Hazard with one rule taken out. In Hazard, at the first dice in Wing I, the caster may call any main from 5 to 9. In craps the main is always 7, which was the best one to call anyway. The change is credited to Bernard de Marigny, a young landowner who brought Hazard home to New Orleans from London in about 1805, and who later named a street in his new suburb Rue de Craps.',
      'His own circle did not care for it. Field hands and deckhands did, and the game went up the Mississippi on the riverboats. In about 1907 John H. Winn, a dicemaker, drew a cloth on which players could also bet against the thrower. That made loaded dice useless to the house, and nearly every craps table since has been his.',
      'The name is thought to come from crabs, the old word at Hazard for a throw of two aces.'
    ],
    facts: [['Players', 'Any number, against the bank'], ['Dice', 'Two'], ['Win', '7 or 11, or make your point'], ['The bank keeps', 'About 7 counters in 500']],
    build: buildCraps },
  { id: 'skat', wing: 4, title: 'Skat', date: 'c. 1810 CE', rail: 'Skat',
    eyebrow: 'Altenburg, Saxony', status: ['known', 'Still played'], game: 'skat',
    note: 'The table plays the international rules of 1999, without the announced and open games.',
    body: [
      'Skat was invented around 1810 by the members of a card club in Altenburg, south of Leipzig, led by the lawyer Friedrich Ferdinand Hempel. It grew out of Schafkopf, with bidding from l\'Hombre and Tarock; its name means the discard, the two cards laid away.',
      'Grand and null joined it in 1848. The first national Skat congress met at Altenburg in 1886 and set out the first general rules, and a fountain topped by the four jacks was put up in the town in 1903. Melted down in 1942, it was recast in 1954.',
      'German emigrants took the game to America, where an American Skat League was founded in 1898. In 1999 the German and international associations agreed one set of rules, which this table follows.'
    ],
    facts: [['Pack', '32 cards'], ['Players', 'Three: a declarer against two'], ['Trumps', 'The four jacks, then the suit'], ['To win', '61 of 120 card points']],
    build: buildSkat },
  { id: 'bellhammer', wing: 4, title: 'Bell and Hammer', short: 'Bell and Hammer', date: 'early 1800s CE', rail: 'Bell & Hammer',
    eyebrow: 'Vienna, then all Europe · Glocke und Hammer', status: ['known', 'Rules survive in print'], game: 'bellhammer',
    note: 'Ravensburger\'s rules of 1974, the last of its printings. Choose how many play in Options, two to six.',
    body: [
      'Glocke und Hammer, bell and hammer, began in Vienna at the start of the 19th century; the art dealer Heinrich Friedrich Müller did much to spread it, though nothing shows he invented it. Within a few decades it was played across Europe as Klok en Hamer, Cloche et Marteau or le jeu du cheval blanc, and in England as Bell and Hammer, or Schimmel. J. Buckland published an English set in 1816.',
      'Its eight dice are blank on five faces each: six carry 1 to 6 pips on the sixth, one a bell and one a hammer. Five picture cards, the Bell, the Hammer, the Bell and Hammer, the Schimmel (the white horse) and the Inn, are auctioned at the start, and then collect from the pot, or pay one another, on every throw.',
      'In Jewish families it was a favourite at Hanukkah, beside the dreidel. It nearly disappeared after the Second World War; Ravensburger\'s edition of 1974 was the last, and it is played today from old sets and home-made ones.'
    ],
    facts: [['Dice', 'Eight, each marked on one face'], ['Cards', 'Bell, Hammer, Bell and Hammer, Schimmel, Inn'], ['Players', 'Two to six'], ['Win', 'Most counters when the pot is emptied exactly']],
    build: buildBellhammer },
  { id: 'crown', wing: 4, title: 'Crown and Anchor', date: 'by 1821 CE', rail: 'Crown and Anchor',
    eyebrow: 'Britain · the sailors\' and soldiers\' game', status: ['known', 'Still played'], game: 'crown',
    body: [
      'Three dice with a crown, an anchor and the four suits, and a cloth with the same six signs. The banker pays even money for one match, double for two and treble for three, and calls it fair.',
      'It is usually said to be an 18th-century game of the Royal Navy, but nobody has found it there. The first sure sight of it is ashore, at the fair in Hyde Park for George IV\'s coronation in 1821, and with anchors and stars; the crown came later in the century. It was a favourite of British and Australian soldiers in the First World War, who played it in the trenches and on troopships, often against orders.',
      'The callers had names for the signs. The crown was the sergeant-major, the anchor the mud-hook, the heart the jam tart, the diamond the curse, the spade the shovel and the club the shamrock. You will hear them at this table.'
    ],
    facts: [['Players', 'Any number, against the banker'], ['Dice', 'Three, with six signs'], ['Pays', '1, 2 or 3 to 1'], ['The bank keeps', '17 counters in 216']],
    build: buildCrown },
  { id: 'oldmaid', wing: 4, title: 'Old Maid', date: '1831 CE', rail: 'Old Maid',
    eyebrow: 'United States and Europe · the odd one out', status: ['known', 'Still played'], game: 'oldmaid',
    body: [
      'Take a queen out of the pack, pair off the rest, and somebody is left holding the odd one. Eliza Leslie of Philadelphia printed the rules in 1831 in a book of amusements for girls. When boys played, she said, it should be called Old Bachelor.',
      'It was not new. The Germans had Schwarzer Peter, Black Peter, whose rules are in a book of 1821, and the French vieux garçon. All of them may go back to an older tavern game, played to decide who paid for the drinks. In many countries whoever is left with Peter gets a smudge of soot or burnt cork on the face.',
      'The name was a joke at the expense of unmarried women, and it has aged badly. The game has not: children still love it, because nobody wins and only one person loses.'
    ],
    facts: [['Players', 'Two to six here'], ['Pack', 'Fifty-one cards'], ['Goal', 'Not to be left with the odd queen'], ['Skill', 'Keeping a straight face']],
    build: buildOldMaid },
  { id: 'asalto', wing: 4, title: 'Asalto', date: '19th century CE', rail: 'Asalto',
    eyebrow: 'Germany · the siege game', status: ['known', 'Rules survive in print'], game: 'asalto',
    body: [
      'Take the board of Fox and Geese, turn one arm of the cross into a fortress, and put two officers in it. Outside stand twenty-four soldiers, who can only go forward and cannot take. The officers can take as fast as they can jump, but they cannot be everywhere.',
      'It seems to have begun in Germany around 1800, and German printers sold it all over Europe in boxes with the title in three or four languages and a battle on the lid. The battle changed with the news: Sebastopol in the 1850s, Ladysmith in the Boer War. In Britain it was German Tactics, and then Officers and Sepoys, after the Indian rising of 1857.',
      'In the old rule, an officer that missed a capture was huffed, taken off the board. You can play it that way under Options. The red lines are the ones a soldier may not use.'
    ],
    facts: [['Players', 'Two, with unequal sides'], ['Pieces', '24 soldiers against 2 officers'], ['Soldiers win', 'By filling the fortress'], ['Also called', 'Assault, Siege, German Tactics']],
    build: buildAsalto },
  { id: 'ecarte', wing: 4, title: 'Écarté', date: '19th century CE', rail: 'Écarté',
    eyebrow: 'France, the salons and the clubs', status: ['known', 'Rules survive in print'], game: 'ecarte',
    note: 'Holding the king of trumps is announced for you.',
    body: [
      'Écarté is a French game for two, a sharp, quick descendant of the old trick-taking game of triomphe. Its name means discarded: before play, either player may ask to throw away cards and draw new ones, and the other may agree or refuse, and refusing is a risk. In every suit the king ranks highest and the ace sits between the ten and the jack.',
      'It was a great gambling game of 19th-century Paris, where onlookers might advise the players, and it crossed to the London clubs, which forbade that: Cavendish described the rules played there in 1886. It turns up in fiction from Poe\'s "William Wilson" (1839), whose hero cheats at it, to Dumas\'s The Count of Monte Cristo and Conan Doyle\'s Brigadier Gerard.',
      'It survived in Germany into the 1960s, and in a few French cercles de jeu into this century.'
    ],
    facts: [['Pack', '32 cards; king high, ace below the jack'], ['Players', 'Two'], ['Score', 'The point 1, the vole 2'], ['Game', '5 points']],
    build: buildEcarte },
  { id: 'snakes', wing: 4, title: 'Snakes and Ladders', date: '18th–19th century CE', rail: 'Snakes and Ladders',
    eyebrow: 'India, then England', status: ['known', 'Still played today'], game: 'snakes',
    body: [
      'Long before it was a children\'s game, snakes and ladders was a lesson. In India it was gyan chaupar, the game of knowledge, or moksha patam, played by Jains, Hindus and Sufis on boards of their own. Ladders were virtues such as faith, generosity and knowledge; snakes were vices such as theft, debt and lust; and square 100 was liberation. Boards survive from 18th- and 19th-century western India.',
      'The snakes outnumbered the ladders, because the way down is easier than the way up. F. H. Ayres registered an English version in 1892, with Victorian virtues and as many ladders as snakes, and in 1943 Milton Bradley turned the snakes into playground chutes.'
    ],
    facts: [['Squares', '100'], ['Moves', 'One die'], ['Goal', 'Square 100: liberation']],
    build: buildSnakesBoard },
  { id: 'bezique', wing: 4, title: 'Bézique', date: '1847 CE', rail: 'Bézique',
    eyebrow: 'Paris and London · 19th century', status: ['known', 'Still played'], game: 'bezique',
    note: 'The cards are our own, in the French style. The little box on the display is a bézique marker, which kept the score on two dials.',
    body: [
      'Bézique is a French game of tricks and melds for two, descended from piquet. The word bésigue is older, but the first printed rules, for a single 32-card pack, appeared in Paris in 1847, and the game was at its most fashionable there around 1860.',
      'It reached England in 1861, played with two packs shuffled together, which made room for double bézique and large scores: a game ran to 1,000 points. Winston Churchill was its most famous player, an expert at the six-pack form.',
      'The melds reached America by another road. The German game binokel, played with German-suited cards, became pinochle, and two-handed pinochle is nearly the same game as two-handed bézique.'
    ],
    facts: [['Pack', 'Two piquet packs, 64 cards'], ['Players', 'Two'], ['Bézique', 'Queen of spades and jack of diamonds'], ['Game', '1,000 points']],
    build: buildBezique },
  { id: 'baccarat', wing: 4, title: 'Baccarat', date: '1847 CE', rail: 'Baccarat',
    eyebrow: 'France · chemin de fer', status: ['known', 'Still played'], game: 'baccarat',
    body: [
      'Two hands, two or three cards each, and the nearer to nine wins. Many books send baccarat back to 15th-century Italy, but no one has found a mention of it before 1847, when Charles Van-Tenac described it in Paris as a game for French drawing rooms.',
      'By 1880 there was a quicker kind in which the bank passes round the table, called chemin de fer, the railway. It is the one played here, because it leaves the players something to decide: whoever plays against the bank may choose on a hand of five, and the banker may always choose, having seen what the other did.',
      'The casinos later took the choices away. Punto banco, played in Havana in the 1950s and at the Sands in Las Vegas from 1959, deals both hands by fixed rules and leaves the players only the bet. It is the baccarat most people know today.'
    ],
    facts: [['Players', 'Two, or a table round one bank'], ['Cards', 'One pack here; six in a casino'], ['Best hand', 'Nine, on two cards'], ['The edge', 'A little with the bank']],
    build: buildBaccarat },
  { id: 'hares', wing: 4, title: 'Hare and Hounds', short: 'Hare and Hounds', date: '1886 CE', rail: 'Hare and Hounds',
    eyebrow: 'France · le jeu militaire', status: ['known', 'Rules survive in print'], game: 'hares',
    body: [
      'Three hounds, one hare, eleven points. The hounds can only go forwards, so a careless one is out of the hunt for good; the hare needs just one gap. In France it was the Military Game: the officers\' own journal wrote about it in August 1886, as a lesson in how three brigades might cut an army off.',
      'The next year the mathematician Édouard Lucas took it up in the magazine La Nature. He credited the design to Louis Dyen, a retired officer, and claimed that the side with three could always win within twelve moves. In 2021 a computer went through every line of play and agreed.',
      'The idea is older than that. Hare games on several boards were played in Scandinavia and the Baltic, and some old boards of the same kind may be medieval, though nobody knows the rules that went with them.'
    ],
    facts: [['Board', 'Eleven points, twenty-two lines'], ['Sides', 'Three hounds, one hare'], ['Hounds win', 'Hemming the hare in'], ['Hare wins', 'Getting past them all']],
    note: 'Lucas has a tower for each hound and an army corps for the hare. The animals here are the hall\'s.',
    build: buildHares },
  { id: 'ludo', wing: 4, title: 'Ludo', date: '1896 CE', rail: 'Ludo',
    eyebrow: 'England, from India', status: ['known', 'Still played'], game: 'ludo',
    body: [
      'Ludo is Pachisi made simple for the Victorian nursery. The royal game of India, played with cowrie shells on a cloth cross, reached Britain through trade and empire, and in 1896 a version with a single die and a square board was patented in England as Ludo, Latin for "I play".',
      'It travelled the world from there. The Royal Navy turned it into a rougher game called uckers, and it is still one of the first board games many children learn. The race, the six to come out and the token sent home all come straight from Pachisi, two tables away.'
    ],
    facts: [['Patented', 'England, 1896'], ['From', 'Pachisi'], ['Name', 'Latin ludo, "I play"']],
    build: buildLudo },
  { id: 'mahjong', wing: 4, title: 'Mahjong', date: 'mid-1800s CE', rail: 'Mahjong',
    eyebrow: 'China · Qing dynasty', status: ['known', 'Still played today'], game: 'mahjong',
    note: 'A table needs four, so three Scribes join you. Scoring is left out: whoever goes out first wins the hand.',
    body: [
      'Mahjong took shape in the Shanghai region in the middle or later years of the 19th century, during the Qing dynasty. It grew out of older Chinese card games and keeps their money suits: circles, bamboo and characters, joined by winds and dragons. A full set has 136 tiles, or 144 with the flowers and seasons.',
      'After the First World War an American living in Shanghai, Joseph P. Babcock, simplified the rules, added English labels and coined the name mah-jongg. In the mid-1920s it became a craze in the United States, Britain and Australia, and in 1937 players in New York founded the National Mah Jongg League.'
    ],
    facts: [['Tiles', '136, or 144 with flowers'], ['Suits', 'Circles, bamboo, characters'], ['Players', 'Four: you and three Scribes']],
    build: buildMahjong },
  { id: 'wing5', wing: 5, title: 'The Modern Board Game', short: 'Wing V', date: 'c. 1840 CE – today', rail: 'Wing V',
    eyebrow: 'Wing V · Librarium Archives', status: null, begin: 'mansion',
    body: [
      'With cheap colour printing, board games became products. Publishers in Salem, Springfield, London and Ravensburg sold games about virtue, money and getting ahead, and inventors patented their ideas. This wing runs from the first American board games to the ancestors of games still on the shelf, and ends with Librarium\'s own.',
      'All twenty-nine tables are open: Agon, the Mansion of Happiness, Poker, Euchre, Conquian, the Checkered Game of Life, Crokinole, Pinochle, Reversi, Halma, Hearts, Dots and Boxes, Chinese checkers, Kriegspiel, the Landlord\'s Game, Touring, L\'Attaque, Gin Rummy, Belote, Contract Bridge, Salvo, Crazy Eights, Spades, Canasta, Kalah, Hex, Pig, Four in a Row and Shut the Box.'
    ],
    facts: [['Tables', 'Agon, Mansion of Happiness, Poker, Euchre, Conquian, Checkered Game of Life, Crokinole, Pinochle, Reversi, Halma, Hearts, Dots and Boxes, Chinese checkers, Kriegspiel, the Landlord\'s Game, Touring, L\'Attaque, Gin Rummy, Belote, Contract Bridge, Salvo, Crazy Eights, Spades, Canasta, Kalah, Hex, Pig, Four in a Row, Shut the Box']],
  },
  { id: 'agon', wing: 5, title: 'Agon', short: 'Agon (the Queen\'s Guards)', date: '1842 CE', rail: 'Agon',
    eyebrow: 'London · the Queen\'s Guards', status: ['known', 'Rules survive in print'], game: 'agon',
    body: [
      'Ninety-one hexagons, a queen and six guards for each side, and one aim: your queen on the throne in the middle with her guards all round her. Nothing ever moves outwards, except a captured piece, which goes back to the edge to begin again.',
      'Many books say that Agon was played in France in the 1780s, on the strength of a gaming table by the Paris firm of Adam Vaugeois. The historian Adrian Seville, who owns such a table, dates it to 1812 at the earliest. The first account of the game itself is a pamphlet printed in London in 1842. It names no inventor, but tells the reader to write to a Mr Peacock, and Edward Copisarow has found him: Anthony Peacock, who taught mathematics at the East London Mechanics\' Institution.',
      'That makes it the first modern game known on a board of hexagons, a hundred years before Hex, a few tables along, and all the war games that came after.'
    ],
    facts: [['Players', 'Two'], ['Board', '91 hexagons in rings'], ['Pieces', 'A queen and six guards each'], ['Beware', 'Closing the ring without your queen']],
    build: buildAgon },
  { id: 'mansion', wing: 5, title: 'The Mansion of Happiness', date: '1843 CE', rail: 'Mansion of Happiness',
    eyebrow: 'Salem, Massachusetts', status: ['known', 'Rules survive in print'], game: 'mansion',
    note: 'Note the teetotum: dice were thought too close to gambling.',
    body: [
      'In 1843 W. & S. B. Ives of Salem, Massachusetts, published The Mansion of Happiness, "an instructive, moral and entertaining amusement". The Library of Congress calls it possibly the first board game published in the United States. It was close to a copy of an English game of 1800, and who adapted it is uncertain: Anne Abbott, who designed other games for the same publisher, has often been credited.',
      'Players spun a numbered top called a teetotum and moved along a spiral. Virtues such as temperance and generosity carried them toward the mansion at the centre; vices such as idleness sent them back toward the pillory.',
      'The table follows the original: all 67 squares in their places on the 1843 board, and the rules printed with the game. A Cheat spends a month in the House of Correction and a Robber two in Prison, a Drunkard goes to the Stocks and a Sabbath Breaker to the Whipping Post, and the Mansion must be reached by an exact spin. The board here is newly drawn, and the squares carry their names instead of the original engravings.'
    ],
    facts: [['Publisher', 'W. & S. B. Ives, Salem'], ['Board', '67 squares on a spiral'], ['Moves', 'A spinning teetotum'], ['Goal', 'Reach the mansion at the centre']],
    build: buildMansion },
  { id: 'poker', wing: 5, title: 'Poker', short: 'Poker (Draw Poker)', date: 'draw poker by 1850 CE', rail: 'Poker',
    eyebrow: 'New Orleans and the Mississippi', status: ['known', 'Rules survive in print'], game: 'poker',
    note: 'The table plays draw poker of the 1870s with fixed bets: everyone antes 1, bets are 2 before the draw and 4 after, three raises a round at most, and a draw of up to three cards. Players set their own limits, then as now; these are the hall\'s, and under Options you can draw up to five or bet 5 and 10.',
    body: [
      'Poker grew up in New Orleans and on the Mississippi steamboats. Two men who saw it early, the actor Joe Cowell and the reformed gambler Jonathan H. Green, show it well in use by 1829, as a game for four players with twenty cards: the aces down to the tens, five to each, no draw, and a bet on the best hand.',
      'Through the 1830s and 1840s it took up the full pack of 52 and the flush, and at the end of that time the draw: after a first round of betting, each player could throw away cards and draw new ones before betting again. Draw poker is first mentioned in print in the American edition of Bohn\'s New Handbook of Games in 1850. The straight was added a little later; The American Hoyle of 1864 has it, and stud poker too.',
      'By 1875 the American Hoyle gave jackpots and other forms beside draw, and in 1905 R. F. Foster\'s Practical Poker set the game down as it was then played. Through every change the heart of it stayed the same: the cards are dealt, but the pot goes to whoever bets best, and the best hand need never be shown if nobody dares to call.'
    ],
    facts: [['Pack', '52 cards'], ['Hand', 'Five cards, one draw'], ['Players', 'Three to six here'], ['First printed', 'Draw poker, 1850']],
    build: buildPoker },
  { id: 'euchre', wing: 5, title: 'Euchre', date: '1850s–60s CE', rail: 'Euchre',
    eyebrow: 'America, and the Joker', status: ['known', 'Still played'], game: 'euchre',
    note: 'The cards are our own. The Pack switch at the table redraws them in other suits; the Joker stays a joker.',
    body: [
      'Euchre most likely came from Jucker, an old game of Alsace. Its name turns up in America in 1810, it was played with bowers on a Midwest steamboat in 1829, and its first surviving rules were printed in 1844. By the late 1800s it was called the national card game of the United States. The bowers, the two top jacks, are the German Bauer: the farmer, and the jack.',
      'Euchre gave the pack its fifty-third card. In the 1850s or 1860s American players added an extra top trump, first called the Best Bower; jokers were printed in American packs by about 1863 and reached English packs around 1880. Many early jokers are jesters, some of them sinister, and makers used them to show off their names. From euchre the joker went on to poker, and to every wild card since.',
      'Bridge and spades drew players away in the 20th century, but euchre is still played in the American Midwest and upstate New York, in Canada, Australia and New Zealand, and in Cornwall and Devon.'
    ],
    facts: [['Pack', '24 cards, or 25 with the Joker'], ['Players', 'Four, in two partnerships'], ['Trumps', 'Joker, right bower, left bower'], ['Game', '10 points']],
    build: buildEuchre },
  { id: 'conquian', wing: 5, title: 'Conquian', date: '1857 CE', rail: 'Conquian',
    eyebrow: 'Mexico, and the first rummy', status: ['known', 'Rules survive in print'], game: 'conquian',
    note: 'The cards are French-suited here. The Pack switch at the table can redraw them in Latin suits, like the Spanish packs played in Mexico.',
    body: [
      'Conquian is the oldest game of the rummy family, in which players collect sets of a rank and runs in a suit. Its first known mention comes from Mexico City in 1857, where it was played with a 40-card Spanish pack.',
      'It reached Texas by the 1860s and was popular across the neighbouring states by the end of the century. English speakers made the name coon-can. R. F. Foster gave the first full description in English in his Complete Hoyle of 1897, and his 1913 book on the game is subtitled "also called Rum".',
      'The western rummies, gin rummy among them, grew from it. Conquian is stricter than they are: you can meld only with the single card face up in the centre, and must use it or turn it down, and you go out by melding eleven cards, all ten of yours and the last centre card.'
    ],
    facts: [['First record', 'Mexico City, 1857'], ['Pack', '40 cards'], ['Hand', '10 cards'], ['Win', 'Meld all eleven']],
    build: buildConquian },
  { id: 'lifegame', wing: 5, title: 'The Checkered Game of Life', short: 'Checkered Game of Life', date: '1860 CE', rail: 'Game of Life',
    eyebrow: 'Springfield, Massachusetts', status: ['known', 'Rules survive in print'], game: 'lifegame',
    note: 'The table follows Bradley\'s rules; what each spin allows comes from a modern reproduction.',
    body: [
      'Milton Bradley had just set up a colour lithography shop in Springfield, Massachusetts, when he printed The Checkered Game of Life in the winter of 1860. He sold the first few hundred copies himself on a two-day trip to New York, and by 1861 buyers had taken more than 45,000.',
      'Like the Mansion of Happiness it was a moral journey, played with a teetotum. Its squares held the virtues and dangers of a life, from Influence and Fat Office to Poverty, Prison and Ruin. The company Bradley founded later grew it into The Game of Life.',
      'Unlike the Mansion, it let players choose their road: each spin offered moves up, down, across or diagonally, and the first to 100 points won. The board here is laid out as on the company\'s edition of about 1911, newly drawn, with names and numbers in place of the engravings. Bradley\'s patent of 1866 gives the rules; what each number of the teetotum allows follows a modern reproduction. Its darkest square, a stark mark of the moralising of its day, puts a player out of the game.'
    ],
    facts: [['Maker', 'Milton Bradley'], ['Board', '8 × 8, 32 squares in play'], ['Moves', 'A teetotum: up, across or diagonally'], ['Goal', 'First to 100 points'], ['Sold', 'Over 45,000 by 1861']],
    build: buildCheckeredLife },
  { id: 'crokinole', wing: 5, title: 'Crokinole', date: 'by 1876 CE', rail: 'Crokinole',
    eyebrow: 'Ontario · flicked discs', status: ['known', 'Still played'], game: 'crokinole',
    body: [
      'A round board, a dozen discs each, and a fingernail. Players flick their discs from the edge towards the middle, past eight pegs, and try to knock the other side\'s away. A disc that drops into the hole at the centre is worth twenty.',
      'The oldest board known was made in Perth County, Ontario, by Eckhardt Wettlaufer, as a present for his son\'s fifth birthday, in 1875 or 1876. It is now at the Schneider Haus in Kitchener. He was not the first to play: other boards of the 1870s have turned up nearby, and M. B. Ross of New York patented one in 1880. Nobody knows where the game began. Its name seems to come from the French croquignole, a flick of the finger.',
      'It stayed a farmhouse and church-hall game in Ontario for a century. Since 1999 a world championship has been held each June at Tavistock, close to where the oldest board was made.'
    ],
    facts: [['Players', 'Two, or four as partners'], ['Pieces', 'Twelve discs a side, eight pegs'], ['Scores', '5, 10, 15, and 20 in the hole'], ['Must', 'Hit the other side\'s disc, if there is one']],
    note: 'The board has the size and rings of a tournament board. How fast it is, and how far a shot strays, are the hall\'s choice.',
    build: buildCrokinole },
  { id: 'pinochle', wing: 5, title: 'Pinochle', date: 'late 1800s CE', rail: 'Pinochle',
    eyebrow: 'America, from Binokel', status: ['known', 'Still played'], game: 'pinochle',
    body: [
      'Pinochle is bézique\'s American branch. German immigrants brought the Swiss and Swabian game of Binokel to America in the last quarter of the 1800s, and the name was misheard and misspelled into pinochle. By 1889 a St. Louis paper was reporting its popularity in New York.',
      'Early players made up their 48-card packs from other packs; boxed pinochle packs were sold once the game was popular in the early 1900s. It was a favourite of Jewish and Irish immigrants, while most Germans in America kept to Skat. During the First World War Syracuse, New York, banned it as German.',
      'The name may come from the French binocle, eyeglasses. Today the standard form is partnership auction pinochle for four, played in clubs and tournaments. This table plays the two-handed game.'
    ],
    facts: [['Pack', '48 cards: two of each, nine to ace'], ['Players', 'Two here'], ['Melds', 'Pinochle: Q♠ and J♦'], ['Game', '1,000 points']],
    build: buildPinochle },
  { id: 'reversi', wing: 5, title: 'Reversi', date: '1883 CE', rail: 'Reversi',
    eyebrow: 'Victorian England', status: ['known', 'Rules survive in print'], game: 'reversi',
    body: [
      'Two Englishmen, Lewis Waterman and John W. Mollett, each claimed to have invented reversi in 1883, and each called the other a fraud. Whoever was first, the game of flipping discs caught on: the Saturday Review mentioned it in 1886, and the German publisher Ravensburger was making it by 1893.',
      'In 1971 the Japanese salesman Goro Hasegawa patented Othello, which starts from four discs in the centre instead of an empty board. Othello is the version played in tournaments today, and its opening is the one we use here.'
    ],
    facts: [['Board', '8 × 8'], ['Pieces', '64 two-sided discs'], ['Win', 'Most discs showing']],
    build: buildReversiBoard },
  { id: 'halma', wing: 5, title: 'Halma', date: '1883–84 CE', rail: 'Halma',
    eyebrow: 'Massachusetts and Germany', status: ['known', 'Still played, as Chinese checkers'], game: 'halma',
    body: [
      'Halma, from the Greek for "leap", was invented in 1883 or 1884 by George Howard Monks, a surgeon at Harvard Medical School, who drew on an English game called Hoppity. Each player starts with a camp of men in one corner of a 16 × 16 board and races to move them all into the opposite corner, stepping, or leaping over any piece in chains of jumps.',
      'In 1892 a version on a six-pointed star was published as Stern-Halma, "star Halma". Sold in America under a more exotic name, it became Chinese checkers: a game with no link to China, and none to checkers.',
      'At this table you play the two-player game, 19 men a side. Long chains of leaps are the whole art: build ladders of your own men, and borrow the Scribe\'s.'
    ],
    facts: [['Board', '16 × 16'], ['Players', 'Two or four'], ['Moves', 'A step, or chains of leaps'], ['Descendant', 'Chinese checkers']],
    build: buildHalma },
  { id: 'hearts', wing: 5, title: 'Hearts', date: '1880s CE', rail: 'Hearts',
    eyebrow: 'America, and the Black Lady', status: ['known', 'Still played'], game: 'hearts',
    body: [
      'Hearts turned the trick-taking game inside out: you try not to win the cards that count. Its likely ancestor is Reversis, popular in Spain around 1750. Hearts itself appears in the United States in the 1880s: the Standard Hoyle of 1887 says it had been played there for "the last five years".',
      'Black Lady, from 1909, added the queen of spades as a penalty of thirteen and the passing of cards before each hand, and became the American favourite. Shooting the moon, taking every penalty card to turn them on the others, is first recorded in Britain in 1939, where the game is also called Black Maria.',
      'Microsoft Windows shipped a game of Hearts, in fact Black Lady, with every version from Windows 3.1 to Windows 7.'
    ],
    facts: [['Players', 'Four, each for themselves'], ['Pass', 'Three cards: left, right, across, none'], ['Penalties', 'Hearts 1, queen of spades 13'], ['Game', '100: lowest wins']],
    build: buildHearts },
  { id: 'dotsboxes', wing: 5, title: 'Dots and Boxes', date: 'late 19th century CE', rail: 'Dots and Boxes',
    eyebrow: 'France', status: ['known', 'Rules survive in print'], game: 'dotsboxes',
    body: [
      'Dots and Boxes needs only a pencil and paper. The French mathematician Édouard Lucas, best known for the Tower of Hanoi puzzle, published it in the late 19th century as la pipopipette, and it has gone by many names since, from boxes to pigs in a pen.',
      'It looks simple, but it hides deep strategy. Strong players count the chains of boxes forming on the board and give a few boxes away on purpose, to force their opponent to open the long chains. The mathematician Elwyn Berlekamp wrote a whole book about it in 2000.'
    ],
    facts: [['Grid', '4 × 4 boxes'], ['Score', 'Close a box, draw again'], ['Win', 'Most boxes']],
    build: buildDotsBoard },
  { id: 'chinese', wing: 5, title: 'Chinese Checkers', short: 'Chinese Checkers', date: '1892 CE', rail: 'Chinese Checkers',
    eyebrow: 'Germany and the United States', status: ['known', 'Rules survive in print'], game: 'chinese',
    body: [
      'Chinese checkers is neither Chinese nor checkers. It began as Stern-Halma, "star Halma", which the German publisher Ravensburger brought out in 1892: Halma\'s race moved onto a six-pointed star, so that two, three, four or six players could each race their marbles into the opposite point.',
      'In 1928 the American firm J. Pressman & Co. sold the game as Hop Ching Checkers, and the brothers Bill and Jack Pressman soon renamed it Chinese checkers, to suit the fashion of the time for anything from the East. The name stuck, though the game has no Chinese origin.'
    ],
    facts: [['First published', 'Ravensburger, 1892, as Stern-Halma'], ['Renamed', 'J. Pressman & Co., USA, 1928'], ['Board', 'A star of 121 holes']],
    build: buildChinese },
  { id: 'kriegspiel', wing: 5, title: 'Kriegspiel', short: 'Kriegspiel (chess in the dark)', date: '1899 CE', rail: 'Kriegspiel',
    eyebrow: 'England · chess with an umpire', status: ['known', 'Still played'], game: 'kriegspiel',
    note: 'The screen and the umpire\'s board are made for the hall. The table plays the rules of the Chess Variant Pages, with the umpire answering "Any?" every turn; the Scribe plays blind as well, from its own pieces and what the umpire says, and is stronger at taking pieces than at finding a mate.',
    body: [
      'Kriegspiel is chess in which neither player sees the other\'s pieces. Each sits at a board of their own, with a screen between them, and an umpire with a third board sees everything. A player tries a move; the umpire says "No" if it is not legal, and the player tries again. He announces only what both may know: that a move was made, the square of a capture but not the pieces, a check and the line it comes along, and whether a pawn can capture. Everything else must be worked out.',
      'Henry Michael Temple made the game in 1899, borrowing his name from the Kriegsspiel, the war game played on maps that Georg von Reisswitz devised in 1812 for the training of Prussian officers. Strong players took it up, and it has been played ever since in chess clubs. At the RAND Corporation the staff played it across a partition; online it is played as Wild 16 on the Internet Chess Club.'
    ],
    facts: [['Board', 'Your own; the umpire\'s sees all'], ['Umpire', '"No", captures, checks, "Try!"'], ['Made by', 'Henry Michael Temple, 1899'], ['Win', 'Checkmate, blind']],
    build: buildKriegspiel },
  { id: 'landlord', wing: 5, title: 'The Landlord\'s Game', date: '1904 CE', rail: 'Landlord\'s Game',
    eyebrow: 'United States', status: ['known', 'Rules survive in the patent'], game: 'landlord',
    note: 'The board follows the drawing in Magie\'s patent, space for space. At the table you play the patent\'s rules against the Scribe, three times round by default or five as the patent has it.',
    body: [
      'Lizzie Magie was granted U.S. Patent 748,626 for The Landlord\'s Game on January 5, 1904. She meant it as a lesson. A follower of the economist Henry George, she wanted players to feel how land monopoly enriches landlords and ruins everyone else, and she gave the game two sets of rules: one that rewarded monopoly, and one that rewarded shared prosperity.',
      'For years players made their own boards, adding the streets of their own towns; Quakers in Atlantic City gave it theirs. In 1935 Parker Brothers bought a version from Charles Darrow, published it as Monopoly and credited him as its inventor. Magie\'s part came back to light in the 1970s, when Ralph Anspach dug up her patents while fighting Parker Brothers in court over his game Anti-Monopoly.'
    ],
    facts: [['Patent', 'U.S. 748,626, 1904'], ['Inventor', 'Lizzie Magie'], ['Descendant', 'Monopoly (1935)']],
    build: buildLandlord },
  { id: 'touring', wing: 5, title: 'Touring', date: '1906 CE', rail: 'Touring',
    eyebrow: 'United States', status: ['known', 'Rules survive in the patent'], game: 'touring',
    note: 'The cards are painted for the hall, not copied from the old packs. The trip is the patent\'s 50 miles. The hand of five and the draw of one card a turn come from Parker Brothers\' later rules, a delay costs your latest mileage cards, and if the pack runs out a fourth time the car further along wins.',
    body: [
      'In August 1906 William Janson Roche of New Bethlehem, Pennsylvania, filed a patent for a card game that raced motor cars, and it was granted that November as U.S. Patent 836,537. The Wallie Dorr Company published it as Touring, a hundred cards in a small red box, when a motor car was still a novelty on American roads.',
      'You need a Go before you can drive, mileage cards of 1, 3, 5 and 10 miles to cover the distance, and luck: the other player can hand you a Collision, a Puncture or Out of Gasoline, and every hour of delay costs the miles you could have run in it. Within city limits the speed limit is 5 miles an hour; in the country, 10. The trip must be finished exactly.',
      'Parker Brothers bought the game in 1925 and kept it in print for half a century, raising the mileage as cars grew faster: by 1937 the cards ran to 30 miles, by 1965 to 75, with freeways and populated areas for country roads and city limits. In 1954 Edmond Dujardin, at Arcachon in south-west France, brought out 1000 Bornes, "a thousand milestones", so close to Touring that it is widely believed to come from it. Parker Brothers took it to America in 1962 as Mille Bornes, and Touring was dropped in the 1970s.'
    ],
    facts: [['Patent', 'U.S. 836,537, 1906'], ['Inventor', 'William Janson Roche'], ['Pack', '100 cards'], ['Descendant', 'Mille Bornes (1954)']],
    build: buildTouring },
  { id: 'lattaque', wing: 5, title: 'L\'Attaque', date: '1909 CE', rail: 'L\'Attaque',
    eyebrow: 'France, then Britain', status: ['known', 'Rules survive in print'], game: 'lattaque',
    note: 'The pieces are painted for the hall, not copied from the printed figures, and where the lakes lie and the draw after 200 quiet moves are the hall\'s rules. With a friend at this screen, each army is shown only behind a hand-off screen.',
    body: [
      'Hermance Edan filed a French patent on 26 November 1908 for a "jeu de bataille avec pièces mobiles sur damier", a battle game with moving pieces on a chequered board, and it was granted in 1909. The historian Thierry Depaulis traces it to a game Edan had worked out in the 1880s. From 1910 the firm Au Jeu Retrouvé sold it as L\'Attaque, and it reached Britain before the First World War.',
      'Its idea was new to Western board games: each side sees only its own ranks. A piece is shown only when it fights, so a player bluffs, probes with Scouts and remembers what every fight revealed. The armies are those of the Belle Époque, from a Commander-in-chief down to sergeants, with sappers who clear mines and a spy who alone can take the commander.',
      'In 1925 H. P. Gibson & Sons of London bought the rights and sold it for some fifty years, first as L\'Attaque and later as The Attack; their Tri-tactics of 1932 joined it to its sea and air cousins, Dover Patrol and Aviation. Stratego, first published in the Netherlands in 1946, is very nearly the same game with more pieces. L\'Attaque has been called a descendant of the Chinese animal game Jungle, in Wing VI, but R. C. Bell pointed out that Jungle was first published in the twentieth century, too late to be its parent.'
    ],
    facts: [['Patent', 'France, filed 1908, granted 1909'], ['Inventor', 'Hermance Edan'], ['Board', '9 × 10 squares, with three lakes'], ['Descendant', 'Stratego (1946)']],
    build: buildLattaque },
  { id: 'gin', wing: 5, title: 'Gin Rummy', date: '1909 CE', rail: 'Gin Rummy',
    eyebrow: 'New York, then Hollywood', status: ['known', 'Still played'], game: 'gin',
    body: [
      'Gin rummy was worked out in New York in 1909, or a year or two later, by Elwood T. Baker, a whist and bridge player, and his son C. Graham Baker, who named it gin, after the drink. It came from the older rummies: pagat.com names Conquian and the American game of rum, and David Parlett sees Conquian as its forerunner.',
      'For thirty years it stayed a New York game. Then in 1941 it became a Hollywood craze, and from there it spread across the country; the next year The Bridge World published laws for it. A survey of 1947 found that as many people had learned gin during the Second World War as had learned pinochle, cribbage, poker and bridge put together.',
      'Ten cards, one draw and one discard a turn, and the knock: stop the hand whenever your unmatched cards come to ten or less, and hope the other player cannot undercut you.'
    ],
    facts: [['Players', 'Two'], ['Deal', 'Ten cards each'], ['Knock', 'Deadwood 10 or less; gin with none'], ['Game', '100 points']],
    build: buildGin },
  { id: 'belote', wing: 5, title: 'Belote', date: '1921 CE', rail: 'Belote',
    eyebrow: 'France · the jack and the nine of trumps', status: ['known', 'Still played'], game: 'belote',
    body: [
      'France has played cards for six centuries, and its favourite game is only about a century old. The first two books of rules for belote were printed in Paris in 1921. Both call it a newcomer, and one says it was not much in vogue. By the Second World War it was among the most popular card games in the country.',
      'It has relatives all round it. In klaverjas in the Netherlands, jass in Switzerland and the klaberjass of Jewish card players, the jack and the nine of trumps leap over the ace in just the same way. A Dutch book of 1821 already describes a game of the family.',
      'The name is also a call. A player with the king and queen of trumps says "belote" on playing the first of them and "rebelote" with the second. In everyday French, "rebelote" now means "here we go again".'
    ],
    facts: [['Players', 'Four, in two partnerships'], ['Pack', 'Thirty-two cards'], ['Best card', 'The jack of trumps, 20 points'], ['Points', '162 in a deal']],
    build: buildBelote },
  { id: 'bridge', wing: 5, title: 'Contract Bridge', date: '1925 CE', rail: 'Contract Bridge',
    eyebrow: 'From whist, by way of London and New York', status: ['known', 'Still played'], game: 'bridge',
    note: 'The Scribes bid a simple natural system of their own: points, five-card majors, 1NT on 15 to 17.',
    body: [
      'Bridge grew out of whist. Biritch, or Russian whist, brought in the dummy hand, no-trump play and the score kept above and below the line; John Collinson printed its rules in London in 1886. Bridge whist was the rage of Britain and America in the 1890s, and London\'s Portland Club took it up in 1894. Auction bridge, from 1904, let the players bid against each other for the right to name trumps.',
      'Contract bridge added one idea: only the tricks you bid count towards a game, so the auction became the heart of the game. Players had tried it before, but in 1925, on a cruise, Harold Vanderbilt rewrote the scoring and added vulnerability, and his rules swept the world. By 1941 a survey found bridge played in 44 per cent of American households.',
      'The first official world championship was held in Budapest in 1937, and the World Bridge Federation was founded in 1958. Today bridge is a mind sport, played in clubs, at tournaments and online.'
    ],
    facts: [['Players', 'Four, in two partnerships'], ['Auction', 'One to seven, clubs to no trumps'], ['Dummy', 'Declarer\'s partner, face up'], ['Game here', 'Chicago (four deals) or a rubber']],
    build: buildBridge },
  { id: 'salvo', wing: 5, title: 'Salvo', date: '1931 CE', rail: 'Salvo',
    eyebrow: 'United States, from an older game on paper', status: ['known', 'Rules survive in print'], game: 'salvo',
    note: 'The sheet is drawn for the hall in the manner of the old pads, not copied from any one. The fleet of nine ships follows the University of Waterloo\'s Elliott Avedon Museum. Each shot is answered at once and a hit names its ship, and a round always ends with both sides\' salvos: those are the hall\'s rules. Turn off Finish the round under Options for the stricter game, where the first to sink the whole fleet wins.',
    body: [
      'Long before it came in a box, this was a game for two people with a pencil each and a sheet of squared paper. It is thought to date from the First World War, and Russian officers are said to have played it even earlier. Each player draws a secret fleet on one grid and fires at the other player\'s on another, calling squares like map references: "G6!" "Miss."',
      'In 1931 the Starex company sold it in the United States as Salvo, a pad of printed sheets, and others followed: Strathmore\'s Combat, Milton Bradley\'s Broadsides, a Salvo from Skill-Test Games of South Bend, Indiana, in 1942. In the salvo rule that gave the game its name, you fire one shot for every ship you still have afloat, so every ship lost weakens your next broadside.',
      'In 1967 Milton Bradley made it Battleship, with plastic pegboards and little ships, and the paper game became the plastic one most people know. It has been an electronic game, a computer game and a film since. The pencil and paper still work.'
    ],
    facts: [['Sea', '10 × 10 squares, A to J and 1 to 10'], ['Fleet', 'Nine ships, 20 squares'], ['Salvo', 'One shot for each ship afloat'], ['Descendant', 'Battleship (1967)']],
    build: buildSalvo },
  { id: 'eights', wing: 5, title: 'Crazy Eights', date: '1930s CE', rail: 'Crazy Eights',
    eyebrow: 'United States · match and shed', status: ['known', 'Still played'], game: 'eights',
    body: [
      'Match the suit or match the number, and when you can do neither, hope for an eight. The game turns up in American card books in the 1930s as plain Eights. The "crazy" came in the 1940s, and is usually explained by Section 8, the rule under which the US Army discharged men it judged mentally unfit.',
      'Few games have so many forms. It is Mau-Mau in Germany, Tschausepp in Switzerland, Pesten in the Netherlands and Switch in Britain, and nearly every family adds its own cards that skip a player or make the next one draw two. The commonest of those are here under Options.',
      'Since the 1970s the same idea has also been sold in packs made specially for it.'
    ],
    facts: [['Players', 'Two to six here'], ['Pack', 'Fifty-two cards'], ['Goal', 'Be first out of cards'], ['Wild', 'Every eight']],
    build: buildEights },
  { id: 'spades', wing: 5, title: 'Spades', date: 'late 1930s CE', rail: 'Spades',
    eyebrow: 'Cincinnati, then the world', status: ['known', 'Still played'], game: 'spades',
    body: [
      'Spades is a whist game with a bridge-like bid, simplified: spades are always trumps, and each player says how many tricks they will take. The bridge writer George Coffin traced it to Cincinnati, Ohio, between 1937 and 1939.',
      'American soldiers carried it round the world in the Second World War, and veterans brought it home, where with the GI Bill it took hold in colleges and home games. It stayed popular wherever American troops were stationed.',
      'Its scoring punishes greed as well as failure: every trick over the bid is a bag, and ten bags cost a hundred points. The nil bid, promising to take nothing, turns a hopeless hand into a hundred.'
    ],
    facts: [['Players', 'Four, in two partnerships'], ['Trumps', 'Always spades'], ['Score', '10 a trick bid; bags cost 100 at ten'], ['Game', '500 points']],
    build: buildSpades },
  { id: 'canasta', wing: 5, title: 'Canasta', date: '1939 CE', rail: 'Canasta',
    eyebrow: 'Uruguay · the basket', status: ['known', 'Still played'], game: 'canasta',
    body: [
      'Two bridge partners in Montevideo, the lawyer Segundo Santos and the architect Alberto Serrato, wanted a game that took less time than bridge and was as absorbing. What they made was a rummy with two packs, wild cards, and a pile that could swing the whole hand. Canasta means basket.',
      'The usual date is 1939, though one history of playing cards puts it nearer 1947. It spread through South America, reached the United States about 1949, and for a few years was the craze of the age. The inventors never patented it, and earned nothing from it.',
      'It left a mark on the pack itself. Canasta needs four jokers, and from about 1950 card makers began to put two in every pack where there had been one.'
    ],
    facts: [['Players', 'Two here; four in partnerships'], ['Pack', 'Two packs and four jokers: 108 cards'], ['Goal', 'Melds of seven or more'], ['Win', '5,000 points, or one hand']],
    build: buildCanasta },
  { id: 'kalah', wing: 5, title: 'Kalah', date: '1940 CE', rail: 'Kalah',
    eyebrow: 'United States', status: ['known', 'Rules survive in print'], game: 'kalah',
    body: [
      'Kalah is mancala made for the modern West. William Julius Champion Jr., a Yale graduate, devised it in 1940 from the African and Asian sowing games he had read about, began selling it in 1944, and patented it in the 1950s. His Kalah Game Company, founded in 1958 in Holbrook, Massachusetts, made sets into the 1970s.',
      'Champion sold it as an educational game, and towns and schools held Kalah tournaments in the early 1960s. It became a favourite of computer scientists too: programs could play some sizes perfectly by 2001, and later analysis shows that with perfect play the first player usually wins.'
    ],
    facts: [['Inventor', 'William Julius Champion Jr., 1940'], ['Made in', 'Holbrook, Massachusetts'], ['Family', 'Mancala']],
    build: buildKalah },
  { id: 'hex', wing: 5, title: 'Hex', date: '1942 CE', rail: 'Hex',
    eyebrow: 'Copenhagen and Princeton', status: ['known', 'Rules survive in print'], game: 'hex',
    body: [
      'The Danish poet and mathematician Piet Hein invented Hex at the Niels Bohr Institute in Copenhagen and published it in the newspaper Politiken on 26 December 1942, under the name Polygon. In 1948 or 1949 John Nash came up with the same game at Princeton, where his fellow students called it Nash, or John. Parker Brothers sold it as Hex in 1952, and Martin Gardner wrote it up in Scientific American in 1957.',
      'Hex has two remarkable properties. It can never be drawn, because a full board always holds exactly one winning chain. And Nash proved that the first player can always win with perfect play, without showing how: the argument is called strategy stealing. That is why players today often use the swap rule. Here you always move first, and you can turn the swap rule on for an even game.'
    ],
    facts: [['Invented', 'Piet Hein, 1942; John Nash, 1948–49'], ['Board', 'A rhombus of hexagons, 11 × 11 by tradition'], ['Draws', 'Impossible']],
    build: buildHex },
  { id: 'pig', wing: 5, title: 'Pig', date: '1945 CE', rail: 'Pig',
    eyebrow: 'United States · a folk dice game', status: ['known', 'Still played'], game: 'pig',
    body: [
      'One die, and one question: throw again, or stop while you are ahead? Every throw adds to the turn, and a one takes the whole turn away. John Scarne printed the rules in 1945 in Scarne on Dice, but Pig is a folk game and may well be older.',
      'It looks like luck, and mostly it is. Stopping at twenty is a good rule of thumb. But the best play depends on both scores, and it was not known until Todd Neller and Clifton Presser of Gettysburg College worked it out by computer and published it in 2004. The player who starts wins just over 53 games in a hundred.',
      'Many games since have been built on the same question, which Reiner Knizia calls jeopardy. Pass the Pigs, thrown with little plastic pigs in place of the die, is the best known.'
    ],
    facts: [['Players', 'Two or more'], ['Pieces', 'One die'], ['Goal', 'First to 100'], ['Beware', 'The one']],
    build: buildPig },
  { id: 'fourrow', wing: 5, title: 'Four in a Row', date: 'a patent of 1946', rail: 'Four in a Row',
    eyebrow: 'The Captain\'s Mistress, and other tales', status: ['known', 'Still played'], game: 'fourrow',
    body: [
      'Drop a ball down a chute and it falls as far as it can. That is all that separates this from Noughts and Crosses, and it changes everything: each ball you drop gives the other player the place above it.',
      'The old name for it is the Captain\'s Mistress. Captain Cook, they say, spent so many evenings in his cabin over the game that his crew guessed at another reason. It is a good story, and nobody has found any evidence for it. The earliest proof of a game of dropped pieces and lines is an American patent filed by Theodore Duncan in 1946. A wooden set with chutes and balls was once dated to about 1905, but it carries the name of a cognac that was advertising the same set in the 1970s.',
      'The plastic form that most people know came out in 1974. In 1988 James D. Allen and Victor Allis, working separately, showed that whoever goes first can always win, beginning in the middle.'
    ],
    facts: [['Players', 'Two'], ['Board', 'Seven chutes, six deep'], ['Balls', '21 each'], ['Solved', 'A win for the first player (1988)']],
    build: buildFourRow },
  { id: 'shutbox', wing: 5, title: 'Shut the Box', date: 'by 1958 CE', rail: 'Shut the Box',
    eyebrow: 'The Channel Islands and England · pub game', status: ['known', 'Still played'], game: 'shutbox',
    body: [
      'Nine numbered tiles in a wooden box, and two dice. Throw, shut tiles that add up to the throw, and go on until nothing fits. Whatever is left standing counts against you, and to shut all nine is to shut the box.',
      'You will often read that Norman sailors played it in the 12th century, or two hundred years ago. Nobody has shown a document for either. What is on record is much later: Timothy Finn\'s Pub Games of England has a Mr "Chalky" Towbridge bringing it from the Channel Islands in 1958, and the Brewing Review of 1967 tells of it in Manchester pubs.',
      'There is more to it than luck. A 9 can be shut as the 9 itself, or as 4 and 5, or 1, 2 and 6, and shutting the high tiles first is nearly always right, since the low ones are easier to use later.'
    ],
    facts: [['Players', 'Any number, in turn'], ['Pieces', 'Nine tiles (or twelve), two dice'], ['Score', 'The tiles left open; lowest wins'], ['Best', 'Shut the box: nothing']],
    build: buildShutBox },
  { id: 'wing6', wing: 6, title: 'Games of the World', short: 'Wing VI', date: 'Across the oceans', rail: 'Wing VI',
    eyebrow: 'Wing VI · Librarium Archives', status: null, begin: 'mutorere',
    body: [
      'The other wings follow one long road, from Egypt and Mesopotamia through Europe to the shop shelf. But play has many homelands. This wing gathers games from the Pacific, Africa, Asia and the Americas: some ancient, some first written down by visitors, most still played today.',
      'All thirty-eight tables are open: Mū tōrere from Aotearoa New Zealand, Shogi, Gomoku, Sugoroku, Hanafuda and Karuta from Japan, Ganjifa from Mughal India, Ma Diao, Tien Gow, Sic Bo, Dou Dizhu and Jungle from China, Teen Patti and Carrom from India, Zohn Ahl from the Kiowa, Puluc from the Maya, Liar\'s Dice from the Andes, Generala from Latin America, Truco from Argentina and Uruguay, Adugo from the Bororo of Brazil, Nard from Iran and the Caucasus, Toguz Korgool from Kyrgyzstan, Makruk from Thailand, Bagh-chal from Nepal, Sixteen Soldiers from Sri Lanka and Bangladesh, Sungka from the Philippines, Surakarta from Java, Kōnane from Hawaiʻi, Yut Nori and Janggi from Korea, Fanorona from Madagascar, Bao from the Swahili coast, Morabaraba from southern Africa, Dara from Nigeria and Niger, Seega and Tâb from Egypt, and Dablot and Sáhkku from the Sámi of the far north.'
    ],
    facts: [['Tables', 'Mū tōrere, Shogi, Gomoku, Sugoroku, Hanafuda, Karuta, Ganjifa, Ma Diao, Tien Gow, Sic Bo, Teen Patti, Carrom, Dou Dizhu, Jungle, Zohn Ahl, Puluc, Liar\'s Dice, Truco, Generala, Adugo, Nard, Toguz Korgool, Makruk, Bagh-chal, Sixteen Soldiers, Sungka, Surakarta, Kōnane, Yut Nori, Janggi, Fanorona, Bao, Morabaraba, Dara, Seega, Tâb, Dablot Prejjesne, Sáhkku']],
  },
  { id: 'mutorere', wing: 6, title: 'Mū tōrere', date: 'first described in 1917', rail: 'Mū tōrere',
    eyebrow: 'Aotearoa New Zealand · Māori', status: ['known', 'Still played'], game: 'mutorere',
    body: [
      'Mū tōrere is a Māori game for two, played on a star of eight arms, the kewai, round a centre, the pūtahi, drawn on the ground or carved in wood. The board has been likened to an octopus. Each player has four men, and the aim is to leave the other player no move at all.',
      'It was first described in print by Elsdon Best in 1917. Scholars still debate whether it is wholly Māori or partly an answer to the draughts that settlers brought, and accounts of its rules differ. It looks simple, but settlers who thought so are said to have lost to it again and again. Played perfectly, it is a draw.'
    ],
    facts: [['Board', 'Eight arms and a centre'], ['Men', 'Four each'], ['Win', 'Leave the other side no move']],
    build: buildMuTorere },
  { id: 'shogi', wing: 6, title: 'Shogi', short: 'Shogi (Japanese Chess)', date: 'oldest pieces c. 1058 CE', rail: 'Shogi',
    eyebrow: 'Japan', status: ['known', 'Still played'], game: 'shogi',
    body: [
      'Shogi, Japanese chess, belongs to the same family as chaturanga and xiangqi. The oldest pieces yet found, sixteen of them, were dug up at Kōfuku-ji in Nara beside a wooden plaque dated 1058, and they already have the five-sided shape of modern pieces.',
      'Both sides\' pieces are the same colour: only the way a piece points shows whose it is. That made possible shogi\'s great invention of the 16th century, the drop. A captured piece changes sides, and its captor can put it back on the board later, so the game never thins out. Ōhashi Sōko set down the standard rules in 1636.'
    ],
    facts: [['Board', '9 × 9'], ['Pieces', 'One colour, pointing at the enemy'], ['Drops', 'Captured pieces come back into play']],
    build: buildShogi },
  { id: 'gomoku', wing: 6, title: 'Gomoku', date: 'named renju in 1899', rail: 'Gomoku',
    eyebrow: 'Japan', status: ['known', 'Still played'], game: 'gomoku',
    body: [
      'Gomoku narabe, "five pieces in a row", is played with the stones and board of Go: whoever first sets five stones in an unbroken line wins. Games of getting five in a row are played across East Asia, as wuziqi in China, omok in Korea and caro in Vietnam.',
      'On 6 December 1899 the Japanese journalist Kuroiwa Ruikō gave the serious game the name renju, "connected pearls", in his newspaper Yorozu Chōhō. Renju later put restrictions on black, the first player, and with good reason: in 1994 Victor Allis showed by computer that in freestyle gomoku on a 15 × 15 board, black can always win. Both games are played at this table: choose Renju under Options.'
    ],
    facts: [['Board', '15 × 15, or a Go board'], ['Renju', 'Named by Kuroiwa Ruikō, 1899'], ['Solved', 'A first-player win (Allis, 1994)']],
    build: buildGomoku },
  { id: 'sugoroku', wing: 6, title: 'Sugoroku', short: 'Sugoroku (the Tōkaidō)', date: 'by c. 1700 CE', rail: 'Sugoroku',
    eyebrow: 'Japan · a picture race to Kyoto', status: ['known', 'Still played'], game: 'sugoroku',
    body: [
      'A sheet of woodblock pictures, one die, and a road. E-sugoroku, picture sugoroku, is a cousin of the Goose and of Snakes and Ladders, and in Edo-period Japan it was sold by the sheet. By about 1700 the favourite kind was a journey, and the favourite journey was the Tōkaidō, the highway from Edo, now Tokyo, to Kyoto, with its fifty-three stations. Nearly every sheet begins at the bridge of Nihonbashi. The finish is called agari.',
      'The great print designers drew them. Hiroshige, whose views of the fifty-three stations are among the best-known prints in the world, made Tōkaidō boards in the 1850s, one of them after a comic novel about two hopeless travellers. Other sheets follow a career, a kitchen, a theatre or the gods.',
      'The name is borrowed. An older game, ban-sugoroku, was a kind of backgammon, and had nearly died out by then. The pictures on this sheet are the hall\'s own.'
    ],
    facts: [['Players', 'Two to four'], ['Pieces', 'One die, one piece each'], ['The road', '53 stations, Edo to Kyoto'], ['Finish', 'Agari, by an exact throw']],
    build: buildSugoroku },
  { id: 'koikoi', wing: 6, title: 'Hanafuda', short: 'Hanafuda (Koi-koi)', date: 'by 1816 CE (Edo period)', rail: 'Hanafuda',
    eyebrow: 'Japan', status: ['known', 'Still played'], game: 'koikoi',
    body: [
      'Hanafuda, "flower cards", emerged in Edo-period Japan after repeated bans on Western-style playing cards. The earliest record is from 1816, when hana-awase, its forerunner, was banned as a gambling game. There are no numbers and no suits as Europe knew them: forty-eight small cards in twelve suits, one for each month, each shown by its plant, from the pine of January to the paulownia of December. By the 19th century the twelve-month pack was standard.',
      'Each month has four cards, some worth more than others: brights such as the crane and the moon, animals such as the boar and the deer, poem ribbons, and plain cards. In 1889 a small company in Kyoto was founded to make hanafuda packs. It was called Nintendo.',
      'Koi-koi, the game at this table, is a two-player matching game: collect combinations, then decide whether to stop or to call "koi-koi" and push your luck. These cards are painted for the hall after the traditional designs of the Edo-period packs, each month\'s plant in its customary colours, not copied from any printed pack; a caption on each gives its month, what it shows and its worth.'
    ],
    facts: [['Cards', '48, four for each month'], ['Kinds', 'Brights, animals, ribbons, plain'], ['Maker', 'Nintendo, founded 1889 for hanafuda'], ['Game here', 'Koi-koi, for two']],
    build: buildKoikoi },
  { id: 'karuta', wing: 6, title: 'Karuta', short: 'Karuta (the Hundred Poems)', date: 'competitions since 1904 CE', rail: 'Karuta',
    eyebrow: 'Japan · Hyakunin Isshu', status: ['known', 'Still played'], game: 'karuta',
    body: [
      'Someone reads a poem aloud. Two players kneel over fifty cards, each with the last words of a poem, and the first to touch the right one takes it. The best do not wait for the last words, or even the second line. Seven of the hundred poems can be told from all the others by a single syllable.',
      'The poems are the Hyakunin Isshu, one each by a hundred poets, gathered by Fujiwara no Teika in the 13th century. Cards of them were a pastime of lords and nobles, until woodblock printing made them cheap enough for everyone in the Edo period. They are still brought out at New Year.',
      'In 1904 the journalist Kuroiwa Ruikō held a competition in Tokyo, and the modern sport grew from it. In 1942 the poems were put aside, since so many are about love, and a patriotic hundred took their place until the war was over. Now the champions, the Meijin and the Queen, are decided every January at Ōmi Shrine in Ōtsu.'
    ],
    facts: [['Poems', 'One hundred, by a hundred poets'], ['On the mat', 'Fifty cards; fifty more are read'], ['Told by one syllable', 'Seven poems'], ['Wins', 'The first side with no cards left']],
    note: 'On a competition card there are only kana, without the marks that turn ka into ga. Here the reading is printed too, and the Labels switch takes it away. Both sides\' cards face you. The English lines are the hall\'s own.',
    build: buildKaruta },
  { id: 'ganjifa', wing: 6, title: 'Ganjifa', date: '16th century CE', rail: 'Ganjifa',
    eyebrow: 'Persia and Mughal India', status: ['recon', 'Rules partly reconstructed'], game: 'ganjifa',
    note: 'Our own paintings after the style of Mughal packs. The game at this table is a modern reconstruction from English and Indian accounts of the 19th to the 21st centuries: the order of the cards, the opening by the mir, the hukm and the rule of following are theirs, but how they scored and some of the leads are not recorded well, and the hall fills those gaps.',
    body: [
      'Ganjifa are round cards, painted by hand and lacquered. They came to India from Persia and were popular at the Mughal court in the 16th century: in 1527 the emperor Babur sent a pack as a gift. Court packs were made of ivory inlaid with stones, or of tortoiseshell; bazaar packs of wood, palm leaf, stiffened cloth or pasteboard.',
      'A Mughal pack has 96 cards in eight suits of twelve: ten numerals and two court cards, the mir (king) and the wazir (minister). The suits are slaves, crowns, swords, red gold coins, harps, bills of exchange, white gold coins and cloth. In Dashavatara packs the ten suits are the ten avatars of Vishnu, from the fish and the tortoise onwards.',
      'The game is for three or more players, each for themselves, taking tricks without trumps. In half the suits the numerals rank backwards, the ace highest, and which suit leads depends on whether the game is played by day or by night. Western cards and their games pushed ganjifa aside in the 20th century, but it is still painted in Sawantwadi, Odisha and Bishnupur, among other places.'
    ],
    facts: [['Mughal pack', '96 cards, eight suits'], ['Court cards', 'Mir and wazir'], ['Dashavatara', 'Ten suits, the avatars of Vishnu'], ['Game here', 'Three players, by day or by night']],
    build: buildGanjifa },
  { id: 'madiao', wing: 6, title: 'Ma Diao', date: 'by c. 1600 CE', rail: 'Ma Diao',
    eyebrow: 'China · the late Ming', status: ['recon', 'Rules partly reconstructed'], game: 'madiao',
    note: 'The table plays the heart of the game, eight tricks with the banker needing two, and its main payments. The faces are our own drawings, not copies of a pack.',
    body: [
      'Ma diao was the great card game of late Ming China. It was played with forty money cards in four suits, Cash, Strings of cash, Myriads and Tens of Myriads, the units a merchant counted in. The pack was recorded in the 15th century, and the writers Pan Zhiheng and Feng Menglong set down the rules in the early 17th.',
      'Three players stand together against the banker, who has to take two of the eight tricks; the name is often read as a horse with one leg lifted. The high cards showed heroes of the novel Water Margin. The Kangxi Emperor banned the making and selling of the cards in 1691, but officials and even the imperial family went on playing.',
      'Under the Qing the rules grew ever more elaborate. Later games dropped the Tens suit, and games of drawing and discarding with several three-suited packs led, in the 19th century, to mahjong, whose circles, bamboo and characters still echo the coins, strings and myriads.'
    ],
    facts: [['Pack', '40 money cards, four suits'], ['Players', 'Four: a banker against three'], ['Banker', 'Must take two of eight tricks'], ['Descendant', 'Mahjong']],
    build: buildMadiao },
  { id: 'tiengow', wing: 6, title: 'Tien Gow', short: 'Tien Gow (Chinese dominoes)', date: 'rules written c. 1610 CE', rail: 'Tien Gow',
    eyebrow: 'China · Heaven and Nine', status: ['known', 'Still played'], game: 'tiengow',
    note: 'The tiles are made for the hall in ebony with white and red pips, after the traditional sets. The table plays the heart of the game as pagat.com gives it: the sets, the rule for the last trick and the settlement against four tricks, with the banker\'s payments doubled; the doubling for how the last trick is won and the banker\'s growing stakes are left out.',
    body: [
      'Chinese dominoes are long, narrow tiles of ebony, thirty-two to a set, with every throw of two dice on them: eleven pairs that appear twice, the civil suit, and ten that appear once, the military. Tien Gow, "Heaven and Nine", is their great trick-taking game for four. A player leads one tile, a pair or a set of up to four; the others must play as many tiles, and beat the lead only with a higher play of the very same kind, or throw their tiles away face down. Whoever takes the last trick wins the hand.',
      'Dominoes were first recorded in China in the 13th century, when Zhou Mi listed them among the goods peddlers sold in Hangzhou, and a legend has them set in order in 1120, under the emperor Huizong. The earliest written rules for Tien Gow are Pan Zhiheng\'s, of about 1610, and his game had no sets of three or four. The suits were first called Chinese and barbarian; the Qing renamed them civil and military. The same tiles are used for Pai Gow, which takes its order of the tiles from Tien Gow.'
    ],
    facts: [['Tiles', '32 Chinese dominoes, eight each'], ['Suits', 'Civil (22) and military (10)'], ['Highest', 'Heaven, 6-6, and the nines'], ['Win', 'Take the last trick']],
    build: buildTiengow },
  { id: 'sicbo', wing: 6, title: 'Sic Bo', date: 'traditional', rail: 'Sic Bo',
    eyebrow: 'China · dai siu, big and small', status: ['known', 'Still played'], game: 'sicbo',
    body: [
      'Three dice are shaken under a cover while the players bet on how they will fall: big or small, a pair, a triple, or the exact total. Sic bo means precious dice. Its other name, dai siu, big and small, is the one you hear most in Macau.',
      'It is always called ancient, and three dice are old in China, but we have found no source that gives this game a date, and so the plaque does not. Chinese immigrants are said to have brought it to the United States early in the 20th century. England had three-dice games of its own, grand hazard and chuck-a-luck, and Crown and Anchor in Wing IV is the same idea with signs for numbers.',
      'The cloth is a lesson in odds. The longer the shot, the better it pays and the more the bank keeps: under three counters in a hundred on Big and Small, but eighteen on a pair.'
    ],
    facts: [['Players', 'Any number, against the bank'], ['Dice', 'Three'], ['Big and Small', 'Pay 1 to 1, but lose to any triple'], ['Longest shot', 'A triple of your number, 180 to 1']],
    build: buildSicbo },
  { id: 'teenpatti', wing: 6, title: 'Teen Patti', date: 'traditional', rail: 'Teen Patti',
    eyebrow: 'India · three cards, seen or unseen', status: ['known', 'Still played'], game: 'teenpatti',
    body: [
      'The name is Hindi for "three cards", and that is all you get. The rest is nerve. You need not even look at them: a player who bets blind pays half as much as one who has seen their cards, and the others have to guess what that confidence is worth.',
      'It is nearly the same game as British three-card brag, and is generally thought to come from it, though nobody has shown when or how it crossed over. Many families play it at Diwali. It is also called Flush, or Flash.',
      'Its best moment is the sideshow. When everyone left has seen their cards, a player may ask the one before them for it: the two compare hands in private, and the worse one folds without a word to the rest of the table.'
    ],
    facts: [['Players', 'Two to six here'], ['Pack', 'Fifty-two cards, three each'], ['Best hand', 'Three aces'], ['Goal', 'Win the pot, with the cards or without']],
    build: buildTeenPatti },
  { id: 'carrom', wing: 6, title: 'Carrom', date: 'traditional', rail: 'Carrom',
    eyebrow: 'India · the striker', status: ['known', 'Still played'], game: 'carrom',
    body: [
      'Carrom is billiards for a tabletop, with a finger for a cue. Each side flicks a heavy striker from between its base lines to send nine wooden men into the corner pockets. The red queen is worth three points, but only to a player who pockets a man of their own straight after her.',
      'It comes from the Indian subcontinent, and nobody has shown when it began. State competitions were held in India in the early 20th century, and Sri Lanka was playing tournaments by 1935. The International Carrom Federation was formed at Chennai in 1988, and set down the laws used at this table.',
      'A fine powder is dusted over the board so that the men glide. North America has a carrom of its own, developed around 1890 and sold in the form Henry L. Haskell gave it.'
    ],
    facts: [['Players', 'Two, or four as partners'], ['Pieces', 'Nine men a side, the queen, the striker'], ['Board', '74 cm square, with four pockets'], ['Win', 'All nine in, and the queen covered']],
    note: 'The hall puts back the men that come out as dues, and leaves out the laws about hands, time and the umpire.',
    build: buildCarrom },
  { id: 'doudizhu', wing: 6, title: 'Dou Dizhu', date: '20th century CE', rail: 'Dou Dizhu',
    eyebrow: 'China · fight the landlord', status: ['known', 'Still played'], game: 'doudizhu',
    body: [
      'One player is the landlord, with twenty cards and the lead. The other two are peasants with seventeen each, and they win or lose together. The name, "fight the landlord", goes back to the land reform of the 1950s, when peasants were urged to rise against the people who owned their fields.',
      'The game is said to have begun in Hubei, though some accounts say Anhui. In the last few decades it has spread all over China, and it is played by millions online. In 2016 the national sports body published rules for tournaments.',
      'It is a climbing game: whatever is led, a pair or a run of eight, must be beaten by more of the same or let go. Four of a kind is a bomb, the two jokers are a rocket, and each one doubles the stakes. The peasants may not talk, so the art lies in passing at the right moment. Computer scientists use it to test programs that must cooperate without seeing everything.'
    ],
    facts: [['Players', 'Three'], ['Pack', 'Fifty-four cards, with both jokers'], ['Goal', 'Be first out of cards'], ['Strongest play', 'The rocket: both jokers']],
    build: buildDouDizhu },
  { id: 'makruk', wing: 6, title: 'Makruk', date: 'traditional', rail: 'Makruk',
    eyebrow: 'Thailand', status: ['known', 'Still played'], game: 'makruk',
    body: [
      'Makruk, Thai chess, is a cousin of chess from the same Indian ancestor, chaturanga. Its pieces keep moves that European chess gave up: the met, the counsellor beside the king, steps only one square diagonally, like the Persian firzan, and the khon moves like a shogi silver general. Cambodia plays nearly the same game as ouk chaktrang.',
      'The pawns are cowrie shells, set out on the third rank, and a pawn that reaches the sixth rank is turned over to show its promotion. Endgames are timed by counting: the side behind counts its moves, and if the count runs out before mate, the game is drawn. It is still played across Thailand today.'
    ],
    facts: [['Ancestor', 'Chaturanga'], ['Pawns', 'Cowrie shells, promoted on the sixth rank'], ['Cousin', 'Ouk chaktrang, Cambodia']],
    build: buildMakruk },
  { id: 'sholo', wing: 6, title: 'Sixteen Soldiers', short: 'Sixteen Soldiers (Sholo Guti)', date: 'recorded in 1909', rail: 'Sixteen Soldiers',
    eyebrow: 'Sri Lanka, India and Bangladesh', status: ['known', 'Still played'], game: 'sholo',
    note: 'The board is made for the hall, drawn in clay, with shells and seeds for the stones. The starting points are as the game is usually set out; the draw after sixty moves each without a take is our house rule.',
    body: [
      'In Bangladesh it is sholo guti, "sixteen pieces", and it is popular in the villages, where the board is drawn on the ground and played with stones; in India it is known as cows and leopards. Each player has sixteen soldiers on an alquerque board with a triangle on two sides, and the aim is to take them all.',
      'Henry Parker described it in Ancient Ceylon in 1909 as hēwākam keliya, the war game, and noted that it was played in India and Bangladesh as sōlah guttiya, sixteen balls. Sri Lanka has bigger relatives: peralikatuma, with twenty-three pieces a side and four triangles, and kotu ellima, with twenty-four.',
      'Soldiers move along the lines in any direction and take by jumping, as in draughts, and may go on jumping in one turn; but taking is never compulsory.'
    ],
    facts: [['Board', 'The alquerque square and two triangles: 37 points'], ['Soldiers', 'Sixteen each'], ['Take', 'By jumping, again and again'], ['Win', 'Take them all']],
    build: buildSholo },
  { id: 'baghchal', wing: 6, title: 'Bagh-chal', short: 'Bagh-chal (Tigers and Goats)', date: 'traditional', rail: 'Bagh-chal',
    eyebrow: 'Nepal', status: ['known', 'Still played'], game: 'baghchal',
    body: [
      'Bagh-chal, "the tigers\' move", is the hunt game of Nepal. Four tigers face twenty goats on a board of lines like alquerque\'s: the tigers try to eat five goats, and the goats try to hem every tiger in so that none can move.',
      'Hunt games that pit a few strong pieces against many weak ones are played all over South Asia, from the lambs and tigers of southern India to the tiger games of Bengal. In Nepal, Bagh-chal is played on boards scratched on the ground as well as on cast brass sets with tiger and goat pieces.',
      'You may lead either side. The goats are the harder, more patient role. Once all twenty are down, no position may repeat, so the goats cannot simply wait.'
    ],
    facts: [['Board', '5 × 5 points with diagonals'], ['Sides', '4 tigers, 20 goats'], ['Tigers win', 'By taking five goats'], ['Goats win', 'By leaving no tiger a move']],
    build: buildBaghchal },
  { id: 'jungle', wing: 6, title: 'Jungle', short: 'Jungle (Dou Shou Qi)', date: '20th century', rail: 'Jungle',
    eyebrow: 'China', status: ['known', 'Still played'], game: 'jungle',
    body: [
      'Dou shou qi, "the game of fighting animals", is a Chinese board game known in English as Jungle. Its history is obscure: it is a modern game, played in China in the 20th century, and it reached Britain in printed sets such as Waddington\'s Jungle King in the 1950s.',
      'Each side has eight animals, ranked from the elephant down to the rat, and a stronger animal eats a weaker one. The rat is the exception: it alone can kill the elephant, by creeping into its ear, so the story goes. The rat can also swim, while the lion and the tiger leap the rivers in one bound.',
      'The aim is not to take every animal but to walk one into the enemy\'s den, past the three traps that guard it, where even an elephant is helpless.'
    ],
    facts: [['Board', '7 × 9, with two rivers'], ['Animals', 'Eight each, elephant down to rat'], ['Win', 'Enter the enemy den']],
    build: buildJungle },
  { id: 'zohnahl', wing: 6, title: 'Zohn Ahl', date: 'recorded in the 1890s', rail: 'Zohn Ahl',
    eyebrow: 'The Kiowa, on the southern Great Plains', status: ['known', 'Rules recorded by Culin'], game: 'zohnahl',
    note: 'The blanket, stones and staves are drawn for the hall from Culin\'s description, not copied from a Kiowa board. The game as the Kiowa play and remember it may differ from Culin\'s account; the Kiowa Tribe is the authority on its own games.',
    body: [
      'Zohn Ahl (in Kiowa, tsòñ:áugyà) was played by the Kiowa people on a blanket or a cotton cloth. Forty stones were laid in a circle, in four tens, and a flat stone, the ahl stone, was set in the middle: each player threw a handful of four staves down hard against it, and counted how they fell.',
      'The staves were split sticks of willow or elm, round on one side and flat on the other; three were marked on the flat side in red, and the fourth, the sahe, in blue, black or green. Two gaps across the circle were creeks, and a marker that landed at the near bank fell in and went back to the start; the other two gaps were dry branches, and meant nothing. The two sides\' awls ran round in opposite ways, and an awl that landed on the other side\'s whipped it back. Counters changed hands with every fall and every whipping, and a side that won them all won the game.',
      'Stewart Culin, of the University of Pennsylvania\'s museum and later the Brooklyn Museum, described the game in Chess and Playing-Cards (1898) and in Games of the North American Indians (1907), his survey of games across the continent. Games of this kind, a circle of counting places and thrown staves, were played by many peoples of the Plains and the Southwest, and Zohn Ahl is often given as the example of them all.'
    ],
    facts: [['People', 'Kiowa'], ['Board', 'Forty stones round the ahl stone, with two creeks'], ['Throws', 'Four staves, one marked as the sahe'], ['Recorded by', 'Stewart Culin, 1898 and 1907']],
    build: buildZohnahl },
  { id: 'puluc', wing: 6, title: 'Puluc', short: 'Puluc (Bul)', date: 'recorded in 1906', rail: 'Puluc',
    eyebrow: 'Belize and Guatemala · the Maya', status: ['known', 'Rules survive in writing'], game: 'puluc',
    note: 'The mat, the sticks and the stones are made for the hall after the written accounts. The road of nine spaces and one throw a turn follow R. C. Bell. Bell also lets a stone be rescued from the middle of a tower; here it goes free when the tower gets home, unless you turn on Free your own from a tower under Options.',
    body: [
      'Puluc, also called bul or boolik, is a running fight played by Maya peoples of Belize and the Guatemalan highlands, the Mopan and the Kekchi among them. In several Mayan languages bul means to play with dice. The German geographer Karl Sapper described the Kekchi game in 1906, Stewart Culin the next year, and R. C. Bell put it in his Board and Table Games of 1960. Whether it is older than the Spanish conquest nobody knows, though Culin thought so.',
      'A row of sticks or maize kernels laid on the ground or a mat makes the road, and the gaps between them are its spaces, with each side\'s house at one end. The dice are four kernels of maize blackened on one side: count the black sides, and none at all counts five. Pieces run at each other from both ends.',
      'Land on an enemy and you take it prisoner: your piece climbs on top and carries it back toward your house, where it dies. But a tower belongs to whoever is on top, so the enemy can land on it, take the whole tower and free their own. The linguist Lieve Verbeeck watched the game played in southern Belize and in 1998 described five ways of playing it, some on roads of twenty spaces or more.'
    ],
    facts: [['Road', '9 spaces between two houses'], ['Dice', 'Four maize kernels: 1 to 4, or 5'], ['Pieces', '5 each'], ['Recorded by', 'Karl Sapper, 1906']],
    build: buildPuluc },
  { id: 'dudo', wing: 6, title: 'Liar\'s Dice', short: 'Liar\'s Dice (Dudo)', date: 'traditional', rail: 'Liar\'s Dice',
    eyebrow: 'South America · the Andes', status: ['known', 'Still played'], game: 'dudo',
    note: 'The cups and dice are made for the hall. The table plays Dudo as it is commonly played today, with ones wild (which can be turned off under Options) and the calza as an option; the special round some play when a player is down to one die (palifico) is left out.',
    body: [
      'Dudo, Spanish for "I doubt it", is a bluffing game with dice, played in South America and well beyond. Every player shakes five dice in a leather cup, turns it down on the table and peeks underneath. Then each in turn bids on how many dice of one face lie under all the cups together, theirs and everyone else\'s, raising the last bid each time, until someone doubts it. Every cup is lifted, the dice are counted, and whoever was wrong loses a die.',
      'The game is often said to be Inca, and there is a story that Atahualpa, the last Inca emperor, taught it to Francisco Pizarro while he was his prisoner. No early record bears this out: the story is first found in the 1970s, and the earliest mentions of the game found so far are from the late 19th century. Games of bidding on hidden dice are played under many names, and the game is known in English as Liar\'s Dice.',
      'From the 1980s it was sold in Britain as Perudo, a name drawn from its supposed home in Peru, and it became a fashionable party game. In America Milton Bradley published a version in 1987, and in Germany Richard Borg\'s Bluff won the Spiel des Jahres, the game of the year prize, in 1993.'
    ],
    facts: [['Dice', 'Five each, under a cup'], ['Wild', 'Ones (aces) count as any face'], ['Call', '"Dudo!": I doubt it'], ['Win', 'Be the last with dice']],
    build: buildDudo },
  { id: 'truco', wing: 6, title: 'Truco', date: 'traditional', rail: 'Truco',
    eyebrow: 'Argentina and Uruguay · from the truc of eastern Spain', status: ['known', 'Still played'], game: 'truco',
    body: [
      'Three cards, a run of dares, and a great deal of talk. Truco is perhaps the favourite card game of Argentina, and Uruguay has its own rules for it. It is played with a Spanish pack and often scored in dried beans. The cards matter less than the voice: you can win a hand with nothing, by saying "truco" as if you meant it.',
      'It comes from truc, or truque, of Valencia, Catalonia and the Balearic Islands, and crossed the Atlantic with the Spanish pack. Newspapers sometimes trace it to the Arab world of 1440, but we have found nothing to show for that. Jorge Luis Borges put a poem called "El truco" in his first book, in 1923.',
      'There are two bets in every hand. The envido is on the two best cards of one suit; the truco is on the tricks. Each can be raised, and neither ever has to be honest. With partners there are winks and grimaces to pass on what you hold, all of them within the rules.'
    ],
    facts: [['Players', 'Two here; four or six in partnerships'], ['Pack', 'Forty Spanish cards'], ['Best card', 'The ace of swords'], ['Win', '15 points, or 30']],
    build: buildTruco },
  { id: 'generala', wing: 6, title: 'Generala', date: 'traditional', rail: 'Generala',
    eyebrow: 'Latin America · poker dice', status: ['known', 'Still played'], game: 'generala',
    note: 'The dice, tray and card are made for the hall. The table plays Generala as it is commonly played, with Escalera as 1-2-3-4-5 or 2-3-4-5-6 only and the bonus of 5 for a hand made on the first throw; the Double Generala is under Options.',
    body: [
      'Generala is played with five dice, a leather cup and a score card, wherever Spanish and Portuguese are spoken in the Americas, and it is especially loved in Argentina, Uruguay and Paraguay. Each player in turn throws up to three times, keeping what they like between throws, and must fill one box of the card: a number, a straight (escalera), a full house, four of a kind (poker), or five of a kind, the generala itself. Five alike on the first throw, a generala servida, wins the game outright.',
      'Its hands come from poker dice, the old European game of throwing for poker hands, and no one knows when or where the card of boxes was added. In Bolivia a game built on it, cacho, has tournaments of its own. In English it has a cousin, Yacht, recorded in a book of games in 1938, and Yacht in turn became Yahtzee, sold by Edwin S. Lowe from 1956 after a Canadian couple who played it on their yacht asked him to make gift sets of it.'
    ],
    facts: [['Dice', 'Five, three throws a turn'], ['Card', 'Ten boxes, each filled once'], ['Best', 'Generala, five alike: 50'], ['Servida', 'Five alike at the first throw wins']],
    build: buildGenerala },
  { id: 'adugo', wing: 6, title: 'Adugo', short: 'Adugo (Jaguar and Dogs)', date: 'traditional', rail: 'Adugo',
    eyebrow: 'Brazil · the Bororo of Mato Grosso', status: ['known', 'Still played'], game: 'adugo',
    note: 'The board and stones are made for the hall after boards scratched in the earth. The jaguar\'s chains of jumps follow the Brazilian rules of the jogo da onça; the draw after a hundred moves each is our house rule.',
    body: [
      'Adugo, "jaguar" in the Bororo language, is a hunt game from Brazil: one jaguar against fourteen dogs. It has been reported among the Bororo of Mato Grosso and other peoples of Brazil, the Pareci and the Guaraní among them, and in Portuguese it is the jogo da onça, the jaguar game. The board is usually scratched into the earth and played with stones.',
      'The board is an alquerque square of five by five points with a triangle on one side, the jaguar\'s den. The jaguar takes dogs by jumping them, as in draughts, and may take several in one turn; the dogs cannot take at all, and must hem the jaguar in. Five dogs taken wins for the jaguar.',
      'The alquerque board is thought to have come to the Americas with the Spanish, and hunt games on it are played across South America. Komikan, played by the Mapuche of Chile with a puma and twelve dogs, may be the same game, and you can choose it here. Bagh-chal, the tiger game of Nepal in this wing, is a cousin on the same board.'
    ],
    facts: [['Board', 'The alquerque square and the den: 31 points'], ['Sides', 'One jaguar, fourteen dogs'], ['Jaguar wins', 'Taking five dogs'], ['Dogs win', 'Leaving it no move']],
    build: buildAdugo },
  { id: 'sungka', wing: 6, title: 'Sungka', date: 'traditional', rail: 'Sungka',
    eyebrow: 'The Philippines and the Malay world', status: ['known', 'Still played'], game: 'sungka',
    note: 'The board and shells are made for the hall. Here both begin at once as in the Philippines: each chooses a hole unseen and the two scoops are sown together; the rounds with burnt holes are under Options.',
    body: [
      'Sungka is the mancala of the Philippines, played on a wooden board, often carved like a boat, with seven holes a side and a big store at each end, the head (ulo). Cowrie shells, pebbles or tamarind seeds are sown. Its cousins are congkak in Malaysia, congklak and dakon in Indonesia, chonka in Sri Lanka and chongka in the Marianas.',
      'Sowing goes clockwise and passes through one\'s own store, and the play runs on: a last shell in a hole that already holds shells is picked up and sown on, so a single move can circle the board several times. Ending in one\'s own store earns another move; ending in an empty hole of one\'s own takes the shells opposite.',
      'In the Philippines both players begin at once, each scooping a hole of their own. After a round the shells are counted back into the holes, seven to each, and a hole that cannot be filled is burnt, out of play; so the game can run on until one player has nothing left.'
    ],
    facts: [['Holes', 'Seven a side, seven shells in each'], ['Shells', '98'], ['Again', 'A last shell in your own store'], ['Win', 'The most in store']],
    build: buildSungka },
  { id: 'konane', wing: 6, title: 'Kōnane', date: 'by 1778–79', rail: 'Kōnane',
    eyebrow: 'Hawaiʻi', status: ['known', 'Still played'], game: 'konane',
    body: [
      'Kōnane is a Hawaiian game of capture. Old boards, papamū, were cut into large flat stones as rows of small hollows, and the pieces were black lava and white coral; one such stone survives at Puʻuhonua o Hōnaunau. Captain James Cook\'s expedition saw the game played during its visit in 1778–79.',
      'The board starts full. Two stones are lifted to open it, and from then on every move is a jump that takes a stone, so the board empties as the game goes on. The first player who cannot jump loses, and a draw is impossible. Mathematicians have shown that judging a large board is extremely hard.'
    ],
    facts: [['Board', '8 × 8 here; old boards came in many sizes'], ['Stones', 'Black lava and white coral'], ['Win', 'Be the last able to capture']],
    build: buildKonane },
  { id: 'surakarta', wing: 6, title: 'Surakarta', date: 'first published in 1970', rail: 'Surakarta',
    eyebrow: 'Java, Indonesia', status: ['known', 'Rules in print since 1970'], game: 'surakarta',
    body: [
      'Surakarta is a game of capture from Java, named after the city of Surakarta, or Solo, in Central Java. On Java it goes by plain names, permainan, "the game", or dam-daman, and it was played with shells against pebbles on lines drawn in the sand. Little more is known of its history.',
      'Its board is a grid of 6 by 6 points whose inner and outer lines are joined at the corners by eight loops. A piece steps one point in any direction, but it captures only by running along a circuit and round at least one loop to strike a piece at the far end, so an attack can come from across the board.',
      'The game reached print in France in 1970, and the American game designer Sid Sackson later wrote it up as Roundabouts. The first to take all twelve of the other side\'s pieces wins.'
    ],
    facts: [['Board', '6 × 6 points, eight corner loops'], ['Pieces', '12 shells against 12 pebbles'], ['Win', 'Take all twelve']],
    build: buildSurakarta },
  { id: 'yut', wing: 6, title: 'Yut Nori', date: 'traditional', rail: 'Yut Nori',
    eyebrow: 'Korea', status: ['known', 'Still played'], game: 'yut',
    body: [
      'Yut nori is the Korean family game of the New Year, played at Seollal and at the first full moon. Instead of dice, players throw four sticks, flat on one side and round on the other, and count the flat sides that land up: do (a pig, one step), gae (a dog, two), geol (a sheep, three), yut (a cow, four) and mo (a horse, five).',
      'Each side races four pieces round a board of 29 stations, taking shortcuts across the middle from the corners. Pieces of one side can travel stacked, landing on an enemy sends it home, and a yut or a mo earns another throw. Its origin is uncertain; it is often traced to the Three Kingdoms period.'
    ],
    facts: [['Sticks', 'Four, flat on one side'], ['Board', '29 stations'], ['Pieces', 'Four each, which can travel stacked']],
    build: buildYut },
  { id: 'janggi', wing: 6, title: 'Janggi', date: 'traditional', rail: 'Janggi',
    eyebrow: 'Korea', status: ['known', 'Still played'], game: 'janggi',
    body: [
      'Janggi, Korean chess, grew from Chinese xiangqi and keeps its board of nine files and ten rows, its palaces and most of its pieces, but drops the river, so elephants and soldiers range freely. Its cannon must jump to move at all, and its eight-sided pieces come in three sizes, the generals largest.',
      'The sides are named Cho and Han, after the rival states of the Chu–Han contention that followed the fall of the Qin dynasty in China. Older men still play it in Korean city parks, and the first world tournament was held in 2009. A game can be won on points: when neither side can force mate, the material left on the board decides.'
    ],
    facts: [['Board', '9 × 10 points, no river'], ['Sides', 'Cho (blue) and Han (red)'], ['Unusual', 'Passing is allowed']],
    build: buildJanggi },
  { id: 'fanorona', wing: 6, title: 'Fanorona', date: 'traditional', rail: 'Fanorona',
    eyebrow: 'Madagascar', status: ['known', 'Still played'], game: 'fanorona',
    body: [
      'Fanorona is a game of Madagascar, widely played there, and the full game, fanoron-tsivy, is played on five rows of nine points joined by lines and diagonals. It looks like alquerque, but its captures are its own: a stone takes by moving up to an enemy line or by moving away from one, and the whole unbroken line falls at once.',
      'A Malagasy legend tells how King Ralambo chose his heir by summoning his sons while pretending to be ill. The elder was so absorbed in a fanorona problem that the younger, Andrianjaka, arrived first and became king. In 2007 computer scientists showed that, played perfectly, the game is a draw.'
    ],
    facts: [['Board', '5 × 9 points'], ['Stones', '22 each'], ['Capture', 'By approach or withdrawal']],
    build: buildFanorona },
  { id: 'bao', wing: 6, title: 'Bao', date: 'in verse by the 1820s', rail: 'Bao',
    eyebrow: 'East Africa · the Swahili coast', status: ['known', 'Still played'], game: 'bao',
    body: [
      'Bao, Swahili for "board", is the mancala of East Africa, most popular among the Swahili of Tanzania and Kenya, and one of the most complex of all mancala games. The board has four rows of eight pits, two for each player, and a larger square pit, the nyumba or house, with powers of its own.',
      'The poet Muyaka bin Haji of Mombasa praised the game in verse in the 1820s. In Bao la Kiswahili, the masters\' version, players start with most of their 32 seeds in hand and sow them in one by one. Zanzibar\'s bao masters are held in high respect, and tournaments are held in Tanzania, Zanzibar, Kenya and Malawi.',
      'This table plays Bao la Kujifunza, the learners\' game: every seed starts on the board, two to a pit, and the house is an ordinary pit. Captures still fly from one end of the row to the other.'
    ],
    facts: [['Board', 'Four rows of eight pits'], ['Seeds', '64'], ['Win', 'Empty the other inner row']],
    build: buildBao },
  { id: 'morabaraba', wing: 6, title: 'Morabaraba', date: 'traditional', rail: 'Morabaraba',
    eyebrow: 'South Africa, Botswana and Lesotho', status: ['known', 'Still played'], game: 'morabaraba',
    body: [
      'Morabaraba is the mill game of southern Africa, known as mlabalaba, umlabalaba and mmela among other names. Its own name comes from the Southern Sotho moraba-raba, "to mill" or "to go round in a circle". The pieces are called cows, and it is a favourite of young herders, who scratch the board into the ground.',
      'Some have said British settlers brought it, but rock engravings said to be about 800 years old point to an older African history. Today it is a recognised sport: Mind Sports South Africa runs leagues, and world championships have been held since 1997.'
    ],
    facts: [['Pieces', '12 cows each'], ['Board', '24 points, with diagonals'], ['Championships', 'Since 1997']],
    build: buildMorabaraba },
  { id: 'dara', wing: 6, title: 'Dara', date: 'traditional', rail: 'Dara',
    eyebrow: 'Nigeria and Niger · the Dakarkari and the Zarma', status: ['known', 'Still played'], game: 'dara',
    note: 'The tray of sand, the nuts and the sticks are made for the hall after the game as it is played in Niger. Rows of three made while placing take nothing here; the Niger rule that forbids them altogether is under Options.',
    body: [
      'Dara is a game of threes from West Africa. The Dakarkari people of northern Nigeria play it, and in Niger it is popular among the Zarma, who call it dili; in Hausa it is doki, "horse". In Niger the board is thirty hollows scooped in the sand, with doum-palm nuts for one side and short sticks for the other.',
      'Each player places twelve pieces, then moves them one step at a time, trying to make a row of exactly three, which takes an enemy piece. Rows of four are not allowed, so a good player builds pairs that one step will close, and opens and closes the same row of three again and again.',
      'Games like it are played across the Sahara and West Africa under many names, among them wali and the Sudanese dala, on a board of six by six. Dara is said to go back at least to the 19th century, but little has been written of its history.'
    ],
    facts: [['Board', 'Five rows of six hollows'], ['Pieces', 'Twelve each: nuts and sticks'], ['Take', 'Make exactly three in a row'], ['Win', 'Leave the other side two pieces']],
    build: buildDara },
  { id: 'seega', wing: 6, title: 'Seega', date: 'recorded in the 1820s', rail: 'Seega',
    eyebrow: 'Egypt · recorded by Edward Lane', status: ['known', 'Rules survive in writing'], game: 'seega',
    body: [
      'Seega is a game of the Nile valley, played on rows of cups scooped in the ground or cut in stone. Edward William Lane, an English scholar who lived in Cairo in the 1820s and 1830s, described it in his Manners and Customs of the Modern Egyptians (1836): boards of five, seven or nine rows, with twelve pieces each on the five-row board, the khamsáwee seega.',
      'The pieces, called kelbs or "dogs", go down two at a time until only the centre is empty. Then the game becomes a fight of pincers: a piece trapped between two enemies along a line is lifted off, and a player keeps capturing for as long as they can.',
      'Versions of it are still played in North Africa and the Middle East. Lane gives no rule for a game that stalls behind walls of pieces, so the table settles that by count after twenty quiet moves each.'
    ],
    facts: [['Board', '5 × 5 cups'], ['Pieces', '12 each, placed two at a time'], ['Capture', 'Trap a piece between two of yours'], ['Source', 'Edward Lane, 1836']],
    build: buildSeega },
  { id: 'tab', wing: 6, title: 'Tâb', date: 'recorded in the 1820s', rail: 'Tâb',
    eyebrow: 'Egypt · recorded by Edward Lane', status: ['known', 'Rules survive in writing'], game: 'tab',
    body: [
      'Tâb is a race and a battle at once. In Egypt it was played on four rows of squares drawn in the dust or cut in a plank, with pieces of stone on one side and red brick or tile on the other. Edward Lane recorded it in 1836, beside seega.',
      'The dice are four slips of palm stick, white on one face. One white face is a tâb, and a piece cannot leave home until its owner throws one. After that, pieces chase each other round the middle rows, knock out any enemy they land on, and may make one raid through the enemy\'s home row.',
      'Lane also describes pieces joining into stacks that split again on a tâb. The table leaves stacking out and moves each throw as it is made, to keep the game easy to follow.'
    ],
    facts: [['Board', '4 rows of 9 squares'], ['Dice', 'Four palm sticks: 1, 2, 3, 4 or 6'], ['Goal', 'Take every enemy piece'], ['Source', 'Edward Lane, 1836']],
    build: buildTab },
  { id: 'nard', wing: 6, title: 'Nard', short: 'Nard (Long Nardy)', date: 'traditional', rail: 'Nard',
    eyebrow: 'Iran, the Caucasus and Russia', status: ['known', 'Still played'], game: 'nard',
    body: [
      'Nard is the Persian branch of the tables family, and long nard, played today from Iran and Azerbaijan to Georgia, Armenia and Russia, is its most popular form. It is likely descended from nardshir, the ancient Persian game that the Tables exhibit in Wing III describes.',
      'It is played on a backgammon board, but everything else is different. All fifteen checkers start on one point, the head, and both sides run the same way round the board. Nobody hits: a single checker holds its point, so the game is about building blocks in the other player\'s path, short of a full wall of six.'
    ],
    facts: [['Board', '24 points, as backgammon'], ['Start', 'All fifteen on the head'], ['Hitting', 'None: one checker holds a point'], ['Played', 'Iran, the Caucasus, Russia']],
    build: buildNard },
  { id: 'toguz', wing: 6, title: 'Toguz Korgool', date: 'traditional', rail: 'Toguz Korgool',
    eyebrow: 'Kyrgyzstan and Kazakhstan', status: ['known', 'Still played'], game: 'toguz',
    note: 'The board is made for the hall, with a ram\'s-horn border after Kyrgyz carving. The rules are the Toguz Korgool Federation\'s, as Wikipedia gives them.',
    body: [
      'Toguz korgool, "nine sheep droppings", is the mancala game of the Kyrgyz; Kazakhs play it as togyz kumalak. Two rows of nine holes hold nine stones each, 162 in all, and between them lie the two kazans, where each player keeps the stones they take.',
      'Stones are sown anticlockwise from any of your holes, the first back into the hole you emptied. A last stone that makes an even number on the other side takes them all. One that makes three can turn the hole into a tuzdyk (tuz, "salt"), yours for the rest of the game: every stone sown into it is yours. Each player may make only one, and where and when to make it is the heart of the game.',
      'It is played across Central Asia and taught as a sport. The Toguz Korgool Federation was founded in Bishkek in 1993, world championships are held every two years, tournaments are played as far off as London and Prague, and the game is part of the World Nomad Games.'
    ],
    facts: [['Holes', 'Nine a side, nine stones in each'], ['Stones', '162'], ['Take', 'An even number on the other side'], ['Win', 'More than 81 stones']],
    build: buildToguz },
  { id: 'dablot', wing: 6, title: 'Dablot Prejjesne', short: 'Dablot Prejjesne', date: 'recorded in 1921', rail: 'Dablot Prejjesne',
    eyebrow: 'Sápmi · Frostviken', status: ['known', 'Rules survive in print'], game: 'dablot',
    body: [
      'Dablot is a Sámi word for a board game, and this is the grandest of the family: two armies of thirty on a plank scored with squares and diagonals. One side is the Sámi, with a king, a prince and twenty-eight soldiers. The other is the settled farmers: a landowner, his son and twenty-eight tenants.',
      'It moves like draughts, with a difference that says a good deal. No piece is ever promoted, and nobody can take anyone above their own rank: a soldier cannot touch a prince, nor a prince a king.',
      'Nils Keyland saw it at Frostviken, in the Swedish mountains, and published the rules in 1921, with drawings of a set carved in wood: yellow soldiers and red, the princes marked with two rings and the kings with three. Smaller boards were used elsewhere in Sápmi, some with no prince. By 2010 the game was thought to have died out, but since 2018 a network of players in Norway has been making sets for it again.'
    ],
    facts: [['Board', 'Thirty squares, 72 points'], ['Each side', '28 soldiers, a prince, a king'], ['Takes', 'Only its equals and those below'], ['Name', 'From the Latin tabula, a board']],
    note: 'The set follows Keyland\'s description of the colours and rings. Taking the king to win is an agreement noted by Wiklund in 1892, for a smaller board. The longer game can be chosen.',
    build: buildDablot },
  { id: 'sahkku', wing: 6, title: 'Sáhkku', date: 'by 1841 CE', rail: 'Sáhkku',
    eyebrow: 'Sápmi · the Arctic coast', status: ['known', 'Still played'], game: 'sahkku',
    body: [
      'Two rows of soldiers face each other across a long board, all asleep. A die marked with a cross, the sáhkku, wakes them one by one, and they set off round the three rows, taking whoever they land on. In the middle stands a king who belongs to nobody, until a soldier reaches him. Then he fights for that side, until the other side gets to him.',
      'It was played along the far north of Sápmi, from Lyngen to Pechenga. The first written mention is from 1841 and the oldest board to survive from 1876, though a book of 1673 already describes dice like these. Preachers condemned it as sinful. When the coast was burned in 1944 and 1945, hardly anything the Sámi there owned was left, and few sets older than that are known outside museums.',
      'In the 1960s it was still played here and there, often in secret. Copies of old boards were made in the 1970s and 1980s, and since 2018 there have been open cups at Oslo and Unjárga. Every district had rules of its own; this table uses one of them.'
    ],
    facts: [['Board', 'Three rows of fifteen'], ['Dice', 'Three sticks: X, III, II and blank'], ['The king', 'Serves whoever reached him last'], ['Win', 'Take all the soldiers']],
    note: 'The rules are those Alan Borvo published in 2001. The board, the standing figures and the dice are the hall\'s own.',
    build: buildSahkku },
  { id: 'wing7', wing: 7, title: 'Games of Reason', short: 'Wing VII', date: 'c. 1813 – 1969 CE', rail: 'Wing VII',
    eyebrow: 'Wing VII · Librarium Archives', status: null, begin: 'tangram',
    body: [
      'Every game in the other wings was made for play, and some later fell into a mathematician\'s hands. These were made, solved or named by the mathematicians themselves: puzzles for one that hide a proof, and games for two where one side can always win, if only you knew how.',
      'Ten tables: Tangram, the Icosian Game, Noughts and Crosses, the Fifteen Puzzle, the Tower of Hanoi, Nim, Kayles, Bulls and Cows, Sprouts and Sim. The Scribe plays the games for two as their theories say they should be played, and at Sharp it cannot be beaten where the theory says it cannot.'
    ],
    facts: [['Tables', 'Tangram, the Icosian Game, Noughts and Crosses, the Fifteen Puzzle, the Tower of Hanoi, Nim, Kayles, Bulls and Cows, Sprouts, Sim']],
  },
  { id: 'tangram', wing: 7, title: 'Tangram', date: 'by 1813 CE', rail: 'Tangram',
    eyebrow: 'China · then the world', status: ['known', 'Still played'], game: 'tangram',
    body: [
      'Seven pieces cut from one square: two large triangles, a medium one, two small ones, a square and a parallelogram. In China it is qiqiao ban, the seven boards of skill. The oldest books of figures to survive were printed there in 1813, and sets carved in ivory were sold to Western merchants in Canton by about 1802.',
      'Ships carried the puzzle west. In 1817 and 1818 books of tangram figures were printed in London, Paris, Copenhagen, Amsterdam, Milan and New York, and Europe had its first puzzle craze; a French cartoon showed a couple bent over the pieces while their baby screamed.',
      'In 1903 Sam Loyd\'s The Eighth Book of Tan gave the puzzle a history four thousand years old, the work of a god named Tan. It was a hoax, and by 1910 scholars had found no trace of Tan in Chinese tradition. In 1942 two mathematicians, Wang Fu Traing and Hsiung Chuan-Chih, proved that the seven pieces make exactly thirteen convex figures; five of them are among the figures at this table.'
    ],
    facts: [['Players', 'One'], ['Pieces', 'Seven, cut from a square'], ['Aim', 'Fill the figure with all seven'], ['Craze', 'Europe and America, 1817–1818']],
    build: buildTangram },
  { id: 'icosian', wing: 7, title: 'The Icosian Game', date: '1857 CE', rail: 'Icosian Game',
    eyebrow: 'Dublin · William Rowan Hamilton', status: ['known', 'Rules survive in print'], game: 'icosian',
    body: [
      'Twenty holes on a board, each joined by lines to three others: the corners of a dodecahedron, pressed flat. Lay twenty numbered pegs along the lines through every hole once and back to the start, a voyage round the world. Sir William Rowan Hamilton, Astronomer Royal of Ireland, invented it in 1856 and showed it to the British Association in Dublin in 1857.',
      'For Hamilton the game was the playful face of his icosian calculus, an algebra of the symmetries of the dodecahedron. On his friend John Graves\'s advice he sold the rights to Jaques and Son of London for twenty-five pounds, and from 1859 they sold it as a flat board and as The Travellers\' Dodecahedron, a solid with a handle. It did not sell: players found it too easy.',
      'In the game for two, one player lays the first five pegs and the other must finish the voyage. There are thirty different voyages on the board. Paths through every point of a network are still called Hamiltonian, and finding them on large networks is among the hardest problems in computing.'
    ],
    facts: [['Players', 'One, or two'], ['Holes', 'Twenty, on a flattened dodecahedron'], ['Aim', 'A voyage through every hole and back'], ['Sold', 'Jaques and Son, 1859']],
    build: buildIcosian },
  { id: 'noughts', wing: 7, title: 'Noughts and Crosses', date: '1858 CE', rail: 'Noughts and Crosses',
    eyebrow: 'Everywhere · tic-tac-toe', status: ['known', 'Still played'], game: 'noughts',
    body: [
      'Nine squares, crosses against noughts, three in a row wins. For most people it is the first game they ever see through: sooner or later every child notices that nobody who is careful can lose. The British name is first found in print in 1858, in Notes and Queries.',
      'Rows of three are far older. The Romans had terni lapilli, "three pebbles at a time", and three men\'s morris was cut into cloister seats in 13th-century England. In those each player has only three pieces and must move them once they are down, so the board never fills. You can play that game here too, under Options.',
      'In 1952 Sandy Douglas, working on his doctorate at Cambridge, taught the EDSAC computer to play a perfect game against a person, with the grid drawn on a cathode-ray tube. It is one of the first computer games there ever was.'
    ],
    facts: [['Players', 'Two'], ['Board', 'Nine squares'], ['Win', 'Three in a row'], ['Perfect play', 'Always a draw']],
    build: buildNoughts },
  { id: 'fifteen', wing: 7, title: 'The Fifteen Puzzle', short: 'Fifteen Puzzle', date: '1880 CE', rail: 'Fifteen Puzzle',
    eyebrow: 'New York State · Noyes Palmer Chapman', status: ['known', 'Still sold'], game: 'fifteen',
    body: [
      'Fifteen numbered blocks in a tray of sixteen squares, one left empty: slide them into order. It was made by Noyes Palmer Chapman, the postmaster of Canastota, New York, and went from friends to Syracuse and Hartford. In December 1879 Matthias Rice, a woodworker in Boston, began selling it as the Gem Puzzle, with one line on the lid: "Place the blocks in the box irregularly, then move until in regular order."',
      'It was the craze of 1880: across America from January, in Europe by April, and over by July. A dentist in Worcester, Massachusetts, offered a prize for a solution. Chapman applied for a patent in February 1880 and was refused.',
      'The trick is that half of all the ways to put the blocks in the box cannot be solved, a fact proved by William Woolsey Johnson and William Story in 1879. Sam Loyd later claimed the puzzle as his own; he had nothing to do with it (Slocum and Sonneveld, The 15 Puzzle, 2006). This tray only deals puzzles that can be solved.'
    ],
    facts: [['Players', 'One'], ['Blocks', '15 in a tray of 16'], ['Aim', '1 to 15 in order'], ['Craze', 'January to July 1880']],
    build: buildFifteen },
  { id: 'hanoi', wing: 7, title: 'The Tower of Hanoi', short: 'Tower of Hanoi', date: '1883 CE', rail: 'Tower of Hanoi',
    eyebrow: 'Paris · Édouard Lucas', status: ['known', 'Still sold'], game: 'hanoi',
    body: [
      'Three pegs and a tower of eight wooden discs: move the tower to another peg, one disc at a time, never a larger disc on a smaller. It came out in Paris in 1883 as "an authentic brain-teaser of the Annamites, brought back from Tonkin by Professor N. Claus (of Siam), Mandarin of the College of Li-Sou-Stian". The professor was an anagram of Lucas d\'Amiens: Édouard Lucas, a mathematician teaching in Paris.',
      'The box told of the tower of Brahma in the temple of Benares: sixty-four discs of pure gold, moved by priests day and night, and when the last was moved the world would end. The fewest moves for n discs is 2 to the power n, less one: 255 for the box of eight, and for sixty-four, at a move a second, more than five hundred billion years.',
      'The puzzle became a favourite of teachers of recursion: to move a tower of n discs, move the n - 1 above the largest out of the way, move the largest, and move the n - 1 back on top.'
    ],
    facts: [['Players', 'One'], ['Discs', 'Eight in 1883; three to eight here'], ['Fewest moves', '2ⁿ − 1: 255 for eight']],
    build: buildHanoi },
  { id: 'nim', wing: 7, title: 'Nim', date: 'named 1901 CE', rail: 'Nim',
    eyebrow: 'Harvard · Charles L. Bouton', status: ['known', 'Still played'], game: 'nim',
    body: [
      'Take-away games with heaps of counters are old, and were played, Charles Leonard Bouton wrote, "at a number of American colleges, and at some of the American fairs". In 1901 Bouton, a mathematician at Harvard, gave the game its name and its complete theory in the Annals of Mathematics: three heaps, a move takes any number of counters from one heap, and whoever takes the last counter wins.',
      'His theory: write the heaps in binary and add the columns without carrying. If every column comes out even, the position is safe for the player who has just moved: whatever the other does, it can be made safe again, until the last counter. Bouton also solved the misère game, where the last counter loses, which he thought the better known.',
      'It is counted as the start of combinatorial game theory: Sprague and Grundy showed in the 1930s that every game of this kind is a game of Nim in disguise. In Alain Resnais\'s film Last Year at Marienbad (1961) the same man wins it again and again, with rows of one, three, five and seven.'
    ],
    facts: [['Players', 'Two'], ['Heaps', 'Three or four'], ['Move', 'Any number from one heap'], ['Win', 'Take the last counter, or (misère) leave it']],
    build: buildNim },
  { id: 'kayles', wing: 7, title: 'Kayles', date: '1907 CE', rail: 'Kayles',
    eyebrow: 'England · Henry Ernest Dudeney', status: ['known', 'Rules survive in print'], game: 'kayles',
    body: [
      'Kayles, from the French quilles, was a skittles game of the fourteenth century, the parent of ninepins. In The Canterbury Puzzles (1907) Henry Ernest Dudeney imagined its players grown so skilled that they could knock down any one pin, or any two side by side, at will, and so the game became one of skill alone: whoever knocks down the last pin wins.',
      'Dudeney set it with thirteen pins in a row and the second already down, and showed that the first player can always win, by knocking down the sixth pin or the tenth (counting the fallen pin as the second). Sam Loyd had printed the same game round a daisy of thirteen petals in 1896, in his columns with Dudeney.',
      'Richard Guy and Cedric Smith solved the game completely in 1956 with the theory of Sprague and Grundy: every run of pins has a value, and the Scribe adds them up as in Nim.'
    ],
    facts: [['Players', 'Two'], ['Pins', 'Thirteen, the second down'], ['Move', 'One pin, or two side by side'], ['Win', 'Knock down the last pin']],
    build: buildKayles },
  { id: 'bulls', wing: 7, title: 'Bulls and Cows', date: 'traditional', rail: 'Bulls and Cows',
    eyebrow: 'Britain · a duel of secret numbers', status: ['known', 'Still played'], game: 'bulls',
    body: [
      'Each player writes down a number of four different digits and hides it. A bull is a digit you have guessed in its right place, a cow one that belongs somewhere else. From those two words you work out the rest.',
      'British schoolchildren played it on paper for a long time. It is often said to be a century old, but we have found nothing to prove it. What is certain is its second life. In the late 1960s Frank King wrote a version called MOO for Titan, the great computer at Cambridge, with a league table of the best players, and it grew so popular that the managers had to stop it swamping the machine. It crossed to MIT and to Bell Labs, where Ken Thompson wrote one for the first Unix.',
      'At about the same time Mordecai Meirowitz, in Israel, worked out a game with coloured pegs on the same idea, which became Mastermind. There are 5,040 numbers to choose from. Played perfectly, seven guesses are always enough, and the average is a little over five.'
    ],
    facts: [['Players', 'Two'], ['Needs', 'Paper and pencil'], ['Numbers', '5,040 of four different digits'], ['Always enough', 'Seven guesses, played perfectly']],
    build: buildBulls },
  { id: 'sprouts', wing: 7, title: 'Sprouts', date: '1967 CE', rail: 'Sprouts',
    eyebrow: 'Cambridge · John Conway and Michael Paterson', status: ['known', 'Still played'], game: 'sprouts',
    body: [
      'A few spots on a sheet of paper. Draw a line from one spot to another, or back to itself, without crossing any line, and put a new spot on it; no spot may have more than three lines. Whoever cannot move loses. John Horton Conway and Michael Paterson invented it at Cambridge in 1967, and Martin Gardner took it to the world in Scientific American that July.',
      'It looks as if it could go on for ever, since every move adds a spot. It cannot: each spot has three lives, a move spends two and gives back one, so a game from n spots is over within 3n - 1 moves.',
      'What matters is not the shape of a line but which spots it shuts away from which, and that makes Sprouts a game of topology. It is hard to work out: by hand only up to seven spots have been solved. Computers have reached far beyond, and every answer fits one conjecture: the first player wins when the number of spots leaves 3, 4 or 5 on division by six. No one has proved it.'
    ],
    facts: [['Players', 'Two'], ['Start', 'Two to five spots here'], ['Win', 'Draw the last line'], ['Perfect play', 'First player wins from 3, 4 or 5 spots; second from 2']],
    build: buildSprouts },
  { id: 'sim', wing: 7, title: 'Sim', date: '1969 CE', rail: 'Sim',
    eyebrow: 'United States · Gustavus J. Simmons', status: ['known', 'Still played'], game: 'sim',
    body: [
      'Six dots at the corners of a hexagon, two coloured pencils, and fifteen lines to draw. Each player draws lines in their own colour, and whoever completes a triangle of their own colour loses. Gustavus J. Simmons, a mathematician at the Sandia laboratories who later became a leading cryptographer, published it in the Journal of Recreational Mathematics in 1969, and Martin Gardner made it famous in 1973.',
      'Sim can never end in a draw. That is Ramsey\'s theorem at its smallest: colour every line between six points in two colours and a one-coloured triangle cannot be avoided, while five points can escape it.',
      'Simmons could not say which player had the advantage. A computer search in 1974 found that the second player can always win, but no one has a strategy simple enough to remember; a human-sized one was published only in 2020.'
    ],
    facts: [['Players', 'Two'], ['Board', 'Six dots, fifteen lines'], ['Lose', 'Close a triangle of your own colour'], ['Perfect play', 'The second player wins']],
    build: buildSim },
  { id: 'next', wing: 7, title: 'From These Tables to Yours', short: 'Librarium', date: 'Today', rail: 'Today',
    eyebrow: 'Librarium Games', status: null,
    body: [
      'From Senet to the Landlord\'s Game, every table in this hall began with someone deciding how a game should feel. Five thousand years on, people still gather to throw dice, shuffle tiles and corner each other\'s kings, and Librarium Games carries the tradition on with tables of its own.'
    ],
    games: [
      { name: 'Phoenix Farm', url: 'https://librarium.games/phoenix-farm/', text: 'Raise magical firebirds and harvest their feathers for gold. For 1 to 6 players.' },
      { name: 'Calendra', url: 'https://librarium.games/calendra/', text: 'A Celtic game of runes, about controlling the seasons through deception.' },
      { name: 'The Great Chase', url: 'https://librarium.games/the-great-chase/', text: 'A cooperative game for 1 to 6 players that tests your teamwork.' },
      { name: 'Royal Threadcount', url: 'https://librarium.games/royal-threadcount/', text: 'Also playable online on Tabletopia.' },
    ],
    facts: [],
    link: ['Visit Librarium Games', 'https://librarium.games/'] },
];

