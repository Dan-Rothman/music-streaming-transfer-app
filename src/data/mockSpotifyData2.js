// Mock Spotify Data for Account 2 (Second Test Account)
// 100 songs total with different distribution than Account 1

const generateISRC = (index) => {
  const country = 'GB';
  const registrant = 'XYZ';
  const year = '24';
  const designation = String(index).padStart(5, '0');
  return `${country}${registrant}${year}${designation}`;
};

export const mockSpotifySongs2 = [
  // Songs 1-30: Liked only (not in playlists)
  {
    id: 'mock2-1',
    title: 'Electric Dreams',
    artist: 'Neon Pulse',
    album: 'Synthetic Reality',
    isrc: generateISRC(1),
    isLiked: true,
    inPlaylist: false,
    playlistNames: []
  },
  {
    id: 'mock2-2',
    title: 'Sunset Boulevard',
    artist: 'California Dreams',
    album: 'West Coast Nights',
    isrc: generateISRC(2),
    isLiked: true,
    inPlaylist: false,
    playlistNames: []
  },
  {
    id: 'mock2-3',
    title: 'Midnight Runner',
    artist: 'Speed Demons',
    album: 'Fast Lane',
    isrc: generateISRC(3),
    isLiked: true,
    inPlaylist: false,
    playlistNames: []
  },
  {
    id: 'mock2-4',
    title: 'Tokyo Nights',
    artist: 'Urban Drift',
    album: 'City Lights',
    isrc: generateISRC(4),
    isLiked: true,
    inPlaylist: false,
    playlistNames: []
  },
  {
    id: 'mock2-5',
    title: 'Crystal Sky',
    artist: 'Aurora Waves',
    album: 'Northern Dreams',
    isrc: generateISRC(5),
    isLiked: true,
    inPlaylist: false,
    playlistNames: []
  },
  {
    id: 'mock2-6',
    title: 'Desert Storm',
    artist: 'Sand Riders',
    album: 'Wasteland Chronicles',
    isrc: generateISRC(6),
    isLiked: true,
    inPlaylist: false,
    playlistNames: []
  },
  {
    id: 'mock2-7',
    title: 'Ocean Deep',
    artist: 'Blue Horizon',
    album: 'Aquatic Symphony',
    isrc: generateISRC(7),
    isLiked: true,
    inPlaylist: false,
    playlistNames: []
  },
  {
    id: 'mock2-8',
    title: 'Mountain High',
    artist: 'Peak Climbers',
    album: 'Summit Dreams',
    isrc: generateISRC(8),
    isLiked: true,
    inPlaylist: false,
    playlistNames: []
  },
  {
    id: 'mock2-9',
    title: 'Neon Paradise',
    artist: 'Retro Future',
    album: '80s Revival',
    isrc: generateISRC(9),
    isLiked: true,
    inPlaylist: false,
    playlistNames: []
  },
  {
    id: 'mock2-10',
    title: 'Starlight Express',
    artist: 'Galaxy Cruisers',
    album: 'Space Voyage',
    isrc: generateISRC(10),
    isLiked: true,
    inPlaylist: false,
    playlistNames: []
  },
  {
    id: 'mock2-11',
    title: 'Thunder Road',
    artist: 'Storm Chasers',
    album: 'Weather Patterns',
    isrc: generateISRC(11),
    isLiked: true,
    inPlaylist: false,
    playlistNames: []
  },
  {
    id: 'mock2-12',
    title: 'Silver Lining',
    artist: 'Hope Eternal',
    album: 'Bright Side',
    isrc: generateISRC(12),
    isLiked: true,
    inPlaylist: false,
    playlistNames: []
  },
  {
    id: 'mock2-13',
    title: 'Golden Hour',
    artist: 'Sunset Crew',
    album: 'Magic Moments',
    isrc: generateISRC(13),
    isLiked: true,
    inPlaylist: false,
    playlistNames: []
  },
  {
    id: 'mock2-14',
    title: 'Velvet Touch',
    artist: 'Smooth Operators',
    album: 'Silk and Soul',
    isrc: generateISRC(14),
    isLiked: true,
    inPlaylist: false,
    playlistNames: []
  },
  {
    id: 'mock2-15',
    title: 'Diamond Sky',
    artist: 'Crystal Clear',
    album: 'Precious Moments',
    isrc: generateISRC(15),
    isLiked: true,
    inPlaylist: false,
    playlistNames: []
  },
  {
    id: 'mock2-16',
    title: 'Emerald City',
    artist: 'Green Dreams',
    album: 'Wizard Tales',
    isrc: generateISRC(16),
    isLiked: true,
    inPlaylist: false,
    playlistNames: []
  },
  {
    id: 'mock2-17',
    title: 'Ruby Red',
    artist: 'Crimson Wave',
    album: 'Blood Moon',
    isrc: generateISRC(17),
    isLiked: true,
    inPlaylist: false,
    playlistNames: []
  },
  {
    id: 'mock2-18',
    title: 'Sapphire Blues',
    artist: 'Deep Blue Sea',
    album: 'Ocean Gems',
    isrc: generateISRC(18),
    isLiked: true,
    inPlaylist: false,
    playlistNames: []
  },
  {
    id: 'mock2-19',
    title: 'Amber Glow',
    artist: 'Warm Nights',
    album: 'Sunset Collection',
    isrc: generateISRC(19),
    isLiked: true,
    inPlaylist: false,
    playlistNames: []
  },
  {
    id: 'mock2-20',
    title: 'Pearl White',
    artist: 'Pure Essence',
    album: 'Clean Slate',
    isrc: generateISRC(20),
    isLiked: true,
    inPlaylist: false,
    playlistNames: []
  },
  {
    id: 'mock2-21',
    title: 'Onyx Black',
    artist: 'Dark Matter',
    album: 'Void Chronicles',
    isrc: generateISRC(21),
    isLiked: true,
    inPlaylist: false,
    playlistNames: []
  },
  {
    id: 'mock2-22',
    title: 'Ivory Tower',
    artist: 'High Rise',
    album: 'Skyline Views',
    isrc: generateISRC(22),
    isLiked: true,
    inPlaylist: false,
    playlistNames: []
  },
  {
    id: 'mock2-23',
    title: 'Coral Reef',
    artist: 'Underwater Dreams',
    album: 'Marine Life',
    isrc: generateISRC(23),
    isLiked: true,
    inPlaylist: false,
    playlistNames: []
  },
  {
    id: 'mock2-24',
    title: 'Turquoise Waters',
    artist: 'Caribbean Breeze',
    album: 'Island Escape',
    isrc: generateISRC(24),
    isLiked: true,
    inPlaylist: false,
    playlistNames: []
  },
  {
    id: 'mock2-25',
    title: 'Violet Dreams',
    artist: 'Purple Haze Collective',
    album: 'Psychedelic Journey',
    isrc: generateISRC(25),
    isLiked: true,
    inPlaylist: false,
    playlistNames: []
  },
  {
    id: 'mock2-26',
    title: 'Indigo Night',
    artist: 'Deep Purple',
    album: 'Midnight Shades',
    isrc: generateISRC(26),
    isLiked: true,
    inPlaylist: false,
    playlistNames: []
  },
  {
    id: 'mock2-27',
    title: 'Magenta Sunrise',
    artist: 'Dawn Patrol',
    album: 'Morning Colors',
    isrc: generateISRC(27),
    isLiked: true,
    inPlaylist: false,
    playlistNames: []
  },
  {
    id: 'mock2-28',
    title: 'Cyan Sky',
    artist: 'Blue Horizon',
    album: 'Cloudless Day',
    isrc: generateISRC(28),
    isLiked: true,
    inPlaylist: false,
    playlistNames: []
  },
  {
    id: 'mock2-29',
    title: 'Chartreuse Garden',
    artist: 'Green Thumb',
    album: 'Botanical Dreams',
    isrc: generateISRC(29),
    isLiked: true,
    inPlaylist: false,
    playlistNames: []
  },
  {
    id: 'mock2-30',
    title: 'Maroon Nights',
    artist: 'Deep Red',
    album: 'Burgundy Collection',
    isrc: generateISRC(30),
    isLiked: true,
    inPlaylist: false,
    playlistNames: []
  },

  // Songs 31-55: Liked AND in playlists (25 songs)
  {
    id: 'mock2-31',
    title: 'Summer Vibes',
    artist: 'Beach Boys Collective',
    album: 'Coastal Sounds',
    isrc: generateISRC(31),
    isLiked: true,
    inPlaylist: true,
    playlistNames: ['Party Mix', 'Road Trip']
  },
  {
    id: 'mock2-32',
    title: 'Winter Wonderland',
    artist: 'Snow Patrol',
    album: 'Frozen Moments',
    isrc: generateISRC(32),
    isLiked: true,
    inPlaylist: true,
    playlistNames: ['Chill Zone']
  },
  {
    id: 'mock2-33',
    title: 'Spring Awakening',
    artist: 'Bloom Collective',
    album: 'Renewal',
    isrc: generateISRC(33),
    isLiked: true,
    inPlaylist: true,
    playlistNames: ['Morning Motivation', 'Happy Tunes']
  },
  {
    id: 'mock2-34',
    title: 'Autumn Leaves',
    artist: 'Fall Breeze',
    album: 'Changing Seasons',
    isrc: generateISRC(34),
    isLiked: true,
    inPlaylist: true,
    playlistNames: ['Chill Zone']
  },
  {
    id: 'mock2-35',
    title: 'Midnight Oil',
    artist: 'Late Night Workers',
    album: 'Burning Bright',
    isrc: generateISRC(35),
    isLiked: true,
    inPlaylist: true,
    playlistNames: ['Focus Flow']
  },
  {
    id: 'mock2-36',
    title: 'Dawn Break',
    artist: 'Early Risers',
    album: 'First Light',
    isrc: generateISRC(36),
    isLiked: true,
    inPlaylist: true,
    playlistNames: ['Morning Motivation']
  },
  {
    id: 'mock2-37',
    title: 'Noon Heat',
    artist: 'Midday Sun',
    album: 'High Intensity',
    isrc: generateISRC(37),
    isLiked: true,
    inPlaylist: true,
    playlistNames: ['Gym Pump', 'Energy Boost']
  },
  {
    id: 'mock2-38',
    title: 'Twilight Zone',
    artist: 'Dusk Collective',
    album: 'Between Light',
    isrc: generateISRC(38),
    isLiked: true,
    inPlaylist: true,
    playlistNames: ['Chill Zone', 'Road Trip']
  },
  {
    id: 'mock2-39',
    title: 'Cosmic Dance',
    artist: 'Space Groove',
    album: 'Orbital Beats',
    isrc: generateISRC(39),
    isLiked: true,
    inPlaylist: true,
    playlistNames: ['Party Mix']
  },
  {
    id: 'mock2-40',
    title: 'Urban Jungle',
    artist: 'City Wildlife',
    album: 'Concrete Forest',
    isrc: generateISRC(40),
    isLiked: true,
    inPlaylist: true,
    playlistNames: ['Gym Pump']
  },
  {
    id: 'mock2-41',
    title: 'Desert Mirage',
    artist: 'Heat Wave',
    album: 'Illusions',
    isrc: generateISRC(41),
    isLiked: true,
    inPlaylist: true,
    playlistNames: ['Chill Zone']
  },
  {
    id: 'mock2-42',
    title: 'Arctic Blast',
    artist: 'Cold Front',
    album: 'Frozen Tundra',
    isrc: generateISRC(42),
    isLiked: true,
    inPlaylist: true,
    playlistNames: ['Focus Flow']
  },
  {
    id: 'mock2-43',
    title: 'Tropical Storm',
    artist: 'Hurricane Force',
    album: 'Eye of the Storm',
    isrc: generateISRC(43),
    isLiked: true,
    inPlaylist: true,
    playlistNames: ['Energy Boost', 'Gym Pump']
  },
  {
    id: 'mock2-44',
    title: 'Mountain Echo',
    artist: 'Valley Voices',
    album: 'Natural Reverb',
    isrc: generateISRC(44),
    isLiked: true,
    inPlaylist: true,
    playlistNames: ['Chill Zone']
  },
  {
    id: 'mock2-45',
    title: 'River Flow',
    artist: 'Current Affairs',
    album: 'Downstream',
    isrc: generateISRC(45),
    isLiked: true,
    inPlaylist: true,
    playlistNames: ['Focus Flow', 'Road Trip']
  },
  {
    id: 'mock2-46',
    title: 'Forest Path',
    artist: 'Woodland Wanderers',
    album: 'Trail Mix',
    isrc: generateISRC(46),
    isLiked: true,
    inPlaylist: true,
    playlistNames: ['Morning Motivation']
  },
  {
    id: 'mock2-47',
    title: 'City Pulse',
    artist: 'Metro Beat',
    album: 'Urban Rhythm',
    isrc: generateISRC(47),
    isLiked: true,
    inPlaylist: true,
    playlistNames: ['Party Mix', 'Energy Boost']
  },
  {
    id: 'mock2-48',
    title: 'Stargazer',
    artist: 'Cosmic Watchers',
    album: 'Night Sky',
    isrc: generateISRC(48),
    isLiked: true,
    inPlaylist: true,
    playlistNames: ['Chill Zone']
  },
  {
    id: 'mock2-49',
    title: 'Moonlight Serenade',
    artist: 'Lunar Ensemble',
    album: 'Night Songs',
    isrc: generateISRC(49),
    isLiked: true,
    inPlaylist: true,
    playlistNames: ['Road Trip']
  },
  {
    id: 'mock2-50',
    title: 'Solar Flare',
    artist: 'Sun Storm',
    album: 'Stellar Activity',
    isrc: generateISRC(50),
    isLiked: true,
    inPlaylist: true,
    playlistNames: ['Energy Boost']
  },
  {
    id: 'mock2-51',
    title: 'Electric Avenue',
    artist: 'Power Grid',
    album: 'High Voltage',
    isrc: generateISRC(51),
    isLiked: true,
    inPlaylist: true,
    playlistNames: ['Gym Pump', 'Party Mix']
  },
  {
    id: 'mock2-52',
    title: 'Acoustic Soul',
    artist: 'Unplugged Collective',
    album: 'Raw Sessions',
    isrc: generateISRC(52),
    isLiked: true,
    inPlaylist: true,
    playlistNames: ['Happy Tunes']
  },
  {
    id: 'mock2-53',
    title: 'Digital Love',
    artist: 'Binary Hearts',
    album: 'Code Romance',
    isrc: generateISRC(53),
    isLiked: true,
    inPlaylist: true,
    playlistNames: ['Focus Flow']
  },
  {
    id: 'mock2-54',
    title: 'Analog Dreams',
    artist: 'Vintage Sound',
    album: 'Retro Visions',
    isrc: generateISRC(54),
    isLiked: true,
    inPlaylist: true,
    playlistNames: ['Chill Zone', 'Happy Tunes']
  },
  {
    id: 'mock2-55',
    title: 'Future Shock',
    artist: 'Tomorrow Today',
    album: 'Time Traveler',
    isrc: generateISRC(55),
    isLiked: true,
    inPlaylist: true,
    playlistNames: ['Party Mix']
  },

  // Songs 56-80: In playlists but NOT liked (25 songs)
  {
    id: 'mock2-56',
    title: 'Morning Coffee',
    artist: 'Brew Crew',
    album: 'Caffeine Dreams',
    isrc: generateISRC(56),
    isLiked: false,
    inPlaylist: true,
    playlistNames: ['Morning Motivation']
  },
  {
    id: 'mock2-57',
    title: 'Afternoon Tea',
    artist: 'Earl Grey Ensemble',
    album: 'Teatime',
    isrc: generateISRC(57),
    isLiked: false,
    inPlaylist: true,
    playlistNames: ['Chill Zone']
  },
  {
    id: 'mock2-58',
    title: 'Evening Wine',
    artist: 'Vintage Collection',
    album: 'Fine Dining',
    isrc: generateISRC(58),
    isLiked: false,
    inPlaylist: true,
    playlistNames: ['Road Trip']
  },
  {
    id: 'mock2-59',
    title: 'Night Cap',
    artist: 'Last Call',
    album: 'Closing Time',
    isrc: generateISRC(59),
    isLiked: false,
    inPlaylist: true,
    playlistNames: ['Chill Zone']
  },
  {
    id: 'mock2-60',
    title: 'Breakfast Beat',
    artist: 'Morning Meal',
    album: 'First Bite',
    isrc: generateISRC(60),
    isLiked: false,
    inPlaylist: true,
    playlistNames: ['Morning Motivation', 'Happy Tunes']
  },
  {
    id: 'mock2-61',
    title: 'Lunch Break',
    artist: 'Midday Pause',
    album: 'Noon Rest',
    isrc: generateISRC(61),
    isLiked: false,
    inPlaylist: true,
    playlistNames: ['Focus Flow']
  },
  {
    id: 'mock2-62',
    title: 'Dinner Date',
    artist: 'Romantic Evening',
    album: 'Candlelight',
    isrc: generateISRC(62),
    isLiked: false,
    inPlaylist: true,
    playlistNames: ['Chill Zone']
  },
  {
    id: 'mock2-63',
    title: 'Midnight Snack',
    artist: 'Late Night Munchies',
    album: 'After Hours',
    isrc: generateISRC(63),
    isLiked: false,
    inPlaylist: true,
    playlistNames: ['Road Trip']
  },
  {
    id: 'mock2-64',
    title: 'Power Nap',
    artist: 'Quick Rest',
    album: 'Energy Recovery',
    isrc: generateISRC(64),
    isLiked: false,
    inPlaylist: true,
    playlistNames: ['Focus Flow']
  },
  {
    id: 'mock2-65',
    title: 'Marathon Run',
    artist: 'Distance Runners',
    album: 'Long Haul',
    isrc: generateISRC(65),
    isLiked: false,
    inPlaylist: true,
    playlistNames: ['Gym Pump', 'Energy Boost']
  },
  {
    id: 'mock2-66',
    title: 'Sprint Finish',
    artist: 'Speed Demons',
    album: 'Final Stretch',
    isrc: generateISRC(66),
    isLiked: false,
    inPlaylist: true,
    playlistNames: ['Gym Pump']
  },
  {
    id: 'mock2-67',
    title: 'Yoga Flow',
    artist: 'Zen Masters',
    album: 'Inner Peace',
    isrc: generateISRC(67),
    isLiked: false,
    inPlaylist: true,
    playlistNames: ['Chill Zone', 'Morning Motivation']
  },
  {
    id: 'mock2-68',
    title: 'Meditation Mode',
    artist: 'Mindful Moments',
    album: 'Present Awareness',
    isrc: generateISRC(68),
    isLiked: false,
    inPlaylist: true,
    playlistNames: ['Focus Flow']
  },
  {
    id: 'mock2-69',
    title: 'Dance Floor',
    artist: 'Club Hoppers',
    album: 'Night Life',
    isrc: generateISRC(69),
    isLiked: false,
    inPlaylist: true,
    playlistNames: ['Party Mix']
  },
  {
    id: 'mock2-70',
    title: 'Road Warrior',
    artist: 'Highway Heroes',
    album: 'Long Drive',
    isrc: generateISRC(70),
    isLiked: false,
    inPlaylist: true,
    playlistNames: ['Road Trip', 'Energy Boost']
  },
  {
    id: 'mock2-71',
    title: 'Study Session',
    artist: 'Exam Prep',
    album: 'Focus Mode',
    isrc: generateISRC(71),
    isLiked: false,
    inPlaylist: true,
    playlistNames: ['Focus Flow']
  },
  {
    id: 'mock2-72',
    title: 'Work Mode',
    artist: 'Productivity Plus',
    album: 'Get It Done',
    isrc: generateISRC(72),
    isLiked: false,
    inPlaylist: true,
    playlistNames: ['Focus Flow']
  },
  {
    id: 'mock2-73',
    title: 'Play Time',
    artist: 'Fun Seekers',
    album: 'Good Times',
    isrc: generateISRC(73),
    isLiked: false,
    inPlaylist: true,
    playlistNames: ['Party Mix', 'Happy Tunes']
  },
  {
    id: 'mock2-74',
    title: 'Chill Out',
    artist: 'Relaxation Station',
    album: 'Take It Easy',
    isrc: generateISRC(74),
    isLiked: false,
    inPlaylist: true,
    playlistNames: ['Chill Zone']
  },
  {
    id: 'mock2-75',
    title: 'Pump It Up',
    artist: 'Energy Boost',
    album: 'Maximum Power',
    isrc: generateISRC(75),
    isLiked: false,
    inPlaylist: true,
    playlistNames: ['Gym Pump', 'Energy Boost']
  },
  {
    id: 'mock2-76',
    title: 'Calm Down',
    artist: 'Peace Keepers',
    album: 'Tranquility',
    isrc: generateISRC(76),
    isLiked: false,
    inPlaylist: true,
    playlistNames: ['Chill Zone']
  },
  {
    id: 'mock2-77',
    title: 'Rise Up',
    artist: 'Motivation Squad',
    album: 'Daily Inspiration',
    isrc: generateISRC(77),
    isLiked: false,
    inPlaylist: true,
    playlistNames: ['Morning Motivation']
  },
  {
    id: 'mock2-78',
    title: 'Wind Down',
    artist: 'Evening Calm',
    album: 'Bedtime Stories',
    isrc: generateISRC(78),
    isLiked: false,
    inPlaylist: true,
    playlistNames: ['Chill Zone']
  },
  {
    id: 'mock2-79',
    title: 'Gear Up',
    artist: 'Pre-Game',
    album: 'Ready Set Go',
    isrc: generateISRC(79),
    isLiked: false,
    inPlaylist: true,
    playlistNames: ['Gym Pump']
  },
  {
    id: 'mock2-80',
    title: 'Cool Down',
    artist: 'Post-Workout',
    album: 'Recovery Mode',
    isrc: generateISRC(80),
    isLiked: false,
    inPlaylist: true,
    playlistNames: ['Chill Zone', 'Focus Flow']
  },

  // Songs 81-100: Neither liked nor in playlists (20 songs)
  {
    id: 'mock2-81',
    title: 'Background Noise',
    artist: 'Ambient Sounds',
    album: 'White Noise',
    isrc: generateISRC(81),
    isLiked: false,
    inPlaylist: false,
    playlistNames: []
  },
  {
    id: 'mock2-82',
    title: 'Elevator Music',
    artist: 'Muzak Masters',
    album: 'Going Up',
    isrc: generateISRC(82),
    isLiked: false,
    inPlaylist: false,
    playlistNames: []
  },
  {
    id: 'mock2-83',
    title: 'Hold Please',
    artist: 'Customer Service',
    album: 'Waiting Game',
    isrc: generateISRC(83),
    isLiked: false,
    inPlaylist: false,
    playlistNames: []
  },
  {
    id: 'mock2-84',
    title: 'Generic Track',
    artist: 'No Name Band',
    album: 'Untitled',
    isrc: generateISRC(84),
    isLiked: false,
    inPlaylist: false,
    playlistNames: []
  },
  {
    id: 'mock2-85',
    title: 'Filler Song',
    artist: 'Space Taker',
    album: 'Album Complete',
    isrc: generateISRC(85),
    isLiked: false,
    inPlaylist: false,
    playlistNames: []
  },
  {
    id: 'mock2-86',
    title: 'Random Track',
    artist: 'Whoever',
    album: 'Whatever',
    isrc: generateISRC(86),
    isLiked: false,
    inPlaylist: false,
    playlistNames: []
  },
  {
    id: 'mock2-87',
    title: 'Placeholder',
    artist: 'TBD Artist',
    album: 'Coming Soon',
    isrc: generateISRC(87),
    isLiked: false,
    inPlaylist: false,
    playlistNames: []
  },
  {
    id: 'mock2-88',
    title: 'Temporary Song',
    artist: 'For Now',
    album: 'Until Later',
    isrc: generateISRC(88),
    isLiked: false,
    inPlaylist: false,
    playlistNames: []
  },
  {
    id: 'mock2-89',
    title: 'Skip This',
    artist: 'Next Please',
    album: 'Not Interested',
    isrc: generateISRC(89),
    isLiked: false,
    inPlaylist: false,
    playlistNames: []
  },
  {
    id: 'mock2-90',
    title: 'Pass Over',
    artist: 'Bypass Band',
    album: 'Go Around',
    isrc: generateISRC(90),
    isLiked: false,
    inPlaylist: false,
    playlistNames: []
  },
  {
    id: 'mock2-91',
    title: 'Ignore Me',
    artist: 'Invisible Artist',
    album: 'Hidden Album',
    isrc: generateISRC(91),
    isLiked: false,
    inPlaylist: false,
    playlistNames: []
  },
  {
    id: 'mock2-92',
    title: 'Forgotten Tune',
    artist: 'Lost Memories',
    album: 'Where Am I',
    isrc: generateISRC(92),
    isLiked: false,
    inPlaylist: false,
    playlistNames: []
  },
  {
    id: 'mock2-93',
    title: 'Unused Track',
    artist: 'Never Played',
    album: 'Zero Streams',
    isrc: generateISRC(93),
    isLiked: false,
    inPlaylist: false,
    playlistNames: []
  },
  {
    id: 'mock2-94',
    title: 'Neglected Song',
    artist: 'No Attention',
    album: 'Overlooked',
    isrc: generateISRC(94),
    isLiked: false,
    inPlaylist: false,
    playlistNames: []
  },
  {
    id: 'mock2-95',
    title: 'Abandoned Beat',
    artist: 'Left Behind',
    album: 'Forgotten Works',
    isrc: generateISRC(95),
    isLiked: false,
    inPlaylist: false,
    playlistNames: []
  },
  {
    id: 'mock2-96',
    title: 'Discarded Melody',
    artist: 'Trash Bin',
    album: 'Deleted',
    isrc: generateISRC(96),
    isLiked: false,
    inPlaylist: false,
    playlistNames: []
  },
  {
    id: 'mock2-97',
    title: 'Rejected Rhythm',
    artist: 'Not Good Enough',
    album: 'Failed Audition',
    isrc: generateISRC(97),
    isLiked: false,
    inPlaylist: false,
    playlistNames: []
  },
  {
    id: 'mock2-98',
    title: 'Dismissed Track',
    artist: 'No Thanks',
    album: 'Hard Pass',
    isrc: generateISRC(98),
    isLiked: false,
    inPlaylist: false,
    playlistNames: []
  },
  {
    id: 'mock2-99',
    title: 'Avoided Song',
    artist: 'Stay Away',
    album: 'Do Not Play',
    isrc: generateISRC(99),
    isLiked: false,
    inPlaylist: false,
    playlistNames: []
  },
  {
    id: 'mock2-100',
    title: 'Final Filler',
    artist: 'Last Entry',
    album: 'Album Complete',
    isrc: generateISRC(100),
    isLiked: false,
    inPlaylist: false,
    playlistNames: []
  }
];

// Mock playlists for Account 2
export const mockSpotifyPlaylists2 = [
  { id: 'pl2-1', name: 'Chill Zone' },
  { id: 'pl2-2', name: 'Gym Pump' },
  { id: 'pl2-3', name: 'Focus Flow' },
  { id: 'pl2-4', name: 'Road Trip' },
  { id: 'pl2-5', name: 'Party Mix' },
  { id: 'pl2-6', name: 'Morning Motivation' },
  { id: 'pl2-7', name: 'Energy Boost' },
  { id: 'pl2-8', name: 'Happy Tunes' }
];

// Test credentials for Account 2
export const MOCK_SPOTIFY_CREDENTIALS_2 = {
  clientId: 'spottestid2',
  clientSecret: 'spottestsecret2'
};
