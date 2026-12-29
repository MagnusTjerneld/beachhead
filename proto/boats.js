// The bench for the boats and ships: each as it is in the game now beside a proposed one, painted and with finer shapes, on the water in the real game's light.
// Built from proto/boats/*.js (kit: hulls, sails and fittings on top of the building kit; small, ships: the proposed boats; list) and the stage of proto/models.js, on top of
// index.html, which holds the boats as they are and whose file is not changed. The page is as large as the game, so it is not committed. The same arguments as proto/models.js:
//   node proto/boats.js                                                              builds proto/boats.html
//   node proto/boats.js out.jpg '[{"m":"kryss","scene":"close","on":"b"}]' [columns]     takes pictures; KB_MEASURE measures flicker and time a picture
process.env.KB_SET='boats';require('./models.js');
