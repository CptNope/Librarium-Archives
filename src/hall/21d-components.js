/* The components list. In the rules of a table whose pieces carry names from another language or another age,
 * a Components button shows every kind of piece, card or tile: a picture of it as the table draws it, its name in
 * English and in its own language, how many there are, and what it does. A carved piece is photographed from the
 * table's own builder by a small second renderer; a piece that is a painted face (a disc, a tile, a card) shows
 * that face.
 *
 * COMPONENTS[id] = { items: [{ name, native?, count?, role, make?() → Object3D, face?() → texture, faces?: [] }] }.
 * The roles follow each engine's rules text (src/rules), which is the authority. */
const CP_IVORY = () => new THREE.MeshStandardMaterial({ color: 0xe8dcc0, roughness: 0.45 });
// A presenter's own spawn or make, run against a stand-in table so the piece comes out as the table makes it.
const cpStub = () => ({ ex: { group: new THREE.Group(), pieces: [] }, pos: () => V3(0, 0, 0), ownerOf: () => 0 });
const cpSpawn = (P, ...a) => () => { const o = P.spawn ? P.spawn.call(cpStub(), ...a) : P.make.call(cpStub(), ...a); if (o.parent) o.parent.remove(o); return o; };
const GANJIFA_WEAK = [false, false, false, true, true, true, false, true]; // as in the engine: the numerals of these suits run backwards
const COMPONENTS = {
  chess: { items: [
    { name: 'King', count: 1, role: 'One square in any direction; may castle once. Checkmate it to win.', make: () => CHESS_SHAPES.k(CP_IVORY()) },
    { name: 'Queen', count: 1, role: 'Any distance in any direction: the new move of the 1470s.', make: () => CHESS_SHAPES.q(CP_IVORY()) },
    { name: 'Rook', count: 2, role: 'Any distance across or up and down.', make: () => CHESS_SHAPES.r(CP_IVORY()) },
    { name: 'Bishop', count: 2, role: 'Any distance diagonally.', make: () => CHESS_SHAPES.b(CP_IVORY()) },
    { name: 'Knight', count: 2, role: 'Jumps in an L: two squares one way and one across.', make: () => CHESS_SHAPES.n(CP_IVORY()) },
    { name: 'Pawn', count: 8, role: 'One step forward (two from its first square); takes one square diagonally forward. Becomes a queen on the far rank.', make: () => CHESS_SHAPES.p(CP_IVORY()) }] },
  chaturanga: { items: [
    { name: 'King', native: 'राजा rāja', count: 1, role: 'One square in any direction.', make: () => CR_MAKE.raja(CRG_MATS[0]) },
    { name: 'Counsellor', native: 'मन्त्री mantrī', count: 1, role: 'One square diagonally.', make: () => CR_MAKE.mantri(CRG_MATS[0]) },
    { name: 'Elephant', native: 'गज gaja', count: 2, role: 'Jumps exactly two squares diagonally, over anything between (its true move is unknown).', make: () => CR_MAKE.gaja(CRG_MATS[0]) },
    { name: 'Horse', native: 'अश्व aśva', count: 2, role: 'Like a knight.', make: () => CR_MAKE.ashva(CRG_MATS[0]) },
    { name: 'Chariot', native: 'रथ ratha', count: 2, role: 'Like a rook.', make: () => CR_MAKE.ratha(CRG_MATS[0]) },
    { name: 'Foot soldier', native: 'पदाति padāti', count: 8, role: 'One step forward; takes one diagonally forward. Becomes a counsellor on the far rank.', make: () => CR_MAKE.padati(CRG_MATS[0]) }] },
  chaturaji: { items: [
    { name: 'King', native: 'राजा rāja', count: 1, role: 'One square any way. Moved on a throw of 1 or 5. Worth 5 when taken.', make: () => cjPiece(1) },
    { name: 'Elephant', native: 'गज gaja', count: 1, role: 'Like a rook. Moved on a 4 or 6. Worth 4.', make: () => cjPiece(2) },
    { name: 'Horse', native: 'अश्व aśva', count: 1, role: 'Like a knight. Moved on a 3. Worth 3.', make: () => cjPiece(3) },
    { name: 'Boat', native: 'नौका naukā', count: 1, role: 'Jumps exactly two squares diagonally. Moved on a 2. Four boats in a square: the mover takes the other three. Worth 2.', make: () => cjPiece(4) },
    { name: 'Pawn', native: 'पदाति padāti', count: 4, role: 'One step forward; takes one diagonally forward. Moved on a 1 or 5. Worth 1.', make: () => cjPiece(5) }] },
  shatranj: { items: [
    { name: 'King', native: 'شاه shāh', count: 1, role: 'One square in any direction. Shāh māt: the king is helpless.', make: () => sjPiece(1, CP_IVORY()) },
    { name: 'Counsellor', native: 'فرزين firzān', count: 1, role: 'One square diagonally: the ancestor of the queen.', make: () => sjPiece(2, CP_IVORY()) },
    { name: 'Elephant', native: 'الفيل al-fīl', count: 2, role: 'Jumps exactly two squares diagonally: the ancestor of the bishop.', make: () => sjPiece(3, CP_IVORY()) },
    { name: 'Horse', native: 'فرس faras', count: 2, role: 'Like a knight.', make: () => sjPiece(4, CP_IVORY()) },
    { name: 'Rook', native: 'رخ rukh', count: 2, role: 'Like a rook.', make: () => sjPiece(5, CP_IVORY()) },
    { name: 'Pawn', native: 'بيدق baidaq', count: 8, role: 'One step forward, never two; takes one diagonally forward. Becomes a firzān on the far rank.', make: () => sjPiece(6, CP_IVORY()) }] },
  makruk: { items: [
    { name: 'King', native: 'ขุน khun', count: 1, role: 'One square any way.', make: () => mkPiece(1) },
    { name: 'Seed', native: 'เม็ด met', count: 1, role: 'One square diagonally.', make: () => mkPiece(2) },
    { name: 'Nobleman', native: 'โคน khon', count: 2, role: 'One square diagonally, or one straight forward.', make: () => mkPiece(3) },
    { name: 'Horse', native: 'ม้า ma', count: 2, role: 'Like a knight.', make: () => mkPiece(4) },
    { name: 'Boat', native: 'เรือ ruea', count: 2, role: 'Like a rook.', make: () => mkPiece(5) },
    { name: 'Cowrie', native: 'เบี้ย bia', count: 8, role: 'One step forward; takes one diagonally forward. On the sixth rank it turns over and moves like a met.', make: () => mkPiece(6) },
    { name: 'Turned cowrie', native: 'เบี้ยหงาย bia ngai', role: 'A promoted bia: one square diagonally.', make: () => mkPiece(7) }] },
  xiangqi: { items: [
    { name: 'General', native: '帥 shuài · 將 jiàng', count: 1, role: 'One point along a line, inside the palace. The two generals may never face each other on an open file.', faces: [() => xqFace(0, 1), () => xqFace(1, 1)] },
    { name: 'Advisor', native: '仕 · 士 shì', count: 2, role: 'One point diagonally, inside the palace.', faces: [() => xqFace(0, 2), () => xqFace(1, 2)] },
    { name: 'Elephant', native: '相 xiàng · 象 xiàng', count: 2, role: 'Exactly two points diagonally; never across the river; blocked by a piece between.', faces: [() => xqFace(0, 3), () => xqFace(1, 3)] },
    { name: 'Horse', native: '傌 · 馬 mǎ', count: 2, role: 'One point straight, then one diagonally outward; blocked by a piece next to it.', faces: [() => xqFace(0, 4), () => xqFace(1, 4)] },
    { name: 'Chariot', native: '俥 · 車 jū', count: 2, role: 'Any distance in a straight line.', faces: [() => xqFace(0, 5), () => xqFace(1, 5)] },
    { name: 'Cannon', native: '炮 · 砲 pào', count: 2, role: 'Moves like a chariot, but captures only by jumping exactly one piece.', faces: [() => xqFace(0, 6), () => xqFace(1, 6)] },
    { name: 'Soldier', native: '兵 bīng · 卒 zú', count: 5, role: 'One point forward; across the river, sideways too. Never back.', faces: [() => xqFace(0, 7), () => xqFace(1, 7)] }] },
  janggi: { items: [
    { name: 'General', native: '楚 cho · 漢 han', count: 1, role: 'One step along the palace lines, diagonals included; never leaves the palace.', faces: [() => jgFace(0, 1), () => jgFace(1, 1)] },
    { name: 'Guard', native: '士 sa', count: 2, role: 'As the general, inside the palace.', faces: [() => jgFace(0, 2), () => jgFace(1, 2)] },
    { name: 'Elephant', native: '象 sang', count: 2, role: 'One step straight, then two diagonally; blocked by any piece on the way.', faces: [() => jgFace(0, 3), () => jgFace(1, 3)] },
    { name: 'Horse', native: '馬 ma', count: 2, role: 'One step straight, then one diagonally; blocked on the first step.', faces: [() => jgFace(0, 4), () => jgFace(1, 4)] },
    { name: 'Chariot', native: '車 cha', count: 2, role: 'Any distance in a straight line, and along the palace diagonals. Worth 13.', faces: [() => jgFace(0, 5), () => jgFace(1, 5)] },
    { name: 'Cannon', native: '包 po', count: 2, role: 'Must jump exactly one piece to move or capture; never over or onto another cannon.', faces: [() => jgFace(0, 6), () => jgFace(1, 6)] },
    { name: 'Soldier', native: '卒 jol · 兵 byeong', count: 5, role: 'One step forward or sideways; diagonally forward inside the enemy palace.', faces: [() => jgFace(0, 7), () => jgFace(1, 7)] }] },
  shogi: { items: [
    { name: 'King', native: '王将 ōshō · 玉将 gyokushō', count: 1, role: 'One step any way. The side that moves second has the 玉.', faces: [() => shogiFace('王'), () => shogiFace('玉')] },
    { name: 'Rook', native: '飛車 hisha', count: 1, role: 'As in chess. Promoted, the dragon 龍 adds the king\'s step.', faces: [() => shogiFace('飛'), () => shogiFace('龍', true)] },
    { name: 'Bishop', native: '角行 kakugyō', count: 1, role: 'As in chess. Promoted, the horse 馬 adds the king\'s step.', faces: [() => shogiFace('角'), () => shogiFace('馬', true)] },
    { name: 'Gold general', native: '金将 kinshō', count: 2, role: 'One step any way but diagonally back. Never promotes.', faces: [() => shogiFace('金')] },
    { name: 'Silver general', native: '銀将 ginshō', count: 2, role: 'One step forward or diagonally. Promoted (全) it moves like a gold.', faces: [() => shogiFace('銀'), () => shogiFace('全', true)] },
    { name: 'Knight', native: '桂馬 keima', count: 2, role: 'Two forward and one across, jumping. Promoted (圭) it moves like a gold.', faces: [() => shogiFace('桂'), () => shogiFace('圭', true)] },
    { name: 'Lance', native: '香車 kyōsha', count: 2, role: 'Any distance straight forward. Promoted (杏) it moves like a gold.', faces: [() => shogiFace('香'), () => shogiFace('杏', true)] },
    { name: 'Pawn', native: '歩兵 fuhyō', count: 9, role: 'One step forward. Promoted (と, tokin) it moves like a gold.', faces: [() => shogiFace('歩'), () => shogiFace('と', true)] }] },
  jungle: { items: [8, 7, 6, 5, 4, 3, 2, 1].map(k => ({
    name: ['', 'Rat', 'Cat', 'Dog', 'Wolf', 'Leopard', 'Tiger', 'Lion', 'Elephant'][k],
    native: ['', '鼠 shǔ', '貓 māo', '狗 gǒu', '狼 láng', '豹 bào', '虎 hǔ', '獅 shī', '象 xiàng'][k], count: 1,
    role: `Rank ${k}. ` + (k === 1 ? 'Swims; takes the elephant, and only another rat in the water.' : k === 8 ? 'Strongest, but cannot take the rat.' : k >= 6 ? 'Leaps straight across a river.' : 'One square forward, back or sideways; takes its own rank or lower.'),
    faces: [() => juFace(0, k)] })) },
  courier: { items: [
    { name: 'King', count: 1, role: 'One square any way.', make: cpSpawn(COURIER_P, 1, 0, 0) },
    { name: 'Queen (fers)', count: 1, role: 'One square diagonally.', make: cpSpawn(COURIER_P, 2, 0, 0) },
    { name: 'Bishop (alfil)', count: 2, role: 'Jumps exactly two squares diagonally.', make: cpSpawn(COURIER_P, 3, 0, 0) },
    { name: 'Courier', native: 'Kurier', count: 2, role: 'Any distance diagonally, like a modern bishop: the piece the game is named for.', make: cpSpawn(COURIER_P, 4, 0, 0) },
    { name: 'Fool', native: 'Schleich', count: 1, role: 'One square straight.', make: cpSpawn(COURIER_P, 5, 0, 0) },
    { name: 'Sage', native: 'Mann', count: 1, role: 'Like a king, but not royal.', make: cpSpawn(COURIER_P, 6, 0, 0) },
    { name: 'Knight', count: 2, role: 'Like a knight.', make: cpSpawn(COURIER_P, 7, 0, 0) },
    { name: 'Rook', count: 2, role: 'Like a rook.', make: cpSpawn(COURIER_P, 8, 0, 0) },
    { name: 'Pawn', count: 12, role: 'One step forward, never two; takes one diagonally forward. Becomes a queen on the far rank.', make: cpSpawn(COURIER_P, 9, 0, 0) }] },
  lewischess: { items: [
    { name: 'King', count: 1, role: 'One square in any direction.', make: cpSpawn(LEWIS_P, 1, 0, 0) },
    { name: 'Queen (fers)', count: 1, role: 'One square diagonally.', make: cpSpawn(LEWIS_P, 2, 0, 0) },
    { name: 'Bishop (alfin)', count: 2, role: 'Jumps exactly two squares diagonally.', make: cpSpawn(LEWIS_P, 3, 0, 0) },
    { name: 'Knight', count: 2, role: 'Like a modern knight.', make: cpSpawn(LEWIS_P, 4, 0, 0) },
    { name: 'Rook (warder)', count: 2, role: 'Like a modern rook.', make: cpSpawn(LEWIS_P, 5, 0, 0) },
    { name: 'Pawn', count: 8, role: 'One step forward, never two; takes one diagonally forward. Becomes a queen on the far rank.', make: cpSpawn(LEWIS_P, 6, 0, 0) }] },
  fourseasons: { items: [
    { name: 'King', count: 1, role: 'As in chess.', make: () => fsPiece((2 << 5) | 1) },
    { name: 'Rook', count: 1, role: 'As in chess. Worth 5 at the count.', make: () => fsPiece((2 << 5) | 2) },
    { name: 'Knight', count: 1, role: 'As in chess. Worth 3.', make: () => fsPiece((2 << 5) | 3) },
    { name: 'Alfil', count: 1, role: 'Jumps exactly two squares diagonally. Worth 1½.', make: () => fsPiece((2 << 5) | 4) },
    { name: 'Pawn', count: 4, role: 'One step straight ahead; takes diagonally ahead. Two march up the board, two across it. Worth 1.', make: () => fsPiece((2 << 5) | 5) },
    { name: 'General', role: 'A promoted pawn: one square diagonally. Worth 2.', make: () => fsPiece((2 << 5) | 6) }] },
  brandubh: { items: [
    { name: 'King', count: 1, role: 'Moves like a rook; alone may stop on the throne and the corners. Bring him to a corner.', make: () => tbPiece(3) },
    { name: 'Defender', count: 4, role: 'Moves like a rook; captures by trapping an enemy between two.', make: () => tbPiece(2) },
    { name: 'Attacker', count: 8, role: 'Moves like a rook; captures by trapping, and wins by trapping the king.', make: () => tbPiece(1) }] },
  hnefatafl: { items: [
    { name: 'King', native: 'hnefi (Old Norse)', count: 1, role: 'Moves like a rook; alone may stop on the throne and the corners. Bring him to a corner.', make: () => hnPiece(3) },
    { name: 'Defender', count: 12, role: 'Moves like a rook; captures by trapping an enemy between two.', make: () => hnPiece(2) },
    { name: 'Attacker', count: 24, role: 'Moves like a rook; must surround the king on four sides.', make: () => hnPiece(1) }] },
  tablut: { items: [
    { name: 'King', count: 1, role: 'Moves like a rook; escapes at any edge square.', make: () => tbPiece(3) },
    { name: 'Swede', count: 8, role: 'Moves like a rook; captures by trapping an enemy between two.', make: () => tbPiece(2) },
    { name: 'Muscovite', count: 16, role: 'Moves like a rook; captures by trapping an enemy between two, and wins by capturing the king.', make: () => tbPiece(1) }] },
  lattaque: { items: [[10, 1, 'Commander-in-chief'], [9, 1, 'Brigadier General'], [8, 2, 'Colonel'], [7, 2, 'Commandant'], [6, 4, 'Captain'], [5, 4, 'Lieutenant'], [4, 4, 'Sergeant'], [3, 4, 'Sapper'], [2, 8, 'Scout'], [1, 1, 'Spy'], [0, 1, 'Flag'], [11, 4, 'Mine']].map(([r, n, name]) => ({
    name, count: n, faces: [() => atFace(0, r)],
    role: r === 0 ? 'Never moves. Take the other side\'s Flag to win.' : r === 11 ? 'Never moves; takes any attacker but a Sapper.' : r === 1 ? 'Takes the Commander-in-chief, but only when it attacks.' : r === 2 ? 'Runs any distance forward or sideways.' : r === 3 ? 'Clears Mines.' : `Rank ${r}: beats every lower rank.` })) },
  mahjong: { items: [
    { name: 'Dots', native: '筒子 tongzi', count: 36, role: 'One to nine, four of each.', faces: [() => mjTile(0), () => mjTile(4), () => mjTile(8)] },
    { name: 'Bamboo', native: '索子 suozi', count: 36, role: 'One to nine, four of each.', faces: [() => mjTile(9), () => mjTile(13), () => mjTile(17)] },
    { name: 'Characters', native: '萬子 wanzi', count: 36, role: 'One to nine (一 to 九) above 萬, four of each.', faces: [() => mjTile(18), () => mjTile(22), () => mjTile(26)] },
    { name: 'Winds', native: '東 南 西 北 dōng nán xī běi', count: 16, role: 'East, South, West and North, four of each.', faces: [27, 28, 29, 30].map(t => () => mjTile(t)) },
    { name: 'Dragons', native: '中 發 白 zhōng fā bái', count: 12, role: 'Red, green and white, four of each.', faces: [31, 32, 33].map(t => () => mjTile(t)) }] },
  madiao: { items: [
    { name: 'Cash', native: '文錢 wénqián', count: 11, role: 'Runs backwards: Zero Cash highest, 9 Cash lowest.', faces: [() => mdFace(10), () => mdFace(9), () => mdFace(0)] },
    { name: 'Strings', native: '索子 suǒzi', count: 9, role: '1 to 9 Strings, the 9 highest.', faces: [() => mdFace(19), () => mdFace(11)] },
    { name: 'Myriads', native: '萬貫 wànguàn', count: 9, role: '1 to 9 Myriads, the 9 highest.', faces: [() => mdFace(28), () => mdFace(20)] },
    { name: 'Tens of Myriads', native: '十萬貫 shíwànguàn', count: 11, role: '20 Myriads up to Myriad Myriads, the highest. The Hundred Myriads has its own payment.', faces: [() => mdFace(39), () => mdFace(37), () => mdFace(29)] }] },
  koikoi: { items: ['Pine', 'Plum', 'Cherry', 'Wisteria', 'Iris', 'Peony', 'Bush clover', 'Pampas', 'Chrysanthemum', 'Maple', 'Willow', 'Paulownia'].map((name, mo) => ({
    name: `${['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'][mo]}: ${name}`,
    native: ['松 matsu', '梅 ume', '桜 sakura', '藤 fuji', '菖蒲 ayame', '牡丹 botan', '萩 hagi', '芒 susuki', '菊 kiku', '紅葉 momiji', '柳 yanagi', '桐 kiri'][mo], count: 4,
    role: 'Four cards: match a card of the same month to take it.', faces: [0, 1, 2, 3].map(k => () => hfFace(mo * 4 + k)) })) },
  tarocchi: { items: [
    { name: 'Coins', native: 'denari', count: 14, role: 'King, queen, knight, jack, then 10 down to 1.', faces: [() => tcFace(13), () => tcFace(0)] },
    { name: 'Cups', native: 'coppe', count: 14, role: 'As coins.', faces: [() => tcFace(27), () => tcFace(14)] },
    { name: 'Swords', native: 'spade', count: 14, role: 'As coins.', faces: [() => tcFace(41), () => tcFace(28)] },
    { name: 'Batons', native: 'bastoni', count: 14, role: 'As coins.', faces: [() => tcFace(55), () => tcFace(42)] },
    { name: 'Courts', native: 're, regina, cavallo, fante', role: 'King 5, queen 4, knight 3, jack 2 at the count.', faces: [() => tcFace(13), () => tcFace(12), () => tcFace(11), () => tcFace(10)] },
    { name: 'Trumps', native: 'trionfi', count: 21, role: 'I to XXI, above every suit card. I and XXI count 5.', faces: [() => tcFace(56), () => tcFace(66), () => tcFace(76)] },
    { name: 'The Fool', native: 'il Matto', count: 1, role: 'Played instead of following; never wins a trick; counts 5.', faces: [() => tcFace(77)] }] },
  ganjifa: { items: [
    ['Slaves', 'ghulām', 0], ['Crowns', 'tāj', 1], ['Swords', 'shamsher', 2], ['Red gold', 'zar-e surkh', 3], ['Harps', 'chang', 4], ['Bills', 'barāt', 5], ['White gold', 'zar-e safed', 6], ['Cloth', 'qumāsh', 7]].map(([name, native, k]) => ({
    name, native, count: 12, role: (GANJIFA_WEAK[k] ? 'A weak suit: the numerals run one (highest) down to ten.' : 'A strong suit: the numerals run ten (highest) down to one.') + ' The mir and the wazir top it.',
    faces: [() => gjFace(k, 12), () => gjFace(k, 11), () => gjFace(k, GANJIFA_WEAK[k] ? 1 : 10)] })) },
};
// The small renderer that photographs carved pieces: one, made when first needed, kept for later lists.
let cpR = null;
function cpRenderer() {
  if (cpR) return cpR;
  const r = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true });
  r.setSize(160, 160, false); r.outputEncoding = THREE.sRGBEncoding; r.toneMapping = THREE.ACESFilmicToneMapping; r.toneMappingExposure = 1;
  const scene = new THREE.Scene(); // a key light from the upper left and a soft fill, so carving shows as relief
  scene.add(new THREE.HemisphereLight(0xfff2dc, 0x2a1e14, 0.55));
  const key = new THREE.DirectionalLight(0xfff4e6, 1.8); key.position.set(-1.6, 2.2, 1.8); scene.add(key);
  const rim = new THREE.DirectionalLight(0xbfd4ff, 0.6); rim.position.set(1.8, 0.8, -1.4); scene.add(rim);
  cpR = { r, scene, cam: new THREE.PerspectiveCamera(26, 1, 0.001, 10) };
  return cpR;
}
function cpPhoto(obj) {
  obj.position.set(0, 0, 0); obj.updateMatrixWorld(true); // every part placed before it is measured
  const R = cpRenderer(), box = new THREE.Box3().setFromObject(obj), c = box.getCenter(new THREE.Vector3()), s = box.getSize(new THREE.Vector3());
  const span = Math.max(s.x, s.y, s.z) || 0.05;
  obj.position.sub(c); R.scene.add(obj);
  R.cam.position.set(span * 0.5, span * 1.1, span * 2.5); // a three-quarter view, a little from above R.cam.lookAt(0, 0, 0);
  R.r.render(R.scene, R.cam); R.scene.remove(obj);
  const cv = document.createElement('canvas'); cv.width = cv.height = 160; cv.getContext('2d').drawImage(R.r.domElement, 0, 0);
  cv.style.width = cv.style.height = '64px'; cv.className = 'cpimg';
  return cv;
}
function cpFace(texFn) {
  const src = texFn().image, cv = document.createElement('canvas'), h = 64, w = Math.round(h * src.width / src.height);
  cv.width = w * 2; cv.height = h * 2; cv.style.width = w + 'px'; cv.style.height = h + 'px'; cv.className = 'cpimg face';
  cv.getContext('2d').drawImage(src, 0, 0, cv.width, cv.height);
  return cv;
}
function renderComponents(g) {
  const r = $('#lm-rules'), C = COMPONENTS[g.id]; r.innerHTML = ''; r.classList.add('cp');
  const x = document.createElement('button'); x.className = 'panelclose'; x.setAttribute('aria-label', 'Close the rules'); x.textContent = '×';
  x.addEventListener('click', () => { r.hidden = true; renderRules(g); $('#lm-rulesBtn').focus({ preventScroll: true }); }); r.appendChild(x);
  const h = document.createElement('h3'); h.textContent = 'The pieces of ' + g.name; h.tabIndex = -1; r.appendChild(h);
  const ul = document.createElement('ul'); ul.className = 'cplist';
  for (const it of C.items) {
    const li = document.createElement('li'), pics = document.createElement('div'); pics.className = 'cppics';
    try { if (it.make) pics.appendChild(cpPhoto(it.make())); (it.faces || []).forEach(f => pics.appendChild(cpFace(f))); } catch (e) { console.warn('No picture for', it.name, e); } // left out, the names still stand
    const t = document.createElement('div'); t.className = 'cptext';
    const b = document.createElement('b'); b.textContent = asPack(it.name) + (it.count ? ` ×${it.count}` : ''); t.appendChild(b);
    if (it.native) { const n = document.createElement('span'); n.className = 'cpnative'; n.textContent = it.native; n.lang = /[぀-ヿ]/.test(it.native) ? 'ja' : /[一-鿿]/.test(it.native) ? 'zh' : /[ऀ-ॿ]/.test(it.native) ? 'sa' : /[؀-ۿ]/.test(it.native) ? 'fa' : /[฀-๿]/.test(it.native) ? 'th' : ''; t.appendChild(n); }
    const p = document.createElement('span'); p.className = 'cprole'; p.textContent = it.role; t.appendChild(p);
    li.append(pics, t); ul.appendChild(li);
  }
  r.appendChild(ul);
  const back = document.createElement('button'); back.className = 'hudbtn'; back.textContent = 'Back to the rules';
  back.addEventListener('click', () => { renderRules(g); r.scrollTop = 0; const b = $('#lm-componentsBtn'); if (b) b.focus({ preventScroll: true }); }); r.appendChild(back);
}
