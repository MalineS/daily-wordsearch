const GRID_SIZE = 10;
const ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
 
type Theme = {
  theme: string;
  words: string[];
};
 
const THEMES: Theme[] = [
  {
    theme: 'Animals',
    words: [
      'WOLF', 'BEAR', 'DEER', 'GOAT', 'HARE', 'MOLE', 'OTTER', 'HORSE',
      'ZEBRA', 'LION', 'TIGER', 'LEOPARD', 'JAGUAR', 'CHEETAH', 'RHINO',
      'HIPPO', 'BISON', 'CAMEL', 'LLAMA', 'KOALA', 'SLOTH', 'BADGER',
      'FERRET', 'RACCOON', 'SKUNK', 'BEAVER', 'HAMSTER', 'MONKEY', 'LEMUR',
      'TAPIR', 'GAZELLE', 'MOOSE', 'BOAR', 'COYOTE', 'FENNEC', 'QUOKKA',
      'ECHIDNA', 'PARROT', 'MACAW', 'CANARY', 'SPARROW', 'EAGLE', 'HAWK',
      'FALCON', 'RAVEN', 'CROW', 'SWAN', 'GOOSE', 'DUCK', 'CRANE',
      'TURKEY', 'PIGEON', 'DOVE', 'TOUCAN', 'PUFFIN', 'MAGPIE', 'CUCKOO',
      'KESTREL', 'OSPREY', 'QUAIL',
    ],
  },
  {
    theme: 'Movies',
    words: [
      'FILM', 'HERO', 'CAST', 'PLOT', 'ROLE', 'REEL', 'SCENE', 'ACTOR',
      'DRAMA', 'GENRE', 'SCORE', 'ACTION', 'COMEDY', 'SCRIPT', 'HORROR',
      'BUDGET', 'CINEMA', 'CAMEO', 'EDITOR', 'RATING', 'SEQUEL', 'REMAKE',
      'WESTERN', 'CLASSIC', 'MUSICAL', 'CARTOON', 'FANTASY', 'ROMANCE',
      'PREVIEW', 'VILLAIN', 'COSTUME', 'PREMIER', 'TRAILER', 'STUDIO',
      'SILENT', 'SERIES', 'CRITIC', 'SCREEN', 'AWARD', 'INDIE', 'HEIST',
      'BIOPIC', 'SATIRE', 'PARODY', 'REBOOT', 'ANIME', 'NOIR', 'TITLE',
      'WRITER', 'PROPS', 'SOUND', 'CENSOR', 'DEBUT', 'FLICK', 'STREAM',
      'SHORTS', 'EXTRAS', 'LIGHTS', 'STUNT', 'VISUAL',
    ],
  },
  {
    theme: 'Food',
    words: [
      'APPLE', 'PEAR', 'PEACH', 'PLUM', 'GRAPE', 'MELON', 'LEMON', 'LIME',
      'MANGO', 'GUAVA', 'CHERRY', 'KIWI', 'TOMATO', 'POTATO', 'ONION',
      'GARLIC', 'CARROT', 'PEPPER', 'CHILI', 'CORN', 'BEANS', 'RICE',
      'PASTA', 'PIZZA', 'BURGER', 'TACO', 'BAGEL', 'MUFFIN', 'DONUT',
      'WAFFLE', 'COOKIE', 'BROWNIE', 'CUPCAKE', 'BACON', 'STEAK', 'SALMON',
      'TUNA', 'SHRIMP', 'CRAB', 'SQUID', 'OMELET', 'TOAST', 'CEREAL',
      'HONEY', 'CANDY', 'SALAD', 'SOUP', 'CURRY', 'SUSHI', 'RAMEN',
      'TOFU', 'OLIVE', 'WALNUT', 'ALMOND', 'CASHEW', 'PEANUT', 'GINGER',
      'BASIL', 'THYME', 'BUTTER',
    ],
  },
  {
    theme: 'Space',
    words: [
      'MOON', 'STAR', 'COMET', 'ORBIT', 'PLANET', 'GALAXY', 'NEBULA',
      'QUASAR', 'METEOR', 'ROCKET', 'CAPSULE', 'MODULE', 'ECLIPSE',
      'GRAVITY', 'COSMOS', 'SOLAR', 'LUNAR', 'VENUS', 'EARTH', 'MARS',
      'SATURN', 'URANUS', 'PLUTO', 'TITAN', 'EUROPA', 'APOGEE', 'AURORA',
      'PULSAR', 'NOVA', 'RINGS', 'CRATER', 'DUST', 'SIGNAL', 'LAUNCH',
      'ROVER', 'HELIUM', 'OXYGEN', 'CARBON', 'PLASMA', 'FUSION', 'PARSEC',
      'ZENITH', 'LANDER', 'HUBBLE', 'KEPLER', 'NEWTON', 'APOLLO', 'ARTEMIS',
      'HORIZON', 'PAYLOAD', 'BOOSTER', 'REENTRY', 'MISSION', 'EQUINOX',
      'NADIR', 'COMA', 'TAIL', 'BASALT', 'ICE', 'FLARE',
    ],
  },
  {
    theme: 'Sports',
    words: [
      'TEAM', 'MATCH', 'SCORE', 'COACH', 'PLAYER', 'TROPHY', 'MEDAL',
      'LEAGUE', 'SOCCER', 'RUGBY', 'TENNIS', 'GOLF', 'HOCKEY', 'BOXING',
      'JUDO', 'KARATE', 'RELAY', 'SPRINT', 'DISCUS', 'CANOE', 'KAYAK',
      'SKIING', 'SKATING', 'DIVING', 'ROWING', 'SAILING', 'SURFING', 'YOGA',
      'TRACK', 'FIELD', 'COURT', 'PITCH', 'RINK', 'GOAL', 'BALL',
      'RACKET', 'HELMET', 'GLOVES', 'WHISTLE', 'JERSEY', 'FOUL', 'CORNER',
      'SERVE', 'VOLLEY', 'SMASH', 'DRIBBLE', 'PASS', 'TACKLE', 'SPEED',
      'AGILITY', 'STAMINA', 'BALANCE', 'VICTORY', 'DEFEAT', 'ENDURANCE',
      'TRAINING', 'ARENA', 'PODIUM', 'BIRDIE', 'EAGLE',
    ],
  },
  {
    theme: 'Music',
    words: [
      'SONG', 'BAND', 'CHOIR', 'SOLO', 'DUET', 'TRIO', 'MELODY', 'RHYTHM',
      'BEAT', 'TEMPO', 'CHORD', 'NOTE', 'SCALE', 'OCTAVE', 'VERSE',
      'CHORUS', 'LYRICS', 'ALBUM', 'TRACK', 'VINYL', 'STAGE', 'GUITAR',
      'PIANO', 'DRUM', 'BASS', 'VIOLIN', 'CELLO', 'HARP', 'FLUTE',
      'TRUMPET', 'TUBA', 'BANJO', 'JAZZ', 'BLUES', 'ROCK', 'REGGAE',
      'GOSPEL', 'OPERA', 'DISCO', 'FUNK', 'SOUL', 'FOLK', 'METAL',
      'PUNK', 'INDIE', 'HOUSE', 'REMIX', 'LOOP', 'ECHO', 'REVERB',
      'SOPRANO', 'TENOR', 'BALLAD', 'ANTHEM', 'CAROL', 'SONATA', 'PRELUDE',
      'FUGUE', 'CADENCE', 'LEGATO',
    ],
  },
  {
    theme: 'Ocean',
    words: [
      'WAVE', 'TIDE', 'SHORE', 'BEACH', 'SHELL', 'REEF', 'CORAL', 'LAGOON',
      'HARBOR', 'COAST', 'CURRENT', 'SHARK', 'WHALE', 'DOLPHIN', 'ORCA',
      'SEAL', 'OTTER', 'TURTLE', 'SQUID', 'JELLYFISH', 'STARFISH', 'LOBSTER',
      'CRAB', 'SHRIMP', 'CLAM', 'OYSTER', 'KELP', 'ALGAE', 'MANTA',
      'STINGRAY', 'TUNA', 'SALMON', 'SARDINE', 'MARLIN', 'GROUPER',
      'SNAPPER', 'PUFFER', 'GOBY', 'TROUT', 'BASS', 'PENGUIN', 'PELICAN',
      'GULL', 'HERON', 'YACHT', 'CANOE', 'ANCHOR', 'BUOY', 'DOCK',
      'PIER', 'DIVER', 'SCUBA', 'FINS', 'SAILOR', 'COMPASS', 'DEPTH',
      'TRENCH', 'ABYSS', 'ICEBERG', 'BREEZE',
    ],
  },
  {
    theme: 'Technology',
    words: [
      'LAPTOP', 'TABLET', 'PHONE', 'CAMERA', 'MONITOR', 'SCREEN', 'KEYBOARD',
      'MOUSE', 'ROUTER', 'SERVER', 'NETWORK', 'BROWSER', 'EMAIL', 'CLOUD',
      'STORAGE', 'SOFTWARE', 'HARDWARE', 'CODING', 'DEBUG', 'LOOP', 'LOGIC',
      'SYNTAX', 'PYTHON', 'JAVA', 'SWIFT', 'RUST', 'HTML', 'CSS',
      'REACT', 'NODE', 'GITHUB', 'COMMIT', 'BRANCH', 'MERGE', 'TOKEN',
      'COOKIE', 'CACHE', 'ENCRYPT', 'FIREWALL', 'LOGIN', 'ROBOT', 'CHATBOT',
      'NEURAL', 'SENSOR', 'CHIP', 'CIRCUIT', 'MEMORY', 'BATTERY', 'USB',
      'BLUETOOTH', 'WIFI', 'DRONE', 'VIRTUAL', 'PIXELS', 'QUANTUM',
      'SCANNER', 'BACKUP', 'DOMAIN', 'PLATFORM', 'CRYPTO',
    ],
  },
];
 
