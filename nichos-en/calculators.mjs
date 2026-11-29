import { TAX_GROUP, TAX_CALCS } from "./tax-calcs.mjs";
// Each calculator: inputs (imperial-first, how US DIYers measure), a compute() body run in the browser,
// and original explanatory content. compute receives v (input values) and returns [{label, value, main?}].
export const GROUPS = [
  TAX_GROUP,
  ["concrete", "Concrete, gravel & landscaping"],
  ["walls", "Walls, floors & paint"],
  ["water", "Pools & aquariums"],
  ["wood", "Decks, roofs & building"],
  ["craft", "Resin, candles & crafts"],
  ["energy", "Energy, cars & money"]
];

export const CALCS = [
  {
    slug: "concrete-slab-calculator", short: "Cubic yards and premix bags for slabs and patios", group: "concrete",
    name: "Concrete slab calculator",
    title: "Concrete Slab Calculator: Cubic Yards and 60/80 lb Bags",
    desc: "Work out how much concrete a slab, patio or footing needs in cubic yards, plus how many 60 lb or 80 lb premix bags to buy, with a waste allowance.",
    inputs: [
      { id: "l", label: "Length", unit: "ft", value: 10, step: 0.5 },
      { id: "w", label: "Width", unit: "ft", value: 10, step: 0.5 },
      { id: "d", label: "Thickness", unit: "in", value: 4, step: 0.5 },
      { id: "waste", label: "Extra for waste and uneven ground", unit: "%", value: 10, step: 1 }
    ],
    compute: `const cf=v.l*v.w*(v.d/12)*(1+v.waste/100);const cy=cf/27;
      return [{label:"Concrete needed",value:fmt(cy,2)+" yd³",main:true},{label:"Cubic feet",value:fmt(cf,1)+" ft³"},
      {label:"80 lb bags (0.60 ft³ each)",value:ceil(cf/0.6)},{label:"60 lb bags (0.45 ft³ each)",value:ceil(cf/0.45)},{label:"Cubic meters",value:fmt(cy*0.764555,2)+" m³"}];`,
    body: [
      "Concrete is sold by the cubic yard when it comes off a truck and by the bag when you mix it yourself. Both start from the same number: the volume of the slab. Multiply length by width by thickness, keeping everything in feet, and divide the cubic feet by 27 to get cubic yards.",
      "Thickness is where most estimates go wrong. A 4 inch patio is 0.333 ft thick, not 0.4. A driveway that will carry a car is usually 5 to 6 inches, and a shed base or walkway is 4 inches. Measure the depth of your forms at a few points, because dug ground is rarely flat, and use the deepest reading.",
      "Add 5 to 10 percent for spillage, form bulging and the uneven subgrade. Running short in the middle of a pour leaves a cold joint that can crack, so rounding up is cheaper than a second delivery. Ready-mix companies usually have a minimum order around one yard; below about one yard, bags are often the better deal."
    ],
    faqs: [
      ["How many 80 lb bags make a cubic yard?", "About 45. One 80 lb bag of premix yields roughly 0.60 cubic feet, and a cubic yard is 27 cubic feet."],
      ["How thick should a concrete slab be?", "4 inches for patios, walkways and shed floors, 5 to 6 inches for driveways and garage floors, and thicker with rebar for heavy equipment."],
      ["Should I order extra concrete?", "Yes. Plan for 5 to 10 percent more than the exact volume to cover spills, uneven ground and forms that flex under the weight."]
    ]
  },
  {
    slug: "gravel-calculator", short: "Tons of stone for driveways, paths and bases", group: "concrete",
    name: "Gravel calculator",
    title: "Gravel Calculator: Tons and Cubic Yards for Driveways and Paths",
    desc: "Estimate how many tons and cubic yards of gravel or crushed stone you need for a driveway, path or base layer, from length, width and depth.",
    inputs: [
      { id: "l", label: "Length", unit: "ft", value: 50, step: 1 },
      { id: "w", label: "Width", unit: "ft", value: 10, step: 0.5 },
      { id: "d", label: "Depth", unit: "in", value: 4, step: 0.5 },
      { id: "dens", label: "Density (crushed stone ≈ 1.4)", unit: "tons/yd³", value: 1.4, step: 0.05 }
    ],
    compute: `const cy=v.l*v.w*(v.d/12)/27;const t=cy*v.dens;
      return [{label:"Gravel needed",value:fmt(t,2)+" tons",main:true},{label:"Cubic yards",value:fmt(cy,2)+" yd³"},{label:"Pounds",value:fmt(t*2000,0)+" lb"},{label:"Metric tonnes",value:fmt(t*0.907185,2)+" t"}];`,
    body: [
      "Quarries sell gravel by weight, but you measure your project by area and depth. This calculator turns the volume into tons using the density of the stone, which is about 1.4 tons per cubic yard for crushed stone and pea gravel. River rock and larger stone can run up to 1.5.",
      "For a new gravel driveway, plan on three layers: about 4 inches of large base stone, 4 inches of medium stone and 2 inches of surface gravel. Calculate each layer separately, because they are often different products at different prices. Paths and patios usually need 2 to 3 inches over compacted soil and landscape fabric.",
      "Compaction makes gravel settle by roughly 10 to 15 percent, so if the depth you entered is the finished depth, order a little extra. Ask the supplier how they measure a load, since some sell by the loose cubic yard and others by the ton."
    ],
    faqs: [
      ["How much does a cubic yard of gravel weigh?", "Roughly 2,400 to 3,000 lb (1.2 to 1.5 tons), depending on the stone size and how damp it is."],
      ["How deep should gravel be for a driveway?", "Around 8 to 12 inches in total across base, middle and top layers, with 2 to 3 inches of finishing gravel on top."],
      ["How much area does a ton of gravel cover?", "At 1.4 tons per cubic yard, one ton covers about 115 square feet at 2 inches deep and about 58 square feet at 4 inches."]
    ]
  },
  {
    slug: "mulch-calculator", short: "Cubic yards and bags for garden beds", group: "concrete",
    name: "Mulch calculator",
    title: "Mulch Calculator: Cubic Yards and 2 cu ft Bags for Garden Beds",
    desc: "Find out how much mulch you need for a garden bed in cubic yards and in 2 or 3 cubic foot bags, based on bed area and depth.",
    inputs: [
      { id: "a", label: "Bed area", unit: "ft²", value: 200, step: 5 },
      { id: "d", label: "Mulch depth", unit: "in", value: 3, step: 0.5 }
    ],
    compute: `const cf=v.a*v.d/12;const cy=cf/27;
      return [{label:"Mulch needed",value:fmt(cy,2)+" yd³",main:true},{label:"2 ft³ bags",value:ceil(cf/2)},{label:"3 ft³ bags",value:ceil(cf/3)},{label:"Cubic feet",value:fmt(cf,1)+" ft³"}];`,
    body: [
      "Mulch is sold loose by the cubic yard or in bags measured in cubic feet, usually 2 or 3 cubic feet. Measure the bed area, choose a depth and the calculator converts it to both. For an odd-shaped bed, split it into rectangles and circles, add up the areas, then enter the total.",
      "Two to three inches is the sweet spot for most beds: enough to block weeds and hold moisture, not so much that it smothers roots. Refreshing an existing layer usually needs only an inch. Keep mulch a few inches away from tree trunks and plant stems so the bark can breathe.",
      "One cubic yard covers about 108 square feet at 3 inches deep. If you need more than about 3 yards, bulk delivery is usually cheaper than bags, and a lot less plastic to carry."
    ],
    faqs: [
      ["How many bags of mulch are in a yard?", "13.5 bags of 2 cubic feet, or 9 bags of 3 cubic feet."],
      ["How deep should mulch be?", "2 to 3 inches for most garden beds, 3 to 4 inches around trees (kept off the trunk), and about 1 inch to top up last year's layer."],
      ["How much does one yard of mulch cover?", "About 324 ft² at 1 inch, 162 ft² at 2 inches and 108 ft² at 3 inches."]
    ]
  },
  {
    slug: "paint-calculator", short: "Gallons for a room, minus doors and windows", group: "walls",
    name: "Paint calculator",
    title: "Paint Calculator: How Many Gallons for a Room",
    desc: "Calculate how many gallons of paint you need for a room from wall size, doors, windows and number of coats, with quart rounding for small jobs.",
    inputs: [
      { id: "p", label: "Room perimeter (total wall length)", unit: "ft", value: 48, step: 1 },
      { id: "h", label: "Wall height", unit: "ft", value: 8, step: 0.5 },
      { id: "doors", label: "Doors", unit: "count", value: 1, step: 1 },
      { id: "win", label: "Windows", unit: "count", value: 2, step: 1 },
      { id: "coats", label: "Coats", unit: "count", value: 2, step: 1 },
      { id: "cov", label: "Coverage per gallon", unit: "ft²", value: 350, step: 10 }
    ],
    compute: `const area=Math.max(0,v.p*v.h-v.doors*21-v.win*15);const gal=area*v.coats/v.cov;
      return [{label:"Paint needed",value:fmt(gal,2)+" gal",main:true},{label:"Buy",value:(q=>!Number.isFinite(q)?"–":(q>=4?Math.floor(q/4)+" gal":"")+(q%4?(q>=4?" + ":"")+(q%4)+" qt":"")||"0 gal")(ceil(gal*4))},{label:"Paintable wall area",value:fmt(area,0)+" ft²"},{label:"Liters",value:fmt(gal*3.78541,1)+" L"}];`,
    body: [
      "A gallon of interior paint covers 350 to 400 square feet per coat on smooth, primed drywall. Textured walls, bare drywall and dramatic color changes soak up more, so drop the coverage to about 300 for those. The calculator subtracts about 21 ft² for each standard door and 15 ft² for each window.",
      "To get the perimeter, add the lengths of all walls. A 12 by 12 foot room has a perimeter of 48 feet. Two coats is the norm for even color, especially when going from dark to light or when using a paint-and-primer product over patched areas.",
      "Ceilings are a separate job: multiply room length by width and use ceiling paint coverage. Leftover paint is worth keeping for touch-ups, so the extra quart from rounding up is rarely wasted."
    ],
    faqs: [
      ["How much does a gallon of paint cover?", "Typically 350 to 400 square feet per coat on smooth, primed walls, and less on textured or porous surfaces."],
      ["Do I really need two coats?", "Usually yes. One coat can look patchy, and two coats give uniform color and better durability."],
      ["How much paint for a 12x12 room?", "With 8 foot ceilings, one door, two windows and two coats, about 2 gallons."]
    ]
  },
  {
    slug: "tile-calculator", short: "Tiles and boxes, with grout and cut waste", group: "walls",
    name: "Tile calculator",
    title: "Tile Calculator: How Many Tiles and Boxes for a Floor or Wall",
    desc: "Calculate how many tiles and boxes you need for a floor or wall, using tile size, grout gap and a waste allowance for cuts.",
    inputs: [
      { id: "l", label: "Area length", unit: "ft", value: 10, step: 0.5 },
      { id: "w", label: "Area width", unit: "ft", value: 8, step: 0.5 },
      { id: "tl", label: "Tile length", unit: "in", value: 12, step: 1 },
      { id: "tw", label: "Tile width", unit: "in", value: 12, step: 1 },
      { id: "gap", label: "Grout joint", unit: "in", value: 0.125, step: 0.0625 },
      { id: "waste", label: "Waste (10% straight, 15% diagonal)", unit: "%", value: 10, step: 1 },
      { id: "box", label: "Tiles per box", unit: "count", value: 10, step: 1 }
    ],
    compute: `const area=v.l*v.w*144;const t=(v.tl+v.gap)*(v.tw+v.gap);const n=ceil(area/t*(1+v.waste/100));
      return [{label:"Tiles needed",value:n,main:true},{label:"Boxes",value:ceil(n/Math.max(1,v.box))},{label:"Area",value:fmt(v.l*v.w,1)+" ft²"},{label:"Area in m²",value:fmt(v.l*v.w*0.092903,2)+" m²"}];`,
    body: [
      "The tile count comes from dividing the area by the footprint of one tile including its grout joint, then adding a waste allowance. Cuts at the edges, around toilets and at doorways always eat tiles, and a few will break or have defects.",
      "Use 10 percent extra for a straight lay in a simple room and 15 percent or more for diagonal patterns, herringbone or rooms with lots of corners. Large-format tiles create more waste per cut, so lean toward the higher number with anything over 24 inches.",
      "Buy all your tile from the same lot number so the color matches, and keep a spare box. If a tile cracks in five years, finding the same shade again can be impossible."
    ],
    faqs: [
      ["How much extra tile should I buy?", "10 percent for straight layouts and 15 to 20 percent for diagonal or herringbone patterns."],
      ["Does grout width matter in the count?", "Slightly. Wider joints mean each tile covers a bit more area, so you need fewer tiles. It matters more with small tiles."],
      ["How many 12x12 tiles do I need for 100 square feet?", "About 100 tiles before waste, or around 110 with a 10 percent allowance."]
    ]
  },
  {
    slug: "drywall-calculator", short: "Sheets, screws, mud and tape", group: "walls",
    name: "Drywall calculator",
    title: "Drywall Calculator: Sheets, Screws, Mud and Tape",
    desc: "Estimate how many drywall sheets you need for a room, plus screws, joint compound and tape, for 4x8 or 4x12 panels.",
    inputs: [
      { id: "p", label: "Room perimeter", unit: "ft", value: 48, step: 1 },
      { id: "h", label: "Wall height", unit: "ft", value: 8, step: 0.5 },
      { id: "ceil", label: "Ceiling area (0 to skip)", unit: "ft²", value: 0, step: 10 },
      { id: "sheet", label: "Sheet size", type: "select", options: [[32, "4 × 8 ft"], [48, "4 × 12 ft"], [40, "4 × 10 ft"]], value: 32 },
      { id: "waste", label: "Waste", unit: "%", value: 10, step: 1 }
    ],
    compute: `const area=v.p*v.h+v.ceil;const s=ceil(area/v.sheet*(1+v.waste/100));
      return [{label:"Drywall sheets",value:s,main:true},{label:"Screws (≈ 1 per ft²)",value:fmt(ceil(area),0)+" (≈ "+fmt(area/300,1)+" lb)"},{label:"Joint compound (3 coats)",value:fmt(area/100,1)+" gal"},{label:"Paper tape",value:ceil(area*0.37)+" ft"}];`,
    body: [
      "Drywall comes in 4 by 8 foot sheets (32 ft²) and 4 by 12 foot sheets (48 ft²). Longer sheets mean fewer seams to tape, but they are heavy and hard to carry through doorways and up stairs. The calculator doesn't subtract doors and windows, because the offcuts are rarely usable and the extra covers mistakes.",
      "Joint compound and tape scale with area. A common rule of thumb is about one gallon of premixed mud per 100 square feet of board for three coats, and about 0.37 feet of tape per square foot. Plan on roughly one screw per square foot.",
      "Use 1/2 inch board for most walls, 5/8 inch on ceilings with wider joist spacing or where fire rating is required, and moisture-resistant board in bathrooms."
    ],
    faqs: [
      ["How many sheets of drywall for a 12x12 room?", "With 8 foot walls, 12 sheets of 4x8 for the walls before waste, or 14 with 10 percent extra, plus about 5 for the ceiling."],
      ["Should I subtract doors and windows?", "Usually not. The cut-out pieces are too small to reuse, and the margin protects you from breakage."],
      ["How much joint compound do I need?", "Roughly one gallon of premixed compound per 100 square feet of drywall for three coats on seams and screws."]
    ]
  },
  {
    slug: "wallpaper-calculator", short: "Rolls needed, with pattern repeat", group: "walls",
    name: "Wallpaper calculator",
    title: "Wallpaper Calculator: How Many Rolls With Pattern Repeat",
    desc: "Work out how many rolls of wallpaper you need for a room, accounting for the pattern repeat, roll size and openings.",
    inputs: [
      { id: "p", label: "Wall width to cover", unit: "ft", value: 40, step: 1 },
      { id: "h", label: "Wall height", unit: "ft", value: 8, step: 0.5 },
      { id: "rw", label: "Roll width", unit: "in", value: 20.5, step: 0.5 },
      { id: "rl", label: "Roll length", unit: "ft", value: 33, step: 1 },
      { id: "rep", label: "Pattern repeat (0 for none)", unit: "in", value: 21, step: 0.5 }
    ],
    compute: `const drop=v.h*12+v.rep+2;const per=Math.floor(v.rl*12/drop);const strips=ceil(v.p*12/v.rw);const rolls=per>0?ceil(strips/per):"Roll shorter than one strip";
      return [{label:"Rolls needed",value:rolls,main:true},{label:"Strips (drops)",value:strips},{label:"Strips per roll",value:per},{label:"Length per strip",value:fmt(drop,0)+" in"}];`,
    body: [
      "Wallpaper is hung in vertical strips called drops. Each drop is the wall height plus a trim allowance, plus up to one pattern repeat so the design lines up with the strip next to it. The calculator works out how many full drops you can cut from a roll, then how many rolls cover the width of your walls.",
      "This drop-by-drop method is more accurate than dividing square footage, because leftover pieces shorter than a full drop are waste. A large pattern repeat can cut the number of drops per roll from four to three, which is a 33 percent jump in rolls.",
      "Measure the width of each wall and add them up. Leave doors and windows in unless they're very wide; the strips above and below them still need full rolls to match. Buy everything from one batch, and one extra roll for repairs."
    ],
    faqs: [
      ["What is a pattern repeat?", "The vertical distance before the design repeats. You need up to one repeat of extra paper per strip to match the pattern across seams."],
      ["How big is a standard wallpaper roll?", "In the US, a double roll is usually about 20.5 inches wide and 33 feet long. European rolls are about 21 inches by 33 feet."],
      ["Should I subtract windows and doors?", "Only for very large openings. Strips around openings still use most of a full drop."]
    ]
  },
  {
    slug: "square-footage-calculator", short: "Room area from feet and inches", group: "walls",
    name: "Square footage calculator",
    title: "Square Footage Calculator for Rooms, With Cost per Square Foot",
    desc: "Calculate the square footage of a room or area from feet and inches, convert to square meters and estimate material cost per square foot.",
    inputs: [
      { id: "lf", label: "Length (feet)", unit: "ft", value: 12, step: 1 },
      { id: "li", label: "Length (inches)", unit: "in", value: 6, step: 1 },
      { id: "wf", label: "Width (feet)", unit: "ft", value: 10, step: 1 },
      { id: "wi", label: "Width (inches)", unit: "in", value: 0, step: 1 },
      { id: "price", label: "Price per square foot (optional)", unit: "$", value: 0, step: 0.25 }
    ],
    compute: `const a=(v.lf+v.li/12)*(v.wf+v.wi/12);const r=[{label:"Area",value:fmt(a,2)+" ft²",main:true},{label:"Square meters",value:fmt(a*0.092903,2)+" m²"},{label:"Square yards",value:fmt(a/9,2)+" yd²"}];
      if(v.price>0)r.push({label:"Material cost",value:"$"+fmt(a*v.price,2)});return r;`,
    body: [
      "Square footage is length times width, both in feet. The trick is the inches: 12 feet 6 inches is 12.5 feet, not 12.6. This calculator takes feet and inches separately so you can type exactly what the tape measure says.",
      "For an L-shaped room, split it into two rectangles, calculate each one and add them. For flooring, carpet and tile, add the waste allowance your installer recommends, usually 5 to 10 percent.",
      "Carpet is often priced per square yard. Divide square feet by 9 to convert, which the calculator does for you."
    ],
    faqs: [
      ["How do I convert inches to feet for square footage?", "Divide the inches by 12 and add them to the feet. 10 feet 9 inches is 10.75 feet."],
      ["How do I measure an L-shaped room?", "Split it into two rectangles, find each area, and add them together."],
      ["How many square feet are in a square meter?", "About 10.764 square feet."]
    ]
  },
  {
    slug: "aquarium-volume-calculator", short: "Gallons, real water volume and tank weight", group: "water",
    name: "Aquarium volume calculator",
    title: "Aquarium Volume Calculator: Gallons, Liters and Water Weight",
    desc: "Calculate how many gallons and liters your fish tank holds, its real water volume after substrate, and how much the filled tank weighs.",
    inputs: [
      { id: "l", label: "Length", unit: "in", value: 36, step: 0.5 },
      { id: "w", label: "Width (front to back)", unit: "in", value: 18, step: 0.5 },
      { id: "h", label: "Height", unit: "in", value: 16, step: 0.5 },
      { id: "sub", label: "Substrate depth", unit: "in", value: 2, step: 0.5 },
      { id: "gap", label: "Gap below the rim", unit: "in", value: 1, step: 0.5 }
    ],
    compute: `const gross=v.l*v.w*v.h/231;const water=v.l*v.w*Math.max(0,v.h-v.sub-v.gap)/231;
      return [{label:"Tank size",value:fmt(gross,1)+" gal",main:true},{label:"Actual water",value:fmt(water,1)+" gal"},{label:"Liters (actual)",value:fmt(water*3.78541,0)+" L"},{label:"Water weight",value:fmt(water*8.34,0)+" lb"},{label:"Est. filled weight with substrate",value:fmt(water*8.34+v.l*v.w*v.sub/1728*95+gross*1.2,0)+" lb"}];`,
    body: [
      "A US gallon is 231 cubic inches, so tank volume is length times width times height in inches, divided by 231. That's the size printed on the box. The water actually inside is less, because substrate, rocks and the gap below the rim take up space.",
      "Real water volume is what matters for dosing medication, water conditioner and fertilizer, and for sizing heaters and filters. Overdosing by 20 percent because you used the nominal size can stress fish and shrimp.",
      "Water weighs about 8.34 lb per gallon. A filled 55 gallon tank with gravel and glass is around 600 lb, so make sure the stand and floor can take it, especially on upper floors."
    ],
    faqs: [
      ["How many gallons is a 36x18x16 tank?", "About 44.9 gallons in total, and around 36.5 gallons of actual water with 2 inches of substrate and the water 1 inch below the rim."],
      ["How much does a filled aquarium weigh?", "Roughly 10 to 12 lb per gallon once you include glass, substrate and decorations."],
      ["Should I dose medication by tank size or water volume?", "By actual water volume, which is usually 10 to 20 percent less than the nominal tank size."]
    ]
  },
  {
    slug: "pool-volume-calculator", short: "Gallons for rectangular and round pools", group: "water",
    name: "Pool volume calculator",
    title: "Pool Volume Calculator: Gallons for Rectangular and Round Pools",
    desc: "Find how many gallons your swimming pool holds, for rectangular or round pools with a shallow and deep end, plus the cost to fill it.",
    inputs: [
      { id: "shape", label: "Pool shape", type: "select", options: [[1, "Rectangle"], [2, "Round"]], value: 1 },
      { id: "l", label: "Length (or diameter for round)", unit: "ft", value: 32, step: 0.5 },
      { id: "w", label: "Width (ignored for round)", unit: "ft", value: 16, step: 0.5 },
      { id: "sd", label: "Shallow end depth", unit: "ft", value: 3.5, step: 0.5 },
      { id: "dd", label: "Deep end depth", unit: "ft", value: 6, step: 0.5 },
      { id: "rate", label: "Water price per 1,000 gal (optional)", unit: "$", value: 0, step: 0.5 }
    ],
    compute: `const avg=(v.sd+v.dd)/2;const cf=v.shape===2?Math.PI*Math.pow(v.l/2,2)*avg:v.l*v.w*avg;const g=cf*7.48052;
      const r=[{label:"Pool volume",value:fmt(g,0)+" gal",main:true},{label:"Liters",value:fmt(g*3.78541,0)+" L"},{label:"Average depth",value:fmt(avg,2)+" ft"}];
      if(v.rate>0)r.push({label:"Cost to fill",value:"$"+fmt(g/1000*v.rate,2)});return r;`,
    body: [
      "A cubic foot holds 7.48 US gallons. Multiply the surface area by the average depth to get cubic feet, then convert. For a pool with a shallow and deep end, the average of the two depths is a good approximation when the floor slopes evenly.",
      "Knowing the volume is essential for chemistry. Chlorine, shock, pH adjusters and salt are all dosed per 10,000 gallons, and a guess that's off by a third leads to cloudy water or irritated eyes.",
      "Choose Round for an above-ground or round pool and put the diameter in the length field. For a kidney or freeform pool, a rectangle using the longest length and average width usually overestimates by about 10 to 15 percent."
    ],
    faqs: [
      ["How many gallons are in a cubic foot?", "7.48 US gallons."],
      ["How many gallons is a 32x16 pool?", "With a 3.5 ft shallow end and 6 ft deep end, about 18,200 gallons."],
      ["How do I calculate a round pool's volume?", "π × radius² × average depth × 7.48. For a 24 ft round pool 4 ft deep, that's about 13,500 gallons."]
    ]
  },
  {
    slug: "board-foot-calculator", short: "Board feet and price for hardwood", group: "wood",
    name: "Board foot calculator",
    title: "Board Foot Calculator for Lumber and Hardwood Pricing",
    desc: "Calculate board feet for hardwood and lumber from thickness, width and length, for any number of boards, and the total price.",
    inputs: [
      { id: "t", label: "Thickness", unit: "in", value: 1, step: 0.25 },
      { id: "w", label: "Width", unit: "in", value: 6, step: 0.25 },
      { id: "l", label: "Length", unit: "ft", value: 8, step: 0.5 },
      { id: "n", label: "Number of boards", unit: "count", value: 5, step: 1 },
      { id: "price", label: "Price per board foot (optional)", unit: "$", value: 0, step: 0.25 }
    ],
    compute: `const bf=v.t*v.w*v.l/12*v.n;const r=[{label:"Total board feet",value:fmt(bf,2)+" BF",main:true},{label:"Per board",value:fmt(bf/Math.max(1,v.n),2)+" BF"},{label:"Cubic meters",value:fmt(bf*0.00235974,3)+" m³"}];
      if(v.price>0)r.push({label:"Total price",value:"$"+fmt(bf*v.price,2)});return r;`,
    body: [
      "A board foot is a volume of wood 12 inches by 12 inches by 1 inch: 144 cubic inches. Hardwood dealers price by the board foot because rough lumber comes in random widths and lengths. The formula is thickness in inches times width in inches times length in feet, divided by 12.",
      "Hardwood thickness is described in quarters: 4/4 is 1 inch, 5/4 is 1.25 inches and 8/4 is 2 inches, measured rough before planing. Use the rough thickness for pricing, even though the finished board will be thinner.",
      "Plan for 20 to 30 percent waste on furniture projects for knots, checks, defects and grain matching. Dimensional softwood like 2x4s is usually sold per piece, not by the board foot."
    ],
    faqs: [
      ["What is a board foot?", "144 cubic inches of wood, equal to a board 1 inch thick, 12 inches wide and 12 inches long."],
      ["How many board feet in a 2x4x8?", "Using nominal sizes, 2 × 4 × 8 / 12 = 5.33 board feet."],
      ["What does 4/4 or 8/4 mean?", "Thickness in quarter inches of rough lumber: 4/4 is 1 inch and 8/4 is 2 inches."]
    ]
  },
  {
    slug: "fence-calculator", short: "Posts, rails, pickets and concrete", group: "wood",
    name: "Fence calculator",
    title: "Fence Calculator: Posts, Rails, Pickets and Concrete",
    desc: "Estimate the posts, rails, pickets and bags of concrete you need for a wood picket or privacy fence from its length and spacing.",
    inputs: [
      { id: "len", label: "Total fence length", unit: "ft", value: 100, step: 1 },
      { id: "sp", label: "Post spacing", unit: "ft", value: 8, step: 0.5 },
      { id: "rails", label: "Rails per section", unit: "count", value: 3, step: 1 },
      { id: "pw", label: "Picket width", unit: "in", value: 5.5, step: 0.25 },
      { id: "pg", label: "Gap between pickets (0 for privacy)", unit: "in", value: 0, step: 0.25 },
      { id: "bags", label: "Concrete bags per post", unit: "count", value: 2, step: 1 }
    ],
    compute: `const sec=ceil(v.len/v.sp);const posts=sec+1;const pick=ceil(v.len*12/(v.pw+v.pg));
      return [{label:"Posts",value:posts,main:true},{label:"Sections",value:sec},{label:"Rails",value:sec*v.rails},{label:"Pickets",value:pick},{label:"Concrete bags",value:posts*v.bags}];`,
    body: [
      "Fence materials follow from the post spacing. Divide the total length by the spacing to get the number of sections, round up, and add one post for the end. Corners and gates each need an extra post, so add those by hand if your fence turns or has a gate.",
      "Eight feet is the standard spacing for wood fences because rails come in 8 foot lengths. Six feet is stronger in windy areas or for tall privacy fences. Most 6 foot privacy fences use three rails; a 4 foot picket fence uses two.",
      "Set posts about one third of their above-ground height into the ground, below the frost line in cold climates, and use one to two 50 lb bags of concrete per post depending on hole size."
    ],
    faqs: [
      ["How far apart should fence posts be?", "6 to 8 feet. Eight feet is standard for wood rails, and closer spacing is stronger."],
      ["How many pickets for a 100 ft fence?", "With 5.5 inch boards and no gap, about 219 pickets."],
      ["How much concrete per fence post?", "Usually one or two 50 lb bags, depending on post size and hole diameter."]
    ]
  },
  {
    slug: "epoxy-resin-calculator", short: "Resin and hardener for river tables and coatings", group: "craft",
    name: "Epoxy resin calculator",
    title: "Epoxy Resin Calculator: Resin for River Tables and Coatings",
    desc: "Calculate how much epoxy resin you need for a river table, deep pour or tabletop coating in gallons, liters and ounces, split into resin and hardener.",
    inputs: [
      { id: "l", label: "Length", unit: "in", value: 48, step: 0.5 },
      { id: "w", label: "Width of the pour", unit: "in", value: 8, step: 0.5 },
      { id: "d", label: "Depth", unit: "in", value: 1, step: 0.0625 },
      { id: "waste", label: "Extra for leaks and mixing cups", unit: "%", value: 10, step: 1 },
      { id: "ra", label: "Mix ratio: resin parts", unit: "", value: 1, step: 0.5 },
      { id: "rb", label: "Mix ratio: hardener parts", unit: "", value: 1, step: 0.5 }
    ],
    compute: `const ci=v.l*v.w*v.d*(1+v.waste/100);const gal=ci/231;const oz=gal*128;const tot=v.ra+v.rb;
      return [{label:"Epoxy needed",value:fmt(gal,2)+" gal",main:true},{label:"Fluid ounces",value:fmt(oz,0)+" fl oz"},{label:"Liters",value:fmt(gal*3.78541,2)+" L"},{label:"Resin (part A)",value:fmt(oz*v.ra/tot,0)+" fl oz"},{label:"Hardener (part B)",value:fmt(oz*v.rb/tot,0)+" fl oz"}];`,
    body: [
      "Epoxy needed is simply the volume of the space you're filling: length times width times depth. In inches, divide cubic inches by 231 for US gallons. For a river table, the width is the average width of the river channel, not the whole table.",
      "Deep-pour epoxies can usually go 1 to 2 inches per layer; tabletop coatings are poured about 1/8 inch thick. Pouring a coating deeper than its rated depth makes it overheat, yellow or crack, so check the product sheet and split a deep project into layers.",
      "Add 10 percent for resin that soaks into the wood, leaks through the mold and stays in the mixing cups. Most coating epoxies mix 1:1 by volume and many deep-pour products mix 2:1, so enter your product's ratio to see how much of each part to buy."
    ],
    faqs: [
      ["How much epoxy for a river table?", "For a 48 inch long river averaging 8 inches wide and 1 inch deep, about 1.8 gallons including 10 percent extra."],
      ["How thick can I pour epoxy?", "Coating epoxy about 1/8 inch per layer, deep-pour epoxy 1 to 2 inches or more depending on the product. Always check the label."],
      ["How much does epoxy cover as a coating?", "One gallon covers about 12.8 square feet at 1/8 inch thick."]
    ]
  },
  {
    slug: "candle-wax-calculator", short: "Wax and fragrance oil per batch of jars", group: "craft",
    name: "Candle wax calculator",
    title: "Candle Wax Calculator: Wax and Fragrance Oil per Container",
    desc: "Work out how much wax and fragrance oil you need for your candle jars, by container volume, number of candles and fragrance load.",
    inputs: [
      { id: "vol", label: "Container capacity (water)", unit: "fl oz", value: 8, step: 0.5 },
      { id: "n", label: "Number of candles", unit: "count", value: 12, step: 1 },
      { id: "fl", label: "Fragrance load", unit: "%", value: 8, step: 0.5 }
    ],
    compute: `const waxPer=v.vol*0.86;const total=waxPer*v.n;const wax=total/(1+v.fl/100);const fo=total-wax;
      return [{label:"Wax",value:fmt(wax,1)+" oz",main:true},{label:"Fragrance oil",value:fmt(fo,1)+" oz"},{label:"Wax in pounds",value:fmt(wax/16,2)+" lb"},{label:"Wax in grams",value:fmt(wax*28.3495,0)+" g"},{label:"Per candle (wax + oil)",value:fmt(waxPer,2)+" oz"}];`,
    body: [
      "Containers are sold by how much water they hold, in fluid ounces, but wax is weighed in ounces. Melted soy and paraffin wax are lighter than water, so a jar holds about 86 percent of its water volume in wax by weight. An 8 oz jar takes roughly 6.9 oz of wax and fragrance together.",
      "Fragrance load is the oil weight as a percentage of the wax weight. Six to ten percent is typical, and most waxes have a maximum around 10 or 12 percent. More oil isn't always a stronger scent; past the wax's limit, oil sweats out of the candle.",
      "Weigh everything on a kitchen scale rather than measuring by volume, and leave about half an inch of headspace at the top of the jar. Make one test candle before a batch, since wicks behave differently in every jar size."
    ],
    faqs: [
      ["How much wax for an 8 oz candle jar?", "About 6.9 oz of wax and fragrance combined, because wax is lighter than water."],
      ["What fragrance load should I use?", "Usually 6 to 10 percent of the wax weight. Check your wax's maximum."],
      ["How many candles does a pound of wax make?", "About two 8 oz jars, or a little more with fragrance oil added."]
    ]
  },
  {
    slug: "electricity-cost-calculator", short: "What an appliance costs per month", group: "energy",
    name: "Electricity cost calculator",
    title: "Electricity Cost Calculator: What an Appliance Costs to Run",
    desc: "Calculate how much an appliance costs to run per hour, day, month and year from its wattage, hours of use and your electricity rate.",
    inputs: [
      { id: "w", label: "Power", unit: "watts", value: 1500, step: 10 },
      { id: "h", label: "Hours used per day", unit: "h", value: 4, step: 0.5 },
      { id: "r", label: "Electricity rate", unit: "¢/kWh", value: 17, step: 0.5 }
    ],
    compute: `const kwhDay=v.w*v.h/1000;const d=kwhDay*v.r/100;
      return [{label:"Cost per month",value:"$"+fmt(d*30.42,2),main:true},{label:"Per day",value:"$"+fmt(d,2)},{label:"Per year",value:"$"+fmt(d*365,2)},{label:"Per hour",value:"$"+fmt(v.w/1000*v.r/100,3)},{label:"Energy per month",value:fmt(kwhDay*30.42,1)+" kWh"}];`,
    body: [
      "Your bill charges for kilowatt-hours: one kilowatt running for one hour. Multiply an appliance's watts by the hours it runs, divide by 1,000 and multiply by your rate. A 1,500 watt space heater running 4 hours a day uses 6 kWh a day.",
      "The wattage is on the label or in the manual. Devices that cycle on and off, like fridges, air conditioners and heaters with thermostats, rarely draw full power all the time, so this gives an upper bound. A plug-in energy meter tells you the real use.",
      "Your rate is on your electricity bill, usually in cents per kWh. The US average is around 16 to 18 cents, but it ranges from about 11 cents to over 30 depending on the state and time of day."
    ],
    faqs: [
      ["How much does it cost to run a 1,500 watt heater?", "At 17¢/kWh, about 25.5 cents per hour, or around $31 a month at 4 hours a day."],
      ["How do I find an appliance's wattage?", "Check the label on the back or bottom, or multiply volts by amps if only those are listed."],
      ["What is a kWh?", "A kilowatt-hour: 1,000 watts used for one hour. It's the unit on your electric bill."]
    ]
  },
  {
    slug: "roofing-calculator", short: "Squares and shingle bundles from footprint and pitch", group: "wood",
    name: "Roofing calculator",
    title: "Roofing Calculator: Roof Squares and Shingle Bundles by Pitch",
    desc: "Estimate roof area from the house footprint and roof pitch, then the roofing squares, shingle bundles and drip edge you need.",
    inputs: [
      { id: "l", label: "Footprint length, including overhangs", unit: "ft", value: 40, step: 1 },
      { id: "w", label: "Footprint width, including overhangs", unit: "ft", value: 30, step: 1 },
      { id: "pitch", label: "Pitch (rise per 12 in of run)", unit: "in/12", value: 6, step: 1 },
      { id: "waste", label: "Waste (10% gable, 15% hip roofs)", unit: "%", value: 10, step: 1 }
    ],
    compute: `const f=Math.sqrt(1+Math.pow(v.pitch/12,2));const area=v.l*v.w*f;const sq=area/100*(1+v.waste/100);
      return [{label:"Roofing squares",value:fmt(sq,1),main:true},{label:"Shingle bundles (3 per square)",value:ceil(sq*3)},{label:"Roof surface area",value:fmt(area,0)+" ft²"},{label:"Pitch factor",value:fmt(f,3)},{label:"Drip edge (perimeter)",value:ceil(2*(v.l+v.w))+" ft"}];`,
    body: [
      "Roofers count in squares: one square is 100 square feet of roof. A sloped roof has more surface than the floor plan beneath it, so the footprint is multiplied by a pitch factor. For a 6/12 pitch the factor is 1.118, which is the square root of 1 plus (6/12)².",
      "Measure the footprint from the outside of the overhangs, not the walls. Standard three-tab and architectural shingles come three bundles to a square, though some heavy designer shingles need four or five, so check the wrapper.",
      "Add about 10 percent waste for a simple gable roof and 15 percent or more for hip roofs, dormers and valleys, where many shingles get cut. Starter strips, ridge caps, underlayment and flashing are separate items."
    ],
    faqs: [
      ["How many bundles of shingles are in a square?", "Three for most standard shingles. Each bundle covers about 33.3 square feet."],
      ["What is a 6/12 roof pitch?", "The roof rises 6 inches for every 12 inches of horizontal run, about a 26.6 degree slope."],
      ["How do I calculate roof squares?", "Multiply the footprint (with overhangs) by the pitch factor, divide by 100, and add 10 to 15 percent waste."]
    ]
  },
  {
    slug: "deck-board-calculator", short: "Boards, joists and screws for a new deck", group: "wood",
    name: "Deck board calculator",
    title: "Deck Board Calculator: Boards, Joists and Screws",
    desc: "Work out how many deck boards, joists and screws you need for a rectangular deck, based on board width, gap and length.",
    inputs: [
      { id: "l", label: "Deck length (along the boards)", unit: "ft", value: 16, step: 1 },
      { id: "w", label: "Deck width (across the boards)", unit: "ft", value: 12, step: 1 },
      { id: "bw", label: "Board width (5.5 in for 5/4x6 and 2x6)", unit: "in", value: 5.5, step: 0.25 },
      { id: "gap", label: "Gap between boards", unit: "in", value: 0.1875, step: 0.0625 },
      { id: "bl", label: "Board length", unit: "ft", value: 16, step: 2 },
      { id: "oc", label: "Joist spacing", type: "select", options: [[16, "16 in on center"], [12, "12 in on center"], [24, "24 in on center"]], value: 16 },
      { id: "waste", label: "Waste", unit: "%", value: 10, step: 1 }
    ],
    compute: `const rows=ceil(v.w*12/(v.bw+v.gap));const lf=rows*v.l;const boards=ceil(lf*(1+v.waste/100)/Math.max(1,v.bl));const joists=ceil(v.l*12/v.oc)+1;
      return [{label:"Deck boards",value:boards,main:true},{label:"Rows of boards",value:rows},{label:"Linear feet of decking",value:fmt(lf,0)+" ft"},{label:"Joists (across the length)",value:joists},{label:"Deck screws (2 per joist crossing)",value:rows*joists*2}];`,
    body: [
      "Decking is laid in rows across the joists. The number of rows is the width of the deck divided by the board width plus the gap. Multiply rows by the deck length to get linear feet, then divide by the board length you're buying.",
      "Composite decking usually needs a gap of 3/16 to 1/4 inch. Wet pressure-treated boards shrink as they dry, so many builders butt them tight. Choose board lengths that match the deck length or split evenly over a joist to avoid weak joints.",
      "Joists at 16 inches on center suit most wood and composite decking. Diagonal layouts and some composite brands require 12 inch spacing; check the manufacturer's span chart. Each board gets two screws at every joist."
    ],
    faqs: [
      ["How many deck boards do I need for a 12x16 deck?", "With 5.5 inch boards, a 3/16 inch gap and 16 foot boards, 26 rows, so 29 boards including 10 percent waste."],
      ["How far apart should deck joists be?", "16 inches on center is standard. Diagonal decking and some composites need 12 inches."],
      ["How many screws per deck board?", "Two at each joist. A 16 foot board over 16 inch joists takes about 26 screws."]
    ]
  },
  {
    slug: "stair-calculator", short: "Risers, treads and stringer length", group: "wood",
    name: "Stair calculator",
    title: "Stair Calculator: Rise, Run, Number of Steps and Stringer Length",
    desc: "Calculate the number of steps, riser height, total run and stringer length for a staircase from the total rise, within building code limits.",
    inputs: [
      { id: "rise", label: "Total rise (floor to floor)", unit: "in", value: 108, step: 0.25 },
      { id: "max", label: "Maximum riser height (IRC 7.75 in)", unit: "in", value: 7.75, step: 0.125 },
      { id: "tread", label: "Tread depth (run per step, IRC min 10 in)", unit: "in", value: 10.5, step: 0.25 }
    ],
    compute: `const n=Math.max(1,ceil(v.rise/Math.max(0.1,v.max)));const r=v.rise/n;const treads=n-1;const run=treads*v.tread;const str=Math.sqrt(v.rise*v.rise+run*run);const ang=Math.atan(r/v.tread)*180/Math.PI;
      return [{label:"Number of risers",value:n,main:true},{label:"Riser height",value:fmt(r,2)+" in"},{label:"Treads",value:treads},{label:"Total run",value:fmt(run,1)+" in ("+fmt(run/12,2)+" ft)"},{label:"Stringer length",value:fmt(str/12,2)+" ft"},{label:"Stair angle",value:fmt(ang,1)+"°"},{label:"IRC check (riser ≤ 7.75 in, tread ≥ 10 in)",value:r<=7.75+1e-9&&v.tread>=10?"Meets":"Doesn't meet"}];`,
    body: [
      "Start with the total rise: the vertical distance from the finished floor at the bottom to the finished floor at the top. Divide it by the maximum riser height allowed and round up to get the number of risers, then divide the rise by that number for the exact height of each step.",
      "There is always one less tread than risers, because the top floor acts as the last step. The total run is the number of treads times the tread depth. The stringer, the diagonal board that carries the steps, is the hypotenuse of rise and run.",
      "In the US, the International Residential Code allows a maximum riser of 7 3/4 inches and a minimum tread of 10 inches, and riser heights may not vary by more than 3/8 inch. A comfortable stair has 2 risers plus 1 tread adding up to about 24 to 25 inches."
    ],
    faqs: [
      ["How many steps for a 9 foot rise?", "A 108 inch rise with a 7.75 inch maximum riser needs 14 risers of about 7.71 inches and 13 treads."],
      ["What is the code for stair risers?", "The IRC allows a maximum riser height of 7 3/4 inches and a minimum tread depth of 10 inches. Local codes may differ."],
      ["How long should a stair stringer be?", "The square root of rise² + run². Buy lumber at least a foot longer than that to allow for cuts."]
    ]
  },
  {
    slug: "insulation-calculator", short: "Thickness for a target R-value", group: "walls",
    name: "Insulation calculator",
    title: "Insulation Calculator: Thickness for Your Target R-Value",
    desc: "Find how many inches of fiberglass, cellulose or spray foam insulation you need to reach a target R-value, and how many bags or rolls to buy.",
    inputs: [
      { id: "a", label: "Area to insulate", unit: "ft²", value: 1000, step: 10 },
      { id: "r", label: "Target R-value", unit: "R", value: 49, step: 1 },
      { id: "type", label: "Insulation type", type: "select", options: [[2.5, "Blown fiberglass (R-2.5/in)"], [3.2, "Fiberglass batts (R-3.2/in)"], [3.5, "Blown cellulose (R-3.5/in)"], [3.6, "Open-cell spray foam (R-3.6/in)"], [6.5, "Closed-cell spray foam (R-6.5/in)"]], value: 3.5 },
      { id: "cov", label: "Bag coverage at that R-value (from the bag chart)", unit: "ft²", value: 30, step: 1 }
    ],
    compute: `const t=v.r/v.type;return [{label:"Thickness needed",value:fmt(t,1)+" in",main:true},{label:"Bags or rolls",value:ceil(v.a/Math.max(1,v.cov))},{label:"Thickness in cm",value:fmt(t*2.54,1)+" cm"},{label:"Total volume",value:fmt(v.a*t/12,0)+" ft³"}];`,
    body: [
      "R-value measures how well insulation resists heat flow, and each material delivers a certain R-value per inch. Divide your target R-value by the material's R per inch to get the depth you need. R-49 of blown cellulose is about 14 inches deep.",
      "The US Department of Energy recommends roughly R-30 to R-60 in attics depending on climate zone, with R-49 or higher in most of the northern half of the country. Walls are limited by stud depth: a 2x4 wall holds about R-13 to R-15 of batts.",
      "Bag coverage changes with the R-value, because a thicker layer uses more material. The chart on every bag of blown insulation lists how many square feet one bag covers at each R-value; enter that number for an accurate bag count."
    ],
    faqs: [
      ["How thick is R-49 insulation?", "About 14 inches of blown cellulose, or 19 to 20 inches of blown fiberglass."],
      ["What R-value should my attic have?", "The DOE recommends R-30 in the warmest climates and R-49 to R-60 in colder ones."],
      ["Does compressing insulation lower the R-value?", "Yes. Squeezing batts into a smaller cavity reduces their R-value, so match batt thickness to the framing."]
    ]
  },
  {
    slug: "btu-calculator", short: "Air conditioner size for a room", group: "energy",
    name: "BTU calculator",
    title: "BTU Calculator: What Size Air Conditioner for Your Room",
    desc: "Find the right air conditioner size in BTU for a room using the Energy Star sizing chart, adjusted for sun, occupants and kitchens.",
    inputs: [
      { id: "a", label: "Room area", unit: "ft²", value: 350, step: 10 },
      { id: "sun", label: "Sun exposure", type: "select", options: [[1, "Average"], [1.1, "Very sunny"], [0.9, "Heavily shaded"]], value: 1 },
      { id: "ppl", label: "People who regularly use the room", unit: "count", value: 2, step: 1 },
      { id: "kit", label: "Is it a kitchen?", type: "select", options: [[0, "No"], [1, "Yes"]], value: 0 }
    ],
    compute: `const T=[[150,5000],[250,6000],[300,7000],[350,8000],[400,9000],[450,10000],[550,12000],[700,14000],[1000,18000],[1200,21000],[1400,23000],[1500,24000],[2000,30000],[2500,34000]];
      const row=T.find(t=>v.a<=t[0]);let b=row?row[1]:34000+Math.ceil((v.a-2500)/500)*4000;b*=v.sun;b+=Math.max(0,v.ppl-2)*600;if(v.kit)b+=4000;
      return [{label:"Recommended capacity",value:(Math.round(b/100)*100).toLocaleString("en-US")+" BTU/h",main:true},{label:"In tons of cooling",value:fmt(b/12000,2)+" tons"},{label:"In kilowatts",value:fmt(b*0.000293071,2)+" kW"}];`,
    body: [
      "Air conditioners are rated in BTU per hour. Too small and it runs constantly without cooling the room; too big and it cools so fast that it shuts off before removing humidity, leaving the room cold and clammy. This calculator uses the Energy Star room air conditioner sizing chart.",
      "The chart assumes two people and average sun. Energy Star recommends reducing capacity by 10 percent for a heavily shaded room, increasing it by 10 percent for a very sunny one, adding 600 BTU for each person beyond two, and adding 4,000 BTU if the unit cools a kitchen.",
      "For central air or a whole-house heat pump, contractors use a full Manual J load calculation that accounts for insulation, windows and climate. This tool is meant for window, portable and single-room mini-split units."
    ],
    faqs: [
      ["What size AC for a 350 square foot room?", "About 8,000 BTU per hour with average sun and two occupants."],
      ["Is a bigger air conditioner better?", "No. An oversized unit short-cycles, wastes energy and leaves humidity in the room."],
      ["How many BTU is one ton?", "12,000 BTU per hour."]
    ]
  },
  {
    slug: "brick-calculator", short: "Bricks and mortar bags for a wall", group: "concrete",
    name: "Brick calculator",
    title: "Brick Calculator: How Many Bricks and Bags of Mortar for a Wall",
    desc: "Calculate how many standard modular bricks and bags of mortar you need for a wall, from its size, openings and mortar joint.",
    inputs: [
      { id: "l", label: "Wall length", unit: "ft", value: 20, step: 0.5 },
      { id: "h", label: "Wall height", unit: "ft", value: 4, step: 0.5 },
      { id: "open", label: "Openings to subtract", unit: "ft²", value: 0, step: 1 },
      { id: "bl", label: "Brick length", unit: "in", value: 7.625, step: 0.125 },
      { id: "bh", label: "Brick height", unit: "in", value: 2.25, step: 0.125 },
      { id: "j", label: "Mortar joint", unit: "in", value: 0.375, step: 0.125 },
      { id: "waste", label: "Waste", unit: "%", value: 5, step: 1 },
      { id: "per", label: "Bricks laid per bag of mortar", unit: "count", value: 40, step: 5 }
    ],
    compute: `const area=Math.max(0,v.l*v.h-v.open);const perFt=144/((v.bl+v.j)*(v.bh+v.j));const n=ceil(area*perFt*(1+v.waste/100));
      return [{label:"Bricks",value:n,main:true},{label:"Bricks per ft²",value:fmt(perFt,2)},{label:"Mortar bags",value:ceil(n/Math.max(1,v.per))},{label:"Wall area",value:fmt(area,1)+" ft²"}];`,
    body: [
      "A standard US modular brick is 7 5/8 by 2 1/4 inches on its face. With a 3/8 inch mortar joint, each brick plus joint takes up 8 by 2 5/8 inches, so a square foot of single-wythe wall needs about 6.86 bricks.",
      "Subtract doors and windows, and add about 5 percent for broken bricks and cuts. A double-thickness wall needs twice as many bricks, so double the result.",
      "Mortar yield depends on the mix and how full the joints are. As a starting point, an 80 lb bag of premixed mortar lays about 35 to 40 standard bricks; adjust the field if your supplier gives a different figure."
    ],
    faqs: [
      ["How many bricks per square foot?", "About 6.86 standard modular bricks with a 3/8 inch mortar joint."],
      ["How many bricks in a 20 by 4 foot wall?", "About 576 bricks for a single layer, including 5 percent waste."],
      ["How much mortar per brick?", "Roughly one 80 lb bag for every 35 to 40 bricks."]
    ]
  },
  {
    slug: "sod-calculator", short: "Pallets and rolls of sod for a lawn", group: "concrete",
    name: "Sod calculator",
    title: "Sod Calculator: Pallets and Rolls for Your Lawn",
    desc: "Work out how many pallets and pieces of sod you need for a new lawn from its area, with an allowance for cuts along edges.",
    inputs: [
      { id: "a", label: "Lawn area", unit: "ft²", value: 1500, step: 10 },
      { id: "pal", label: "Coverage per pallet", unit: "ft²", value: 450, step: 10 },
      { id: "piece", label: "Coverage per piece or roll", unit: "ft²", value: 2.67, step: 0.01 },
      { id: "waste", label: "Extra for edges and curves", unit: "%", value: 5, step: 1 }
    ],
    compute: `const t=v.a*(1+v.waste/100);return [{label:"Pallets",value:fmt(t/v.pal,2),main:true},{label:"Pallets to order",value:ceil(t/v.pal)},{label:"Pieces",value:ceil(t/v.piece)},{label:"Area in m²",value:fmt(v.a*0.092903,1)+" m²"}];`,
    body: [
      "Sod is sold by the pallet, and pallet sizes vary by farm and region from about 400 to 500 square feet. The common 16 by 24 inch piece covers 2.67 square feet. Ask your supplier for their pallet coverage and enter it for an exact count.",
      "Add about 5 percent for trimming along driveways, beds and curves, more for a yard with lots of edges. Sod is perishable and should be laid the day it's delivered, so order close to what you need and have the soil prepared first.",
      "Water new sod deeply right after installation and keep it moist for about two weeks until the roots knit into the soil."
    ],
    faqs: [
      ["How much does a pallet of sod cover?", "Usually 400 to 500 square feet, depending on the farm."],
      ["How big is a piece of sod?", "A standard slab is 16 by 24 inches, about 2.67 square feet."],
      ["How much extra sod should I order?", "About 5 percent for simple lawns and up to 10 percent for lawns with many curves."]
    ]
  },
  {
    slug: "grass-seed-calculator", short: "Pounds of seed for a new or thin lawn", group: "concrete",
    name: "Grass seed calculator",
    title: "Grass Seed Calculator: Pounds of Seed for Your Lawn",
    desc: "Calculate how many pounds of grass seed you need to seed a new lawn or overseed an existing one, by grass type and lawn area.",
    inputs: [
      { id: "a", label: "Lawn area", unit: "ft²", value: 5000, step: 100 },
      { id: "rate", label: "Grass type (new lawn seeding rate)", type: "select", options: [[7, "Tall fescue (7 lb/1,000 ft²)"], [3, "Kentucky bluegrass (3 lb/1,000 ft²)"], [8, "Perennial ryegrass (8 lb/1,000 ft²)"], [4, "Fine fescue (4 lb/1,000 ft²)"], [1, "Bermuda, hulled (1 lb/1,000 ft²)"]], value: 7 },
      { id: "mode", label: "Job", type: "select", options: [[1, "New lawn"], [0.5, "Overseeding"]], value: 1 }
    ],
    compute: `const lb=v.a/1000*v.rate*v.mode;return [{label:"Seed needed",value:fmt(lb,1)+" lb",main:true},{label:"Rate used",value:fmt(v.rate*v.mode,1)+" lb per 1,000 ft²"},{label:"Kilograms",value:fmt(lb*0.453592,1)+" kg"}];`,
    body: [
      "Seeding rates are given in pounds per 1,000 square feet and depend heavily on the grass. Small-seeded Kentucky bluegrass needs about 2 to 3 pounds, while large-seeded tall fescue and ryegrass need 6 to 10. The rates here are mid-range figures from university extension guides.",
      "Overseeding a thin lawn takes about half the new-lawn rate. Always check the bag, since seed blends and coated seed change the rate.",
      "Cool-season grasses like fescue, bluegrass and rye are best sown in early fall. Warm-season grasses like Bermuda go in late spring once the soil is warm."
    ],
    faqs: [
      ["How much grass seed for 5,000 square feet?", "About 35 lb of tall fescue for a new lawn, or about 17.5 lb to overseed."],
      ["Can I put down too much grass seed?", "Yes. Seedlings crowd each other and compete for water and light, which leads to weak, disease-prone grass."],
      ["When should I plant grass seed?", "Early fall for cool-season grasses and late spring for warm-season grasses."]
    ]
  },
  {
    slug: "topsoil-calculator", short: "Cubic yards, tons and bags of soil", group: "concrete",
    name: "Topsoil calculator",
    title: "Topsoil Calculator: Cubic Yards, Tons and Bags",
    desc: "Calculate how much topsoil or garden soil you need in cubic yards, tons and bags for a lawn, raised bed or garden.",
    inputs: [
      { id: "l", label: "Length", unit: "ft", value: 20, step: 0.5 },
      { id: "w", label: "Width", unit: "ft", value: 10, step: 0.5 },
      { id: "d", label: "Depth", unit: "in", value: 6, step: 0.5 },
      { id: "bag", label: "Bag size", unit: "ft³", value: 0.75, step: 0.25 }
    ],
    compute: `const cf=v.l*v.w*v.d/12;const cy=cf/27;return [{label:"Topsoil needed",value:fmt(cy,2)+" yd³",main:true},{label:"Approx. weight",value:fmt(cy*1.1,2)+" tons"},{label:"Bags",value:ceil(cf/Math.max(0.1,v.bag))},{label:"Cubic feet",value:fmt(cf,1)+" ft³"}];`,
    body: [
      "Topsoil volume is length times width times depth, converted to cubic yards for bulk orders. A cubic yard of dry topsoil weighs roughly 1 to 1.3 tons, more when wet; the calculator uses 1.1 tons as a typical figure.",
      "Use 4 to 6 inches under a new lawn, 8 to 12 inches for vegetable beds, and the full depth of a raised bed. Soil settles by 10 to 20 percent after watering, so overfill beds slightly.",
      "Bagged soil is handy for a few small beds. A common 40 lb bag holds about 0.75 cubic feet; anything beyond 2 to 3 yards is usually cheaper delivered in bulk."
    ],
    faqs: [
      ["How much does a yard of topsoil weigh?", "About 1 to 1.3 tons dry, and more when wet."],
      ["How many bags of soil make a yard?", "36 bags of 0.75 cubic feet, or 27 bags of 1 cubic foot."],
      ["How deep should topsoil be for a lawn?", "4 to 6 inches over the subsoil."]
    ]
  },
  {
    slug: "paver-calculator", short: "Pavers, base gravel and sand for a patio", group: "concrete",
    name: "Paver calculator",
    title: "Paver Calculator: Pavers, Base Gravel and Sand for a Patio",
    desc: "Calculate how many pavers you need for a patio or walkway, plus the gravel base and bedding sand, from area and paver size.",
    inputs: [
      { id: "l", label: "Patio length", unit: "ft", value: 12, step: 0.5 },
      { id: "w", label: "Patio width", unit: "ft", value: 12, step: 0.5 },
      { id: "pl", label: "Paver length", unit: "in", value: 8, step: 0.5 },
      { id: "pw", label: "Paver width", unit: "in", value: 4, step: 0.5 },
      { id: "base", label: "Gravel base depth", unit: "in", value: 4, step: 1 },
      { id: "waste", label: "Waste", unit: "%", value: 10, step: 1 }
    ],
    compute: `const a=v.l*v.w;const n=ceil(a*144/(v.pl*v.pw)*(1+v.waste/100));const g=a*v.base/12/27;const s=a*1/12/27;
      return [{label:"Pavers",value:n,main:true},{label:"Gravel base",value:fmt(g,2)+" yd³ ("+fmt(g*1.4,2)+" tons)"},{label:"Bedding sand (1 in)",value:fmt(s,2)+" yd³"},{label:"Patio area",value:fmt(a,0)+" ft²"}];`,
    body: [
      "Divide the patio area by the face area of one paver to get the count, then add waste. Straight running-bond layouts need about 5 to 10 percent extra; herringbone and circular patterns need 15 percent or more because of all the edge cuts.",
      "A paver patio sits on compacted gravel and a thin layer of sand. Walkways and patios typically get 4 inches of compacted base, driveways 8 to 12 inches. The sand bedding layer is about 1 inch, screeded flat before the pavers go down.",
      "Order polymeric sand separately to fill the joints once the pavers are laid. A standard 50 lb bag covers roughly 30 to 75 square feet depending on joint width."
    ],
    faqs: [
      ["How many 4x8 pavers per square foot?", "4.5 pavers, before waste."],
      ["How deep should the base be for pavers?", "About 4 inches of compacted gravel for patios and walkways, and 8 to 12 inches for driveways."],
      ["How much sand under pavers?", "About 1 inch of bedding sand over the compacted base."]
    ]
  },
  {
    slug: "pond-volume-calculator", short: "Gallons and pump size for a garden pond", group: "water",
    name: "Pond volume calculator",
    title: "Pond Volume Calculator: Gallons and Pump Size",
    desc: "Calculate how many gallons your garden or koi pond holds and what pump flow you need to circulate it, for rectangular and round ponds.",
    inputs: [
      { id: "shape", label: "Pond shape", type: "select", options: [[1, "Rectangle or square"], [2, "Round"], [3, "Oval or irregular"]], value: 1 },
      { id: "l", label: "Length (or diameter)", unit: "ft", value: 10, step: 0.5 },
      { id: "w", label: "Width", unit: "ft", value: 6, step: 0.5 },
      { id: "d", label: "Average depth", unit: "ft", value: 2, step: 0.25 },
      { id: "turn", label: "Turnover", type: "select", options: [[1, "Once per hour (koi, fish ponds)"], [0.5, "Every 2 hours (plant ponds)"]], value: 1 }
    ],
    compute: `const cf=v.shape===2?Math.PI*Math.pow(v.l/2,2)*v.d:v.shape===3?v.l*v.w*v.d*0.85:v.l*v.w*v.d;const g=cf*7.48052;
      return [{label:"Pond volume",value:fmt(g,0)+" gal",main:true},{label:"Pump flow needed",value:fmt(g*v.turn,0)+" GPH"},{label:"Liters",value:fmt(g*3.78541,0)+" L"},{label:"Liner size (with 2 ft overlap)",value:fmt(v.l+2*v.d+2,0)+" × "+fmt((v.shape===2?v.l:v.w)+2*v.d+2,0)+" ft"}];`,
    body: [
      "Pond volume is surface area times average depth, converted at 7.48 gallons per cubic foot. Ponds have shelves and sloped sides, so measure the depth in several places and use the average. For an irregular pond, the calculator applies a 0.85 factor to the length times width.",
      "Pumps are rated in gallons per hour, usually at zero head height. Fish and koi ponds should turn over their full volume at least once an hour; plant and water-garden ponds can get by with once every two hours. Buy a pump rated for your flow at the height you're lifting the water to the waterfall or filter.",
      "Liner size is the length plus twice the maximum depth plus about 2 feet of overlap, and the same for the width."
    ],
    faqs: [
      ["How many gallons is a 10x6x2 pond?", "About 900 gallons."],
      ["What size pump for a 1,000 gallon pond?", "About 1,000 gallons per hour at the head height of your waterfall or filter for a fish pond."],
      ["How do I calculate pond liner size?", "Length + 2 × max depth + 2 ft, by width + 2 × max depth + 2 ft."]
    ]
  },
  {
    slug: "carpet-calculator", short: "Square yards and roll length", group: "walls",
    name: "Carpet calculator",
    title: "Carpet Calculator: Square Yards and Roll Length",
    desc: "Calculate how much carpet you need in square feet, square yards and linear feet of a 12 or 15 foot roll, with seam and waste allowance.",
    inputs: [
      { id: "l", label: "Room length", unit: "ft", value: 14, step: 0.5 },
      { id: "w", label: "Room width", unit: "ft", value: 12, step: 0.5 },
      { id: "roll", label: "Roll width", type: "select", options: [[12, "12 ft"], [15, "15 ft"], [13.2, "13 ft 2 in"]], value: 12 },
      { id: "waste", label: "Waste and pattern match", unit: "%", value: 10, step: 1 },
      { id: "price", label: "Price per square foot (optional)", unit: "$", value: 0, step: 0.25 }
    ],
    compute: `const strips=ceil(v.w/v.roll);const lf=strips*v.l*(1+v.waste/100);const sqft=lf*v.roll;const r=[{label:"Carpet to buy",value:fmt(sqft/9,1)+" yd²",main:true},{label:"Linear feet of roll",value:fmt(lf,1)+" ft"},{label:"Strips (seams = strips − 1)",value:strips},{label:"Room area",value:fmt(v.l*v.w,0)+" ft²"}];
      if(v.price>0)r.push({label:"Carpet cost",value:"$"+fmt(sqft*v.price,2)});return r;`,
    body: [
      "Carpet comes off rolls that are usually 12 feet wide, sometimes 15. You buy a length of roll, not the exact room area, so a room wider than the roll needs a second strip and a seam. The calculator lays strips across the width and multiplies by the room length.",
      "Run the strips so that the pile faces the same way and seams fall out of high-traffic paths. Patterned carpet needs extra length to line up the design at seams; add 10 to 20 percent depending on the repeat.",
      "Carpet is often quoted per square yard. Divide square feet by 9 to convert. Pad is sold separately, usually by the square yard of room area."
    ],
    faqs: [
      ["How much carpet for a 12x14 room?", "With a 12 ft roll, one strip 14 ft long plus 10 percent, about 20.5 square yards."],
      ["How wide are carpet rolls?", "Most are 12 feet wide; some are 13 ft 2 in or 15 feet."],
      ["How do I convert square feet to square yards?", "Divide by 9."]
    ]
  },
  {
    slug: "generator-size-calculator", short: "Watts for a home backup generator", group: "energy",
    name: "Generator size calculator",
    title: "Generator Size Calculator: Running and Starting Watts",
    desc: "Work out what size generator you need from the running watts of everything you'll power and the starting surge of the largest motor.",
    inputs: [
      { id: "run", label: "Total running watts of everything at once", unit: "W", value: 3500, step: 100 },
      { id: "surge", label: "Extra starting watts of the largest motor (fridge, pump, AC)", unit: "W", value: 2200, step: 100 },
      { id: "margin", label: "Safety margin", unit: "%", value: 20, step: 5 }
    ],
    compute: `const start=v.run+v.surge;const rec=Math.max(start,v.run*(1+v.margin/100));
      return [{label:"Recommended generator",value:(Math.ceil(rec/500)*500).toLocaleString("en-US")+" W",main:true},{label:"Peak starting load",value:start.toLocaleString("en-US")+" W"},{label:"Running load + margin",value:Math.round(v.run*(1+v.margin/100)).toLocaleString("en-US")+" W"}];`,
    body: [
      "Generators have two ratings: running (rated) watts they can supply continuously, and starting (surge) watts they can deliver for a few seconds. Motors in refrigerators, well pumps, sump pumps and air conditioners draw two to three times their running power when they start.",
      "Add up the running watts of everything you want on at the same time. Then add the extra starting watts of the single largest motor, because motors rarely all start at once. The generator's starting rating must cover that peak, and its running rating should exceed your running load by about 20 percent.",
      "Typical running watts: refrigerator 700, sump pump 800 to 1,000, window AC 1,000 to 1,500, furnace fan 800, lights 60 to 300. Check appliance labels for exact numbers, and have a whole-house connection installed with a transfer switch by a licensed electrician."
    ],
    faqs: [
      ["What size generator to run a house?", "Essential circuits (fridge, sump pump, furnace fan, lights) usually need 5,000 to 7,500 watts. Whole-house coverage with central AC needs 15,000 watts or more."],
      ["What is the difference between running and starting watts?", "Running watts are continuous output. Starting watts are a short surge to start motors."],
      ["How many watts does a refrigerator need?", "About 700 running watts and up to 2,200 starting watts."]
    ]
  },
  {
    slug: "solar-panel-calculator", short: "System size and number of panels", group: "energy",
    name: "Solar panel calculator",
    title: "Solar Panel Calculator: System Size and Number of Panels",
    desc: "Estimate the solar system size in kW and the number of panels you need to cover your electricity use, from your monthly kWh and sun hours.",
    inputs: [
      { id: "kwh", label: "Monthly electricity use", unit: "kWh", value: 900, step: 10 },
      { id: "sun", label: "Peak sun hours per day (US 3.5 to 6)", unit: "h", value: 4.5, step: 0.25 },
      { id: "pw", label: "Panel wattage", unit: "W", value: 400, step: 10 },
      { id: "off", label: "Share of use to cover", unit: "%", value: 100, step: 5 },
      { id: "eff", label: "System efficiency (losses)", unit: "%", value: 80, step: 1 }
    ],
    compute: `const kw=v.kwh*v.off/100/(30.42*v.sun*v.eff/100);const n=ceil(kw*1000/Math.max(1,v.pw));
      return [{label:"System size",value:fmt(kw,2)+" kW",main:true},{label:"Panels",value:n},{label:"Estimated yearly output",value:fmt(n*v.pw/1000*v.sun*365*v.eff/100,0)+" kWh"},{label:"Roof area (≈ 18 ft² per panel)",value:fmt(n*18,0)+" ft²"}];`,
    body: [
      "Your bill shows how many kilowatt-hours you use each month. Divide that by the days in a month, the peak sun hours where you live and the system efficiency to get the system size in kilowatts. Divide by the wattage of one panel to get the panel count.",
      "Peak sun hours are the equivalent number of hours per day of full 1,000 W/m² sunlight. They range from about 3.5 in the cloudy Northeast and Pacific Northwest to 6 or more in the Southwest. NREL's PVWatts tool gives a precise figure for your address.",
      "Real systems lose 15 to 25 percent to inverter losses, heat, wiring, dust and shading, so 80 percent efficiency is a reasonable planning number. Use an installer's site survey before buying."
    ],
    faqs: [
      ["How many solar panels to power a house?", "A home using 900 kWh a month with 4.5 sun hours needs about an 8.2 kW system, or 21 panels of 400 W."],
      ["What are peak sun hours?", "The daily equivalent hours of full-strength sunlight, typically 3.5 to 6 in the US."],
      ["How much roof space do solar panels need?", "About 17 to 20 square feet per residential panel, plus setbacks required by fire code."]
    ]
  },
  {
    slug: "gas-trip-cost-calculator", short: "Fuel cost of a road trip", group: "energy",
    name: "Gas trip cost calculator",
    title: "Gas Trip Cost Calculator: Fuel Cost for a Road Trip",
    desc: "Calculate how much gas a road trip will use and what it will cost, from distance, your car's MPG and the gas price, split between passengers.",
    inputs: [
      { id: "mi", label: "Trip distance (one way)", unit: "mi", value: 300, step: 10 },
      { id: "rt", label: "Trip type", type: "select", options: [[2, "Round trip"], [1, "One way"]], value: 2 },
      { id: "mpg", label: "Fuel economy", unit: "MPG", value: 28, step: 1 },
      { id: "price", label: "Gas price", unit: "$/gal", value: 3.2, step: 0.05 },
      { id: "ppl", label: "People splitting the cost", unit: "count", value: 1, step: 1 }
    ],
    compute: `const d=v.mi*v.rt;const g=d/Math.max(1,v.mpg);const c=g*v.price;
      return [{label:"Fuel cost",value:"$"+fmt(c,2),main:true},{label:"Gallons",value:fmt(g,1)+" gal"},{label:"Per person",value:"$"+fmt(c/Math.max(1,v.ppl),2)},{label:"Cost per mile",value:"$"+fmt(v.price/Math.max(1,v.mpg),3)},{label:"Total distance",value:fmt(d,0)+" mi"}];`,
    body: [
      "Divide the trip distance by your car's miles per gallon to get the gallons used, then multiply by the price per gallon. A 600 mile round trip in a 28 MPG car at $3.20 a gallon costs about $69 in fuel.",
      "Use the highway MPG for interstate trips and the combined figure for mixed driving. Roof boxes, heavy loads, speeds over 70 mph and running the AC can each cut fuel economy by 5 to 20 percent.",
      "Gas prices vary a lot between states, so if you're crossing several, use an average of the prices along your route."
    ],
    faqs: [
      ["How do I calculate gas cost for a trip?", "Distance ÷ MPG × price per gallon."],
      ["How much gas does a 300 mile trip use?", "About 10.7 gallons in a 28 MPG car."],
      ["Does driving faster use more gas?", "Yes. Most cars lose efficiency quickly above about 55 to 60 mph."]
    ]
  },
  {
    slug: "hourly-to-salary-calculator", short: "Hourly wage to yearly, monthly and biweekly pay", group: "energy",
    name: "Hourly to salary calculator",
    title: "Hourly to Salary Calculator: Annual, Monthly and Biweekly Pay",
    desc: "Convert an hourly wage to yearly, monthly, biweekly and weekly pay, based on hours per week and weeks worked per year, including overtime.",
    inputs: [
      { id: "rate", label: "Hourly wage", unit: "$/h", value: 25, step: 0.5 },
      { id: "h", label: "Regular hours per week", unit: "h", value: 40, step: 1 },
      { id: "ot", label: "Overtime hours per week (paid 1.5×)", unit: "h", value: 0, step: 1 },
      { id: "wk", label: "Paid weeks per year", unit: "weeks", value: 52, step: 1 }
    ],
    compute: `const week=v.rate*v.h+v.rate*1.5*v.ot;const year=week*v.wk;
      return [{label:"Annual pay",value:"$"+fmt(year,0),main:true},{label:"Monthly",value:"$"+fmt(year/12,2)},{label:"Biweekly",value:"$"+fmt(year/26,2)},{label:"Weekly",value:"$"+fmt(week,2)},{label:"Daily (5-day week)",value:"$"+fmt(week/5,2)}];`,
    body: [
      "Multiply your hourly wage by hours per week, then by the weeks you're paid each year. A full-time schedule of 40 hours for 52 weeks is 2,080 hours, so a quick estimate is hourly wage times 2,080. At $25 an hour that's $52,000 a year.",
      "If you have paid time off, keep 52 weeks. If you take unpaid weeks, reduce the number. Overtime under the US Fair Labor Standards Act is paid at 1.5 times the regular rate for hours over 40 in a week for non-exempt employees.",
      "These are gross figures before taxes, Social Security, Medicare, health insurance and retirement contributions."
    ],
    faqs: [
      ["How much is $25 an hour per year?", "$52,000 a year at 40 hours a week for 52 weeks."],
      ["How many work hours are in a year?", "2,080 for a 40-hour week over 52 weeks."],
      ["How do I convert salary to hourly?", "Divide the annual salary by 2,080 for a standard full-time schedule."]
    ]
  }
,
  ...TAX_CALCS
];
