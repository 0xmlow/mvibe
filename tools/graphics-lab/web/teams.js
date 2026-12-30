// City, team name, then two or three team colours. The stickers are original drawings: no club badge or logo is copied or included.
const L=s=>s.trim().split('\n').map(r=>{const[city,name,...c]=r.split('|');return{city,name,c}});
export const TEAMS={
'NFL':L(`Arizona|Cardinals|#97233f|#000000|#ffb612
Atlanta|Falcons|#a71930|#000000|#a5acaf
Baltimore|Ravens|#241773|#000000|#9e7c0c
Buffalo|Bills|#00338d|#c60c30|#ffffff
Carolina|Panthers|#0085ca|#101820|#bfc0bf
Chicago|Bears|#0b162a|#c83803|#ffffff
Cincinnati|Bengals|#fb4f14|#000000|#ffffff
Cleveland|Browns|#311d00|#ff3c00|#ffffff
Dallas|Cowboys|#003594|#869397|#ffffff
Denver|Broncos|#fb4f14|#002244|#ffffff
Detroit|Lions|#0076b6|#b0b7bc|#ffffff
Green Bay|Packers|#203731|#ffb612|#ffffff
Houston|Texans|#03202f|#a71930|#ffffff
Indianapolis|Colts|#002c5f|#a2aaad|#ffffff
Jacksonville|Jaguars|#006778|#101820|#d7a22a
Kansas City|Chiefs|#e31837|#ffb81c|#ffffff
Las Vegas|Raiders|#000000|#a5acaf|#ffffff
Los Angeles|Chargers|#0080c6|#ffc20e|#ffffff
Los Angeles|Rams|#003594|#ffa300|#ffffff
Miami|Dolphins|#008e97|#fc4c02|#ffffff
Minnesota|Vikings|#4f2683|#ffc62f|#ffffff
New England|Patriots|#002244|#c60c30|#b0b7bc
New Orleans|Saints|#101820|#d3bc8d|#ffffff
New York|Giants|#0b2265|#a71930|#ffffff
New York|Jets|#125740|#ffffff|#000000
Philadelphia|Eagles|#004c54|#a5acaf|#ffffff
Pittsburgh|Steelers|#101820|#ffb612|#ffffff
San Francisco|49ers|#aa0000|#b3995d|#ffffff
Seattle|Seahawks|#002244|#69be28|#a5acaf
Tampa Bay|Buccaneers|#d50a0a|#34302b|#ff7900
Tennessee|Titans|#0c2340|#4b92db|#c8102e
Washington|Commanders|#5a1414|#ffb612|#ffffff`),
'NBA':L(`Atlanta|Hawks|#e03a3e|#c1d32f|#26282a
Boston|Celtics|#007a33|#ba9653|#ffffff
Brooklyn|Nets|#000000|#ffffff|#8a8d8f
Charlotte|Hornets|#1d1160|#00788c|#a1a1a4
Chicago|Bulls|#ce1141|#000000|#ffffff
Cleveland|Cavaliers|#860038|#fdbb30|#041e42
Dallas|Mavericks|#00538c|#b8c4ca|#002b5e
Denver|Nuggets|#0e2240|#fec524|#8b2131
Detroit|Pistons|#c8102e|#1d42ba|#ffffff
Golden State|Warriors|#1d428a|#ffc72c|#ffffff
Houston|Rockets|#ce1141|#000000|#c4ced4
Indiana|Pacers|#002d62|#fdbb30|#ffffff
Los Angeles|Clippers|#c8102e|#1d428a|#ffffff
Los Angeles|Lakers|#552583|#fdb927|#ffffff
Memphis|Grizzlies|#12173f|#5d76a9|#f5b112
Miami|Heat|#98002e|#f9a01b|#000000
Milwaukee|Bucks|#00471b|#eee1c6|#0077c0
Minnesota|Timberwolves|#0c2340|#78be20|#236192
New Orleans|Pelicans|#0c2340|#c8102e|#85714d
New York|Knicks|#006bb6|#f58426|#ffffff
Oklahoma City|Thunder|#007ac1|#ef3b24|#fdbb30
Orlando|Magic|#0077c0|#000000|#c4ced4
Philadelphia|76ers|#006bb6|#ed174c|#ffffff
Phoenix|Suns|#1d1160|#e56020|#f9ad1b
Portland|Trail Blazers|#e03a3e|#000000|#ffffff
Sacramento|Kings|#5a2d81|#63727a|#ffffff
San Antonio|Spurs|#000000|#c4ced4|#ffffff
Toronto|Raptors|#ce1141|#000000|#b4975a
Utah|Jazz|#002b5c|#f9a01b|#00471b
Washington|Wizards|#002b5c|#e31837|#c4ced4`),
'WNBA':L(`Atlanta|Dream|#c8102e|#418fde|#ffffff
Chicago|Sky|#418fde|#ffcd00|#ffffff
Connecticut|Sun|#0a2240|#f05023|#ffffff
Dallas|Wings|#0c2340|#c4d600|#ffffff
Golden State|Valkyries|#b38fcf|#000000|#ffffff
Indiana|Fever|#002d62|#e03a3e|#fdbb30
Las Vegas|Aces|#000000|#a7a8aa|#c8102e
Los Angeles|Sparks|#552583|#fdb927|#00788c
Minnesota|Lynx|#0c2340|#78be20|#236192
New York|Liberty|#6eceb2|#000000|#ffffff
Phoenix|Mercury|#201747|#e56020|#cb6015
Seattle|Storm|#2c5234|#fee11a|#ffffff
Washington|Mystics|#002b5c|#e03a3e|#c4ced4`),
'MLB':L(`Arizona|Diamondbacks|#a71930|#e3d4ad|#000000
Atlanta|Braves|#ce1141|#13274f|#ffffff
Baltimore|Orioles|#df4601|#000000|#ffffff
Boston|Red Sox|#bd3039|#0c2340|#ffffff
Chicago|Cubs|#0e3386|#cc3433|#ffffff
Chicago|White Sox|#27251f|#c4ced4|#ffffff
Cincinnati|Reds|#c6011f|#000000|#ffffff
Cleveland|Guardians|#00385d|#e50022|#ffffff
Colorado|Rockies|#33006f|#c4ced4|#000000
Detroit|Tigers|#0c2340|#fa4616|#ffffff
Houston|Astros|#002d62|#eb6e1f|#ffffff
Kansas City|Royals|#004687|#bd9b60|#ffffff
Los Angeles|Angels|#ba0021|#003263|#c4ced4
Los Angeles|Dodgers|#005a9c|#ef3e42|#ffffff
Miami|Marlins|#00a3e0|#ef3340|#000000
Milwaukee|Brewers|#12284b|#ffc52f|#ffffff
Minnesota|Twins|#002b5c|#d31145|#ffffff
New York|Mets|#002d72|#ff5910|#ffffff
New York|Yankees|#0c2340|#c4ced3|#ffffff
Sacramento|Athletics|#003831|#efb21e|#ffffff
Philadelphia|Phillies|#e81828|#002d72|#ffffff
Pittsburgh|Pirates|#27251f|#fdb827|#ffffff
San Diego|Padres|#2f241d|#ffc425|#ffffff
San Francisco|Giants|#27251f|#fd5a1e|#efd19f
Seattle|Mariners|#0c2c56|#005c5c|#c4ced4
St. Louis|Cardinals|#c41e3a|#0c2340|#fedb00
Tampa Bay|Rays|#092c5c|#8fbce6|#f5d130
Texas|Rangers|#003278|#c0111f|#ffffff
Toronto|Blue Jays|#134a8e|#e8291c|#ffffff
Washington|Nationals|#ab0003|#14225a|#ffffff`),
'NHL':L(`Anaheim|Ducks|#f47a38|#000000|#b9975b
Boston|Bruins|#000000|#fcb514|#ffffff
Buffalo|Sabres|#003087|#ffb81c|#ffffff
Calgary|Flames|#d2001c|#faaf19|#ffffff
Carolina|Hurricanes|#ce1126|#000000|#a4a9ad
Chicago|Blackhawks|#cf0a2c|#000000|#ffffff
Colorado|Avalanche|#6f263d|#236192|#a2aaad
Columbus|Blue Jackets|#002654|#ce1126|#a4a9ad
Dallas|Stars|#006847|#8f8f8c|#111111
Detroit|Red Wings|#ce1126|#ffffff|#111111
Edmonton|Oilers|#041e42|#ff4c00|#ffffff
Florida|Panthers|#041e42|#c8102e|#b9975b
Los Angeles|Kings|#111111|#a2aaad|#ffffff
Minnesota|Wild|#154734|#a6192e|#eaaa00
Montreal|Canadiens|#af1e2d|#192168|#ffffff
Nashville|Predators|#ffb81c|#041e42|#ffffff
New Jersey|Devils|#ce1126|#000000|#ffffff
New York|Islanders|#00539b|#f47d30|#ffffff
New York|Rangers|#0038a8|#ce1126|#ffffff
Ottawa|Senators|#c52032|#c2912c|#000000
Philadelphia|Flyers|#f74902|#000000|#ffffff
Pittsburgh|Penguins|#000000|#fcb514|#ffffff
San Jose|Sharks|#006d75|#ea7200|#000000
Seattle|Kraken|#001628|#99d9d9|#e9072b
St. Louis|Blues|#002f87|#fcb514|#ffffff
Tampa Bay|Lightning|#002868|#ffffff|#000000
Toronto|Maple Leafs|#00205b|#ffffff|#00205b
Utah|Mammoth|#010101|#69b3e7|#ffffff
Vancouver|Canucks|#00205b|#00843d|#99999a
Vegas|Golden Knights|#333f42|#b4975a|#c8102e
Washington|Capitals|#041e42|#c8102e|#ffffff
Winnipeg|Jets|#041e42|#ac162c|#ffffff`),
'MLS':L(`Atlanta|United|#80000a|#221f1f|#a19060
Austin|FC|#00b140|#000000|#ffffff
Charlotte|FC|#1a85c8|#000000|#ffffff
Chicago|Fire|#7ccdef|#ff0000|#141946
Cincinnati|FC|#f05323|#263b80|#ffffff
Colorado|Rapids|#862633|#8bb8e8|#ffffff
Columbus|Crew|#000000|#fedd00|#ffffff
Dallas|FC|#e81f3e|#2a4076|#ffffff
D.C.|United|#000000|#ef3e42|#ffffff
Houston|Dynamo|#ff6b00|#101820|#ffffff
Kansas City|Sporting|#002f65|#91b0d5|#ffffff
Los Angeles|Galaxy|#00245d|#ffd200|#ffffff
Los Angeles|FC|#000000|#c39e6d|#ffffff
Miami|Inter|#f7b5cd|#231f20|#ffffff
Minnesota|United|#231f20|#e4e5e6|#8cd2f4
Montreal|CF|#003da5|#000000|#ffffff
Nashville|SC|#ece83a|#1f1646|#ffffff
New England|Revolution|#022166|#ce0e2d|#ffffff
New York|City FC|#6cace4|#041e42|#ff671f
New York|Red Bulls|#ba0c2f|#ffc72c|#012169
Orlando|City|#633492|#fde192|#ffffff
Philadelphia|Union|#071b2c|#b19b69|#3e8ede
Portland|Timbers|#004812|#d69a00|#ffffff
Salt Lake|Real|#b30838|#013a81|#f1aa00
San Diego|FC|#697a7c|#f89e1a|#ffffff
San Jose|Earthquakes|#0067b1|#000000|#ffffff
Seattle|Sounders|#5d9741|#005595|#ffffff
St. Louis|City SC|#dd004a|#0a1e2c|#fed500
Toronto|FC|#b81137|#455560|#ffffff
Vancouver|Whitecaps|#00245e|#9dc2ea|#ffffff`),
'Premier League':L(`London|Arsenal|#ef0107|#ffffff|#063672
Birmingham|Aston Villa|#670e36|#95bfe5|#ffffff
Bournemouth|Cherries|#da291c|#000000|#ffffff
London|Brentford|#e30613|#ffffff|#000000
Brighton|Seagulls|#0057b8|#ffffff|#ffcd00
Burnley|Clarets|#6c1d45|#99d6ea|#ffffff
London|Chelsea|#034694|#ffffff|#dba111
London|Crystal Palace|#1b458f|#c4122e|#ffffff
Liverpool|Everton|#003399|#ffffff|#ffffff
London|Fulham|#000000|#ffffff|#cc0000
Leeds|United|#1d428a|#ffcd00|#ffffff
Liverpool|Reds|#c8102e|#00b2a9|#f6eb61
Manchester|City|#6cabdd|#1c2c5b|#ffffff
Manchester|United|#da291c|#fbe122|#000000
Newcastle|United|#241f20|#ffffff|#41b6e6
Nottingham|Forest|#dd0000|#ffffff|#ffffff
Sunderland|Black Cats|#eb172b|#ffffff|#211e1e
London|Tottenham|#132257|#ffffff|#ffffff
London|West Ham|#7a263a|#1bb1e7|#f3d459
Wolverhampton|Wolves|#fdb913|#231f20|#ffffff`),
'World football':L(`Barcelona|Barça|#004d98|#a50044|#edbb00
Madrid|Real|#ffffff|#00529f|#febe10
Madrid|Atlético|#cb3524|#ffffff|#272e61
Sevilla|Sevilla|#d8061c|#ffffff|#000000
Munich|Bayern|#dc052d|#ffffff|#0066b2
Dortmund|Borussia|#fde100|#000000|#ffffff
Leverkusen|Bayer|#e32221|#000000|#ffffff
Milan|AC Milan|#fb090b|#000000|#ffffff
Milan|Inter|#010e80|#000000|#a29161
Turin|Juventus|#000000|#ffffff|#ffffff
Rome|Roma|#8e1f2f|#f0bc42|#ffffff
Naples|Napoli|#12a0d7|#ffffff|#003c82
Paris|Saint-Germain|#004170|#da291c|#ffffff
Marseille|OM|#2faee0|#ffffff|#ffffff
Amsterdam|Ajax|#d2122e|#ffffff|#000000
Lisbon|Benfica|#e83030|#ffffff|#ffffff
Porto|Porto|#00428c|#ffffff|#ffffff
Glasgow|Celtic|#016f4a|#ffffff|#ffffff
Glasgow|Rangers|#1b458f|#ffffff|#d71920
Istanbul|Galatasaray|#a90432|#fdb912|#ffffff
Buenos Aires|Boca|#0a2342|#f3b229|#ffffff
Buenos Aires|River|#ffffff|#e2001a|#000000
Rio|Flamengo|#c52613|#000000|#ffffff
Mexico City|América|#fde047|#00205b|#ffffff
Guadalajara|Chivas|#cd1f2d|#ffffff|#0a2240`),
'Countries':L(`Argentina|Argentina|#74acdf|#ffffff|#f6b40e
Australia|Australia|#ffcd00|#00843d|#ffffff
Belgium|Belgium|#c8102e|#000000|#fdda24
Brazil|Brazil|#ffdc02|#009739|#012169
Canada|Canada|#d80621|#ffffff|#ffffff
Colombia|Colombia|#fcd116|#003893|#ce1126
Croatia|Croatia|#ff0000|#ffffff|#171796
Egypt|Egypt|#ce1126|#000000|#ffffff
England|England|#ffffff|#cf081f|#00247d
France|France|#002654|#ed2939|#ffffff
Germany|Germany|#ffffff|#000000|#dd0000
Ghana|Ghana|#ffffff|#006b3f|#fcd116
Ireland|Ireland|#169b62|#ff883e|#ffffff
Israel|Israel|#0038b8|#ffffff|#ffffff
Italy|Italy|#0066b2|#ffffff|#009246
Jamaica|Jamaica|#009b3a|#fed100|#000000
Japan|Japan|#002b7f|#ffffff|#bc002d
Mexico|Mexico|#006847|#ce1126|#ffffff
Morocco|Morocco|#c1272d|#006233|#ffffff
Netherlands|Netherlands|#f36c21|#ffffff|#21468b
Nigeria|Nigeria|#008751|#ffffff|#ffffff
Portugal|Portugal|#c8102e|#006600|#ffcc00
Senegal|Senegal|#00853f|#fdef42|#e31b23
South Korea|South Korea|#cd2e3a|#0047a0|#ffffff
Spain|Spain|#aa151b|#f1bf00|#ffffff
Ukraine|Ukraine|#ffd700|#0057b7|#ffffff
United States|USA|#0a3161|#b31942|#ffffff
Uruguay|Uruguay|#55b5e5|#000000|#ffffff`)};
