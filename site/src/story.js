// All narrative content lives here. Lines marked DUMMY are placeholders:
// replace them with what was actually said.
//
// line types:
//   { who: 'dad', text: '...' }       spoken line (who = key in `cast`, or 'you')
//   { pause: 2400, dim: true }        silence; room dims slightly
//   { bite: true }                    narration prompt: waits for a bite
//
// chapter.excerpt and card.excerpt are verbatim from the essay (essay.js).
// card.para = index into essay.paragraphs for the "read this part" link.

export const cast = {
  you:    { name: 'You',    shirt: '#3e4f45', hair: '#121212', hairStyle: 'short', skin: '#d6ad88' },
  dad:    { name: 'Dad',    shirt: '#2f3e5c', hair: '#2b2b2b', hairStyle: 'short', skin: '#d7b08c' },
  mom:    { name: 'Mom',    shirt: '#8a3b3b', hair: '#1f1a17', hairStyle: 'bob',   skin: '#dcb593' },
  friend: { name: 'Friend', shirt: '#c23b22', hair: '#1c1c1c', hairStyle: 'short', skin: '#d2a77f' },
  ex:     { name: 'Her',     shirt: '#a493b8', hair: '#2a211c', hairStyle: 'long',  skin: '#e0bc9a' },
  mentor: { name: 'Mentor', shirt: '#9fb8d0', hair: '#141414', hairStyle: 'short', skin: '#c99c74' },
  little: { name: 'My little', shirt: '#1f7f86', hair: '#171717', hairStyle: 'short', skin: '#d8ad85' },
};

// Opening "order": the thesis, in the essay's words.
export const prologue = {
  thesis: [
    'For students who do leave home, places like the Eastern Dynasty serve as a home away from home, but only if it\'s actually accessible to them and they value social connection more than in food.',
    'At a large public learning institution such as UCSD, which already draws and concentrates a large population of Asian students, finding their home away from home is largely left to them; whether through a car, friends, or going back home.',
  ],
  compare: 'This piece will compare my experience with my UCSD Data Science mentor; both of us are data science majors but he graduated, he is Vietnamese American, I Chinese-Cantonese American, and he having attended UCSD during the Covid Era.',
  para: 0,
};

