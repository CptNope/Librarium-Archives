# Placard fact-check

The placards' dates, numbers and attributions were checked for 0.30.0. This page lists the claims that looked shaky, what the sources say, and what changed. Claims not listed here were read and left alone.

```mermaid
flowchart LR
    C["A claim on a placard:<br/>a date, a number, a name"] --> S["Looked up in at least one<br/>museum, scholarly or<br/>reference source"]
    S --> A{"Does it agree?"}
    A -->|yes| K["Left as written"]
    A -->|"close, but loose"| E["Tightened or given context"]
    A -->|no| F["Corrected on the placard,<br/>in the rules note and in the docs"]
    A -->|"sources disagree"| D["Both dates given,<br/>or the museum's followed"]
```

```mermaid
pie showData
    title The 0.30.0 check: 11 claims
    "Correct as written" : 4
    "Correct, wording tightened" : 1
    "Kept, with context or a museum dating" : 2
    "Corrected" : 4
```

| Placard | Claim as it stood | What the sources say | Verdict |
| --- | --- | --- | --- |
| Senet | Rules follow "Timothy Kendall's 1979 work" | Kendall's *Passing Through the Netherworld* is dated 1978; the first printing of his rules is sometimes given as 1979 | Changed to "first published in 1978 and revised since" (also in the rules note and docs/exhibits.md) |
| Dice | "On one of them the opposite faces add up to seven" | Most Indus dice put 1 opposite 2, 3 opposite 4, 5 opposite 6 (Marshall, via harappa.com); at least one Mohenjo-daro die sums to seven | Kept, and the usual numbering added so the exception isn't read as the rule |
| Petteia | Cratinus mentions it in 443 or 442 BCE | His *Drapetides*, 443/442 BCE, is the earliest known reference | Correct |
| Liubo | Rule slips "found in the tomb of the Marquis of Haihun in 2019" | The tomb was excavated by 2015; the 1,000+ liubo slips were reported in March 2019 | Changed to "opened in 2015, were reported in 2019" |
| Tables | "Backgammon" first appears in English in 1647 | The OED's first citation is 1647; Louis IX's ban 1254, Alfonso X's book 1283, the doubling cube 1920s New York | Correct |
| Lewis chessmen | Four warders bite their shields; fourteen plain discs; a buckle | Four berserker warders; fourteen tablemen, largely undecorated; a belt buckle | Correct; "plain discs" softened to "mostly plain discs" |
| Tarot | "Etteilla wrote about divination with tarot around 1770" | 1770 was his method for ordinary cards; his tarot book is 1783, his deck 1789. Court de Gébelin 1781 and Rider-Waite 1909 hold | Changed to "a way of reading ordinary cards in 1770 … the tarot in 1783" |
| Game of the Goose | "a goose about every nine squares" | Geese stand on 5, 9, 14, 18, 23, 27 … : two runs nine apart, so one every four or five squares | Changed to "geese every four or five squares" |
| Game of the Goose | A French game of chronology in 1638 | The *Jeu chronologique* of 1638 is the earliest known teaching adaptation | Correct |
| Reversi | Goro Hasegawa, a salesman, patented Othello in 1971 | Patented in Japan in 1971, when he was a 38-year-old salesman | Correct |
| Jungle | Waddington's Jungle King in the 1950s | The V&A dates its Waddington set to the 1950s; Wikipedia says the 1960s | Kept, on the museum's dating |

## Sources

