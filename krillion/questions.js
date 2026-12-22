/* The questions. This is the only file to edit to change the game.

   - Each prompt sorts its accepted answers into six tiers, from obvious to obscure.
   - `maxillion` (One in a Maximillion) always holds exactly one answer, as in Krillion.
   - Extra spellings go after a "|":  "Mr. Game & Watch|game and watch"
     Capitals, accents, punctuation and small typos are already forgiven.
   - `note` is optional small print under the prompt. `ignore` is an optional list
     of filler words to skip; with it, word order stops mattering too. `not` is an
     optional list of wrong answers that look like typos of right ones.
   - Use 5 to 10 prompts; depth and scoring adjust by themselves.
   - Change `edition` when you change the questions. It starts a fresh
     leaderboard and lets everyone dive again. */

window.MAXILLION_GAME = {
  edition: "2026-five",
  seconds: 25,

  prompts: [
    {
      // From Maxwell's public Letterboxd diary, 22 December 2026. The tiers are guesses.
      prompt: "Name a movie I've watched in 2026",
      note: "Rewatches count.",
      answers: {
        plankton: ["Dune: Part Three|dune 3|dune three|dune", "Avengers: Doomsday|avengers|doomsday", "The Odyssey", "Spider-Man: Brand New Day|spider man|brand new day|spiderman 4"],
        tooClever: ["2001: A Space Odyssey|2001|space odyssey", "The Graduate"],
        schooler: ["Project Hail Mary|hail mary|phm", "The Lord of the Rings: The Fellowship of the Ring|fellowship of the ring|the fellowship of the ring|lord of the rings fellowship of the ring|lord of the rings|lotr|lotr 1", "The Lord of the Rings: The Two Towers|two towers|the two towers|lord of the rings two towers|lotr 2", "The Lord of the Rings: The Return of the King|return of the king|the return of the king|lord of the rings return of the king|lotr 3", "The Hunger Games: Sunrise on the Reaping|sunrise on the reaping|hunger games", "Minions & Monsters|minions|minions 3", "Godzilla Minus One|godzilla", "Hoppers", "Backrooms|the backrooms", "Resident Evil", "Coyote vs. Acme|coyote versus acme", "Clayface", "Nope", "Avatar Aang: The Last Airbender|avatar aang|avatar the last airbender|the last airbender|legend of aang"],
        rare: ["Godzilla Minus Zero", "Digger", "Casino Royale", "Heat", "Raiders of the Lost Ark|indiana jones", "Night at the Museum", "Kung Fu Panda 3", "X-Men: First Class|x men|first class", "Elemental", "The Further Mis-Adventures of Cliff Booth|cliff booth|further misadventures of cliff booth|the adventures of cliff booth", "The Drama", "Send Help", "Disclosure Day", "28 Years Later: The Bone Temple|the bone temple|bone temple", "Barbarian", "Ghost in the Shell", "Nausicaä of the Valley of the Wind|nausicaa", "People We Meet on Vacation", "Before Sunset", "Obsession", "Love, Simon", "Do the Right Thing", "Lawrence of Arabia"],
        deepCut: ["Heretic", "Nickel Boys", "Boyz n the Hood|boys in the hood|boyz in the hood", "After Hours", "Possession", "Y Tu Mamá También", "Sorry, Baby", "If I Had Legs I'd Kick You", "The Rip", "Roofman", "Lurker", "Nirvanna the Band the Show the Movie|nirvanna the band the show|nirvanna|nirvana the band the show the movie|nirvana the band the show", "The Invite", "Primetime", "Hope", "Look Back", "Wild Horse Nine", "A Brighter Summer Day", "Yi Yi", "Secret Sunshine", "La Bola Negra|the black ball", "Behemoth!", "Once Upon a Time in the Middle East", "You Can See Everything", "All of a Sudden", "Possible Love", "The Debut", "Dear You", "Voicemails for Isabelle", "Love Letter", "Leviticus", "The King's Warden", "Long Day's Journey Into Night", "Resurrection"],
        maxillion: ["Elsinore"],
      },
    },
    {
      prompt: "Name an artist in my top 100 songs of 2026",
      answers: {
        plankton: ["Ariana Grande|ariana", "Harry Styles|harry", "Olivia Rodrigo|olivia", "aespa", "TWICE", "A$AP Rocky|asap rocky|asap|rocky", "Mac Miller"],
        tooClever: [],
        schooler: ["Phoebe Bridgers|phoebe", "Noah Kahan", "Steve Lacy", "Tame Impala|kevin parker", "Clairo", "LE SSERAFIM|sserafim", "James Blake", "Sam Fender"],
        rare: ["beabadoobee|bea", "Remi Wolf", "Dijon", "Cameron Winter"],
        deepCut: ["Ryan Beatty", "Malcolm Todd", "Slayyyter|slayter"],
        maxillion: ["rusowsky"],
      },
    },
    {
      prompt: "Name a figure or plush I own",
      note: "The more exact you are, the deeper you can sink.",
      ignore: ["a", "an", "the", "my", "your", "his", "of", "from", "in", "as", "with", "and", "plush", "plushie", "plushies", "plushy", "figure", "figures", "figurine", "toy", "doll", "stuffed", "animal", "stuffie", "stuffy", "ball", "round", "shaped", "dressed", "costume", "variant", "disguised"],
      answers: {
        plankton: ["Smiski", "A Pokémon|pokemon"],
        tooClever: [],
        schooler: ["Totoro|my neighbour totoro|my neighbor totoro", "Spider-Man ball plush|spider man", "Graduation Pikachu|pikachu|grad pikachu|graduate pikachu|graduating pikachu", "Ditto", "Something from Valorant|valorant"],
        rare: ["Snorbatman|snorlax|snorlax batman|snor batman|batman snorlax", "Wingman|valorant wingman|gekko wingman"],
        deepCut: ["Ditto Bulbasaur|bulbasaur", "Ditto Dragonite|dragonite", "Smiski keychain|smiski key chain|smiski keyring", "Ditto Lapras|lapras"],
        maxillion: ["Tactibear|valorant bear|valorant teddy bear|valorant tactibear|tacti bear"],
      },
    },
    {
      prompt: "Name a concert or sporting event I attended in 2026",
      note: "For a game, naming the opponent can sink you deeper.",
      // These words are skipped and word order doesn't matter, so "Dallas Canucks game" works.
      ignore: ["vs", "versus", "v", "against", "at", "in", "the", "a", "and", "game", "games", "match", "concert", "show", "tour", "live", "vancouver", "abbotsford"],
      answers: {
        plankton: ["Bruno Mars|bruno", "Phoebe Bridgers|phoebe|phoebe bridgers lost", "Olivia Rodrigo|olivia", "Canada at the World Cup|canada world cup|canada fifa world cup|canada world cup soccer|world cup|fifa world cup|fifa|canada soccer|canada", "A Canucks game|canucks|canucks hockey|hockey|nhl", "A Whitecaps game|whitecaps|whitecaps soccer|whitecaps playoffs|whitecaps playoff|soccer|mls"],
        tooClever: [],
        schooler: ["Whitecaps in the MLS Cup final|mls cup|mls cup final|mls final|whitecaps mls cup|whitecaps mls cup final|whitecaps final|whitecaps new england|whitecaps revolution|whitecaps new england revolution|new england revolution", "aespa", "Whitecaps vs San Jose|whitecaps earthquakes|whitecaps san jose earthquakes|san jose earthquakes|whitecaps semifinal|mls semifinal|western semifinal|western conference semifinal|whitecaps western semifinal", "Canucks vs Minnesota|canucks wild|canucks minnesota wild|minnesota wild|hughes return|quinn hughes return", "Whitecaps vs St. Louis City|whitecaps st louis|whitecaps saint louis|whitecaps saint louis city|st louis city|st louis|western final|western conference final|conference final|whitecaps western final|whitecaps western conference final|whitecaps conference final", "TWICE"],
        rare: ["Canada vs Qatar|qatar|canada qatar world cup", "Canada vs Switzerland|switzerland|canada swiss|canada switzerland world cup", "Tame Impala", "Canucks vs Utah Mammoth|canucks utah|canucks mammoth|utah mammoth", "Canucks vs Vegas|canucks golden knights|canucks knights|canucks vegas golden knights|vegas golden knights|canucks las vegas"],
        deepCut: ["ISOxo", "ILLENIUM", "Canucks vs Tampa Bay|canucks tampa|canucks lightning|canucks tampa bay lightning|tampa bay lightning", "Canucks vs Dallas|canucks stars|canucks dallas stars|dallas stars"],
        maxillion: ["Canucks vs New Jersey Devils|canucks new jersey|canucks jersey|canucks devils|canucks nj|canucks nj devils|new jersey devils"],
      },
    },
    {
      prompt: "Name a city I've travelled to since January 2023",
      note: "Cities I only passed through don't count.",
      not: ["Sienna"], // otherwise it passes as a typo of Vienna
      answers: {
        plankton: ["Tokyo", "Seoul", "New York City|new york|nyc|ny", "Seattle"],
        tooClever: ["Whistler", "Santorini"],
        schooler: ["Kyoto", "Osaka", "London|london england|london uk", "Los Angeles|la", "San Francisco|sf|san fran", "Toronto", "Bangkok", "Athens", "Portland|portland oregon", "Madrid", "Chicago", "Boston"],
        rare: ["Hiroshima", "Nara", "Yokohama", "Kobe", "Nagoya", "Busan|pusan", "Phuket", "Manila", "Cancún", "Vienna", "Budapest", "Florence|firenze", "Pisa", "Edinburgh|edinborough", "Dubrovnik", "Yellowknife"],
        deepCut: ["Kamakura", "Kanazawa", "Miyajima|itsukushima", "Shirakawa-go|shirakawa", "Mostar", "Split", "Zagreb", "Thessaloniki", "Mountain View", "Santa Cruz", "Maine", "Provincetown|ptown", "Newport|newport rhode island|newport ri", "Segovia", "Toledo|toledo spain", "Lucca", "Cinque Terre|cinque terra", "Bologna"],
        maxillion: ["Ljubuški|ljubuski bosnia|lubuski|ljubisky|kravica|kravice|kravica waterfall|kravica waterfalls|kravice waterfall|kravice waterfalls|kravica falls|kravice falls|waterfall|waterfalls|waterfall city|waterfall town|city with the waterfall|city with a waterfall|city with waterfall|city with the waterfalls|town with the waterfall|that city with the waterfall|the city with the waterfall in bosnia|bosnia waterfall"],
      },
    },
  ],
};
