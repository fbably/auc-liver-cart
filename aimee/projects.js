// Everything a person would edit. Reel photos run top to bottom; "photo<before" means press and hold shows the older photo.
// The finger hints are added by app.js. Lines: [photo number it sits on (from 0), text].
const ELEMENTS = {
  water: { split: 1, name: 'Water', spot: [.38, .55], tint: [.05, .14, .20], back: 'Back to the water', projects: [
    { n: 'Kyla', at: [.300, .150, .200], c: 'v/cw0.jpg', r: '033<034 007 028 029 025<026 022<023', f: 'Ten rooms. One year from bare steel.', l: [[2, 'Every suite faces the river'], [4, 'The pillars became the design'], [5, 'And the ceiling tells a story']] },
    { n: 'Queen of Hansa', at: [.700, .328, .200], c: 'v/cw1.jpg', r: '036<037 041 042<043 045<046 048', f: 'Seventy rooms. Three months.', l: [[1, 'A desk sculpted from green marble'], [2, 'A room within a room'], [4, 'Then out, into the light']] },
    { n: 'Musk & Zahra', at: [.300, .513, .196], c: 'v/cw2.jpg', r: '051<053 054 057 066 064<052', p0: '054', f: 'Two ageing boats, restored.', l: [[2, "Olive tiles and turned wood"], [4, "Lighter, and still themselves"]] },
    { n: 'Tropical Pool', at: [.730, .663, .192], c: 'v/cw3.jpg', r: '146 147 148 149 150', f: 'Mosaic and greenery. A concept.', l: [[2, 'A bar under the palms'], [4, 'Shade, tile and planting']] },
    { n: 'Resort Terrace', at: [.285, .838, .192], c: 'v/cw4.jpg', r: '142 143 144 145', f: 'Shade, water and calm. A concept.', l: [[2, 'A garden of sculpture']] }] },
  earth: { split: 1, name: 'Earth', spot: [.18, .88], tint: [.17, .11, .07], back: 'Back to the earth', projects: [
    { n: 'Private Villa', box: [0.0877, 0.1011, 0.895, 0.2368], c: 'v/ce0.jpg', r: '118 114 116 115 117 119', p0: '114', f: 'Sculpted and earthy. A concept.', l: [[0, "Raw stone and a low fire"], [3, "Everything curves, nothing shouts"]] },
    { n: 'Contemporary Villa', box: [0.092, 0.2983, 0.8976, 0.4385], c: 'v/ce1.jpg', r: '137 136 138 139 140 141', p0: '136', f: 'Stone and timber welcome. A concept.', l: [[2, "An olive tree holds the garden"], [4, "Planted, not decorated"]] },
    { n: 'Garden Retreat', box: [0.112, 0.5601, 0.8941, 0.689], c: 'v/ce2.jpg', r: '156 155 157 158 159 160', f: 'Terracotta and palms. A concept.', l: [[2, 'Made for slow afternoons'], [4, 'Light, through terracotta']] },
    { n: 'NG Townhouse', box: [0.092, 0.7437, 0.8845, 0.8867], c: 'v/ce3.jpg', r: '075<074 073 076 077 078 079 080', p0: '073', f: 'A family home in walnut and brass.', l: [[0, "Built exactly as it was drawn", "Hold to see the drawing"], [5, "A wall of blue and white"]] }] },
  fire: { split: 1, zoom: [.86, .5, .30], name: 'Fire', spot: [.43, .765], tint: [.13, .04, .025], back: 'Back to the fire', projects: [
    { n: 'Family Villa', box: [0.211, 0.0875, 0.4375, 0.3445], c: 'v/cf0.jpg', r: '093 100 101 102 103 104', p0: '100', f: 'Heritage, turned up. A concept.', l: [[0, "Shell chandeliers over dinner"], [3, "Every wall has a memory"]] },
    { n: 'Townhouse Villa', box: [0.579, 0.208, 0.8014, 0.457], c: 'v/cf1.jpg', r: '127 128 129 130 131 133 135', f: 'Bold and playful. A concept.', l: [[1, 'A stair that performs'], [3, 'Then it lets you sleep'], [5, 'And takes the party outside']] },
    { n: 'Neo Classic', box: [0.211, 0.42, 0.4347, 0.67], c: 'v/cf2.jpg', r: '069 068 067 070 071 072', f: 'A city apartment in red velvet.', l: [[1, 'The whole city, framed'], [3, 'Old pieces, new company']] },
    { n: 'Standalone', box: [0.578, 0.518, 0.797, 0.746], c: 'v/cf3.jpg', r: '111 105 110 109<106 112 113', p0: '109', f: 'Bronze and shadow. A concept.', l: [[0, "One red doorway"], [2, "Dinner beside the glow"], [3, "", "Hold to see the empty stair"]] }] },
  air: { split: 1, name: 'Air', spot: [.72, .44], tint: [.42, .50, .56], back: 'Back to the air', projects: [
    { n: 'Modern Loft', box: [0.4319, 0.0281, 0.9319, 0.2], c: 'v/ca0.jpg', r: '081 082 083 084 085 086', f: 'A coastal home. Stone, timber, linen.', l: [[2, 'Room to breathe'], [4, 'Then the roof']] },
    { n: 'Rooftop Terrace', box: [0.1069, 0.2547, 0.5681, 0.4211], c: 'v/ca1.jpg', r: '151 152 153 154', f: 'Screened and shaded. A concept.', l: [[1, 'A living room with no ceiling']] },
    { n: 'Greece Duplex', box: [0.4083, 0.4602, 0.9264, 0.6352], c: 'v/ca2.jpg', r: '120 122 121 123 124 125 126', f: 'Soft forms and sage. A concept.', l: [[1, 'Nothing has a hard edge'], [4, 'Quiet enough to sleep in']] },
    { n: 'Boho Loft', box: [0.0681, 0.6656, 0.6042, 0.8313], c: 'v/ca3.jpg', r: '091 088 089 092 087', f: 'Timber, rope and sea light.', l: [[1, 'Handmade, all the way up'], [3, 'Lunch, with the horizon']] }] }
};
// opening lines: [from second, to second, text, style]. 'hush' and 'spark' are the two large centred lines.
const STORY = [[0, 3.8, 'Every room begins as space.'], [3.8, 7.4, 'Aimée listens first.', 'hush'], [7.4, 14.4, 'She creates second.', 'spark']];