- [Lewis chessmen](https://en.wikipedia.org/wiki/Lewis_chessmen), Wikipedia
- [Etteilla](https://en.wikipedia.org/wiki/Etteilla), Wikipedia
- [Backgammon](https://en.wikipedia.org/wiki/Backgammon), Wikipedia
- [Game of the Goose](https://www.wikiwand.com/en/articles/Game_of_the_Goose), Wikipedia via Wikiwand
- [Reversi](https://www.wikiwand.com/en/Reversi), Wikipedia via Wikiwand
- [Dice](https://en.wikipedia.org/wiki/Dice), Wikipedia
- [Ancient Indus die](https://www.harappa.com/blog/ancient-indus-die) and [ancient Indus dice](https://www.harappa.com/blog/ancient-indus-dice), Harappa.com
- [Rules of liubo found in China](https://archaeology.org/news/2019/03/13/190313-china-game-rules/), Archaeology, 13 March 2019
- [Polis (board game)](https://wiki.krisyotam.com/content/wikipedia_en_all_nopic_2026-03/Petteia), Wikipedia mirror
- [Senet](https://encycloreader.org/r/wikipedia.php?q=Senet), Wikipedia via EncycloReader
- [Jungle (board game)](https://en.wikipedia.org/wiki/Jungle_(board_game)) and the [V&A's Jungle King](https://collections.vam.ac.uk/item/O26146/jungle-king-board-game-john-waddington-ltd)

## The card room (0.32.0)

The four new placards were written from these sources. Each claim was checked against at least one of them.

| Placard | Claims | Source |
| --- | --- | --- |
| Court Cards | The English courts descend from Pierre Marechal's Rouen pack of c. 1565, which survives at Rouen; Tudor headdresses; the "suicide king"; French court names fixed by the 1600s (David, Charles, Caesar, Alexander), never adopted in England; double-ended courts from the mid-1800s | WOPC, History of Court Cards |
| Cards Not for Playing | Card money in New France under Jacques de Meulles, 1685, to pay the troops; values on the plain backs, corners cut to tell the values apart, signed by officials; withdrawn 1717 | Bank of Canada Museum; Wikipedia, Card money |
| | Grace's Card: the six of hearts, "Tell your master I despise his offer", Baron Grace of Courtstown, Kilkenny | Brewer's *Dictionary of Phrase and Fable*; WOPC, Secondary Uses (which dates it 1689) |
| | University of Pennsylvania admission cards, 1765; Voltaire's note "est venu quatre fois"; invitations on card backs | WOPC, Secondary Uses |
| Scopa | "Broom"; especially popular in Naples in the 1700s; Latin suits from the Mamluk coins, cups, swords and polo sticks; chkobba; scopone in partnerships | Wikipedia, Scopa; pagat.com; WOPC, History of Playing Cards |
| Bézique | First printed rules in Paris, 1847; most fashionable around 1860; reached England 1861; Churchill and six-pack bézique; binokel and pinochle | Wikipedia, Bezique; pagat.com |

The rules of both new tables follow pagat.com. Not checked, so left out: the claim that Scopa came from Spanish games played by pirates in Naples' port, and Wilkie Collins as a bézique player.

- [WOPC: History of Court Cards](https://www.wopc.co.uk/playing-cards/history-of-court-cards)
- [WOPC: Secondary Uses of Playing Cards](https://www.wopc.co.uk/playing-cards/secondary-uses-of-playing-cards)
- [WOPC: History of Playing Cards](https://www.wopc.co.uk/the-history-of-playing-cards/)
- [Playing cards as money](https://bankofcanadamuseum.ca/?p=8362), Bank of Canada Museum, and [Card money](https://en.wikipedia.org/wiki/Card_money), Wikipedia
- [Grace's Card](https://words.fromoldbooks.org/Brewer-DictionaryOfPhraseAndFable/g/graces-card-or-grace-card.html), Brewer's Dictionary of Phrase and Fable
- [Scopa](https://en.wikipedia.org/wiki/Scopa), Wikipedia, and [Scopa](https://www.pagat.com/fishing/scopa.html), pagat.com
- [Bezique](https://en.wikipedia.org/wiki/Bezique), Wikipedia, and [Bezique and variations](https://www.pagat.com/marriage/Bezique_and_Variations.html), pagat.com

## The card room, part two (0.34.0)

| Placard | Claims | Source |
| --- | --- | --- |
| Euchre | Probably from Jucker of Alsace; "Eucre" in America in 1810; bowers on a Midwest steamboat in 1829; first surviving rules 1844; the national card game in the late 1800s; bower from German *Bauer*; still played in the Midwest, upstate New York, Canada, Australia, New Zealand, Cornwall and Devon | Wikipedia, Euchre |
| | The Joker added for euchre as an extra top trump, first called the Best Bower: "1850s" (pagat.com, Wikipedia) or "around 1863" in American packs (WOPC); in English packs around 1880; early jokers as jesters, some sinister; makers' identifiers | pagat.com; WOPC, The Joker; Wikipedia |
| Patience | First in print in 1788 in *Das neue Königliche L'Hombre-Spiel*; after cartomantic layouts of about 1765; Danish and Norwegian *kabal*; France early 1800s, Britain and America later; Lady Cadogan's *Illustrated Games of Patience*, about 1870 (1874 in the references); Klondike with Windows from 1990 | Wikipedia, Patience (game) |
| Ganjifa | Persian origin, popular at the Mughal court in the 16th century; Babur sent a pack in 1527; ivory with stones, tortoiseshell, and cheap packs of wood, palm leaf, cloth or pasteboard; 96 cards in 8 suits of 12, mir and wazir; the eight suits named; Dashavatara's ten avatars; three or more players, tricks, no trumps, reversed suits, day and night leads; decline in the 20th century; still made in Sawantwadi, Odisha, Bishnupur and elsewhere | Wikipedia, Ganjifa; WOPC, Ganjifa |

Ganjifa is on display only. Its rules survive from about 1600, but the details of play, such as the *deni* and *utari* leads, are not set out in any source checked here, so no table was built.

- [Euchre](https://en.wikipedia.org/wiki/Euchre), Wikipedia, and [Euchre](https://www.pagat.com/euchre/euchre.html), pagat.com
- [The Joker](https://www.wopc.co.uk/playing-cards/the-joker-card), WOPC
- [Patience (game)](https://ipfs.ssi.eecc.de/ipns/en.wikipedia-on-ipfs.org/wiki/Patience_(game)), Wikipedia mirror
- [Ganjifa](https://en.wikipedia.org/wiki/Ganjifa), Wikipedia, and [Ganjifa](https://www.wopc.co.uk/explore/suit/ganjifa/), WOPC

## The card room, part three (0.35.0)

| Placard | Claims | Source |
| --- | --- | --- |
| Karnöffel | First named in a Nördlingen ordinance of 1426 among the games allowed at the annual fair; Meissner's poem of about 1450; the chosen Unter beats everything, the Devil, Pope and Emperor next; a sermon of 1496 attacked the game for its upside-down order; a satirical dialogue of 1546 between the Pope and the Devil; played in Switzerland by about 1500, then Berlin and Lübeck; the Kaiserspiel found again in the 1970s; Bräus on Gotland and Brús in Iceland | Wikipedia, Karnöffel; David Parlett, The oldest card game |
| Ombre | From Spain around 1600; *hombre*, "the man"; the first game with trumps set by bidding; English rules printed in 1660; said to have come with Catherine of Braganza; a three-sided table by 1700; Belinda's game in Pope's *The Rape of the Lock* (1714), detailed enough to reconstruct the deal; overtaken by quadrille and whist; l'Hombre in Denmark, the Faroes and Iceland, Tresillo, Rocambor | Wikipedia, Ombre; pagat.com, L'Hombre |
| Cassino | First recorded in 1792 in Robert Long's *Short Rules for Playing the Game of Casino*; no evidence of play in Italy, and scopa and scopone are mentioned later; Austrian rules of 1795 with English terms; revived in America in the later 1800s and eclipsed by gin rummy; Cassino in the US, casino in Europe; big cassino the ten of diamonds, little cassino the two of spades | Wikipedia, Cassino (card game) |
| Conquian | First known mention in Mexico City, 1857, with a 40-card Spanish pack; in Texas by the 1860s, popular in neighbouring states by 1900; the first full English description in Foster's *Complete Hoyle* (1897); Foster's 1913 book subtitled "also called Rum"; the ancestor of the western rummies | pagat.com, Conquian |

Karnöffel's rules are a reconstruction: the descriptions agree on the chosen suit's powers but differ in detail (whether the Devil is barred from the first trick or only from leading to it, and how the stake was raised), and the table follows Wikipedia's account and a point a deal. Not used: the name of the preacher of 1496, which only one source gives.

- [Karnöffel](https://en.wikipedia.org/wiki/Karn%C3%B6ffel), Wikipedia, and [The oldest card game](https://parlettgames.uk/histocs/karnoeffel.html), David Parlett
- [Ombre](https://en.wikipedia.org/wiki/Ombre), Wikipedia, and [L'Hombre](https://pagat.com/lhombre/lhombre.html), pagat.com
- [Cassino (card game)](https://ipfs.ssi.eecc.de/ipns/en.wikipedia-on-ipfs.org/wiki/Cassino_(card_game)), Wikipedia mirror
- [Conquian](https://www.pagat.com/rummy/conquian.html), pagat.com

## The card room, part four (0.36.0)

| Placard | Claims | Source |
| --- | --- | --- |
| Skat | Invented around 1810 by the Brommesche Tarock club in Altenburg, led by Friedrich Ferdinand Hempel; from Schafkopf, with bidding from l'Hombre and Tarock; the name means the discard; grand and null from 1848; the first Skat congress at Altenburg in 1886 and its general rules; the fountain of the four jacks, 1903, melted down 1942 and recast 1954; the American Skat League, 1898; the agreed rules of 1999 | David Parlett, history of Skat; pagat.com, Skat |
| Pinochle | From bézique by way of Binokel; brought to America by German immigrants in the last quarter of the 1800s; the name misheard; a St. Louis paper on its popularity in New York, 1889; made-up packs before boxed pinochle packs in the early 1900s; favoured by Jewish and Irish immigrants while most Germans kept to Skat; banned in Syracuse in the First World War; perhaps from French *binocle*; partnership auction pinochle the standard game today | Wikipedia, Pinochle |
| Hearts | Reversis, popular in Spain around 1750, the likely ancestor; Hearts in the United States in the 1880s, the Standard Hoyle of 1887 saying "the last five years"; Black Lady, 1909, with the queen of spades and passing; shooting the moon first recorded in Britain in 1939, with Black Maria; Windows shipped Hearts (Black Lady) from 3.1 to 7 | Wikipedia, Hearts (card game) |

Not used: the popular claims that pinochle was once America's most popular card game, and that the Skat Court in Altenburg settles disputes, neither of which the sources checked here state.

- [Skat history](https://parlettgames.uk/skat/skathist.html), David Parlett, and [Skat](https://pagat.com/schafk/skat.html), pagat.com
- [Pinochle](https://en.wikipedia.org/wiki/Pinochle), Wikipedia, and [Two-player Pinochle](https://pagat.com/marriage/pin2hand.html), pagat.com
- [Hearts (card game)](https://en.wikipedia.org/wiki/Hearts_(card_game)), Wikipedia

## The card room, part five (0.38.0)

| Placard | Claims | Source |
| --- | --- | --- |
| Primero | The great gambling game of the 16th century; Berni's poem printed in Rome in 1526 the earliest known account; Cardano called it the noblest card game; Henry VIII left at primero with the Duke of Suffolk, and Falstaff's oath, in Shakespeare; Florio's two-player game at a shilling a stake, 1591; the forerunner of poker; split into local games and out of fashion by the later 1600s | Wikipedia, Primero; Justin du Coeur's reconstruction; pagat.com |
| Faro | From basset, brought to Paris by the Venetian ambassador in 1672; pharaon first recorded 1688; both banned in France; "pharo" in England, thought to give the best odds of any banking game when honest (Gilly Williams, 1752); nearly every gambling hall of the West; "bucking the tiger" after early card backs; the 1882 study; poker took over in the early 20th century; Nevada casinos until 1985 | Wikipedia, Faro (card game); pagat.com, Faro |
| Pope Joan | The English counterpart of nain jaune, named after the seven of diamonds; the OED's 1732 mention as Pope Julius; the name's two explanations; the nine of diamonds also the Curse of Scotland; round boards with eight compartments, some lacquered and revolving; *The Pickwick Papers*; Hoyle's rules through the 1800s | Wikipedia, Pope Joan (card game); David Parlett, Pope Joan |
| Ma Diao | Forty money cards in four suits; the pack recorded by Lu Rong in the 15th century, the rules by Pan Zhiheng and Feng Menglong in the early 17th; three against the banker, who needs two tricks; Water Margin heroes on the high cards; the Kangxi Emperor's ban of 1691, ignored at court; ever more elaborate under the Qing; Tens dropped in later games, and three-suited games leading to mahjong | Wikipedia, Madiao (after Andrew Lo); The World of Playing Cards, Madiao |
| Hanafuda | The earliest record from 1816, when hana-awase, its forerunner, was banned as a gambling game; the Edo-period bans on Western-style cards; Nintendo founded in 1889 to make hanafuda | Wikipedia, Hanafuda |

Pope Joan's first printing in Hoyle is given as 1814 (Wikipedia) and 1826 (Parlett), so the placard says only that Hoyle's books printed the rules through the 1800s. Faro's last bank: Wikipedia has a few Las Vegas and Reno casinos until 1985, pagat.com the last bank in Ely in 1975 and a short revival in Reno to 1985; the placard follows the first. Ma Diao's rules are reconstructed from 17th-century accounts by modern historians, chiefly Andrew Lo, and the table keeps to the core that the summaries agree on.

- [Primero](https://en.wikipedia.org/wiki/Primero), Wikipedia, and [Primero](https://jducoeur.com/game-hist/game-recon-primero.html), Justin du Coeur
- [Faro (card game)](https://en.wikipedia.org/wiki/Faro_(card_game)), Wikipedia, and [Faro](https://pagat.com/banking/faro.html), pagat.com
- [Pope Joan (card game)](https://en.wikipedia.org/wiki/Pope_Joan_(card_game)), Wikipedia, and [Pope Joan](https://www.parlettgames.uk/histocs/popejoan.html), David Parlett
- [Madiao](https://en.wikipedia.org/wiki/Madiao), Wikipedia, and [Madiao](https://www.wopc.co.uk/explore/game/madiao/), The World of Playing Cards

## The card room, part six (0.39.0)

| Placard | Claims | Source |
| --- | --- | --- |
| Écarté | A French game for two, a derivative of triomphe; the name means discarded; king high, the ace between ten and jack; a gambling game of 19th-century Paris; French onlookers might advise, English clubs forbade it; Cavendish's account of the London clubs, 1886; Poe's "William Wilson" (1839), Dumas, Conan Doyle's Brigadier Gerard; played in Germany into the 1960s and in some French cercles de jeu this century | Wikipedia, Écarté; pagat.com, Écarté |
| Gin Rummy | Devised in New York by Elwood T. Baker and his son C. Graham Baker, 1909 (Wikipedia) or about 1911 (pagat.com); named after the drink; from Conquian and rum; a New York game until the Hollywood craze of 1941; laws in The Bridge World, 1942; the survey of 1947 | Wikipedia, Gin rummy; pagat.com, Gin Rummy |
| Contract Bridge | Biritch with dummy, no-trumps and above-and-below-the-line scoring, Collinson 1886; bridge whist in the 1890s and the Portland Club, 1894; auction bridge 1904; bidding to game known before, the name in print about 1920; Vanderbilt's scoring and vulnerability on his 1925 cruise; 44 per cent of US households in 1941; Budapest 1937; the WBF, 1958 | Wikipedia, Contract bridge; ACBL, Bridge history myths |
| Spades | Spades always trump, each player bids tricks; traced by George Coffin to Cincinnati, 1937–39; spread by soldiers in the Second World War, then in colleges with the GI Bill; bags and nil | Wikipedia, Spades (card game) |

The date of gin rummy is given as 1909 (Wikipedia) and about 1911 (pagat.com), so the placard says 1909 "or a year or two later". Bridge: the ACBL corrects the myth that Vanderbilt invented contract bridge; the placard credits him only with the scoring and vulnerability. The placards do not repeat the common story that he did it on board the SS Finland, which the sources checked here do not state.

- [Écarté](https://en.wikipedia.org/wiki/%C3%89cart%C3%A9), Wikipedia, and [Écarté](https://www.pagat.com/trumps/ecarte.html), pagat.com
- [Gin rummy](https://en.wikipedia.org/wiki/Gin_rummy), Wikipedia, and [Gin Rummy](https://www.pagat.com/rummy/ginrummy.html), pagat.com
- [Contract bridge](https://en.wikipedia.org/wiki/Contract_bridge), Wikipedia, and [Bridge history myths](https://acbl.org/bridge-history-myths/), ACBL
- [Spades (card game)](https://en.wikipedia.org/wiki/Spades_(card_game)), Wikipedia


## Five suggested by Librarium Games (0.66.0)

| Placard | Claims | Source |
| --- | --- | --- |
| Nain Jaune | Named after Madame d'Aulnoy's fairy tale *Le Nain jaune* (1698); the Dwarf the seven of diamonds; rules first printed in *L'Avantcoureur*, 27 October and 3 November 1760, as a game from Lorraine; the story of Nicolas Ferry, "Bébé", at the court of Stanislas; a game of stops (hocs) like Pope Joan, which is mentioned in English in 1732; the simpler rules of the *Encyclopédie méthodique* (1789) the ones still played; out of fashion under the Second Empire, back between the wars, a classic French family game | Wikipedia, Nain Jaune (citing *L'Avantcoureur*, the *Encyclopédie méthodique*, Lacombe 1792, Parlett, Theimer); David Parlett, Pope Joan |
| Bell and Hammer | Glocke und Hammer, from Vienna at the start of the 19th century; Heinrich Friedrich Müller (1779–1848) spread it, with no evidence he invented it; its names in Dutch, French, Spanish and English; J. Buckland's English set of 1816 (V&A); eight dice blank on five faces; the five cards; a Hanukkah game in Jewish families beside the dreidel; nearly gone after 1945; Ravensburger's edition of 1974 the last | Wikipedia (English and German, citing Glonnegger 1999, Reisinger 2005, Schädler 2012, Ravensburger 1974); V&A, The Game of Schimmell or Bell and Hammer; a collector's page (averweij, CERN) |
| L'Attaque | Hermance Edan's French patent, filed 26 November 1908 and granted 1909, for a "jeu de bataille avec pièces mobiles sur damier"; Depaulis's view that it grew from a game of Edan's of the 1880s; sold from 1910 by Au Jeu Retrouvé, in Britain before the First World War; H. P. Gibson & Sons from 1925, later as The Attack; Tri-tactics (1932) with Dover Patrol and Aviation; Stratego (1946) nearly the same game; R. C. Bell on Jungle being too late to be its parent | Wikipedia, L'Attaque and Hermance Edan (citing Depaulis, Bell, Horn and de Voogt); a translation of the French rules (rulespal.com) |
| Ganjifa (the game) | A trick game without trumps for three or more; no need to follow suit when one cannot win; mir then wazir highest, the numerals reversed in barat, red gold, cloth and harps in Indian Mughal packs; the holder of the mir of red gold leads by day, of white gold by night; the opening trick of the mir and a low card, the others throwing two each; the hukm; the loser paying the difference in tricks | Wikipedia, Ganjifa (citing Chatto 1848, Wilkins 2002, McLeod 1997, Maudranalay, Jaffur Shurreef); pagat.com, Ganjifa |
| Zohn Ahl | The Kiowa name tsòñ:áugyà; forty stones in four tens round the ahl stone; four staves of willow or elm, three marked red and the sahe blue, black or green; the throws and rethrows; falling in at one's own 20 and 40; whipping; counters won and lost; Culin's accounts of 1898 and 1907; Culin at the University of Pennsylvania's museum and the Brooklyn Museum | Wikipedia, Zohn Ahl (citing Culin 1898 and 1907, Bell, Parlett, Murray); Wikipedia, Stewart Culin |

The Ganjifa placard calls the game a reconstruction: the accounts agree on the pack, the order of the cards, who opens and the rule of following, but differ on the leads and on how a game ends. The hall's payments, every player paying each player with more tricks the difference, are its reading of "the loser pays the stake multiplied by the difference in tricks". Zohn Ahl is often equated with Tsoñä, the Kiowa awl game, which Murray thought a different game; the hall follows Culin's Zohn Ahl and does not say which. Wikipedia's note that Lizzie Magie may have been partly inspired by the Zohn Ahl board is only a possibility, and is left off the placard. The number of counters was not fixed.

L'Attaque is sometimes called a modern take on tafl or a child of Jungle; the placard calls Jungle a cousin and says why it cannot be the parent, and leaves tafl out: tafl's unequal sides and capture by custodian have nothing in common with L'Attaque's hidden ranks. Wikipedia does not say which way pieces may attack; the French rules say only the piece in front or beside, and that Scouts run forward or sideways. On a Scout that wins, Wikipedia says it returns to its square and the French rules speak of it only against another Scout; the hall keeps the Scout where it stood.

Which game came first is left open: Pope Joan is mentioned in 1732, before the earliest Nain Jaune rules of 1760, and Parlett calls the two equivalents without saying which borrowed from which. The 1816 on the Bell and Hammer placard is the date of Buckland's English set, not of the game, which a collector's history puts in Vienna about 1809. The queen and king honours are the queen of spades and the king of hearts in the French sources; one English summary (catsatcards.com) swaps the suits, and the hall follows the French.

- [Nain Jaune](https://en.wikipedia.org/wiki/Nain_Jaune), Wikipedia, and [Pope Joan](https://www.parlettgames.uk/histocs/popejoan.html), David Parlett
- [Bell and Hammer](https://en.wikipedia.org/wiki/Bell_and_Hammer) and [Glocke und Hammer](https://de.wikipedia.org/wiki/Glocke_und_Hammer), Wikipedia; [The Game of Schimmell or Bell and Hammer](https://collections.vam.ac.uk/item/O96266/the-game-of-schimmell-or-table-game-j-buckland/), V&A; [Bell and Hammer](https://averweij.web.cern.ch/hammer.htm)
- [L'Attaque](https://en.wikipedia.org/wiki/L%27Attaque) and [Hermance Edan](https://en.wikipedia.org/wiki/Hermance_Edan), Wikipedia; [L'Attaque rules](https://rulespal.com/lattaque/rulebook), rulespal.com
- [Ganjifa](https://en.wikipedia.org/wiki/Ganjifa), Wikipedia, and [Ganjifa](https://www.pagat.com/class/ganjifa.html), pagat.com
- [Zohn Ahl](https://en.wikipedia.org/wiki/Zohn_Ahl), Wikipedia


## Touring (0.71.0)

| Placard | Claims | Source |
| --- | --- | --- |
| Touring | William Janson Roche of New Bethlehem, Pennsylvania, filed August 14, 1906; U.S. Patent 836,537 granted November 20, 1906; published by the Wallie Dorr Company in a small red box of 100 cards; mileage of 1, 3, 5 and 10; Collision 1 hour, Out of Gasoline 1, Puncture 2; Hauled In and Gasoline, then Go; City Limits 5 miles an hour, Country 10; finished exactly; Parker Brothers from 1925; mileage to 30 by 1937 and to 75 by 1965, with Freeway and Populated Area; 1000 Bornes by Edmond Dujardin, 1954, at Arcachon; Parker Brothers' licence for America in 1962; Touring dropped in the 1970s | Google Patents (US 836,537); Wikipedia, Touring and Mille Bornes; University of Waterloo, Elliott Avedon Museum |

The patent and Wikipedia's card counts agree on the 1906 pack, and Wikipedia gives Parker Brothers as owners from 1925 with an improved edition in 1926; the placard says 1925. Wikipedia's infobox has the game in print until 1976 and the Waterloo museum says 1975, so the placard says "the 1970s". That Mille Bornes comes from Touring is put as Wikipedia puts it, "widely believed"; its own article calls the two "almost identical". The patent deducts a delay's miles from the score and says a card that overruns the distance forfeits the score made: the hall takes back mileage cards instead, and does not let a card overrun.

- [US 836,537 A, Game](https://patents.google.com/patent/US836537A/en), William Janson Roche, Google Patents
- [Touring (card game)](https://en.wikipedia.org/wiki/Touring_(card_game)) and [Mille Bornes](https://en.wikipedia.org/wiki/Mille_Bornes), Wikipedia
- [Touring](https://healthy.uwaterloo.ca/museum/VirtualExhibits/CardGames/Touring/index.html), University of Waterloo, Elliott Avedon Museum and Archive of Games
- [Touring, 1947 rules](https://www.houseofgames.ca/Rules/Touring_1958_Rules.html), Parker Brothers, at House of Games

## Karuta (0.99.0)

| Claim | Source |
| --- | --- |
| The rules: twenty-five cards each, fifteen minutes to learn them, a valid take, touches at the same moment, faults, sending, what cancels out, winning | Competition regulations of the All Japan Karuta Association, in English (through RulesPal); the association's page of rules |
| The Hyakunin Isshu gathered by Fujiwara no Teika in the 13th century | Wikipedia, Uta-garuta; Porter (1909), who gives 1235 |
| Played by lords and nobles, then by everyone once woodblock printing made cards cheap, in the Edo period | All Japan Karuta Association, history of the cards |
| Brought out at New Year | Wikipedia, Uta-garuta |
| The journalist Kuroiwa Ruikō and the first Tokyo competition, 11 February 1904 | All Japan Karuta Association, history of the cards |
| 1942: the hundred poems put aside for their love poems, and a patriotic hundred in their place | All Japan Karuta Association, the appearance of official karuta |
| The Meijin and Queen matches each January at Ōmi Shrine, Ōtsu; seven poems told by one syllable | Wikipedia, Competitive karuta |

The poems. The kana are from a public-domain file. The readings were written for the hall and checked against the kana one syllable at a time; the only differences are the usual changes of sound (*tefu* read *chō*, *kefu* read *kyō*, *afu* read *ō*) and one voiced *go*. As a second check, the number of syllables that tell each poem from the rest comes out as players give it: 7 poems by one, 42 by two, 37 by three, 6 by four, 2 by five and 6 by six. The English lines are our own reading of poems whose meaning is sometimes argued over, and are kept short.

- [Competition regulations](https://rulespal.com/karuta/rulebook), RulesPal; [Rules of kyogi karuta](https://www.karuta.or.jp/2020/karuta2020/en/rule/index.html), [history of the cards](https://karuta.or.jp/2020/karuta2020/en/retro/index.html), [years](https://karuta.or.jp/2020/karuta2020/en/retro/years.html) and [official karuta](https://karuta.or.jp/2020/karuta2020/en/retro/history.html), All Japan Karuta Association
- [Competitive karuta](https://en.wikipedia.org/wiki/Competitive_karuta) and [Uta-garuta](https://en.wikipedia.org/wiki/Uta-garuta), Wikipedia; [A Hundred Verses from Old Japan](https://en.wikisource.org/wiki/A_Hundred_Verses_from_Old_Japan), W. N. Porter; [Ogura_Hyakunin_Isshu.csv](https://github.com/nyoronjp/Ogura_Hyakunin_Isshu.csv)

## Hare and Hounds, Dablot, Sáhkku and Komikan (0.98.0)

| Claim | Source |
| --- | --- |
| Hare and Hounds: the officers' journal of August 1886; Lucas in La Nature, 1887; Louis Dyen, a retired officer; eleven points, twenty-two lines; three brigades and an army corps; a win for the three in at most twelve moves; the computer study of 2021 | Piette, Rougetet, Crist and others, *A Ludii analysis of the French Military Game* |
| Hare games in Scandinavia and the Baltic; older boards of the kind, some perhaps medieval, with no rules known | Ludii, Haretavl, after Michaelsen (2014); Wikipedia, Hare games |
| Dablot: Frostviken; the plank, thirty squares and 72 points; twenty-eight soldiers, prince and king; the colours and rings; no promotion; who may take whom; smaller boards without a prince | Michaelsen (2010), on Keyland (1921) |
| Dablot: taking the king may win, by agreement, on a board of 41 points | Michaelsen (2010), on Wiklund (1892) |
| Dablot: the Sámi and the landowner's party; taking compulsory in modern play | Wikipedia, Dablot Prejjesne |
| Dablot: thought to be no longer played in 2010; a network for Sámi board games since 2018, with sets that can be printed | Michaelsen (2010); Hnefatafl forum, quoting Mikkel Berg-Nordlie |
| Sáhkku: from Lyngen to Pechenga; the first mention of 1841; the board of 1876; dice described in 1673; condemned by preachers; the losses of 1944 and 1945; play in secret in the 1960s; the revival, and cups since 2018 at Oslo and Unjárga | Wikipedia, Sáhkku |
| Sáhkku: the rules here | Ludii, Sáhkku, after Borvo (2001) |
| Komikan: Mapuche, Chile; twelve dogs and a puma; perhaps the same game as adugo | Ludii, Komikan, after Matus (1918–19); Wikipedia, Adugo |

What we could not settle. Hare and Hounds is far older as an idea than as this board, so the date is that of the first account of it. Sáhkku has no single set of rules: we follow one published version and say so on the placard. Matus has the puma take every dog; we stop at five, as at Adugo. Lucas's twelve moves agree with our own solver.

- [A Ludii analysis of the French Military Game](https://ludii.games/publications/BGS2021-1.pdf); [Hare games](https://en.wikipedia.org/wiki/Hare_games), Wikipedia; [Haretavl](https://ludii.games/details.php?keyword=Haretavl), Ludii
- [Dablo: a Sámi game](http://aagenielsen.dk/michaelsen/dablo_a_sami_game.pdf), Peter Michaelsen; [Dablot Prejjesne](https://en.wikipedia.org/wiki/Dablot_Prejjesne), Wikipedia; [Tafl in Sápmi](http://w.aagenielsen.dk/hnefataflforum/phpBB3/viewtopic.php?t=109), Hnefatafl forum
- [Sáhkku](https://en.wikipedia.org/wiki/S%C3%A1hkku), Wikipedia; [Sáhkku](https://ludii.games/details.php?keyword=Sahkku) and [Komikan](https://ludii.games/details.php?keyword=Komikan), Ludii

## Crokinole and Carrom (0.97.0)

| Claim | Source |
| --- | --- |
| Crokinole: the rules, the shot that must hit or reach the middle, the discs taken off, the lines, the twenties, the count, four rounds or 100 points | World Crokinole Championship rules (PDF) |
| Crokinole: the oldest board, by Eckhardt Wettlaufer of Perth County, Ontario; now at the Schneider Haus, Kitchener; Ross's patent of 1880; the name from *croquignole*; the championship at Tavistock each June since 1999 | Wikipedia, Crokinole; Canada's History |
| Carrom: the board, the men, the striker and the base lines | All India Carrom Federation; carrom.co.uk, Laws of Carrom |
| Carrom: the break, the turn, the queen and her cover, the due, the last man, the points | Laws of Carrom, Maharashtra Carrom Association |
| Carrom: from India; state competitions in the early 20th century; tournaments in Sri Lanka by 1935; the federation of 1988, at Chennai; the North American game of about 1890 and Henry L. Haskell | Wikipedia, Carrom |

What we could not settle. The oldest crokinole board is dated 1876 by most accounts and 1875 by Canada's History, which also names another son; the placard gives both years. The laws of Carrom do not say plainly whether a stroke that pockets a man of each side keeps the turn; here it does, because the turn lasts as long as you pocket your own.

- [Rules of crokinole](https://cdn.shopify.com/s/files/1/2639/5724/files/Crokinole-Rules.pdf); [Crokinole](https://en.wikipedia.org/wiki/Crokinole), Wikipedia; [Crokinole](https://canadashistory.ca/explore/arts-culture-society/crokinole), Canada's History
- [Law of Carrom](https://maharashtracarromassociation.com/law_of_carrom.php), Maharashtra Carrom Association; [Standard equipment](https://www.indiancarrom.co.in/?p=992), All India Carrom Federation; [Laws of Carrom](https://www.carrom.co.uk/?p=62); [Carrom](https://en.wikipedia.org/wiki/Carrom), Wikipedia

## The Game of Hope (0.96.0)

| Claim | Source |
| --- | --- |
| the rules: the square of six by six, two dice, the stake, every card's effect, the three that hold a player, going back past 36, the forfeits and songs, the joking fortune | the leaflet, translated by Steph Myriel Es-Tragon from the British Museum's copy (1896,0501.495) |
| Hechtel, a brass factory owner of Nuremberg, born 1 May 1771, died 20 December 1799 of smallpox; Bieling's advertisement of 1799; still advertised in 1820; the German and French cards on each picture | Wikipedia, Johann Kaspar Hechtel |
| the same thirty-six pictures and order in the Lenormand pack | Horniman Museum; Wikipedia, Johann Kaspar Hechtel |
| the first Lenormand fortune-telling cards about 1846, at Koblenz | Stardist, *Primal Lenormand* (reprint, with the British Museum's permission) |
| the link noticed by Detlef Hoffmann and Erika Kroppenstedt in 1972 | the introduction to the translation |

What we could not settle. The exact year is not printed on the cards: the museum's copy is given as about 1800, and the advertisement makes 1799 the latest date. We have read the leaflet only in translation. The translator writes that a woman goes from the Heart to 28 and a man to 29.

- [The Game of Hope](https://www.tarotassociation.net/lenormand/GameofHope.pdf), a translation of the leaflet; [Johann Kaspar Hechtel](https://en.wikipedia.org/wiki/Johann_Kaspar_Hechtel), Wikipedia; [Horniman Museum, 1970.18](https://www.horniman.ac.uk/object/1970.18/); [Primal Lenormand](https://stardist.com/primal-lenormand)

## Asalto, Agon, Four in a Row, Sugoroku, Bulls and Cows, Renju (0.95.0)

| Placard | Claims | Source |
| --- | --- | --- |
| Asalto | a 19th-century German siege game, made in Germany for sale across Europe, with titles in several languages and scenes of war on the box | Princeton University Library, digital collections |
| Asalto | earliest mentions by name in Germany in the late 18th century | Board and Pieces, Asalto |
| Asalto | Sebastopol and Ladysmith on the boxes; German Tactics; Officers and Sepoys after 1857; the huff | University of Waterloo, Elliott Avedon Museum; Mats Winther; Wikipedia, Asalto |
| Asalto | the lines a soldier may not use; the officers win at eight soldiers left | Dave Porges, Assault |
| Agon | the 1842 pamphlet printed by Thomas Sherwin; no inventor named; "Mr Peacock", found by Edward Copisarow to be Anthony Peacock of the East London Mechanics' Institution; the table by Adam Vaugeois, dated by Adrian Seville to 1812 at the earliest; the first modern game on hexagons | Tabletop Gaming magazine, January 2021, "Tabletop Time Machine" |
| Four in a Row | no evidence for the Captain Cook story; Theodore R. Duncan's patent, filed 6 August 1946; the Remy Martin set and its advertisement of the 1970s | James Masters, Online Guide to Traditional Games, Four in a Row |
| Four in a Row | the plastic form of 1974; solved by James D. Allen and Victor Allis | Wikipedia, Connect Four |
| Sugoroku | travel boards popular from about the end of the 17th century; Nihonbashi to Kyoto; agari; Hiroshige's boards of 1855 and 1857, the first after Jippensha Ikku's novel; the older ban-sugoroku | National Diet Library, "Sugoroku Board Games from the Edo Period" |
| Sugoroku | the stations and their order | JAANUS; Wikipedia, 53 Stations of the Tōkaidō |
| Sugoroku | the barriers at Hakone and Arai, no bridge over the Ōi, the sea crossing from Miya to Kuwana | Japan Search, Tōkaidō gallery |
| Bulls and Cows | Frank King's MOO at Cambridge; the managers' limits on it; Multics and Unix | Wikipedia, Bulls and cows; Ken Thompson's manual page |
| Bulls and Cows | played on Titan in 1968, with a table of the best players | John Francis, *Strategies for playing MOO* (2010) |
| Bulls and Cows | seven guesses always enough; an average of 5.21 | Wikipedia, Bulls and cows |
| Gomoku | renju's forbidden moves | Renju International Federation, *The International Rules of Renju* |

What we could not settle. Asalto's first years are poorly recorded, so the date is the century of the surviving sets. Nobody has found a dropping form of four in a row before 1946, though one may have existed. Bulls and Cows is widely said to be a century old or more, and we found no source from before the computer versions; Wikipedia puts King's program "before the summer of 1970" and John Francis remembers it in 1968, so the plaque says the late 1960s. We have not seen the Agon pamphlet itself: its starting array is taken from the Ludii project, which agrees with the picture in CSIRO's *Double Helix*.

- [Asalto](https://en.wikipedia.org/wiki/Asalto), Wikipedia; [Asalto](https://mats-winther.github.io/bg/asalto.htm), Mats Winther; [Assault](https://games.porg.es/games/assault), Dave Porges; [a German set](https://dpul.princeton.edu/wa/catalog/6t053k92g), Princeton
- [Agon](https://en.wikipedia.org/wiki/Agon_(game)), Wikipedia; [Returning to Agon](https://www.pressreader.com/uk/tabletop-gaming/20210122/281595243255623), Tabletop Gaming; [Queen's Guard](https://blog.doublehelix.csiro.au/queens-guard), CSIRO; [Ludii](https://github.com/Ludeme/Ludii)
- [Four in a Row](https://tradgames.org.uk/games/Four-in-a-row.htm), Online Guide to Traditional Games
- [Sugoroku Board Games from the Edo Period](https://www.ndl.go.jp/kaleido/e/entry/12/index.html), National Diet Library; [Tōkaidō gojūsantsugi](https://projects.mcah.columbia.edu/jaanus/node/586), JAANUS
- [Bulls and cows](https://en.wikipedia.org/wiki/Bulls_and_cows), Wikipedia; [Rules of Renju](https://www.renju.se/rif/rifrules.htm), RIF

## Belote, Canasta, Teen Patti, Dou Dizhu (0.94.0)

| Placard | Claims | Source |
| --- | --- | --- |
| Belote | first books of rules, by Eugène Soullier and Jean Durandard, Paris 1921, both calling it recent and one "little in vogue" | a librarian's answer at guichetdusavoir.org, Bibliothèque municipale de Lyon; Wikipedia, Belote |
| Belote | among France's most popular card games since before the Second World War | pagat.com, Clobyosh / Bela |
| Belote | kin to klaverjas, jass and klaberjass, the last played in Jewish communities; a Dutch book of 1821 | Wikipedia, Klaberjass and Jack–nine games; Citizendium, Jass–Belote family |
| Canasta | Segundo Santos, lawyer, and Alberto Serrato, architect; Montevideo, 1939; quicker than bridge; never patented; the United States about 1949 | Wikipedia, Canasta; pagat.com; Google Arts & Culture (The Strong) |
| Canasta | the date about 1947; two jokers in a pack from about 1950 | World of Playing Cards, Canasta |
| Teen Patti | "three cards"; Flush or Flash; almost the same as three-card brag; the sideshow | pagat.com, Teen Patti; Wikipedia, Teen patti |
| Dou Dizhu | said to be from Hubei; popular over the last decades; tournament rules of 2016 | pagat.com, Dou Dizhu |
| Dou Dizhu | the name and the land reform of the 1950s; Anhui as another place of origin | Wikipedia, Dou dizhu, and its talk page |
| Dou Dizhu | millions of players; a test for programs that must cooperate | Zha and others, *DouZero* (arXiv 2106.06135) |

What we could not settle. Canasta's date rests on its inventors' story, and one history of cards prefers 1947, so the plaque gives both. That teen patti comes from brag is likely and widely said, but we found no one who shows how, and the plaque says so. The link with Diwali is from Indian magazines, not from a study. Dou Dizhu has no agreed place or year of birth: "20th century" is as far as we can go. We have not seen the two French books of 1921 ourselves.

- [Belote](https://en.wikipedia.org/wiki/Belote), Wikipedia; [Belote](https://www.pagat.com/jass/belote.html) and [Clobyosh / Bela](https://www.pagat.com/jass/bela.html), pagat.com; [Pourquoi l'ordre des cartes...](https://www.guichetdusavoir.org/question/voir/140047), Guichet du Savoir
- [Canasta](https://en.wikipedia.org/wiki/Canasta), Wikipedia; [Canasta](https://www.pagat.com/rummy/canasta.html), pagat.com; [Canasta](https://wopc.co.uk/the-history-of-playing-cards/canasta), World of Playing Cards
- [Teen Patti](https://www.pagat.com/vying/teen_patti.html), pagat.com
- [Dou dizhu](https://en.wikipedia.org/wiki/Dou_dizhu), Wikipedia; [Dou Dizhu](https://www.pagat.com/climbing/doudizhu.html), pagat.com; [DouZero](https://arxiv.org/abs/2106.06135), arXiv

## Old Maid, Crazy Eights, Briscola, Truco (0.93.0)

| Placard | Claims | Source |
| --- | --- | --- |
| Old Maid | rules in Eliza Leslie's book for girls, 1831; Old Bachelor when boys play; Black Peter's rules in a German book of 1821; vieux garçon; probably from older gambling games in which the loser paid for the drinks; the smudge of soot or burnt cork | Wikipedia, Old maid (card game) |
| Old Maid, rules | one queen left out, pairs by rank, the draw from the next player | pagat.com, Old Maid |
| Crazy Eights | Eights in the 1930s; "crazy" from the 1940s and the US Army's Section 8; its relatives' names | Wikipedia, Crazy Eights; pagat.com, Crazy Eights |
| Briscola | closely related to Brusquembille, described in Paris in 1718, the first of the ace-ten games; the rules | Wikipedia, Briscola and Brusquembille; pagat.com, Briscola |
| Truco | from truc of Valencia, Catalonia and the Balearic Islands; Argentina's and Uruguay's rules, the signals between partners | Wikipedia, Truco; pagat.com, Truco |
| Truco, Borges | the poem "El truco" in *Fervor de Buenos Aires*, 1923 | the book's contents, as listed by Spanish-language sources |

Two stories are told as stories. That "crazy" comes from Section 8 is the usual explanation, and no one has shown a document for it. Newspapers say truco came from the Arab world about 1440, and we have found nothing behind that either, so its plaque says "traditional". No one knows when briscola took its present form: the plaque's "18th century" rests on its French parent. We have not seen Leslie's book or the 1821 one ourselves.

- [Old maid (card game)](https://en.wikipedia.org/wiki/Old_maid_(card_game)), Wikipedia, and [Old Maid](https://www.pagat.com/passing/oldmaid.html), pagat.com
- [Crazy Eights](https://en.wikipedia.org/wiki/Crazy_Eights), Wikipedia, and [Crazy Eights](https://www.pagat.com/eights/crazy8s.html), pagat.com
- [Briscola](https://en.wikipedia.org/wiki/Briscola), Wikipedia, and [Briscola](https://www.pagat.com/aceten/briscola.html), pagat.com
- [Truco](https://en.wikipedia.org/wiki/Truco), Wikipedia, and [Truco](https://www.pagat.com/put/truco_ar.html), pagat.com

## Craps, Crown and Anchor, Baccarat, Pig, Sic Bo (0.92.0)

| Placard | Claims | Source |
| --- | --- | --- |
| Craps | Hazard brought from London to New Orleans by Bernard de Marigny, about 1805, with the main fixed at 7; Rue de Craps; taken up by field hands and deckhands; John H. Winn's Don't Pass, about 1907 | Wikipedia, Craps |
| Craps, odds | Pass loses 7 in 495, Don't Pass 3 in 220 | worked out by the hall's engine; agrees with randomservices.org, Craps |
| Crown and Anchor | anchors, stars, clubs, spades, hearts and diamonds at the coronation fair in Hyde Park, 1821; the crown-and-anchor form probably late 19th century; the callers' names; the First World War, and gambling forbidden | games.porg.es, Crown and Anchor, which quotes the newspapers and memoirs |
| Baccarat | first mentioned by Van-Tenac, 1847; no evidence for 15th-century Italy; the name chemin de fer by 1880; punto banco in Havana, and at the Sands from November 1959; the player's 9 in 11 on five | Ethier and Lee, The evolution of the game of baccarat |
| Pig | first printed by Scarne in *Scarne on Dice*, 1945; optimal play, Neller and Presser, 2004; the first player's 53.06%; Knizia's "jeopardy" | Wikipedia, Pig (dice game); cs.gettysburg.edu/projects/pig. The figure also comes out of the hall's own solution |
| Sic Bo | the names and their meaning; Macau; to the United States with Chinese immigrants early in the 20th century; the odds paid in the United Kingdom | Wikipedia, Sic bo |

Many books call Crown and Anchor an 18th-century game of the Royal Navy, and Wikipedia marks that claim as needing a source; the placard says that no one has found it there. Sic Bo is called ancient everywhere and dated nowhere, so the plaque says "traditional". We have not seen Van-Tenac's or Scarne's books themselves. That crabs became craps is the usual explanation, and the placard gives it as one.

- [Craps](https://en.wikipedia.org/wiki/Craps), Wikipedia, and [Craps](https://randomservices.org/random/games/Craps.html), Random Services
- [Crown and Anchor](https://games.porg.es/games/crown-and-anchor/), games.porg.es
- [The evolution of the game of baccarat](https://arxiv.org/abs/1308.1481), Stewart Ethier and Jiyeon Lee
- [Pig (dice game)](https://en.wikipedia.org/wiki/Pig_(dice_game)), Wikipedia, and [The Game of Pig](https://cs.gettysburg.edu/projects/pig/index.html), Todd Neller and Clifton Presser
- [Sic bo](https://en.wikipedia.org/wiki/Sic_bo), Wikipedia

## Lotto, Roulette, Shut the Box, Noughts and Crosses (0.91.0)

| Placard | Claims | Source |
| --- | --- | --- |
| Lotto | numbers drawn in Italy by about 1530; Le Lotto in France, 1778, three rows by nine columns, five numbers a row, 1 to 90; Edwin Lowe and Beano near Atlanta, December 1929 | Wikipedia, Bingo (American version) and Bingo (British version); Library of Congress blog on Bingo |
| Roulette | Lablée's novel on the Palais-Royal, 1796, with zero and double zero; E.O. and roly-poly in England, named in a law of 1745; the Blancs' single zero, Homburg, 1843 | Wikipedia, Roulette |
| Shut the Box | Finn, *Pub Games of England*: brought from the Channel Islands by "Chalky" Towbridge in 1958; the *Brewing Review*, 1967, on Manchester pubs; no evidence for the 12th century | Wikipedia, Shut the box; James Masters, Online Guide to Traditional Games |
| Noughts and Crosses | first in print in 1858, *Notes and Queries*; terni lapilli; three men's morris in cloister seats, 13th century; Douglas and the EDSAC, 1952 | Wikipedia, Tic-tac-toe, Three men's morris, OXO |

We have not seen Lablée's novel, Finn's book, the *Brewing Review* or *Notes and Queries* themselves. The Egyptian boards at Kurna, often dated to about 1400 BCE, are left off the placard: Friedrich Berger has argued that they cannot be dated. The bank's share (1 in 37 and 1 in 19), the draw at noughts and crosses and the first player's win at three men's morris were worked out by the hall's own engines, and the tests check them.

- [Bingo (American version)](https://en.wikipedia.org/wiki/Bingo_(American_version)), Wikipedia, and [Bingo](https://blogs.loc.gov/copyright/?p=1003), Library of Congress
- [Roulette](https://en.wikipedia.org/wiki/Roulette), Wikipedia
- [Shut the box](https://en.wikipedia.org/wiki/Shut_the_box), Wikipedia, and [Shut the Box](https://www.tradgames.org.uk/games/Shut-The-Box.htm), James Masters
- [Tic-tac-toe](https://en.wikipedia.org/wiki/Tic-tac-toe) and [Three men's morris](https://en.wikipedia.org/wiki/Three_men%27s_morris), Wikipedia

## Sprouts (0.89.0)

| Placard | Claims | Source |
| --- | --- | --- |
| Sprouts | John Conway and Michael Paterson, Cambridge, 1967; Gardner's column of July 1967; at most 3n - 1 moves; solved by hand up to seven spots; the conjecture that the first player wins when n leaves 3, 4 or 5 on division by six, borne out by every computed value and not proved | Julien Lemoine and Simon Viennot, "Computer analysis of Sprouts with nimbers" (2010); *Scientific American* 217(1), July 1967, p. 112; Gardner's own column of October 1970, which looks back to it; the hall's own search, which agrees for one to five spots |

Wikipedia's article says the game was invented "in the early 1960s". Lemoine and Viennot give 1967, and Joseph Malkevitch of York College gives the day, 21 February 1967; the placard says 1967.

- [Computer analysis of Sprouts with nimbers](https://arxiv.org/abs/1008.2320), Lemoine and Viennot
- [Mathematical Games, July 1967](https://www.scientificamerican.com/article/mathematical-games-1967-07/), *Scientific American*
- [Sprouts!](https://www.york.cuny.edu/~malk/tidbits/tidbit-sprouts.html), Joseph Malkevitch, York College (CUNY)
- [Sprouts (game)](https://en.wikipedia.org/wiki/Sprouts_(game)), Wikipedia

## Tangram and the Icosian Game (0.88.0)

| Placard | Claims | Source |
| --- | --- | --- |
| Tangram | seven pieces cut from a square; *qiqiao ban*, "seven boards of skill"; the oldest surviving books of figures printed in China in 1813; ivory sets sold in Canton by about 1802; books printed in 1817 and 1818 in London, Paris, Copenhagen, Amsterdam, Milan and New York; a French cartoon of a couple ignoring their screaming baby; Sam Loyd's *The Eighth Book of Tan* (1903), a hoax shown up by 1910; the thirteen convex figures (Wang Fu Traing and Hsiung Chuan-Chih, 1942) | Jerry Slocum, *The Tangram Book* (2003), as summarised by chinesepuzzles.org, HowStuffWorks and The Conversation; the British Library's Asian and African studies blog (2014); Wikipedia |
| The Icosian Game | invented by Hamilton in 1856 and shown to the British Association in Dublin in 1857; his icosian calculus; sold to Jaques and Son on John Graves's advice for a £25 fee; sold from 1859 as a flat board and as *The Travellers' Dodecahedron, or a voyage round the world*; "too easy"; numbered pegs laid in order; the game for two, five pegs then finish; thirty voyages | Wikipedia (citing Biggs 1995, Sowell 2001 and the Puzzle Museum); Trinity College Dublin's Hamilton pages; David Darling's *Encyclopedia of Science*; the hall's own search, which finds 60 voyages from one hole, thirty each way round |

The books of 1817 and 1818 are listed by city as chinesepuzzles.org gives them (England, France, Switzerland, Italy, the Netherlands, Denmark, Germany and the United States); the placard names six of the cities. Wikipedia dates Loyd's book 1908 in one place and 1903 in another; the British Library and the Dover reprint give 1903. Some books say the board's holes were lettered with the consonants B to Z; we have not seen that in a source we could check, so the hall's pegs are numbered, as Wikipedia describes.

- [Tangram](https://en.wikipedia.org/wiki/Tangram), Wikipedia, and [Tangram Arrangements](https://chinesepuzzles.org/tangram/), chinesepuzzles.org
- [A popular Chinese game: the Qi qiao tu or tangram](https://britishlibrary.typepad.co.uk/asian-and-african/2014/11/a-popular-chinese-game-the-qi-qiao-tu-or-tangram.html), British Library
- [Icosian game](https://en.wikipedia.org/wiki/Icosian_game), Wikipedia, and [The Icosian Calculus](https://www.maths.tcd.ie/pub/HistMath/People/Hamilton/Icosian/), Trinity College Dublin

## Wing VII: Games of Reason (0.87.0)

| Placard | Claims | Source |
| --- | --- | --- |
| The Fifteen Puzzle | made by Noyes Palmer Chapman, postmaster of Canastota, New York; sold by Matthias Rice of Boston from December 1879 as the Gem Puzzle, with the line "Place the blocks in the box irregularly, then move until in regular order"; the craze from January to July 1880; a prize offered by a Worcester dentist; Chapman's patent application of February 1880 refused; Johnson and Story's proof of 1879 that half the arrangements cannot be solved; Loyd's claim false | Slocum and Sonneveld, *The 15 Puzzle* (2006), as summarised by Wikipedia and the authors' site; Johnson and Story, *American Journal of Mathematics* 2 (1879) |
| The Tower of Hanoi | Paris, 1883, as the work of "Professor N. Claus (of Siam), Mandarin of the College of Li-Sou-Stian", an anagram of Lucas d'Amiens; an authentic brain-teaser "of the Annamites, brought back from Tonkin"; eight wooden discs; the tower of Brahma at Benares with sixty-four discs of gold; 2ⁿ − 1 moves | The 1883 instructions in Paul K. Stockmeyer's English translation (College of William and Mary); Wikipedia |
| Nim | the name and complete theory from Charles L. Bouton, *Annals of Mathematics* 3 (1901–02), pp. 35–39; three heaps; any number from one heap; the last counter wins; the misère form, which Bouton thought "more widely known"; played "at a number of American colleges"; Sprague and Grundy in the 1930s; the rows of 1, 3, 5 and 7 in *Last Year at Marienbad* (1961) | Bouton's paper; Wikipedia |
| Kayles | from French *quilles*; Dudeney, *The Canterbury Puzzles*, first edition 1907, puzzle 73: thirteen pins in a row, the second down, one pin or two adjoining knocked down, "the player who knocked down the last pin was the winner"; the first player wins by the sixth or tenth pin; Loyd's daisy of thirteen petals in 1896; Guy and Smith's solution of 1956 | Dudeney's book (Project Gutenberg); Donald Knuth's index of the Dudeney–Loyd columns; Guy and Smith, "The G-values of various games" (1956) |
| Sim | Gustavus J. Simmons of the Sandia laboratories, "The game of SIM", *Journal of Recreational Mathematics* 2(2), 1969; Martin Gardner's column, *Scientific American*, February 1973; no draw (the Ramsey number R(3, 3) = 6); a second-player win found by computer in 1974; a human strategy published in 2020 | Wikipedia; the hall's own engine, which solves the game when the table opens and finds the second player winning |

Kayles is credited to Dudeney, but the daisy game, Kayles round a circle of thirteen petals, was printed by Sam Loyd in the *Brooklyn Daily Eagle* on 18 October 1896 and again in *Tit-Bits* in 1897; the placard says Loyd printed it in 1896 and leaves the game's date at Dudeney's 1907. Some sources give *The Canterbury Puzzles* as 1908; the first edition is dated 1907. Dudeney's own solution is to knock down the sixth pin or the tenth, counting the fallen pin as the second; the Scribe's search agrees, and finds the full row of thirteen a first-player win too.

The Fifteen Puzzle's Worcester dentist and the patent date are from Slocum and Sonneveld as Wikipedia gives them; we have not seen the book itself. The Tower of Hanoi's placard says the fewest moves for sixty-four discs, at one a second, takes more than five hundred billion years: 2⁶⁴ − 1 seconds is about 585 billion years.

- [The 15 Puzzle](https://en.wikipedia.org/wiki/15_puzzle), Wikipedia
- [Tower of Hanoi](https://en.wikipedia.org/wiki/Tower_of_Hanoi), Wikipedia, and Paul K. Stockmeyer's translation of the 1883 instructions
- [Nim](https://en.wikipedia.org/wiki/Nim), Wikipedia, and C. L. Bouton, "Nim, a game with a complete mathematical theory", *Annals of Mathematics* 3 (1901)
- [The Canterbury Puzzles](https://www.gutenberg.org/ebooks/27635), Henry Ernest Dudeney, Project Gutenberg
- [Kayles](https://en.wikipedia.org/wiki/Kayles), Wikipedia
- [Sim (game)](https://en.wikipedia.org/wiki/Sim_(game)), Wikipedia

## Generala, Tien Gow and Kriegspiel (0.80.0)

| Placard | Claims | Source |
| --- | --- | --- |
| Generala | five dice, three throws a turn, a box filled each turn; Escalera 20, Full 30, Poker 40, Generala 50; 5 more for a hand made on the first throw; a Generala on the first throw wins at once; most popular in Ibero-America | Wikipedia, Generala; playonlinedicegames.com, Generala |
| Generala, history | comes from European dice poker; cacho in Bolivia is based on it; Yacht is an English cousin, recorded in 1938 (Wood and Goddard, *The Complete Book of Games*); Yahtzee sold by Edwin S. Lowe from 1956, after a Canadian couple who played it on their yacht asked him for gift sets | Wikipedia, Cacho Alalay; Wikipedia, Yacht (dice game); Wikipedia, Yahtzee |
| Tien Gow | 32 tiles, 22 civil (eleven pairs) and 10 military; their ranks; four players, eight tiles each; leads of one to four tiles, the sets of three and four only from Heaven and Nine, Earth and Eight, Man and Seven, Harmony and Five; beat only with the very same kind, or discard face down; the last trick wins the hand; the early-death rule for the last single trick; the settlement against four tricks, no tricks paying 5, the banker doubled | pagat.com, Tien Gow; Wikipedia, Tien Gow; navpil.github.io |
| Tien Gow, history | dominoes listed by Zhou Mi (1232–1298) among goods sold in Hangzhou; the legend of 1120 under Huizong (Wilkinson, 1895); Pan Zhiheng's rules of about 1610, without sets of three or four; the suits first called Chinese and barbarian, renamed under the Qing; Pai Gow takes its ranks from Tien Gow | Wikipedia, Tien Gow |
| Tien Gow, the tiles | long and narrow, of ebony; white and red pips, every half of one or four red; Heaven, 6-6, with half its pips red | Wikipedia, Chinese dominoes |
| Kriegspiel | each player sees only their own pieces; an umpire sees both; a refused move is answered "No"; captures announced by square, not pieces; checks by their line (file, rank, long or short diagonal, knight); "Any?" answered "Try!" | The Chess Variant Pages, Kriegspiel; Wikipedia, Kriegspiel (chess) |
| Kriegspiel, history | invented by Henry Michael Temple in 1899, after the Kriegsspiel, Georg von Reisswitz's war game of 1812; played at RAND across a partition; Wild 16 on the Internet Chess Club | Wikipedia, Kriegspiel (chess) |

The sources disagree on whether a capture names a pawn or a piece: Wikipedia's account of the Chess Variant Pages rules has "Pawn gone" and "Piece gone", the Chess Variant Pages' own page announces the square only. The table announces the square only. Tien Gow's pagat page gives no number of hands; four or eight is the table's choice, and the doubling for how the last trick is won, the banker's run of wins and the exceptions for a banker's certain lead are left out.

- [Generala](https://en.wikipedia.org/wiki/Generala), Wikipedia
- [Generala](https://playonlinedicegames.com/generala), playonlinedicegames.com
- [Yacht (dice game)](https://en.wikipedia.org/wiki/Yacht_(dice_game)), Wikipedia
- [Yahtzee](https://en.wikipedia.org/wiki/Yahtzee), Wikipedia
- [Cacho Alalay](https://en.wikipedia.org/wiki/Cacho_Alalay), Wikipedia
- [Tien Gow](https://www.pagat.com/multitrk/tiengow.html), pagat.com
- [Tien Gow](https://en.wikipedia.org/wiki/Tien_Gow), Wikipedia
- [Tien Gow](https://navpil.github.io/gupai/tien-gow.html), navpil.github.io
- [Chinese dominoes](https://en.wikipedia.org/wiki/Chinese_dominoes), Wikipedia
- [Kriegspiel (chess)](https://en.wikipedia.org/wiki/Kriegspiel_(chess)), Wikipedia
- [Kriegspiel](https://www.chessvariants.com/incinf.dir/kriegspiel.html), The Chess Variant Pages

## Sixteen Soldiers, Sungka and Durak (0.79.0)

| Placard | Claims | Source |
| --- | --- | --- |
| Sixteen Soldiers | *sholo guti*, "sixteen pieces", in Bangladesh, popular in villages, drawn on the ground and played with stones; cows and leopards in India; Henry Parker, *Ancient Ceylon* (1909), *hēwākam keliya*, the war game, and *sōlah guttiya*, sixteen balls; peralikatuma (23 pieces, four triangles) and kotu ellima (24); moves in any direction, jumps that may go on, never compulsory, all taken to win | Wikipedia, Sixteen Soldiers (after Parker and Rashid Haider of the Bangla Academy) |
| Sungka | the Philippine mancala; boards often carved like a boat; seven holes a side, a store at each end, the *ulo* (head); cowries, pebbles or tamarind seeds; congkak, congklak, dakon, chonka, chongka; clockwise sowing through one's own store, relay sowing, a move again from the store, capture from an empty hole of one's own; both players beginning at once; later rounds with burnt holes | Wikipedia, Sungka |
| Sungka, the opening | the first move played at once; the first to finish starting the second move; a player may start a moment late to answer the other (here each chooses unseen instead) | Mancala World, Sungka |
| Durak | "the fool"; the most popular card game in Russia and much of the former Soviet Union; no winner, only a loser; said to have appeared in the late 18th century and been spread by soldiers in 1812; a game of peasants and workers that became the most popular Soviet card game; podkidnoy, "throw-in"; almost never played for money, losses kept with matchsticks, the fool dealing next; dureń in Poland | Wikipedia, Durak; pagat.com, Podkidnoy Durak |

Wikipedia gives no starting points for Sixteen Soldiers; the table sets each side's sixteen on the two near rows of the square and its own triangle, the middle row empty, which is the only way sixteen fit on a side and the way the game is usually drawn. Durak's beginnings are uncertain: Wikipedia attributes the game to the late 18th century, so the placard says "is said to". Sungka's name for the store is given as *ulo*, as Wikipedia has it, not *bahay*, which names the small holes.

- [Sixteen Soldiers](https://en.wikipedia.org/wiki/Sixteen_Soldiers), Wikipedia
- [Sungka](https://en.wikipedia.org/wiki/Sungka), Wikipedia
- [Sungka](https://mancala.fandom.com/wiki/Sungka), Mancala World
- [Durak](https://en.wikipedia.org/wiki/Durak), Wikipedia
- [Podkidnoy Durak](https://www.pagat.com/beating/podkidnoy_durak.html), pagat.com

## Dara, Adugo and Toguz Korgool (0.78.0)

| Placard | Claims | Source |
| --- | --- | --- |
| Dara | played by the Dakarkari of Nigeria and the Zarma of Niger (*dili*), *doki* ("horse") in Hausa; in Niger thirty holes dug in the sand, doum nuts for one side and short sticks for the other; twelve pieces each, placed then moved; exactly three to take, never four; related games (wali, the Sudanese dala on six by six); said to be at least of the 19th century | Wikipedia, Dara (game); Ludii, Dara; Board and Pieces, Derrah (after Provenzo and Provenzo, *Play It Again*, 1981) |
| Adugo | *adugo*, "jaguar" in Bororo; one jaguar, fourteen dogs; reported among the Bororo, Pareci, Guaraní and others in Brazil; *jogo da onça*; the board scratched in the earth, played with stones; the alquerque square and a triangular den; the jaguar may chain its captures; five dogs to win; komikan of the Mapuche perhaps the same game; the alquerque board thought to have come with the Spanish | Wikipedia, Adugo; Ludii, Adugo (after Lima 2004 and Ferreira and others 2008); Ludoteca, Regras do jogo da onça |
| Toguz Korgool | "nine sheep droppings"; *togyz kumalak* in Kazakh; nine holes of nine stones, 162 in all, two kazans; the rules of sowing, capture and the tuzdyk; *tuz*, "salt"; the Federation founded in Bishkek in 1993, world championships every two years, tournaments in London, Prague and elsewhere, part of the World Nomad Games | Wikipedia, Toguz korgool |

Dara's history is thinly recorded: Ludii notes that the sites describing it give no sources for its cultural information, and the oldest printed account we could check is the Provenzos' book of 1981, so the placard says only that it "is said to go back at least to the 19th century". Wikipedia's Dara article gives the board as "5x6 square"; Ludii and the other accounts agree on five rows of six. The Adugo placard follows Wikipedia in thinking the alquerque board came with the Spanish; the Ludoteca's rules argue for an Andean origin and say the jaguar may take several dogs in one turn, which the table follows. Toguz Korgool's placard gives no date for the game's origin, since we found none we could check.

- [Dara (game)](https://en.wikipedia.org/wiki/Dara_(game)), Wikipedia
- [Dara](https://ludii.games/details.php?keyword=Dara) and [Adugo](https://ludii.games/details.php?keyword=Adugo), Ludii
- [Derrah](https://sites.google.com/site/boardandpieces/list-of-games/derrah), Board and Pieces
- [Adugo](https://en.wikipedia.org/wiki/Adugo), Wikipedia
- [Regras do jogo da onça](https://ludoteca.spleituras.org.br/arquivos/jogos-261-regras-jogo-da-onca.pdf), Ludoteca São Paulo Leituras
- [Toguz korgool](https://en.wikipedia.org/wiki/Toguz_korgool), Wikipedia

## Liubo, Peg Solitaire and Liar's Dice (0.77.0)

| Placard | Claims | Source |
| --- | --- | --- |
| Liubo (now playable) | the rules are lost and every modern version is a reconstruction; the *Book of Ancient Bo* (Jin dynasty), as quoted by a later commentator, has two fish in the water, tokens for catching them and six tokens to win; Lien-sheng Yang's reconstruction of 1947 has pieces kill one another; the table's ring of sixteen stations, its throws, entering and fishing are our own | Wikipedia, Liubo (game); Archaeology, March 2019 (the Haihun slips) |
| Peg Solitaire | the *Mercure galant* of August 1697 gives the board, the rules and problems, the first known description; Claude Auguste Berey's engraving of the Princesse de Soubise with the board; 37 holes on the French board and 33 on the English; Ernest Bergholt's 18-move English solution of 1912, which John Beasley proved shortest in 1964; the French board cannot end with one peg from an empty centre | Wikipedia, Peg solitaire |
| Liar's Dice | *dudo*, "I doubt"; five dice and a cup each, ones wild, the halving and doubling rules for bidding ones, the calza (calzo), the loser starting the next round; the Inca origin and the story of Atahualpa teaching Pizarro have no early evidence, the story first found in the 1970s and the game's earliest mentions in the late 19th century; sold in Britain from the 1980s as Perudo; Milton Bradley's version of 1987; Richard Borg's Bluff, Spiel des Jahres 1993 | Wikipedia, Liar's dice and Dudo; Folklore in History, Liar's Dice (2014); Soho House, Perudo |

Wikipedia's article on Liar's dice dates the game to the Inca Empire of the 15th century, without a source; the placard follows the historian's blog, which looked for early evidence and found none, and says the origin is unknown. Perudo's arrival in Britain is given as 1982 (Soho House) and as the later 1980s elsewhere, so the placard says "from the 1980s". The Peg Solitaire placard gives no date for Berey's engraving, which is dated differently in different places.

- [Liubo (game)](https://en.wikipedia.org/wiki/Liubo_(game)), Wikipedia
- [Peg solitaire](https://en.wikipedia.org/wiki/Peg_solitaire), Wikipedia
- [Liar's dice](https://en.wikipedia.org/wiki/Liar%27s_dice) and [Dudo](https://en.wikipedia.org/wiki/Dudo), Wikipedia
- [Liar's Dice](https://folkhistory.blogspot.com/2014/05/liars-dice.html), Folklore in History, 9 May 2014
- [Perudo: the dice game bringing people back together](https://www.sohohouse.com/house-notes/issue-006/film-and-entertainment/perudo-the-dice-game-bringing-people-back-together), Soho House
- [SdJ Re-Reviews #15: Bluff](https://opinionatedgamers.com/2015/07/13/sdj-re-reviews-15-bluff-a-k-a-liars-dice-or-call-my-bluff/), The Opinionated Gamers

## Mehen, Vingt-et-un and Surakarta (0.76.0)

| Placard | Claims | Source |
| --- | --- | --- |
| Mehen | the race from the tail at the rim toward the head is the scholars' suggestion (Ranke, Piccione, Kendall); one recent reading has the players guess at hidden marbles to move (Masters, 2024); every Mehen played today is a guess; the table's stick throws, 31 spaces and lions' hunt are our own | Wikipedia, Mehen (game); Masters of Games, after Masters 2024; Ludii, Mehen |
| Vingt-et-un | *veinte y uno* named in a Spanish dictionary of 1611; Cervantes's *Rinconete y Cortadillo*, written about 1601 and printed in 1613, where two card-sharps play *veintiuna*, the aim 21 without going over and the ace one or eleven; *vingt-un* fashionable but "very old" in the *Mercure de France*, 1768; played at Louis XV's court; reputedly Napoleon's favourite; in a comedy of the 1770s–80s in England and in Hoyle's of 1800; the French rules of 1817; Pontoon; blackjack named in the Klondike gold rush, 1896–99 | Wikipedia, Twenty-one (card game), after Parlett and Depaulis |
| Surakarta | named after the city in Central Java; called *permainan*, "the game", or *dam-daman*; shells against pebbles on lines drawn in the sand; little known of its history; first published in France in 1970; Sid Sackson's name for it, Roundabouts (*The Book of Classic Board Games*); twelve a side; captures round at least one of eight corner loops, optional | Wikipedia, Surakarta (game), after Gering (2003) |

Wikipedia dates *Rinconete y Cortadillo* both to 1601–02 and to "two years" after the dictionary of 1611; the story was written by about 1602 and printed among the *Novelas ejemplares* in 1613, so the placard gives both. On a tie, both the French rules of 1817 and Hoyle's of 1800 have no money change hands, and the table follows them; the bank winning ties is a later rule, of Pontoon and the casinos. The 1817 rules have the stakes laid before the deal, and the table does the same. That the Masters rules are mentioned but not played is said in the exhibits guide: a place-changing rule taken from them made test games run long.

- [Twenty-one (card game)](https://en.wikipedia.org/wiki/Twenty-one_(card_game)), Wikipedia
- [Mehen (game)](https://en.wikipedia.org/wiki/Mehen_(game)), Wikipedia
- [Mehen](https://www.mastersofgames.com/rules/mehen-rules.htm), Masters of Games
- [Mehen](https://ludii.games/details.php?keyword=Mehen), Ludii
- [Surakarta (game)](https://en.wikipedia.org/wiki/Surakarta_(game)), Wikipedia

## Poker, Salvo and Puluc (0.75.0)

| Placard | Claims | Source |
| --- | --- | --- |
| Poker | grew up in New Orleans and on the Mississippi steamboats; Joe Cowell and Jonathan H. Green show it well in use by 1829, a game for four with twenty cards (ace to ten), five each, no draw; the 52-card pack and the flush through the 1830s and 1840s, the draw at the end of that time; draw poker first mentioned in print in the American edition of Bohn's New Handbook of Games, 1850; the straight and stud poker in the American Hoyle of 1864; jackpots by 1875; R. F. Foster's Practical Poker, 1905 | pagat.com, A History of Poker; parlettgames.uk, The History of Poker; Wikipedia, History of poker |
| Salvo | a pencil-and-paper game thought to date from the First World War, Russian officers said to have played it earlier; sold as Salvo by the Starex company in 1931; Strathmore's Combat and Milton Bradley's Broadsides among the pads that followed; a Salvo from Skill-Test Games of South Bend, Indiana, 1942; one shot for each ship afloat; Milton Bradley's plastic Battleship of 1967; the fleet of nine ships | Wikipedia, Battleship (game); The Strong National Museum of Play (object 115.3154); University of Waterloo, Elliott Avedon Museum |
| Puluc | also bul or boolik; played by Maya peoples of Belize and the Guatemalan highlands, the Mopan and Kekchi among them; bul means to play with dice in several Mayan languages; Karl Sapper 1906, Stewart Culin 1907, R. C. Bell 1960; older than the conquest unknown, Culin thought so; four maize kernels blackened on one side, none counting five; prisoners carried home in a tower that belongs to whoever is on top; Lieve Verbeeck in southern Belize, 1998, five ways of playing, roads of twenty or more | Wikipedia, Bul (game); RulesPal, Puluc |

Cowell's and Green's accounts were printed in 1843 and 1844, so the placard says they *show* poker in use by 1829, as Parlett does, rather than that they wrote then. Parlett notes that Bohn's mention of draw poker is in the American edition of 1850; the British edition of 1879 has none. The Salvo placard's 1931 date and maker follow Wikipedia; its origin in the First World War is put as "thought to date", and the Russian officers as "said to have", since Wikipedia gives them as tradition. The fleet is the Waterloo museum's account of the paper game. For Puluc, Wikipedia gives Sapper's road as ten spaces, Culin's as fifteen and Verbeeck's as twenty or more; the table's nine spaces between two houses follow Bell's rules as RulesPal gives them, and the note says so.

- [A History of Poker](https://pagat.com/poker/history.html), David Parlett, pagat.com
- [The History of Poker](https://www.parlettgames.uk/histocs/poker.html), David Parlett
- [History of poker](https://en.wikipedia.org/wiki/History_of_poker) and [Draw poker](https://en.wikipedia.org/wiki/Draw_poker), Wikipedia
- [Battleship (game)](https://en.wikipedia.org/wiki/Battleship_(game)), Wikipedia
- [Board game: Salvo](https://artsandculture.google.com/asset/board-game-salvo-an-interesting-game-for-both-young-and-old-skill-test-games/jAGzrKQDkCia8w), The Strong National Museum of Play, via Google Arts & Culture
- [Battleship](https://healthy.uwaterloo.ca/museum/VirtualExhibits/Whitehill/Battleship/index.html), University of Waterloo, Elliott Avedon Museum and Archive of Games
- [Bul (game)](https://en.wikipedia.org/wiki/Bul_(game)), Wikipedia
- [Puluc rulebook](https://rulespal.com/puluc/rulebook), RulesPal
