/**
 * Size guide. Values are BODY measurements in centimetres and are indicative
 * guidance only — replace them with the manufacturer's graded garment
 * measurements before launch.
 */
export const WAIST_GUIDE = {
  caption: "Jeans — body measurements (cm)",
  columns: ["Size (waist)", "Waist", "Hip", "Inseam (regular)"],
  rows: [
    ["28", "71–73", "88–90", "81"],
    ["29", "74–76", "91–93", "81"],
    ["30", "76–78", "93–95", "82"],
    ["31", "79–81", "96–98", "82"],
    ["32", "81–83", "98–100", "83"],
    ["33", "84–86", "101–103", "83"],
    ["34", "86–88", "103–105", "84"],
    ["36", "91–93", "108–110", "84"],
    ["38", "96–98", "113–115", "85"],
  ],
};

export const ALPHA_GUIDE = {
  caption: "Sets — body measurements (cm)",
  columns: ["Size", "Chest", "Waist", "Hip"],
  rows: [
    ["XS", "84–88", "70–74", "86–90"],
    ["S", "89–94", "75–80", "91–96"],
    ["M", "95–100", "81–86", "97–102"],
    ["L", "101–106", "87–92", "103–108"],
    ["XL", "107–113", "93–99", "109–115"],
    ["XXL", "114–120", "100–106", "116–122"],
  ],
};

export const HOW_TO_MEASURE = [
  { term: "Chest", text: "Measure around the fullest part of the chest, under the arms, keeping the tape horizontal." },
  { term: "Waist", text: "Measure around your natural waistline, where you normally wear your trousers." },
  { term: "Hip", text: "Measure around the fullest part of the seat, feet together." },
  { term: "Inseam", text: "Measure from the crotch seam to the bottom of the ankle along the inside of the leg." },
];