export const visits = [
  {
    id: 'parents',
    label: 'Visit 1 · Move-in day, Sept 2025',
    with: 'with Mom & Dad',
    short: 'SEPT 2025', withShort: 'mom + dad', when: 'SEPT 2025',
    trip: 'drive-home',          // Millbrae → San Diego
    mood: 'evening',
    seats: ['mom', 'dad'],
    dishes: ['noodles', 'duck', 'greens'],
    chapter: {
      claim: 'Comfort food stands in for the people you first ate it with.',
      excerpt: 'It was the first thing I ate with my family after coming to San Diego, its cuisine was almost identical to the food I\'d eat back in the Bay Area…',
    },
    lines: [
      // DUMMY
      { who: 'dad', text: 'Nine hours in the car. I could eat a whole duck.' },
      { who: 'mom', text: 'Good thing somebody on Reddit found this place.' },
      { who: 'you', text: 'Noodles first.' },
      { bite: true },
      { who: 'mom', text: "...It's just like the place back home in Millbrae." },
      { who: 'dad', text: 'Same crunch. Same gravy.' },
      { who: 'dad', text: 'Now you know where to go when you miss home.' },
    ],
    card: {
      quote: 'proposed that comfort food could serve as a social surrogate',
      cite: 'Troisi & Gabriel, “Chicken Soup Really Is Good for the Soul”',
      research: 'Comfort food can meet the need to belong, because we first eat it with the people closest to us.',
      excerpt: 'The memories of taste and bonding can serve as a sort of interaction for the person, and the Eastern Dynasty worked that way for me.',
      para: 1,
    },
  },
  {
    id: 'friends',
    label: 'Visit 2 · Feb 2026',
    with: 'with a friend',
    short: 'FEB 2026', withShort: 'a friend', when: 'FEB 2026',
    trip: 'bus',
    mood: 'day',
    seats: ['friend'],
    dishes: ['noodles', 'duck', 'greens'],
    chapter: {
      claim: 'Homesickness is about the people here, not the people back home.',
      excerpt: 'One place cannot remedy homesickness on its own, but it can be the place where new connections are formed, as long as students choose to do so.',
    },
    lines: [
      // DUMMY
      { who: 'friend', text: 'Okay, what do you usually order?' },
      { who: 'you', text: 'The pan-fried noodles with gravy is pretty good. Lol' },
      { bite: true },
      { who: 'friend', text: 'Wait, you watch F1 too?' },
      { who: 'you', text: "Since high school. Who's your favorite driver?" },
      { who: 'friend', text: "Lol, he's not on F1 anymore.. Daniel Ricardo. Also these noodles are actually crazy." },
    ],
    card: {
      quote: 'these social difficulties were limited to interactions with others in the college environment',
      cite: 'English et al., 1',
      research: 'Following students through their first year, homesickness showed up as trouble connecting at college, not with people back home.',
      excerpt: 'In other words, homesickness itself was primarily the result of students not being able to connect with people in their new environment, not with people back home.',
      para: 2,
    },
  },
  {
    id: 'ex',
    label: 'Visit 3 · Sept 2026',
    with: 'with her',
    short: 'SEPT 2026', withShort: 'her', when: 'SEPT 2026',
    trip: 'bus',
    mood: 'overcast',
    seats: ['ex'],
    dishes: ['noodles'],
    chapter: {
      claim: 'A familiar place cushions you when everything else is hard.',
      excerpt: '…allowed me to feel more at ease here especially since I’ve had personal loss since this school year began.',
    },
    lines: [
      // DUMMY (except the funeral line, which is real in spirit)
      { who: 'ex', text: 'How are you holding up?' },
      { who: 'ex', text: "So when's the funeral?" },
      { who: 'you', text: 'Next weekend.' },
      { pause: 2600, dim: true },
      { who: 'ex', text: "Come on, eat. The noodles are getting cold." },
      { bite: true },
    ],
    card: {
      quote: 'home country food [which] could be reassuring, nurturing, and stabilizing… was credited with alleviating stress and loneliness',
      cite: 'Brown et al., 7',
      research: 'For students far from home, familiar food gave stability in a place that was not home.',
      excerpt: 'Eastern Dynasty became such a place for me; a place to come back home to in times of stress, assignments, projects, work, and heartbreak.',
      para: 1,
    },
  },
  {
    id: 'mentor',
    label: 'Visit 4 · Oct 2026',
    with: 'with my mentor',
    short: 'OCT 2026', withShort: 'my mentor', when: 'OCT 2026',
    trip: 'bus',
    mood: 'day',
    seats: ['mentor'],
    dishes: ['noodles', 'duck', 'wraps'],
    chapter: {
      claim: 'The same table can go from comfort to connection.',
      excerpt: 'Post academics, shared spaces and food remained a critical part in my mentor’s life, though that role changed from comfort to connection.',
    },
    lines: [
      // DUMMY
      { who: 'mentor', text: "On my company card, don't worry about it. Order whatever you want." },
      { who: 'you', text: 'Then we can get the two-course duck.' },
      { bite: true },
      { who: 'mentor', text: 'So how’s dating at UCSD?' },
      { who: 'you', text: 'I was seeing someone for a while. We broke up a couple weeks ago.' },
      { who: 'mentor', text: 'Ah. Sorry, man.' },
      { who: 'mentor', text: 'So... Internships. How’s the applying going?' },
    ],
    card: {
      quote: 'people of various backgrounds interact',
      cite: 'Wessendorf & Farrer 1, on “third places”',
      research: 'Migrant-run restaurants work as third places: public spots where people from different backgrounds actually meet.',
      excerpt: 'Of different ethnicities, generations, stages in life, this was where we connected both professionally and socially. For me a home away from home, for him a place he was welcomed in.',
      para: 5,
    },
  },
  {
    id: 'little',
    label: 'Visit 5 · Nov 2026',
    with: 'with my little from Dragon Boat',
    short: 'NOV 2026', withShort: 'my little', when: 'NOV 2026',
    trip: 'car',
    mood: 'evening',
    seats: ['little'],
    dishes: ['noodles', 'duck', 'greens'],
    chapter: {
      claim: 'A home away from home is also a place you bring people into.',
      excerpt: 'The title home away from home can also include a place where we welcome and invite others.',
    },
    lines: [
      // DUMMY (except the last line)
      { who: 'you', text: "Okay. First meal as your big. You're trying the noodles." },
      { who: 'little', text: "What's with the gravy on top?" },
      { who: 'you', text: 'Just trust me.' },
      { bite: true },
      { who: 'little', text: 'Damn, this is good.' },
    ],
    card: {
      quote: 'For other university students, I recommend they find the third place they feel at home at, because it makes easing into student life much easier.',
      cite: 'my essay, conclusion',
      research: 'Five visits in, the place changed from where I went to feel at home to where I bring people in.',
      excerpt: 'Just this past week, I became a “big” to a “little” in UCSD’s Dragon Boat sports club, the pairing making me something of an older sibling and mentor to him. The first meal we shared together after was at Eastern Dynasty.',
      para: 6,
    },
  },
];