export type PuzzleData = {
  date: string;
  theme: string;
  grid: string[][];
  words: string[];
};
 
function seededRandom(seed: number): () => number {
  let s = seed;
  return () => {
    s = (s * 1664525 + 1013904223) & 0xffffffff;
    return (s >>> 0) / 0xffffffff;
  };
}
 
function dateToSeed(dateStr: string): number {
  return dateStr.split('').reduce((acc, c) => acc + c.charCodeAt(0), 0) * 31;
}
 
function pickWords(pool: string[], dateStr: string): string[] {
  const rand = seededRandom(dateToSeed(dateStr));
  const eligible = pool.filter((w) => w.length >= 4 && w.length <= 7);
  const shuffled = [...eligible];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    const a = shuffled[i];
    const b = shuffled[j];
    if (a !== undefined && b !== undefined) {
      shuffled[i] = b;
      shuffled[j] = a;
    }
  }
  return shuffled.slice(0, 8).filter((w): w is string => w !== undefined);
}
 
const DIRECTIONS: [number, number][] = [
  [0, 1], [1, 0], [1, 1], [1, -1],
  [0, -1], [-1, 0], [-1, -1], [-1, 1],
];
 
function canPlace(
  grid: string[][],
  word: string,
  row: number,
  col: number,
  dir: [number, number]
): boolean {
  for (let i = 0; i < word.length; i++) {
    const r = row + dir[0] * i;
    const c = col + dir[1] * i;
    if (r < 0 || r >= GRID_SIZE || c < 0 || c >= GRID_SIZE) return false;
    const cell = grid[r]?.[c];
    if (cell !== '' && cell !== word[i]) return false;
  }
  return true;
}
 
