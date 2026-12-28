// The bench for the buildings (issue 349): each building as it is in the game beside a painted one with finer shapes, in the real game's light, with an answer for each.
// Built from proto/buildings/*.js (kit: the shared surfaces, their shader and the shapes; houses, works, sea: the buildings; list) and the stage of proto/models.js, on top of index.html, whose
// file is not changed. The page is as large as the game, so it is not committed. The same arguments as proto/models.js:
//   node proto/buildings.js                                                              builds proto/buildings.html
//   node proto/buildings.js out.jpg '[{"m":"villa1","scene":"close","on":"b"}]' [columns]   takes pictures; KB_MEASURE measures flicker and time a picture
//   node proto/buildings.js sheet.png sheet villa1                                       the sixteen shared surfaces, and their relief
process.env.KB_SET='buildings';require('./models.js');
