// All narrative content lives here. Lines marked DUMMY are placeholders —
// replace them with what was actually said.
//
// line types:
//   { who: 'dad', text: '...' }       spoken line (who = key in `cast`, or 'you')
//   { pause: 2400, dim: true }        silence; room dims slightly
//   { bite: true }                    narration prompt: waits for a bite

export const cast = {
  you:    { name: 'You',    shirt: '#3e4f45', hair: '#121212', hairStyle: 'short', skin: '#d6ad88' },
  dad:    { name: 'Dad',    shirt: '#2f3e5c', hair: '#2b2b2b', hairStyle: 'short', skin: '#d7b08c' },
  mom:    { name: 'Mom',    shirt: '#8a3b3b', hair: '#1f1a17', hairStyle: 'bob',   skin: '#dcb593' },
  friend: { name: 'Friend', shirt: '#c23b22', hair: '#1c1c1c', hairStyle: 'short', skin: '#d2a77f' },
  ex:     { name: 'My ex',   shirt: '#a493b8', hair: '#2a211c', hairStyle: 'long',  skin: '#e0bc9a' },
  mentor: { name: 'Mentor', shirt: '#9fb8d0', hair: '#141414', hairStyle: 'short', skin: '#c99c74' },
  little: { name: 'My little', shirt: '#1f7f86', hair: '#171717', hairStyle: 'short', skin: '#d8ad85' },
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
    lines: [
      // DUMMY
      { who: 'dad', text: 'Nine hours in the car. I could eat a whole duck.' },
      { who: 'mom', text: 'Good thing somebody on Reddit found this place.' },
      { who: 'you', text: 'Try the noodles first.' },
      { bite: true },
      { who: 'mom', text: "...It's just like the place back home in Millbrae." },
      { who: 'dad', text: 'Same crunch. Same gravy.' },
      { who: 'dad', text: 'Now you know where to go when you miss home.' },
    ],
    card: {
      quote: 'comfort food could serve as a social surrogate',
      cite: 'Troisi & Gabriel, “Chicken Soup Really Is Good for the Soul”',
      note: 'It was the first thing I ate with my family after coming to San Diego.',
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
    lines: [
      // DUMMY
      { who: 'friend', text: 'Okay, I trust you. Order for me.' },
      { who: 'you', text: 'Pan-fried noodles. Non-negotiable.' },
      { bite: true },
      { who: 'friend', text: 'Wait, you watch F1 too?' },
      { who: 'you', text: "Since I was a kid. Who's your driver?" },
      { who: 'friend', text: "Don't laugh. ...Also these noodles are actually crazy." },
    ],
    card: {
      quote: 'these social difficulties were limited to interactions with others in the college environment',
      cite: 'English et al., 1',
      note: 'Homesickness wasn’t about missing people back home. It was about connecting with people here.',
    },
  },
  {
    id: 'ex',
    label: 'Visit 3 · Sept 2026',
    with: 'with my ex',
    short: 'SEPT 2026', withShort: 'my ex', when: 'SEPT 2026',
    trip: 'bus',
    mood: 'overcast',
    seats: ['ex'],
    dishes: ['noodles'],
    lines: [
      // DUMMY (except the funeral line, which is real in spirit)
      { who: 'ex', text: "You've been quiet all week." },
      { who: 'ex', text: "So when's the funeral?" },
      { who: 'you', text: 'Next weekend.' },
      { pause: 2600, dim: true },
      { who: 'ex', text: "Eat. You haven't touched your noodles." },
      { bite: true },
    ],
    card: {
      quote: 'home country food … was credited with alleviating stress and loneliness',
      cite: 'Brown et al., 7',
      note: 'A place to come back home to in times of stress, assignments, projects, work, and heartbreak.',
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
    lines: [
      // DUMMY
      { who: 'mentor', text: "My company's paying, so order whatever you want." },
      { who: 'you', text: 'Then we have to get the two-course duck.' },
      { bite: true },
      { who: 'mentor', text: 'So how’s dating at UCSD?' },
      { who: 'you', text: 'I was seeing someone for a while. We broke up a couple weeks ago.' },
      { who: 'mentor', text: 'Ah. Sorry, man.' },
      { who: 'mentor', text: 'Okay. Internships. Where are you applying?' },
    ],
    card: {
      quote: 'people of various backgrounds interact',
      cite: 'Wessendorf & Farrer 1, on “third places”',
      note: 'Different ethnicities, generations, stages in life. For me a home away from home; for him, a place he was welcomed in.',
      aside: {
        title: 'His San Diego, 2020',
        body: 'For my mentor, Vietnamese restaurants were close and plentiful, but COVID closed them. A “sense of belonging decreased significantly over time for racial-ethnic minority students” (Barringer et al. 1).',
      },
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
    lines: [
      // DUMMY (except the last line)
      { who: 'you', text: "Okay. First meal as your big. You're trying the noodles." },
      { who: 'little', text: "What's with the gravy on top?" },
      { who: 'you', text: 'Just trust me.' },
      { bite: true },
      { who: 'little', text: 'Damn, this is good.' },
    ],
    card: {
      quote: 'For other university students, I recommend they find the third place they feel at home at.',
      cite: 'from the essay',
      note: 'The title “home away from home” can also include a place where we welcome and invite others.',
    },
  },
];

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