function placeWord(
  grid: string[][],
  word: string,
  row: number,
  col: number,
  dir: [number, number]
): void {
  for (let i = 0; i < word.length; i++) {
    const r = row + dir[0] * i;
    const c = col + dir[1] * i;
    const letter = word[i];
    const row_ = grid[r];
    if (row_ !== undefined && letter !== undefined) {
      row_[c] = letter;
    }
  }
}
 
function buildGrid(words: string[], dateStr: string): string[][] {
  const grid: string[][] = Array.from({ length: GRID_SIZE }, () =>
    Array.from({ length: GRID_SIZE }, () => '')
  );
 
  const rand = seededRandom(dateToSeed(dateStr) + 99);
 
  for (const word of words) {
    let placed = false;
    let attempts = 0;
 
    while (!placed && attempts < 200) {
      const row = Math.floor(rand() * GRID_SIZE);
      const col = Math.floor(rand() * GRID_SIZE);
      const dirIndex = Math.floor(rand() * DIRECTIONS.length);
      const dir = DIRECTIONS[dirIndex];
 
      if (dir && canPlace(grid, word, row, col, dir)) {
        placeWord(grid, word, row, col, dir);
        placed = true;
      }
      attempts++;
    }
 
    if (!placed) {
      outer: for (let r = 0; r < GRID_SIZE; r++) {
        for (let c = 0; c < GRID_SIZE; c++) {
          for (const dir of DIRECTIONS) {
            if (dir && canPlace(grid, word, r, c, dir)) {
              placeWord(grid, word, r, c, dir);
              placed = true;
              break outer;
            }
          }
        }
      }
    }
  }
 
  const fillRand = seededRandom(dateToSeed(dateStr) + 999);
  for (let r = 0; r < GRID_SIZE; r++) {
    for (let c = 0; c < GRID_SIZE; c++) {
      const row_ = grid[r];
      if (row_ !== undefined && !row_[c]) {
        const idx = Math.floor(fillRand() * ALPHABET.length);
        const letter = ALPHABET[idx];
        if (letter !== undefined) {
          row_[c] = letter;
        }
      }
    }
  }
 
  return grid;
}
 
