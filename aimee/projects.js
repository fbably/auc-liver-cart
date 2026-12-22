// Everything a person would edit. Reel photos run top to bottom; "photo<before" means press and hold shows the older photo.
// The finger hints are added by app.js. Lines: [photo number it sits on (from 0), text].
const ELEMENTS = {
  water: { name: 'Water', asp: 0.4669, free: [0.13, 0.65], left: 1, tint: [.05, .14, .20], back: 'Back to the room', projects: [
    { n: 'Kyla', at: [0.672, 0.201], box: [0.000, 0.089, 0.582, 0.281], r: '033<034 007 028 029 025<026 022<023', f: 'Ten rooms. One year from bare steel.', l: [[2, 'Every suite faces the river'], [4, 'The pillars became the design'], [5, 'And the ceiling tells a story']] },
    { n: 'Queen of Hansa', at: [0.099, 0.357], box: [0.486, 0.250, 1.000, 0.448], r: '036<037 041 042<043 045<046 048', f: 'Seventy rooms. Three months.', l: [[1, 'A desk sculpted from green marble'], [2, 'A room within a room'], [4, 'Then out, into the light']] },
    { n: 'Musk & Zahra', at: [0.634, 0.525], box: [0.000, 0.426, 0.629, 0.604], r: '051<053 054 057 066 064<052', p0: '054', f: 'Two ageing boats, restored.', l: [[2, "Olive tiles and turned wood"], [4, "Lighter, and still themselves"]] },
    { n: 'Tropical Pool', at: [0.070, 0.679], box: [0.379, 0.579, 1.000, 0.765], r: '146 147 148 149 150', f: 'Mosaic and greenery. A concept.', l: [[2, 'A bar under the palms'], [4, 'Shade, tile and planting']] },
    { n: 'Resort Terrace', at: [0.629, 0.852], box: [0.000, 0.754, 0.629, 0.940], r: '142 143 144 145', f: 'Shade, water and calm. A concept.', l: [[2, 'A garden of sculpture']] }] },
  earth: { name: 'Earth', asp: 0.4641, free: [0.13, 0.6], left: 1, tint: [.17, .11, .07], back: 'Back to the room', projects: [
    { n: 'Private Villa', at: [0.105, 0.229], box: [0.022, 0.094, 0.986, 0.266], r: '118 114 116 115 117 119', p0: '114', f: 'Sculpted and earthy. A concept.', l: [[0, "Raw stone and a low fire"], [3, "Everything curves, nothing shouts"]] },
    { n: 'Contemporary Villa', at: [0.117, 0.447], box: [0.034, 0.297, 0.968, 0.479], r: '137 136 138 139 140 141', p0: '136', f: 'Stone and timber welcome. A concept.', l: [[2, "An olive tree holds the garden"], [4, "Planted, not decorated"]] },
    { n: 'Garden Retreat', at: [0.089, 0.672], box: [0.024, 0.500, 0.980, 0.702], r: '156 155 157 158 159 160', f: 'Terracotta and palms. A concept.', l: [[2, 'Made for slow afternoons'], [4, 'Light, through terracotta']] },
    { n: 'NG Townhouse', at: [0.117, 0.898], box: [0.019, 0.742, 0.980, 0.927], r: '075<074 073 076 077 078 079 080', p0: '073', f: 'A family home in walnut and brass.', l: [[0, "Built exactly as it was drawn", "Hold to see the drawing"], [5, "A wall of blue and white"]] }] },
  fire: { name: 'Fire', asp: 0.4631, free: [0.17, 0.15], left: 0, tint: [.13, .04, .025], back: 'Back to the room', projects: [
    { n: 'Family Villa', at: [0.261, 0.375], box: [0.074, 0.034, 0.442, 0.354], r: '093 100 101 102 103 104', p0: '100', f: 'Heritage, turned up. A concept.', l: [[0, "Shell chandeliers over dinner"], [3, "Every wall has a memory"]] },
    { n: 'Townhouse Villa', at: [0.755, 0.463], box: [0.558, 0.143, 0.929, 0.445], r: '127 128 129 130 131 133 135', f: 'Bold and playful. A concept.', l: [[1, 'A stair that performs'], [3, 'Then it lets you sleep'], [5, 'And takes the party outside']] },
    { n: 'Neo Classic', at: [0.264, 0.749], box: [0.074, 0.417, 0.438, 0.728], r: '069 068 067 070 071 072', f: 'A city apartment in red velvet.', l: [[1, 'The whole city, framed'], [3, 'Old pieces, new company']] },
    { n: 'Standalone', at: [0.736, 0.811], box: [0.549, 0.504, 0.926, 0.792], r: '111 105 110 109<106 112 113', p0: '109', f: 'Bronze and shadow. A concept.', l: [[0, "One red doorway"], [2, "Dinner beside the glow"], [3, "", "Hold to see the empty stair"]] }] },
  air: { name: 'Air', asp: 0.4645, free: [.045, .5, 1.17], left: 0, tint: [.42, .50, .56], back: 'Back to the room', projects: [
    { n: 'Modern Loft', at: [0.697, 0.239], box: [0.315, 0.028, 1.000, 0.221], r: '081 082 083 084 085 086', f: 'A coastal home. Stone, timber, linen.', l: [[2, 'Room to breathe'], [4, 'Then the roof']] },
    { n: 'Rooftop Terrace', at: [0.311, 0.469], box: [0.000, 0.260, 0.675, 0.449], r: '151 152 153 154', f: 'Screened and shaded. A concept.', l: [[1, 'A living room with no ceiling']] },
    { n: 'Greece Duplex', at: [0.691, 0.701], box: [0.297, 0.489, 1.000, 0.684], r: '120 122 121 123 124 125 126', f: 'Soft forms and sage. A concept.', l: [[1, 'Nothing has a hard edge'], [4, 'Quiet enough to sleep in']] },
    { n: 'Boho Loft', at: [0.296, 0.940], box: [0.000, 0.720, 0.651, 0.921], r: '091 088 089 092 087', f: 'Timber, rope and sea light.', l: [[1, 'Handmade, all the way up'], [3, 'Lunch, with the horizon']] }] }
};
// at = where a title sits on its picture, box = the opening its photo shows through; free = how much of the picture's height can be cropped on short screens, and the share of that taken from the top
// the room: titles from the top, on its picture
const ROOM = [['air', .376], ['water', .479], ['earth', .582], ['fire', .685]];
// opening lines: [from second, to second, text]
const STORY = [[0, 4, 'Every room begins as space.'], [4, 7.4, 'Aimée listens first.'], [7.4, 13.6, 'She creates second.']];
