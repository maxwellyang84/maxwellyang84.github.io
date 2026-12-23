/* The questions. This is the only file to edit to change the game.

   - Each prompt sorts its accepted answers into five tiers, from obvious to obscure.
   - A tier says how likely a friend is to say the answer: how well known it is, and how
     strongly it points to Maxwell. Naming the exact opponent of a game is usually Rare or deeper.
     Maxwell has set many of them by hand, in every question except the songs, so check before re-sorting.
   - `maxillion` (One in a Maximillion) always holds exactly one answer, as in Krillion.
   - Extra spellings go after a "|":  "Mr. Game & Watch|game and watch"
     Capitals, accents, punctuation and small typos are already forgiven.
   - `note` is optional small print under the prompt. `ignore` is an optional list
     of filler words to skip; with it, word order stops mattering too. `not` is an
     optional list of wrong answers that look like typos of right ones.
   - `moments` is an optional list of surprises: when the answer contains `word`, the
     scene plays `show`, if there is one (they are drawn in scene.js), and `line` replaces the usual caption.
   - Use 5 to 10 prompts; depth and scoring adjust by themselves.
   - Change `edition` when you change the questions. It starts a fresh
     leaderboard and lets everyone dive again. */

// Turns "Title — Artist; Guest|other title" into an answer that is shown as "Title by Artist, Guest"
// and accepts each title alone, or with anyone on it ("nights frank ocean", "nights by frank").
const songs = (list) => list.map((entry) => {
  const [full, ...also] = entry.split("|");
  const [title, artists] = full.split(" — ");
  const everyone = artists.split("; "), shown = everyone.join(", ");
  const short = everyone[0].replace(/^The /, "").split(/,? /)[0];
  const singers = [...new Set([...everyone, shown, short])].flatMap((s) => (s.includes("$") ? [s, s.replace(/\$/g, "S")] : [s]));
  const names = [title, ...also].flatMap((t) => [t, ...singers.flatMap((s) => [`${t} by ${s}`, `${t} ${s}`])]);
  return [`${title} by ${shown}`, ...names].join("|");
});
window.MAXILLION_GAME = {
  edition: "2026-seven-2",
  seconds: 25,

  prompts: [
    {
      // From Maxwell's public Letterboxd diary, 22 December 2026, plus two Dune rewatches he hadn't logged. The tiers are guesses,
      // except that films from before 2026 are rare or deeper unless they are hugely popular.
      prompt: "Name a movie I've watched in 2026",
      note: "Rewatches count.",
      moments: [
        { word: "Dune: Part Three", show: "sunburst", line: "Bright out here." },
        { word: "Dune: Part Two", show: "arena", line: "All the colour left the room." },
        { word: "Project Hail Mary", show: "clouds", line: "Everything went green." },
        { word: "The Odyssey", show: "ship", line: "The long way home." },
      ],
      answers: {
        plankton: ["Project Hail Mary|hail mary|phm", "Dune: Part Three|dune 3|dune three|dune part 3", "Avengers: Doomsday|avengers|doomsday", "The Odyssey", "Spider-Man: Brand New Day|spider man|brand new day|spiderman 4"],
        schooler: ["Primetime", "The Drama", "Disclosure Day", "Obsession", "Dune|dune 1|dune one|dune part one|dune part 1|dune 2021", "Dune: Part Two|dune 2|dune two|dune part 2", "The Lord of the Rings: The Fellowship of the Ring|fellowship of the ring|the fellowship of the ring|lord of the rings fellowship of the ring|lord of the rings|lotr|lotr 1", "The Lord of the Rings: The Two Towers|two towers|the two towers|lord of the rings two towers|lotr 2", "The Lord of the Rings: The Return of the King|return of the king|the return of the king|lord of the rings return of the king|lotr 3", "The Hunger Games: Sunrise on the Reaping|sunrise on the reaping|hunger games", "Minions & Monsters|minions|minions 3", "Hoppers", "Backrooms|the backrooms", "Resident Evil", "Clayface", "Avatar Aang: The Last Airbender|avatar aang|avatar the last airbender|the last airbender|legend of aang"],
        rare: ["Coyote vs. Acme|coyote versus acme", "La Bola Negra|the black ball", "Behemoth!", "The Debut", "Possible Love", "Wild Horse Nine", "The Invite", "Hope", "Nirvanna the Band the Show the Movie|nirvanna the band the show|nirvanna|nirvana the band the show the movie|nirvana the band the show", "Elsinore", "Boyz n the Hood|boys in the hood|boyz in the hood", "The Rip", "Godzilla Minus Zero", "2001: A Space Odyssey|2001|space odyssey", "The Graduate", "Nope", "Godzilla Minus One|godzilla", "Digger", "Casino Royale", "Heat", "Raiders of the Lost Ark|indiana jones", "Night at the Museum", "Kung Fu Panda 3", "X-Men: First Class|x men|first class", "The Further Mis-Adventures of Cliff Booth|cliff booth|further misadventures of cliff booth|the adventures of cliff booth", "Send Help", "28 Years Later: The Bone Temple|the bone temple|bone temple", "Barbarian", "Ghost in the Shell", "Nausicaä of the Valley of the Wind|nausicaa", "People We Meet on Vacation", "Before Sunset", "Love, Simon", "Do the Right Thing", "Lawrence of Arabia"],
        deepCut: ["Elemental", "Heretic", "Roofman", "Nickel Boys", "After Hours", "Possession", "Y Tu Mamá También", "Sorry, Baby", "If I Had Legs I'd Kick You", "Lurker", "Look Back", "A Brighter Summer Day", "Yi Yi", "Secret Sunshine", "Once Upon a Time in the Middle East", "You Can See Everything", "All of a Sudden", "Dear You", "Voicemails for Isabelle", "Love Letter", "Leviticus", "Long Day's Journey Into Night", "Resurrection"],
        maxillion: ["The King's Warden"],
      },
    },
    {
      prompt: "Name an artist in my top 100 songs of 2026",
      answers: {
        plankton: ["Steve Lacy", "Clairo", "Phoebe Bridgers|phoebe", "Harry Styles|harry", "Olivia Rodrigo|olivia"],
        schooler: ["Malcolm Todd", "Tame Impala|kevin parker", "TWICE", "aespa", "Noah Kahan"],
        rare: ["Sam Fender", "Mac Miller", "A$AP Rocky|asap rocky|asap|rocky", "LE SSERAFIM|sserafim", "Ariana Grande|ariana", "beabadoobee|bea", "Remi Wolf", "Dijon"],
        deepCut: ["James Blake", "Cameron Winter", "rusowsky", "Slayyyter|slayter"],
        maxillion: ["Ryan Beatty"],
      },
    },
    {
      prompt: "Name a figure or plush I own",
      note: "The more exact you are, the deeper you can sink.",
      moments: [
        { word: "Snorbatman", line: "My prized possession" },
        { word: "Ditto Snorlax" }, // The usual caption: he was specific enough
        { word: "Snorlax", line: "Be more specific" },
        { word: "Batman", line: "Be more specific" },
      ],
      ignore: ["a", "an", "the", "my", "your", "his", "of", "from", "by", "in", "as", "with", "and", "plush", "plushie", "plushies", "plushy", "figure", "figures", "figurine", "toy", "doll", "stuffed", "animal", "stuffie", "stuffy", "shaped", "dressed", "costume", "variant", "disguised", "series", "secret", "wearing", "holding", "doing", "funko", "pop"],
      // Smiski names are the official ones from smiski.com; secrets go by their collector names.
      answers: {
        plankton: ["Graduation Pikachu|pikachu|grad pikachu|graduate pikachu|graduating pikachu", "Smiski", "A Pokémon|pokemon"],
        schooler: ["Snorlax|snorlax pokemon", "Batman|batman dc", "Eevee|pokemon eevee", "Totoro|my neighbour totoro|my neighbor totoro|totoro umbrella|totoro music box", "Spider-Man ball plush|spider man|spiderman ball|round spiderman", "Ditto", "Something from Valorant|valorant", "A Smiski by its series|smiski work|smiski at work|smiski cheer|smiski moving|smiski birthday|smiski construction|smiski exercising|smiski exercise|smiski dressing|smiski sunday|smiski toilet|smiski bath|smiski bed|smiski living|smiski museum"],
        rare: [
          "Nanoblock Kyogre|kyogre|lego kyogre|kyogre pokemon", "Ditto Snorlax", "Ditto Mimikyu|mimikyu", "Ditto Lapras|lapras", "Ditto Dragonite|dragonite", "Smiski keychain|smiski key chain|smiski keyring", "Jellycat Eggplant|eggplant|jellycat|aubergine|jellycat aubergine|eggplant earmuffs|vivacious eggplant|toastie eggplant|jellycat vivacious eggplant|jellycat toastie vivacious eggplant", "Psyduck in a Poké Ball|psyduck|psyduck pokeball|pokemon psyduck", "Ditto Squirtle|squirtle", "Ditto Charmander|charmander", "Ditto Bulbasaur|bulbasaur", 
          "Astro Boy|astroboy|pop mart astro boy", "Pug|pug dog", "San from Princess Mononoke|san|princess mononoke|mononoke|san mononoke",
          "Shoyo Hinata|hinata|hinata haikyuu|shoyo hinata haikyuu|haikyuu|haikyu|shoyo", "Kyojuro Rengoku|rengoku|kyojuro|rengoku demon slayer|demon slayer|flame hashira",
          "Smiski Dancing|smiski pom pom|smiski pom poms|smiski pompoms|smiski cheerleader|smiski cheerleading",
          "Smiski Marching|smiski marching band|smiski drum major|smiski baton",
          "Smiski Popping Confetti|smiski confetti|smiski party popper|smiski party hat",
          "Smiski Giving a Bouquet|smiski giving bouquet|smiski bouquet|smiski flowers|smiski flower",
          "Smiski Birthday Message|smiski happy birthday|smiski birthday heart|smiski heart",
          "Smiski Approving|smiski thumbs up|smiski thumb up",
          "Smiski On the Road|smiski on the rord|smiski road|smiski running late|smiski late for work|smiski walking",
          "Little Smiski Group Think|smiski group think|group think|three little smiskis|smiski trio|smiski meeting",
          "Little Smiski Teamwork|smiski teamwork|smiski box|smiski carrying box|smiski moving box",
          "Smiski Decorating|smiski lamp|smiski moving lamp",
          "Green Thumb Smiski|green thumb|smiski cactus|cactus smiski|smiski plant",
          "Smiski Measuring|smiski ruler|smiski measuring tape",
          "Smiski Tightening Bolt|smiski wrench|smiski bolt",
          "Smiski Dumbbell|smiski dumbell|smiski weights|smiski lifting weights|smiski weightlifting",
          "Smiski Doing Crunches|smiski crunch|smiski sit up|smiski sit ups|smiski situps",
          "Smiski Aerobics", "Smiski Paper Airplane|smiski paper plane|smiski airplane|smiski plane",
          "Smiski Sing-Along|smiski singing|smiski guitar|smiski playing guitar",
          "Smiski Putting On Socks|smiski socks", "Smiski Loose Pants|smiski pants|smiski big pants",
          "Smiski Lifting", "Smiski Before Rest|smiski nightcap|smiski night cap|smiski sleeping hat|smiski mug|smiski cup|smiski tea",
          "Smiski Not Looking|smiski covering eyes|smiski shy", "Smiski Helping Out|smiski toilet paper|smiski toilet roll",
          "Smiski ball|smiski head|big smiski head|giant smiski head|big smiski ball|round smiski",
          "Santa Claus Smiski|santa smiski|christmas smiski|smiski ornament|smiski christmas ornament|smiski hanging",
        ],
        deepCut: [
          "Wingman|valorant wingman|gekko wingman", "Tactibear|valorant bear|valorant teddy bear|valorant tactibear|tacti bear", 
          
          "Sannie's handmade pottery Smiski|sannies smiski|sannie smiski|sannie made smiski|smiski sannie made|sannies pottery smiski|sannies handmade smiski|sannies ceramic smiski|sannies clay smiski|handmade smiski|homemade smiski|hand made smiski|pottery smiski|handmade pottery smiski|smiski made pottery|ceramic smiski|handmade ceramic smiski|clay smiski|smiski made clay|smiski researching|smiski laptop|smiski computer|smiski working on laptop",
          "Smiski Lucky Cat|smiski cat|lucky cat|smiski maneki neko|maneki neko|smiski manekineko",
          "Smiski King Tut|king tut|smiski pharaoh|smiski mummy|smiski tutankhamun|smiski egyptian",
          "Smiski Water Fountain|water fountain|smiski fountain|smiski sprout|smiski plant on head",
          "Astro Boy Fireman|astro boy firefighter|astroboy fireman|astroboy firefighter|fireman|firefighter",
          "Luxray|luxray pokemon", 
          "Animal Bakery Sheep|sheep|bread sheep|sheep bread|animal bakery|bakery sheep",
          
        ],
        maxillion: ["Snorbatman|snorlax batman|snor batman|batman snorlax|snorlax batman suit|snorlax batman outfit"],
      },
    },
    {
      prompt: "Name a concert or sporting event I attended in 2026",
      note: "For a game, naming the opponent can sink you deeper.",
      moments: [
        { word: "Whitecaps", show: "summit", line: "Summit reached. MLS Cup champions!" },
        { word: "Utah Mammoth", line: "Truly a one in a krillion type of game." },
        { word: "Canada", show: "dome", line: "Science World wore it best." },
      ],
      // These words are skipped and word order doesn't matter, so "Dallas Canucks game" works.
      ignore: ["vs", "versus", "v", "against", "at", "in", "the", "a", "and", "game", "games", "match", "concert", "show", "tour", "live", "vancouver", "abbotsford"],
      answers: {
        plankton: ["Bruno Mars|bruno", "Phoebe Bridgers|phoebe|phoebe bridgers lost", "Olivia Rodrigo|olivia", "Canada at the World Cup|canada world cup|canada fifa world cup|canada world cup soccer|world cup|fifa world cup|fifa|canada soccer|canada", "A Canucks game|canucks|canucks hockey|hockey|nhl", "A Whitecaps game|whitecaps|whitecaps soccer|whitecaps playoffs|whitecaps playoff|soccer|mls"],
        schooler: ["Tame Impala", "Whitecaps in the MLS Cup final|mls cup|mls cup final|mls final|whitecaps mls cup|whitecaps mls cup final|whitecaps final|whitecaps new england|whitecaps revolution|whitecaps new england revolution|new england revolution", "aespa", "TWICE"],
        rare: ["Canucks vs Minnesota|canucks wild|canucks minnesota wild|minnesota wild|hughes return|quinn hughes return", "Whitecaps vs St. Louis City|whitecaps st louis|whitecaps saint louis|whitecaps saint louis city|st louis city|st louis|western final|western conference final|conference final|whitecaps western final|whitecaps western conference final|whitecaps conference final", "Whitecaps vs San Jose|whitecaps earthquakes|whitecaps san jose earthquakes|san jose earthquakes|whitecaps semifinal|mls semifinal|western semifinal|western conference semifinal|whitecaps western semifinal", "Canada vs Qatar|qatar|canada qatar world cup", "Canada vs Switzerland|switzerland|canada swiss|canada switzerland world cup", "Canucks vs Vegas|canucks golden knights|canucks knights|canucks vegas golden knights|vegas golden knights|canucks las vegas"],
        deepCut: ["ILLENIUM", "ISOxo", "Canucks vs Tampa Bay|canucks tampa|canucks lightning|canucks tampa bay lightning|tampa bay lightning", "Canucks vs Dallas|canucks stars|canucks dallas stars|dallas stars", "Canucks vs New Jersey Devils|canucks new jersey|canucks jersey|canucks devils|canucks nj|canucks nj devils|new jersey devils"],
        maxillion: ["Canucks vs Utah Mammoth|canucks utah|canucks mammoth|utah mammoth"],
      },
    },
    {
      prompt: "Name a city I've travelled to since January 2023",
      note: "Cities I only passed through don't count.",
      moments: [{ word: "Manila", line: "A night to forget" }],
      not: ["Sienna"], // otherwise it passes as a typo of Vienna
      answers: {
        plankton: ["Toronto", "San Francisco|sf|san fran", "Los Angeles|la", "Tokyo", "Seoul", "New York City|new york|nyc|ny", "Seattle", "Whistler"],
        schooler: ["Edinburgh|edinborough", "Mountain View", "Cancún", "Santorini", "Kyoto", "Osaka", "London|london england|london uk", "Bangkok", "Athens", "Portland, Oregon|portland|portland or", "Madrid", "Chicago", "Boston"],
        rare: ["Santa Cruz", "Cinque Terre|cinque terra", "Bologna", "Zagreb", "Split", "Hiroshima", "Nara", "Yokohama", "Kobe", "Nagoya", "Busan|pusan", "Phuket", "Vienna", "Budapest", "Florence|firenze", "Pisa", "Dubrovnik"],
        deepCut: ["Yellowknife", "Ljubuški|ljubuski bosnia|lubuski|ljubisky|kravica|kravice|kravica waterfall|kravica waterfalls|kravice waterfall|kravice waterfalls|kravica falls|kravice falls|waterfall|waterfalls|waterfall city|waterfall town|city with the waterfall|city with a waterfall|city with waterfall|city with the waterfalls|town with the waterfall|that city with the waterfall|the city with the waterfall in bosnia|bosnia waterfall", "Kamakura", "Kanazawa", "Miyajima|itsukushima", "Shirakawa-go|shirakawa", "Mostar", "Thessaloniki", "Portland, Maine|maine|portland me", "Provincetown|ptown", "Newport|newport rhode island|newport ri", "Segovia", "Toledo|toledo spain", "Lucca"],
        maxillion: ["Manila"],
      },
    },
    {
      prompt: "Name a restaurant in Vancouver I went to in 2026",
      note: "Greater Vancouver counts. No DoorDash-only places, desserts or cafes.",
      ignore: ["restaurant", "vancouver", "richmond", "burnaby"],
      not: ["Bella Pizza"], // otherwise it passes as a typo of Belli Pizza
      answers: {
        plankton: ["Big Way|big way hot pot|big way hotpot", "Haidilao|hai di lao|haidilao hot pot|haidilao hotpot|hdl", "Ramen Danbo|danbo", "Marugame Udon|marugame", "Pho 37", "Sushi Mura", "Between 2 Buns|between two buns", "McDonald's|mcds|mickey ds|maccas", "A&W|aw", "Cactus Club|cactus|cactus club cafe", "The Keg|keg steakhouse|keg steakhouse and bar", "Din Tai Fung|dtf|din tai feng", "Popeyes|popeyes chicken|popeyes louisiana kitchen", "Five Guys|5 guys|five guys burgers and fries", "Chipotle|chipotle mexican grill", "Jollibee", "Japadog", "Phnom Penh|pnom penh|phnom phen|pnohm penh|phenom penh|phnom pehn|phnom pen", "Miku|miku sushi"],
        schooler: ["John 3:16|john 316 malaysian delights|john 316 malaysian delight", "Saku|saku tonkatsu", "Kosoo", "Sushi California", "Santo Taco", "Dante Italian Sandwich|dante|dante sandwich|dante italian sandwiches|dantes", "Matsuyama", "Miso Taco", "Tom Sushi|toms sushi", "JINYA Ramen Bar|jinya|jinya ramen", "Jam Cafe|jam", "Lunch Lady", "Dave's Hot Chicken|daves", "Gyubee|gyubee japanese grill|gyubee bbq", "Jerusalem Shawarma", "Liuyishou Hotpot|liuyishou|liuyishou hot pot|liu yi shou|liu yi shou hot pot", "DD Mau", "Chinatown BBQ|chinatown barbecue", "Kin Kao|kin kao thai|kin kao thai kitchen"],
        rare: ["Guu Toramasa|guu|guu izakaya|toramasa", "Pizza Coming Soon", "Red Robin|red robin gourmet burgers", "Sushi Hil|sushi hill", "New Fuji", "Burdy", "Social Corner", "Big Guy Sushi|big guy", "Horin Ramen|horin", "Green Leaf Sushi|green leaf", "Zoomak", "Hunnybee Bruncheonette|hunnybee|honeybee|honeybee bruncheonette", "Belli Pizza", "Viet Sub", "Song by Kin Kao|song|kin kao song", "Jay Nok|jaynok", "Zab Bite", "Charm|charm thai|charm modern thai", "Carnitas Don Jose|don jose|don jose carnitas", "Tendon Kohaku|kohaku", "Taishoken Ramen|taishoken", "Ramen Gojiro|gojiro", "Ramen Butcher|the ramen butcher", "Jeju", "Yunqueen Rice Noodles|yunqueen|yunqueen rice noodle", "Nong Geng Ji Hunan Cuisine|nong geng ji|nong geng ji hunan", "Mortadella", "Wildflour|wildflower", "Singapore Hawker|singapore hawkers|hawker|hawkers"],
        deepCut: ["Asa Sushi|asa", "Aureliana", "Pho Khanh Express|pho khanh", "Bevel", "Dovetail", "Pho Tan", "He Made", "Pho Anh Vu|anh vu", "Acuyo", "Sushi Lovers|sushi lover", "Hestia Kitchen & Bar|hestia|hestia kitchen", "House of Dawn Steakhouse|house of dawn", "Wo Fung Noodle Express|wo fung|wo fung noodle", "Casereccio", "Pressato Sandwich Bar|pressato|pressato sandwich", "Dip Co.|dip company", "Koto Izakaya|koto", "Jeon", "Kalsik Inasal and Noodle Express|kalsik|kalsik inasal|kalsik noodle express", "Loon Fong Hot Pot|loon fong|loon fong hotpot", "Dao Field Noodle Shop|dao field|dao field noodle", "Nobi Nobi Obanzai|nobi nobi", "Oshi Nori"],
        maxillion: ["L'Abattoir|abattoir|abbatoir|labbatoir|la abattoir"],
      },
    },
    {
      // Maxwell's own list, in full. The tiers follow Spotify streams, December 2026, a step deeper for artists who appear only once.
      prompt: "Name one of my top songs of all time",
      note: "The title is enough.",
      moments: [{ word: "White Ferrari", line: "Hoping for a Christmas miracle 🙏" }],
      answers: {
        plankton: songs(["Lost — Frank Ocean", "Pink + White — Frank Ocean|pink and white|pink white", "Ivy — Frank Ocean", "Nights — Frank Ocean|night", "Bags — Clairo", "Sofia — Clairo|sophia", "BIRDS OF A FEATHER — Billie Eilish", "EARFQUAKE — Tyler, The Creator|earthquake", "See You Again — Tyler, The Creator; Kali Uchis", "SUGAR — BROCKHAMPTON", "As It Was — Harry Styles", "Bad Habit — Steve Lacy", "About You — The 1975"]),
        schooler: songs(["Streetcar — Daniel Caesar|street car", "CYANIDE — Daniel Caesar", "Where This Flower Blooms — Tyler, The Creator; Frank Ocean", "In My Room — Frank Ocean", "Pluto Projector — Rex Orange County", "Ghost Town — Kanye West; PARTYNEXTDOOR", "Sundress — A$AP Rocky", "Peach — Kevin Abstract", "Softly — Clairo", "Sexy to Someone — Clairo", "GOLD — BROCKHAMPTON", "BLEACH — BROCKHAMPTON", "SWEET — BROCKHAMPTON", "Self Control — Frank Ocean", "Chanel — Frank Ocean", "Japanese Denim — Daniel Caesar", "love is embarrassing — Olivia Rodrigo", "NEW MAGIC WAND — Tyler, The Creator", "A BOY IS A GUN* — Tyler, The Creator", "911 / Mr. Lonely — Tyler, The Creator; Frank Ocean; Steve Lacy|911|mr lonely|mister lonely", "Boredom — Tyler, The Creator; Rex Orange County; Anna of the North", "Shoota — Playboi Carti; Lil Uzi Vert|shooter", "Love It If We Made It — The 1975", "Robbers — The 1975", "It's Not Living (If It's Not With You) — The 1975|it's not living|not living", "Not Strong Enough — boygenius", "Perfect Places — Lorde", "Supercut — Lorde", "eternal sunshine — Ariana Grande", "Motion Sickness — Phoebe Bridgers", "LOVE. — Kendrick Lamar; Zacari", "Satellite — Harry Styles", "Sweet Nothing — Taylor Swift", "Good News — Mac Miller"]),
        rare: songs(["Bleed — Malcolm Todd; Omar Apollo", "Myth — Beach House", "GINGER — BROCKHAMPTON", "DHL — Frank Ocean", "Close To You — Frank Ocean", "CRYBABY :*( — Dijon|cry baby", "The Dress — Dijon", "Many Times — Dijon", "Touching Yourself — The Japanese House", "i saw you in a dream — The Japanese House", "Saw You In A Dream — The Japanese House", "UGH! — The 1975", "Sinking — Clairo", "Closer To You — Clairo", "Add Up My Love — Clairo", "Impossible — Clairo", "North — Clairo", "Empty — Kevin Abstract", "Baby Boy — Kevin Abstract", "BS — Still Woozy", "WHAT'S GOOD — Tyler, The Creator", "PUPPET — Tyler, The Creator", "NO HALO — BROCKHAMPTON", "BOY BYE — BROCKHAMPTON", "QUEER — BROCKHAMPTON", "STAR — BROCKHAMPTON", "TOKYO — BROCKHAMPTON", "SUMMER — BROCKHAMPTON", "RENTAL — BROCKHAMPTON", "IF YOU PRAY RIGHT — BROCKHAMPTON", "1999 WILDFIRE — BROCKHAMPTON|wildfire", "JUNKY — BROCKHAMPTON|junkie", "Politics & Violence — Dominic Fike|politics violence", "Why — Dominic Fike", "Kingston — Faye Webster", "Purity — A$AP Rocky; Frank Ocean", "OG Beeper — A$AP Rocky", "SUPERPOSITION — Daniel Caesar; John Mayer", "Overdue — Metro Boomin; Travis Scott", "Now I'm In It — HAIM", "SHOOTING STAR — XG", "My Kind of Woman — Mac DeMarco"]),
        deepCut: songs(["Juno — Choker", "1998 TRUMAN — BROCKHAMPTON|truman", "SISTER/NATION — BROCKHAMPTON|sister|nation", "GAMBA — BROCKHAMPTON", "FIGHT — BROCKHAMPTON", "SUNNY — BROCKHAMPTON", "Steeeam — Shelly|steam|steeam|steeeeam", "Anniversary — Mulherin", "On Me — Mulherin; Dijon", "nhs — slowthai", "feel away — slowthai; James Blake; Mount Kimbie", "Mood — SiR; Zacari", "Omaha — Toro y Moi", "Yo Love — Vince Staples; 6LACK; Mereba", "Teenage Headache Dreams — Mura Masa; Ellie Rowsell; Wolf Alice", "Evergreen — Ryan Beatty", "Brother — Ryan Beatty", "Show Me — James Blake; Monica Martin", "Summertime In Paris — Jaden; WILLOW", "Need Your Love — Tennis", "I'll Haunt You — Tennis", "Dark & Handsome — Blood Orange; Toro y Moi|dark handsome", "Chosen — Blood Orange; Caroline Polachek", "Can We — Jim-E Stack; Kacy Hill", "Paramedic! — SOB X RBE", "Herside Story — GoldLink; Hare Squead|her side story", "Petrol Bliss — Choker", "Risk — FKJ; Bas", "BUSY / SIRENS — Saba; theMIND|busy|sirens", "In Undertow — Alvvays"]),
        maxillion: songs(["White Ferrari — Frank Ocean"]),
      },
    },  ],
};