function getDayOfYear(date: Date): number {
  const startOfYear = new Date(Date.UTC(date.getUTCFullYear(), 0, 0));
  return Math.floor((date.getTime() - startOfYear.getTime()) / 86400000);
}
 
export function getTodayDateString(): string {
  return new Date().toISOString().slice(0, 10);
}
 
export function getYesterdayDateString(todayStr: string): string {
  const date = new Date(`${todayStr}T00:00:00Z`);
  date.setUTCDate(date.getUTCDate() - 1);
  return date.toISOString().slice(0, 10);
}
 
export function getTomorrowDateString(todayStr: string): string {
  const date = new Date(`${todayStr}T00:00:00Z`);
  date.setUTCDate(date.getUTCDate() + 1);
  return date.toISOString().slice(0, 10);
}
 
export function getDailyThemeOptions(dateStr: string): string[] {
  const date = new Date(`${dateStr}T00:00:00Z`);
  const day = getDayOfYear(date);
  const total = THEMES.length;
  const indices = [day % total, (day + 1) % total, (day + 2) % total];
  return indices.map((i) => {
    const idx = i % total;
    return THEMES[idx]?.theme ?? '';
  });
}
 
export function buildTodaysPuzzle(dateStr: string, themeOverride?: string): PuzzleData {
  const date = new Date(`${dateStr}T00:00:00Z`);
  const themeIndex = getDayOfYear(date) % THEMES.length;
  const chosenTheme =
    THEMES.find((t) => t.theme === themeOverride) ??
    THEMES[themeIndex] ??
    THEMES[0] ?? { theme: 'Animals', words: [] };
 
  const words = pickWords(chosenTheme.words, dateStr);
  const grid = buildGrid(words, dateStr);
 
  return {
    date: dateStr,
    theme: chosenTheme.theme,
    grid,
    words,
  };
}