// The mentor comparison section (between visits 4 and 5). Verbatim essay lines.
export const mentorSide = {
  facts: [
    { text: 'Vietnamese restaurants are common and spread out in San Diego', note: 'so the problem wasn’t the lack of locations but Covid shutting them down.' },
    { text: 'Isolated in San Diego, unable to attend class, go out', note: 'essentially being cooped up in his apartment.' },
    { text: 'navigating a program still being developed', note: 'degree requirements that changed.' },
    { text: 'his fraternity gave him a peer support system', note: '' },
    { text: 'his car allowed him to drive home to the Bay Area on weekends', note: '(doable in 6 hours with empty roads)' },
  ],
  research: {
    quote: 'sense of belonging decreased significantly over time for racial-ethnic minority students but not for White, non-Hispanic students',
    cite: 'Barringer et al. 1',
  },
  // presence (are the places here?) vs access (can you get to them?), 0..1
  points: [
    { who: 'mentor', label: 'Mentor, before Covid', presence: 0.85, access: 0.85, line: 'For him, he had accessibility and presence until Covid shut everything down.' },
    { who: 'mentor', label: 'Mentor, 2020', presence: 0.85, access: 0.12, line: 'My mentor’s familiar culture was nearby and within reach, but shut down.' },
    { who: 'you', label: 'Me, first year', presence: 0.22, access: 0.18, line: 'For me, it was the lack of both accessibility and presence through distance and a small Cantonese Chinese presence…' },
    { who: 'you', label: 'Me, now (car)', presence: 0.22, access: 0.72, line: 'now it is even closer in reach now that I’ve brought a car down.' },
  ],
  caption: 'Access rather than presence, can help decide whether a familiar can realistically become a home away from home.',
  para: 3,
};

// Hover notes on objects in the 3D room (verbatim essay lines).
export const notes = {
  walls: 'the familiar Chinese restaurant environment with tan walls, crown moulding, and wood carved details.',
  noodles: 'the oil fried egg noodles and hot congealing beef gravy create a satisfying contrast I’ve known since childhood.',
  window: 'Via a Reddit post, we found Eastern Dynasty in San Diego’s Convoy Asian district.',
};

// Text shown during each trip on the map screen.
export const trips = {
  'drive-home': {
    title: 'Millbrae → San Diego',
    stats: [
      { value: '48.1%', label: 'Asian population, Millbrae' },
      { value: '17.3%', label: 'Asian population, San Diego' },
      { value: '39.7%', label: 'Asian undergraduates, UCSD' },
    ],
    caption: 'UCSD draws Asian students into a city with less than half the population share. Fewer of the places they grew up with.',
  },
  bus: {
    title: 'UCSD → Convoy Street · 9 miles',
    thoughts: {
      friends: ['Problem set due 11:59 pm', 'Shift tomorrow at 9', 'Dragon Boat practice, 6 am'],
      ex: ['Fall quarter starts soon', 'Haven’t called home this week', 'Pack a suit'],
      mentor: ['3 internship apps due', 'What do I even ask a mentor?', 'Print a resume copy?'],
    },
    captions: {
      friends: '“Homesickness distress” gave “a significant, albeit small, explanation of the variance of first-semester GPA and first-year retention” (Sun et al.).',
      ex: 'For students without cars, distance can leave homesickness growing without an outlet.',
      mentor: 'Access rather than presence decides whether a familiar place can become a home away from home.',
    },
  },
  car: {
    title: 'UCSD → Convoy Street · 9 miles',
    caption: 'Now it’s even closer. I brought my car down.',
  },
};
