"""The 240 ready-made workflows. python3 tools/workflows.py writes web/workflows.json. tools/workflowtest.py draws every one and makes its picture.
A line is: id | name | what it is for | the job. Jobs are exactly what the lab's make tool takes, so an AI and a person get the same result."""
import json, os
W = []
def group(name, *rows):
    for i, n, d, job, *o in rows:
        W.append(dict(id=i, name=n, group=name, about=d, make=job, **(o[0] if o else {})))
D = lambda design, *words, **k: dict(design=design, words=list(words), **k)
Q = lambda style, colour, words, name, role='', show='', **k: dict(quote=dict(words=words, name=name, role=role, show=show, style=style, colour=colour), **k)
M = lambda name, *words, **k: dict(meme=dict(name=name, words=list(words)), **k)
O = lambda design, big, *words, **k: dict(design=design, big=big, words=list(words), **k)
def C(theme, how, words, line='', ground='#f8f6f0', ink='#0d0d0d', room='Room at the top', count=9, size='Instagram 4:5', seed=3, f='N3W Redacted', **k):
    L = [dict(t='t', text=words, x=.07, y=.06, w=.86, h=.2, f=f, ink=ink)] + ([dict(t='t', text=line, x=.07, y=.275, w=.86, h=.03, f='Messapia Bold', ink=ink)] if line else [])
    return dict(collage=dict({'from': theme}, how=how, count=count, room=room, seed=seed, air=.3), layers=L, ground=ground, size=size, **k)
L_ = lambda system, inks, picture, *words, **k: dict(poster={x: v for x, v in dict(system=system, inks=inks, picture=picture, voice=k.pop('voice', None), finish=k.pop('finish', None), worn=k.pop('worn', None)).items() if v is not None}, words=list(words), **k)
def P(pattern, colours, words=None, size='phone', box='#f8f6f0', ink='#0d0d0d', f='N3W Redacted', **k):
    L = [dict(t='p', id=pattern, x=0, y=0, w=1, h=1, **(dict(c=colours) if colours else {}))]
    if words: L += [dict(t='b', x=.1, y=.4, w=.8, h=.2, fill=box, round=0), dict(t='t', text=words, x=.15, y=.44, w=.7, h=.12, f=f, ink=ink)]
    return dict(layers=L, size=size, **k)
STORY, ALL3, POST = ['ig-story'], ['ig-portrait', 'ig-story', 'x-post'], ['ig-square', 'x-post']

group('Events and invites',
 ('roof-party', 'Roof party flyer', 'A party in one picture, with a story to match.', D('Party, big object', 'ROOF\nPARTY', 'SATURDAY', 'COME EARLY', social=['ig-portrait', 'ig-story'])),
 ('open-studio', 'Open studio', 'Ask people in to see what you make.', D('Exhibition, full picture', 'OPEN\nSTUDIO', 'SATURDAY NOON TO SIX', 'COME AND LOOK')),
 ('gallery-opening', 'Gallery opening', 'Your show, dates and doors, ready to print.', D('Exhibition poster', 'YOUR SHOW TITLE', 'YOUR NAME\nNEW WORK', 'OPENS FRIDAY\n6 TO 9 PM')),
 ('gig-poster', 'Gig poster', 'One band, one night, one picture.', D('Gig poster', 'ONE LOUD\nNIGHT', 'FRIDAY', 'DOORS 8 PM')),
 ('live-music-story', 'Live music story', 'A tall version for stories, reels and TikTok.', D('Live music, big object', 'LIVE\nMUSIC', 'THURSDAY', 'BRING A FRIEND', social=['ig-story', 'tiktok'])),
 ('film-night', 'Film night', 'The film, the hour and the popcorn.', D('Film night, sun and object', 'STARTS AT EIGHT', 'FILM\nNIGHT', 'POPCORN IS ON US')),
 ('workshop-signup', 'Workshop sign up', 'Teach something. Say what people will make.', D('Workshop, big object', 'MAKE A\nPOSTER', 'TWO HOURS, NO EXPERIENCE', 'SAVE A PLACE')),
 ('block-market', 'Block market', 'Stalls, bread, flowers and one date.', D('Market, checkers', 'BLOCK\nMARKET', 'SUNDAY', 'COME HUNGRY')),
 ('artist-talk', 'Artist talk', 'A speaker, a subject and a chair.', D('Talk, side by side', 'AN EVENING TALK', 'HOW I\nMADE IT', 'One hour, then questions.', 'SAVE A SEAT')),
 ('save-the-date', 'Save the date', 'For weddings, big birthdays and long lunches.', D('Save the date, quiet frame', 'SAVE THE DATE', 'JUNE\nTHE NINTH', 'DETAILS TO FOLLOW', 'WITH LOVE')),
 ('running-club', 'Running club', 'Where to meet, how far, how fast.', D('Running club, big object', 'RUN\nWITH US', 'TUESDAYS AT SEVEN', 'ALL SPEEDS')),
 ('game-night', 'Game night', 'Cards, dice and house rules.', D('Game night, checkers', 'GAME\nNIGHT', 'WEDNESDAY', 'BRING SNACKS')),
 ('club-night', 'Club night story', 'Loud, tall and quick to read.', D('Club flyer', 'DANCE\nTILL LATE', 'Friday, doors at nine')),
 ('watch-party', 'Watch party', 'Everyone on one sofa.', D('Game day', 'GAME\nDAY', 'Doors at noon. Bring your colours.')),
 ('road-trip', 'Road trip', 'Say who is driving.', D('Road trip', 'ROAD\nTRIP')),
 ('lost-cat', 'Lost cat notice', 'Clear enough to read from across the street.', D('Lost and found, big object', 'HAVE YOU\nSEEN HIM', 'LOST CAT', 'CALL IF FOUND')),
 ('garden-day', 'Community garden day', 'Gloves, water, neighbors.', C('Garden', 'Corner garden', 'GARDEN DAY', 'SATURDAY AT TEN. BRING GLOVES.')),
 ('pizza-night', 'Pizza night', 'A story for tonight.', D('Pizza night', 'PIZZA\nNIGHT', 'Friday from six')),
 ('open-mic', 'Open mic', 'Five minutes each. Say yes.', D('Live music, sideways', 'OPEN MIC', 'Five minutes each.\nSongs, jokes or poems.', 'THURSDAY', 'SIGN UP AT 7', 'ALL AGES', 'COME AND TRY')),
 ('event-cover', 'Event page cover', 'The wide picture at the top of an event page.', D('Banner, two halves 1', 'YOUR EVENT\nNAME', 'Day, time and place', 'Get tickets', social=['event'])))
group('Shop and small business',
 ('new-print-drop', 'New print for sale', 'One work, its size and where to buy it.', D('Work for sale', 'YOUR TITLE', '24 X 36 IN, EDITION OF 10', 'YOURSITE.COM')),
 ('weekend-sale', 'Weekend sale', 'One big number and an end date.', D('Sale, big number', 'THE WEEKEND SALE', '20%', 'EVERYTHING\nMUST GO', 'Ends on Sunday night.', 'SHOP NOW')),
 ('new-arrival', 'New arrival', 'One new thing, shown large.', D('New arrival, big object', 'JUST IN')),
 ('we-are-open', 'We are open', 'Your hours for the window and the feed.', D('Open now, sun and object', 'COME ON IN', 'WE ARE\nOPEN', 'MON TO SAT   9 TO 6')),
 ('closed-today', 'Closed today', 'A polite way to be shut.', D('Closed today, big object', 'CLOSED\nTODAY')),
 ('gift-card', 'Gift card', 'Print it, fold it, hand it over.', D('Gift card, round window', 'A GIFT\nFOR YOU')),
 ('free-delivery', 'Free delivery', 'The offer in four seconds.', D('Free delivery, big object', 'WE BRING\nIT TO YOU')),
 ('price-list', 'Price list', 'A clean list for the counter.', D('Price list, quiet frame', 'PRICES', 'CUT FORTY\nCOLOR NINETY', 'TAX INCLUDED', 'ASK US ANYTHING')),
 ('menu-receipt', 'Menu as a receipt', 'The menu, printed like a till roll.', D('Price list, receipt', 'TODAY', 'THE LUNCH MENU', 'Egg and cheese', '6', 'Tuna melt', '11', 'Soup of the day', '8', 'Pickle', '1', 'Coffee', '3', 'TOTAL', 'TASTY', 'ORDER AT THE COUNTER')),
 ('kind-review', 'A kind review', 'Put a real review from a customer here. Use their words only.', D('Review, quiet frame', 'A CUSTOMER SAID', 'PASTE A REAL\nREVIEW HERE', 'CUSTOMER NAME', 'YOURSITE.COM')),
 ('sold-sign', 'Sold', 'Say it sold and say thank you.', D('Sold', 'Thank you for giving it a home')),
 ('shop-banner', 'Shop banner', 'The wide picture at the top of a store page.', D('Banner, picture right 1', 'NEW WORK\nIN THE SHOP', 'Made to order in New York', social=['email'])),
 ('sticker-sale', 'Sticker price sale', 'Loud, quick, square.', D('Sticker sale', 'SALE', 'This weekend only')),
 ('now-hiring', 'Now hiring', 'Find good people.', D('Now hiring, big object', 'COME WORK\nWITH US', 'WE ARE HIRING', 'APPLY TODAY')),
 ('meet-the-maker', 'Meet the maker', 'Put a face to the work.', D('Meet the team, half and half', 'MEET\nTHE MAKER', 'The first in, the last out.', 'SAY HELLO')),
 ('launch-day', 'Launch day', 'It is ready. Say so.', D('Launch, big object', 'IT IS\nREADY', 'LIVE TODAY', 'TRY IT NOW', social=ALL3)),
 ('coming-soon', 'Coming soon', 'A hint, with no promises.', D('Coming soon, sun and object', 'COMING SOON', 'ALMOST\nREADY', 'YOURSITE.COM')),
 ('milestone', 'We made it to', 'Thank the people who got you there.', D('Milestone, big number', 'THANK YOU', '100', 'HAPPY\nCUSTOMERS', 'Change this to\nyour own number.', 'HERE IS TO MORE')),
 ('business-card', 'Business card', 'Name, trade and a way to reach you.', D('Business card, quiet frame', 'YOUR TRADE', 'YOUR\nNAME', 'NEW YORK', 'YOURSITE.COM')),
 ('newsletter-top', 'Newsletter top', 'The picture above your letter.', D('Newsletter, magazine', 'THE LETTER', social=['substack', 'email'])))
group('Posts for every place',
 ('out-now', 'Out now', 'One announcement, cut for five places.', D('Story announcement', 'OUT NOW', 'LINK IN BIO', social=['ig-story', 'ig-portrait', 'x-post', 'li-post', 'pinterest'])),
 ('video-thumbnail', 'Video thumbnail', 'Four words and one face or thing.', D('Video thumbnail', 'I DREW\nTHE SAME\nFLOWER')),
 ('tried-it', 'I tried it for a week', 'A thumbnail with a question in it.', D('Video cover, thumbnail', 'I TRIED IT\nFOR A WEEK', 'WATCH NOW')),
 ('profile-banner', 'Profile banner', 'A header for X, YouTube and LinkedIn at once.', D('Wide banner', 'YOUR NAME', 'YOURSITE.COM', social=['x-header', 'yt-banner', 'li-banner'])),
 ('before-after', 'Before and after', 'The same thing, twice.', D('Before and after', 'BEFORE', 'AFTER')),
 ('three-up', 'Three versions', 'One picture, three moods.', D('Three up', 'SAME PICTURE, THREE MOODS')),
 ('how-to-five', 'How to, in five steps', 'A tall list people save.', D('How to, list', 'HOW TO\nSTART', '1', 'Pick one thing', '2', 'Do it badly', '3', 'Do it again', '4', 'Show a friend', '5', 'Keep going', 'TRY IT TODAY')),
 ('stop-doing', 'Five things to stop', 'Short, useful, a little rude.', D('Common mistakes, swiss', 'SAVE THIS', 'FIVE THINGS\nTO STOP DOING', 'DO THIS INSTEAD')),
 ('did-you-know', 'Did you know', 'One true fact, set large.', D('Did you know, big number', 'DID YOU KNOW', '472', 'SUBWAY\nSTATIONS', 'That is how many\nNew York has.', 'FOLLOW FOR MORE')),
 ('myth-fact', 'Myth and fact', 'Clear something up.', D('Myth and fact, big object', 'NOT\nQUITE')),
 ('recipe-card', 'Recipe card', 'A recipe people can keep.', D('Recipe, magazine', 'SUNDAY SAUCE', 'SERVES SIX', 'Low heat, long wait.\nBread is not optional.', 'GET COOKING')),
 ('reading-list', 'Reading list', 'Five books, no ranking.', D('Reading list, quiet frame', 'FIVE GOOD BOOKS', 'READ\nTHESE NEXT', 'FOR LONG TRAINS   FOR LATE NIGHTS', 'START TONIGHT')),
 ('weekly-plan', 'This week', 'Five small plans for the week.', D('Weekly plan', 'THIS WEEK', 'Finish one thing', 'Call a friend', 'Walk home once', 'Cook twice', 'Sleep early')),
 ('photo-dump', 'Photo dump cover', 'The first slide of many.', D('Photo dump, full picture', 'LATELY')),
 ('vote', 'Vote with an emoji', 'Ask a question people can answer in one tap.', D('Vote with an emoji', 'WHICH ONE\nARE YOU', 'Ready', 'Asleep', 'Busy', 'Winging it')),
 ('question', 'Ask a question', 'For the comments.', D('Question, checkers', 'WHAT WOULD\nYOU KEEP')),
 ('case-study', 'Case study', 'What you did, for whom, and what changed.', D('Case study, swiss')),
 ('contact-sheet', 'Contact sheet', 'A roll of your pictures on one page.', D('Contact sheet', 'YOUR CITY, ROLL 1')),
 ('link-preview', 'Link preview', 'The picture that shows when you share a link.', D('Launch, thumbnail', 'READ\nTHIS', 'NEW ON THE SITE', social=['link', 'x-post'])),
 ('avatar', 'Profile picture', 'A cutout on a flat colour, square and round safe.', dict(layers=[dict(t='c', name='Open eye flower', x=.12, y=.12, w=.76, h=.76)], ground='#2962ff', size='avatar')))
group('Quotes, podcasts and music',
 ('guest-quote', 'Guest quote', 'One line from a guest, with their portrait. Use their real words.', Q('Half portrait', 'Blue', 'Paste what your guest really said.', 'Guest name', 'What they do', 'YOUR SHOW')),
 ('big-words-quote', 'Big words', 'When the words are enough.', Q('Big words', 'Paper', 'Paste one short line here.', 'Your name')),
 ('full-portrait-quote', 'Full portrait quote', 'The face fills the card.', Q('Full portrait', 'Night', 'Paste what your guest really said.', 'Guest name', 'What they do', 'YOUR SHOW')),
 ('round-portrait-quote', 'Round portrait quote', 'Friendly, for customers and teams.', Q('Round portrait', 'Mint', 'Paste what your customer really said.', 'Customer name', 'Customer')),
 ('message-quote', 'Quote as a message', 'It looks like a text from a friend.', Q('Message', 'Sky', 'Paste a real message you may share.', 'Friend')),
 ('front-page-quote', 'Front page quote', 'Old newspaper, new news.', Q('Front page', 'Paper', 'Paste one short line here.', 'Your name', 'Today')),
 ('side-strip-quote', 'Side strip quote', 'For a series, so they match.', Q('Side strip', 'Brick', 'Paste one short line here.', 'Your name', 'Number one')),
 ('only-words-quote', 'Only words', 'No picture. No fuss.', Q('Only words', 'Lilac', 'The city is a garden that forgot to sleep.', 'MLow')),
 ('podcast-episode', 'Podcast episode', 'Number, title and a play button in words.', D('Podcast, big number', 'NEW EPISODE', 'EP 1', 'PRESS\nPLAY', 'An hour of talk about\none good question.', 'LISTEN NOW')),
 ('podcast-cover', 'Podcast cover', 'Square, bold, readable at thumb size.', D('Podcast, sun and object', 'A SHOW ABOUT', 'YOUR\nSHOW', 'NEW EVERY WEEK', social=['podcast', 'spotify'])),
 ('album-cover', 'Album cover', 'A square for your songs.', D('Album cover', 'YOUR NAME', 'YOUR ALBUM TITLE')),
 ('single-cover', 'Single cover', 'One song, one object.', D('Album cover, big object', 'ONE\nSONG')),
 ('playlist-cover', 'Playlist cover', 'For the songs you play on repeat.', D('Playlist, round window', 'WALK\nHOME')),
 ('track-list', 'Track list', 'The songs in order, on a till roll.', D('Playlist, receipt', 'SIDE A')),
 ('magazine-cover', 'Magazine cover', 'You, on the front of something.', D('Magazine cover', 'BLOOM', 'THE FIRST ISSUE', '9 THINGS TO DO TODAY', 'NO. 1')),
 ('book-cover', 'Book cover', 'A title, a name and one strong picture.', D('Book cover', 'YOUR\nBOOK TITLE', 'YOUR NAME')),
 ('sound-check', 'Sound check pattern', 'A moving design with your title on it.', dict(memory='Spectrogram', size='ig-square')),
 ('vinyl-memory', 'Vinyl sleeve', 'A record of one night.', dict(memory='Vinyl', size='ig-square')),
 ('setlist', 'Setlist', 'What you played, in order.', dict(memory='Setlist', size='ig-portrait')),
 ('now-playing', 'Now playing', 'A player screen for your track.', dict(memory='Now Playing', size='ig-square')))
group('Cards and kind words',
 ('birthday-stickers', 'Birthday card', 'Stickers and one big wish.', D('Birthday stickers', 'HAPPY\nBIRTHDAY', 'FROM ALL OF US')),
 ('birthday-lap', 'Another lap', 'For the friend who hates birthday cards.', D('Birthday, big object', 'ANOTHER\nLAP', 'HAPPY BIRTHDAY', 'MAKE A WISH')),
 ('thank-you', 'Thank you', 'Small, warm, square.', D('Thank you', 'It meant a lot')),
 ('love-note', 'Love note', 'Send it for no reason.', D('Love note', 'I am very glad you exist')),
 ('congratulations', 'You did it', 'For exams, jobs and moving pianos.', D('Congratulations, big object', 'YOU\nDID IT')),
 ('new-baby', 'New baby', 'A name and a day.', D('New baby, round window', 'HELLO\nLITTLE ONE')),
 ('new-home', 'New home', 'We moved. Come over.', D('New home, half and half', 'WE\nMOVED')),
 ('graduation', 'Graduation', 'Caps up.', D('Graduation, full picture', 'ALL\nDONE')),
 ('anniversary', 'Anniversary', 'Still here, still laughing.', D('Anniversary, quiet frame', 'STILL US', 'STILL\nYOU')),
 ('winter-card', 'Winter card', 'For whichever holiday you keep.', D('Winter holidays, sun and object', 'FROM ALL OF US', 'WARM\nWISHES', 'SEE YOU IN THE NEW YEAR')),
 ('new-year', 'New year', 'One number, one wish.', D('New year, swiss', 'HERE WE GO', 'NEW\nYEAR')),
 ('valentine', 'Valentine', 'Flowers that look back.', C('Garden', 'Hero and friends', 'BE MINE', 'OR AT LEAST GET LUNCH', ground='#ffd7e0', ink='#8a1236')),
 ('get-well', 'Get well', 'Soup in picture form.', dict(layers=[dict(t='t', text='FEEL\nBETTER', x=.08, y=.07, w=.84, h=.36, f='Anton'), dict(t='c', name='Potted eye flower', x=.2, y=.46, w=.6, h=.48)], ground='#cfe8d5', size='Instagram 4:5')),
 ('postcard', 'Greetings from', 'A postcard from wherever you are.', dict(memory='Greetings From', size='ig-portrait')),
 ('morning-note', 'Morning note', 'Be kind to the morning.', D('Morning note, sun and object', 'A SMALL REMINDER', 'BE KIND TO\nTHE MORNING')),
 ('keep-going', 'Keep going', 'One more block.', D('Keep going, across the middle', 'ONE MORE\nBLOCK', 'KEEP WALKING')),
 ('rest-day', 'Rest day', 'Permission slip.', D('Rest, quiet frame', 'TODAY', 'DO\nNOTHING')),
 ('definition', 'A word defined', 'Make up a word and explain it.', D('Definition, museum label', 'BRUNCH', 'Breakfast, but late,\nwith a line outside.', 'NOUN', 'SAY IT SLOWLY')),
 ('house-rules', 'House rules', 'Print it for the kitchen wall.', D('Rules for making, four squares', 'HOUSE\nRULES', 'SHOES\nOFF', 'WASH YOUR CUP')),
 ('note-to-self', 'Note to self', 'Put it where you will see it.', D('Morning note, sun and object', 'NOTE TO SELF', 'CALL YOUR\nMOTHER', 'SHE KNOWS')))
group('Memes and jokes',
 ('two-buttons', 'Two hard choices', 'Yes to one, no to the other.', M('No, yes', 'ONE MORE EPISODE', 'BED AT TEN')),
 ('three-choices', 'No, maybe, yes', 'Three options, one winner.', M('No, maybe, yes', 'TAXI', 'SUBWAY', 'WALK AND COMPLAIN')),
 ('getting-better', 'Getting better', 'Four steps up.', M('Getting better', 'A SANDWICH', 'A HOT SANDWICH', 'A HOT SANDWICH AT 2 AM', 'SOMEONE ELSE MADE IT')),
 ('versus', 'Versus', 'Two fighters, no referee.', M('Versus', 'ME', 'THE FITTED SHEET')),
 ('how-it-started', 'How it started', 'And how it is going.', M('How it started', 'I WILL JUST TIDY ONE SHELF', 'I LIVE ON THE FLOOR NOW')),
 ('expected-got', 'Expected, got', 'The picture and the truth.', M('Expected, got', 'A QUICK CALL', 'THREE HOURS')),
 ('starter-pack', 'Starter pack', 'Everything you need to be that person.', M('Starter pack', 'THE NEW IN TOWN STARTER PACK')),
 ('tier-list', 'Tier list', 'Rank something that did not ask.', M('Tier list')),
 ('alignment-chart', 'Alignment chart', 'Nine kinds of person.', M('Alignment chart')),
 ('iceberg', 'Iceberg', 'What people see and what is under it.', M('Iceberg')),
 ('bingo-card', 'Bingo card', 'For meetings, weddings and long flights.', M('Bingo', 'MEETING BINGO')),
 ('pie-chart', 'Honest pie chart', 'Where the day really went.', M('Pie chart', 'WHERE MY DAY WENT')),
 ('two-circles', 'Two circles', 'You, in the middle.', M('Two circles')),
 ('breaking-news', 'Breaking news', 'Local cat has opinions.', M('Breaking news', 'LOCAL CAT SITS IN BOX', 'BOX WAS EXPENSIVE')),
 ('warning-sign', 'Warning sign', 'Keep them away from your lunch.', M('Warning sign', 'WARNING')),
 ('wanted-poster', 'Wanted poster', 'For whoever took the good chair.', M('Wanted', 'WANTED')),
 ('trading-card', 'Trading card', 'Make a friend into a card.', M('Trading card')),
 ('to-do-list', 'To do list', 'One item done, and it was writing the list.', M('To do list', 'TO DO')),
 ('error-window', 'Error window', 'Monday has stopped working.', M('Error window', 'MONDAY', 'MONDAY HAS STOPPED WORKING')),
 ('film-credits', 'Film credits', 'Your life, with a cast.', M('Film credits')))
group('Letters made of things',
 ('ketchup-letters', 'Written in ketchup', 'Any two words in ketchup.', O('Ketchup poster', 'EXTRA\nSAUCE', 'ASK AT THE COUNTER')),
 ('burger-letters', 'Burger letters', 'For a cookout.', O('Burger night', 'BURGER\nNIGHT', 'THURSDAY   UNTIL WE RUN OUT')),
 ('pizza-letters', 'Pizza letters', 'A slice of a word.', O('Pizza by the slice', 'SLICE', 'HOT NOW')),
 ('bagel-letters', 'Bagel letters', 'Be early.', O('Bagel run', 'BAGEL\nRUN', 'BE EARLY')),
 ('ice-cream-letters', 'Ice cream letters', 'Two scoops of type.', O('Ice cream truck', 'TWO\nSCOOPS', 'CASH OR CARD')),
 ('balloon-letters', 'Balloon letters', 'A name in balloons.', O('Birthday balloons', 'HOORAY', 'CAKE AT SEVEN')),
 ('firework-letters', 'Firework letters', 'Wide, for the big night.', O('Fireworks', 'BOOM', 'LOOK UP')),
 ('cat-letters', 'Cat letters', 'Letters that sat down.', O('Cat show', 'MEOW', 'HE KNOWS WHERE HE IS')),
 ('dachshund-letters', 'Dachshund letters', 'Long word, long dog.', O('Dachshund club', 'LONG\nDOG', 'SUNDAYS   THE BIG LAWN')),
 ('butterfly-letters', 'Butterfly letters', 'They come to you.', O('Butterfly house', 'FLY', 'THEY COME TO YOU')),
 ('flower-letters', 'Flower letters', 'Planted by hand.', O('Flower letters', 'GROW', 'PLANTED BY HAND')),
 ('neon-letters', 'Neon sign', 'For a window.', O('Neon sign', 'COME\nIN', 'RING THE BELL')),
 ('marquee-letters', 'Theatre marquee', 'Your name in lights.', O('Marquee', 'TONIGHT', 'NO REFUNDS   NO REGRETS')),
 ('graffiti-letters', 'Spray paint letters', 'Nobody has to clean it.', O('Spray paint', 'HELLO', 'CORNER OF THE BLOCK')),
 ('taxi-letters', 'Taxi letters', 'The meter is running.', O('Taxi', 'UPTOWN', 'METER IS RUNNING')),
 ('chrome-letters', 'Chrome letters', 'Shiny, for a release.', O('Chrome', 'OUT\nNOW', 'EVERYWHERE')),
 ('brick-letters', 'Toy brick letters', 'Ages 4 to 94.', O('Toy bricks', 'BUILD', 'AGES 4 TO 94')),
 ('ransom-letters', 'Ransom note', 'We have your charger.', O('Ransom note', 'WE HAVE\nYOUR CHARGER', 'COME ALONE')),
 ('slime-letters', 'Slime letters', 'Do not eat.', O('Slime', 'EWWW', 'DO NOT EAT')),
 ('jelly-letters', 'Jelly letters', 'Please do not shake.', O('Jelly', 'WOBBLE', 'PLEASE DO NOT SHAKE')))
group('Collages, patterns and wallpaper',
 ('garden-collage', 'Garden collage', 'Flowers grow in from the corner.', C('Garden', 'Corner garden', 'IT GROWS', 'WHETHER YOU LOOK OR NOT')),
 ('new-york-collage', 'New York collage', 'The whole city in one pile.', C('New York', 'Hero and friends', 'NEW YORK', 'IT NEVER SITS STILL', ground='#ffd23f')),
 ('toy-box-collage', 'Toy box collage', 'Everything falls out at once.', C('Toy box', 'Falling', 'PLAY', 'NO INSTRUCTIONS', ground='#ff6f61')),
 ('sea-collage', 'Sea collage', 'A ring of sea things.', C('Sea', 'Orbit', 'LOW TIDE', 'LOOK BUT PUT IT BACK', ground='#bfe3f0')),
 ('animal-parade', 'Animal parade', 'Everyone stands in line.', C('Animals', 'Standing row', 'NEIGHBORS', 'ALL OF THEM')),
 ('specimen-sheet', 'Specimen sheet', 'Straight rows, like a museum drawer.', C('Relics', 'Specimen sheet', 'FOUND', 'IN ORDER', count=16)),
 ('chrome-orbit', 'Chrome orbit', 'Shiny things around nothing.', C('Chrome and glass', 'Orbit', 'SHINY', 'DO NOT TOUCH', ground='#0d0d0d', ink='#f0ece4')),
 ('cut-paper-pile', 'Cut paper pile', 'Layers that overlap.', C('Cut paper', 'Cut paper pile', 'PAPER', 'SCISSORS OPTIONAL')),
 ('fuzzy-totem', 'Fuzzy totem', 'Stacked up the middle.', C('Fuzzy and bright', 'Totem', 'WHY NOT', 'IT STANDS UP', ground='#d9c8ff', count=5)),
 ('blue-white-table', 'Blue and white', 'Porcelain things, loosely laid.', C('Blue and white', 'Even scatter', 'TEA AT FOUR', 'BRING A CUP')),
 ('gingham-wallpaper', 'Gingham phone wallpaper', 'A picnic for your phone.', P('navy-gingham', None)),
 ('subway-tile-wallpaper', 'Subway tile wallpaper', 'Mind the gap on your lock screen.', P('subway-tile', None)),
 ('checker-desktop', 'Houndstooth desktop', 'A wide one for your computer.', P('houndstooth', None, size='desktop')),
 ('leopard-label', 'Leopard with a label', 'A pattern with your word across it.', P('leopard', None, 'MINE', size='ig-square')),
 ('hazard-label', 'Hazard label', 'For the back of a laptop.', P('hazard', None, 'CAREFUL', size='ig-square', f='Anton')),
 ('ginkgo-print', 'Ginkgo print', 'Leaves to hang on a wall.', P('ginkgo', None, size='Print 18 x 24')),
 ('quilt-print', 'Quilt print', 'A quilt with no needles.', P('ohio-star', None, size='Print 18 x 24')),
 ('kaleidoscope', 'Kaleidoscope', 'A simple design folded eight ways.', dict(memory='Pressed Mark', treatment='Kaleidoscope', size='ig-square')),
 ('sunflower-drawing', 'Sunflower by numbers', 'A drawing made by simple maths.', dict(layers=[dict(t='g', type='Sunflower', colors=['#2962ff', '#ff2e63', '#ffffff'], x=0, y=0, w=1, h=1)], ground='#0d0d0d', size='ig-square')),
 ('city-blocks-drawing', 'City blocks drawing', 'A map of a place that does not exist.', dict(layers=[dict(t='g', type='City blocks', colors=['#0d0d0d', '#2962ff', '#f8f6f0'], x=0, y=0, w=1, h=1)], size='Print 18 x 24')))
group('On walls, shirts and screens',
 ('on-a-gallery-wall', 'On a gallery wall', 'See your picture framed and lit.', dict(pictures=['Eye Flower'], size='ig-portrait', mockup=['gallery'])),
 ('living-room', 'Over the sofa', 'Help a buyer picture it at home.', dict(pictures=['Golden Hour Never Left'], size='ig-portrait', mockup=['livingroom'])),
 ('subway-poster', 'Subway platform poster', 'Your poster, underground.', D('Full picture poster', 'YOUR SHOW', 'OPENS THIS FRIDAY', mockup=['subway'])),
 ('street-poster', 'Pasted on the street', 'Your poster on a wall.', D('Grid poster', 'LOOK', 'NO. 1', 'UP', 'YOUR NAME\nYOUR CITY\nYOURSITE.COM', mockup=['street'])),
 ('billboard', 'Rooftop billboard', 'Dream big, then send it to your mother.', D('Wide banner', 'HI MOM', 'I MADE IT', mockup=['billboard'])),
 ('bus-shelter', 'Bus shelter', 'Seen by everyone who is late.', D('Quote, full picture', 'MAKE IT\nWHILE THEY\nSLEEP', 'YOUR NAME', 'SAVE THIS', mockup=['shelter'])),
 ('taxi-top', 'Taxi top', 'Your line, driving around.', D('Wide banner', 'STILL UP', 'YOURSITE.COM', mockup=['taxi'])),
 ('black-tee', 'Black tee', 'A cutout on the front of a black shirt.', dict(layers=[dict(t='c', name='Open eye flower', x=.1, y=.05, w=.8, h=.7), dict(t='t', text='N3W YORK', x=.1, y=.78, w=.8, h=.15, f='N3W Redacted', ink='#ffffff')], ground='#0d0d0d', size='1200 x 1200', mockup=['teeblack'])),
 ('white-tee', 'White tee, back print', 'A big back print.', dict(layers=[dict(t='t', text='WALK\nHOME', x=.05, y=.05, w=.9, h=.5, f='Anton'), dict(t='c', name='Painted pigeon', x=.2, y=.56, w=.6, h=.4)], ground='#ffffff', size='1200 x 1400', mockup=['teewhite'])),
 ('tote-bag', 'Tote bag', 'For bread and books.', dict(layers=[dict(t='c', name='Pizza slice', x=.15, y=.05, w=.7, h=.6), dict(t='t', text='LUNCH', x=.1, y=.7, w=.8, h=.24, f='Anton')], ground='#f8f6f0', size='1200 x 1300', mockup=['tote'])),
 ('phone-screen', 'On a phone', 'Show an app, a story or a page.', D('Story announcement', 'HELLO', 'SWIPE UP', mockup=['phone'])),
 ('magazine-page', 'In a magazine', 'Your picture on the page.', dict(pictures=['Flora'], size='ig-portrait', mockup=['magazine'])),
 ('record-sleeve', 'On a record sleeve', 'Hold your album before it exists.', D('Album cover', 'YOUR NAME', 'YOUR ALBUM TITLE', mockup=['vinyl'])),
 ('big-screen', 'On a big screen', 'Your work, very large, at night.', dict(pictures=['Night Bus'], size='1600 x 900', mockup=['screen'])),
 ('zine-look', 'Photocopy zine', 'Any picture, run through a bad copier.', dict(pictures=['Raccoon standing'], look='Photocopy zine', size='ig-portrait')),
 ('chrome-look', 'Liquid chrome', 'Any picture, poured in metal.', dict(pictures=['Eye Flower'], look='Liquid chrome', size='ig-square')),
 ('film-look', 'Disposable camera', 'Any picture, with the flash on.', dict(pictures=['Pizza Rat'], look='Disposable film', size='ig-portrait')),
 ('bricks-look', 'Built from toy bricks', 'Any picture, in bricks.', dict(pictures=['Eye Flower'], look='Toy bricks', size='ig-square')),
 ('cross-stitch-look', 'Cross stitch', 'Any picture, stitched.', dict(pictures=['Blue Bloom'], look='Cross stitch', size='ig-square')),
 ('stamp-look', 'Postage stamp', 'Any picture, ready to lick.', dict(pictures=['Parrot'], look='Postage stamp', size='ig-square')))
S = lambda *a, **k: dict(library=[dict(tool=t, args=x) for t, x in a], **k)
F = lambda words, **k: ('search_models', dict(words=words, limit=8, **k))
group('3D worlds and props',
 ('street-corner', 'Build a New York corner', 'A hydrant, a cab, a mailbox and a street light, ready for a scene.', S(F('fire hydrant'), F('taxi'), F('mailbox'), F('street light'))),
 ('subway-platform', 'Furnish a subway platform', 'Benches, signs and turnstiles.', S(F('subway'), F('bench'), F('turnstile'))),
 ('deli-counter', 'Stock a deli', 'Everything on and behind the counter.', S(F('deli'), F('sandwich'), F('coffee'))),
 ('flower-garden', 'Plant a garden', 'Flowers, pots and trees.', S(F('flower', owner='mlow'), F('tree'), F('pot'))),
 ('crowd-scene', 'Fill a room with people', 'People who can walk, for a game or a film.', S(F('', rigged=True), ('look_at_models', dict(ids=['RIG-actress', 'RIG-discoking'])))),
 ('phone-game-props', 'Light props for a phone game', 'Only models with few triangles.', S(F('street', max_triangles=5000, sort='lightest'), F('food', max_triangles=5000, sort='lightest'))),
 ('statue-hall', 'Hang a statue hall', 'Real scans from museums, with credit lines.', S(F('statue', owner='free'), F('bust', owner='free'))),
 ('dinosaur-hall', 'Build a fossil room', 'Bones and skulls you may use.', S(F('skeleton', owner='free'), F('fossil', owner='free'))),
 ('space-scene', 'Set up a space scene', 'Real NASA craft and rocks.', S(F('spacecraft'), F('asteroid'))),
 ('bird-flock', 'Fly a flock', 'Birds of New York.', S(F('bird', owner='mlow'), F('goose'))),
 ('clock-wall', 'Fill a wall with clocks', 'Clocks that tell the time in odd ways.', S(F('clock', owner='mlow'),)),
 ('living-room-set', 'Furnish a living room', 'Sofa, lamp, table and something strange.', S(F('sofa'), F('lamp'), F('table'))),
 ('kitchen-set', 'Furnish a kitchen', 'Pots, plates and a kettle.', S(F('pot'), F('plate'), F('kettle'))),
 ('harbor-set', 'Dress a harbor', 'Boats, ropes, gulls and buoys.', S(F('boat'), F('buoy'), F('lighthouse'))),
 ('skyline-set', 'Raise a skyline', 'Landmarks and plain blocks.', S(F('landmark', owner='mlow'), F('building', owner='mlow'))),
 ('gallery-build', 'Build a gallery', 'Benches, frames and columns for a show.', S(F('column'), F('frame'), F('museum bench'))),
 ('remake-a-build', 'Start from an old build', 'See what a finished world was made of, then reuse it.', S(('library_builds', {}), ('library_builds', dict(name='SOUTHBOUND')))),
 ('starter-kit', 'Start from a kit', 'Whole worlds and code to begin with.', S(('library_kits', {}),)),
 ('credit-list', 'Get your credits right', 'The exact lines to show for the models you used.', S(F('smithsonian', owner='free'), ('model_credits', dict(ids=['SI-favia-fragum'])))),
 ('download-set', 'Download a set', 'Links to the files, picked by picture first.', S(F('hydrant'), ('get_models', dict(ids=['PROP-tree'])))))
SYS = {'one-mark': 'One mark', 'stacked': 'Stacked', 'two-plates': 'Two plates', 'swiss': 'Column grid', 'overscale': 'Cropped huge', 'repeat': 'Said five times', 'sunburst': 'Sunburst', 'window': 'Picture in the letters', 'round-window': 'Round window', 'sideways': 'Sideways', 'field-guide': 'Field guide', 'fight-card': 'Fight card', 'timetable': 'Timetable', 'ticket': 'Ticket stub', 'march': 'Marching', 'target': 'Target', 'checker': 'Checker floor', 'quiet': 'A lot of air', 'high-water': 'High water', 'split': 'Split down the middle', 'letterpress': 'All type', 'fade': 'Coming up through dots', 'contact': 'Contact sheet', 'redacted': 'Struck out'}
HOW = {'poster': 'Open Designs, then Poster Studio. Tap {0}, type your words, pick the inks and the picture.', 'design': 'Open Designs, then Layouts. Search for "{0}" and tap it.', 'quote': 'Open Designs, then Quotes. Type the words and tap {0}.', 'meme': 'Open Fun, then Memes, then Blank formats. Tap {0}.', 'memory': 'Open Designs, then Memories. Search for "{0}" and tap it.', 'collage': 'Open Pictures, then Collage. Pick {0}.', 'layers': 'Start a new board. Add the pieces from Pictures, Words and Draw.', 'pictures': 'Drop your own picture on the board.'}
group('Layered posters',
 ('ink-gig', 'Gig poster in two inks', 'A band, a night and a picture printed over the words.', L_('stacked', 'Cobalt and coral', 'Electric guitar', 'ONE VERY LOUD NIGHT', 'FRIDAY, DOORS AT EIGHT', 'ALL AGES')),
 ('ink-coffee', 'Coffee shop opening', 'Checkers, a cup and a good name.', L_('checker', 'Forest and rose', 'Coffee Cup Out for a Walk', 'NOW\nPOURING', 'OPEN FROM SEVEN', 'CORNER SEATS')),
 ('ink-pizza', 'Pizza by the slice', 'Rays, a tough slice and a price.', L_('sunburst', 'Cream and navy', 'Pizza Slice Tough Guy', 'BY THE\nSLICE', 'OPEN LATE', 'CASH IS FINE')),
 ('ink-film', 'Film night with an eye', 'Something is looking back from the round window.', L_('round-window', 'Night cobalt', 'Diving helmet', 'THE DEEP\nEND', 'ONE FILM, ONE ROOM', 'NIGHTLY')),
 ('ink-match', 'Rivalry night', 'Two sides, one night. For teams, chess or chili.', L_('fight-card', 'Newsprint', 'Rat with Pizza Weights', 'NORTH SIDE', 'SOUTH SIDE', 'ONE NIGHT ONLY', 'WINNER PICKS DINNER')),
 ('ink-week', 'What is on this week', 'Five rows, one red line. Change the days.', L_('timetable', 'Mint and plum', None, 'THIS WEEK', 'MON   Clay class\nTUE   Open studio\nWED   Slow lunch\nTHU   Film club\nFRI   Everybody sings', 'ALL FREE', 'DOORS AT SEVEN')),
 ('ink-ticket', 'A ticket worth keeping', 'Numbered and torn along the line.', L_('ticket', 'Oxblood', 'Soft Serve with Cereal', 'ADMIT\nTWO', 'ONE SUMMER EVENING', 'NO. 0420', 'KEEP THIS HALF')),
 ('ink-vinyl', 'Record fair', 'Rings, a record and two sides.', L_('target', 'Taxi', 'Vinyl record', 'RECORD FAIR', 'SIDE ONE, NOON', 'SIDE TWO, SIX')),
 ('ink-show', 'Gallery show with a lot of air', 'Small picture, small words. Looks expensive.', L_('quiet', 'Black and white', 'Petal Stool', 'Please\nTake a Seat', 'YOUR NAME', 'NEW WORK')),
 ('ink-swiss', 'A date and a grid', 'One huge number, thin rules, a lot of order.', L_('swiss', 'Sky and brick', 'Eye Wall Clock', '14', 'A NIGHT OF CLOCKS', 'TALKS\nREPAIRS\nTEA', 'SATURDAY\nTWO TO SIX\nNO TICKET')),
 ('ink-bird', 'A page from a field guide', 'Your subject, measured and labelled.', L_('field-guide', 'Newsprint', 'Loose Chicken', 'LOCAL\nBIRD', 'PLATE 7', 'Seen running down the avenue.\nDid not look back.', 'LENGTH, ONE BLOCK')),
 ('ink-notice', 'Public notice, all type', 'Eight sizes of wood type and no picture.', L_('letterpress', 'Oxblood', None, 'PUBLIC NOTICE', 'THIS BLOCK\nIS BUSY', 'COME DOWN ANYWAY', 'BRING A CHAIR', 'STAY FOR CAKE', 'SUNDAY FROM NOON')),
 ('ink-night', 'Late night story', 'A picture rising out of a dot field.', L_('fade', 'Night cobalt', 'Raccoon with Takeout', 'OPEN LATE', 'KITCHEN CLOSES WHEN WE SAY', 'ROOM 2')),
 ('ink-contact', 'Portrait week', 'Nine frames, one circled.', L_('contact', 'Cream and navy', 'Owl', 'SIT FOR ONE', 'ROLL 7, FRAME 5', 'PORTRAITS ALL WEEK')),
 ('ink-struck', 'Say it by not saying it', 'Black bars and one line left to read.', L_('redacted', 'Black and white', 'Bull on the Phone', 'NO FURTHER\nCOMMENT', 'OFFICE OF THE FRONT DESK', 'PAGE 2 OF 9')),
 ('ink-split', 'Open early, open late', 'One picture across day and night.', L_('split', 'Mint and plum', 'Winking Soup Cup', 'LUNCH', 'DINNER', 'SAME SOUP')),
 ('ink-river', 'Reading by the water', 'Waves with something swimming through.', L_('high-water', 'Lilac and ink', 'Goldfish in a Bag', 'SMALL FISH\nBIG CITY', 'STORIES BY THE RIVER', 'BRING A COAT')),
 ('ink-march', 'Walk with us', 'One picture, four steps, four inks.', L_('march', 'Cobalt and coral', 'Hot Dog Cart Running Late', 'KEEP\nMOVING', 'A WALK FOR EVERYBODY', 'STARTS AT TEN')),
 ('ink-word', 'One word, five times', 'For a launch, a drop or a dare.', L_('repeat', 'Oxblood', 'Sewer Gator', 'AGAIN', 'BY POPULAR DEMAND', 'BRING A FRIEND')),
 ('ink-window', 'Your picture inside the words', 'Big letters, with the picture only inside them.', L_('window', 'Blueprint', None, 'LOOK\nUP\nHERE', 'A SHOW ABOUT ROOFS', 'ON VIEW NOW')))
group('Posters for places and causes',
 ('ink-market', 'Street market', 'Rays, a hero and a Sunday.', L_('sunburst', 'Mint and plum', 'Traffic Cone Vase', 'SUNDAY\nMARKET', 'FLOWERS AND BREAD', 'NINE TO TWO')),
 ('ink-missing', 'Lost and found', 'Clear from across the street.', L_('field-guide', 'Black and white', 'Seated cat', 'HAVE YOU\nSEEN HIM', 'LOST CAT', 'Answers to Gary.\nWill not come when called.', 'LENGTH, ONE CUSHION')),
 ('ink-moving', 'We have moved', 'Too many bags, one new address.', L_('sideways', 'Cream and navy', 'Bellhop with Too Many Bags', 'MOVED', 'SAME PEOPLE, NEW DOOR', 'YOUR NEW ADDRESS', 'COME IN')),
 ('ink-sale', 'One day sale', 'The number does the work.', L_('swiss', 'Taxi', 'Nervous Credit Card', '50', 'PERCENT OFF, ONE DAY', 'COATS\nSHOES\nHATS', 'SATURDAY\nTEN TO SIX\nNO RETURNS')),
 ('ink-tenants', 'Tenants meeting', 'For the building, by the building.', L_('sideways', 'Newsprint', 'Angry Radiator', 'NO HEAT', 'TENANTS MEETING', 'IN THE LOBBY', 'THURSDAY AT 7', worn=True)),
 ('ink-swap', 'Clothes swap', 'Bring five things, take five things.', L_('one-mark', 'Forest and rose', 'Sandwich in a Puffer', 'BRING FIVE THINGS, TAKE FIVE THINGS', 'SATURDAY AT NOON')),
 ('ink-run', 'Running club', 'A sneaker with strong opinions.', L_('overscale', 'Taxi', 'Running Sneaker with Teeth', 'RUN\nWITH US', 'TUESDAYS', 'ALL SPEEDS')),
 ('ink-deli', 'Deli special', 'The sandwich is the whole pitch.', L_('checker', 'Newsprint', 'Chopped Cheese Fellow', 'THE\nREGULAR', 'ALL DAY', 'EXTRA NAPKINS')),
 ('ink-class', 'Learn something', 'A class, a teacher and a table.', L_('two-plates', 'Forest and rose', 'Plaster Radio with a Flower', 'MAKE A RADIO', 'SIX WEEKS, NO EXPERIENCE', 'EIGHT PLACES')),
 ('ink-garden', 'Garden day', 'Flowers breaking through.', L_('two-plates', 'Mint and plum', 'Split Brick with Flowers', 'PLANT SOMETHING', 'GLOVES ARE ON US', 'SATURDAY AT TEN')),
 ('ink-hot', 'Street food night', 'Mustard included.', L_('target', 'Cobalt and coral', 'Hot Dog Doing Self Care', 'MUSTARD NIGHT', 'ON THE CORNER', 'UNTIL WE RUN OUT')),
 ('ink-floor', 'Mind the floor', 'A house rule people will actually read.', L_('repeat', 'Taxi', 'Slipping Floor Sign', 'CAREFUL', 'THE FLOOR IS WINNING', 'WALK SLOWLY')),
 ('ink-saving', 'Saving up', 'For a fund, a raffle or a club.', L_('sunburst', 'Lilac and ink', 'Squirrel on Gold', 'WE ARE\nSAVING UP', 'FOR A NEW ROOF', 'EVERY COIN COUNTS')),
 ('ink-ghost', 'Halloween on the block', 'A ghost with a good jacket.', L_('fade', 'Oxblood', 'Ghost in a Striped Jacket', 'BOO DEPT.', 'COSTUMES, LOOSELY', 'FROM SIX')),
 ('ink-transit', 'Neighborhood day out', 'A hydrant having the best day of its life.', L_('sunburst', 'Sky and brick', 'Hydrant Lifting a Cab', 'WE CAN\nCARRY THIS', 'VOLUNTEERS WANTED', 'SOME HEAVY LIFTING')),
 ('ink-leftovers', 'Community fridge', 'Take one, leave one.', L_('split', 'Cobalt and coral', 'Stack of Quart Containers', 'TAKE ONE', 'LEAVE ONE', 'ALWAYS OPEN')),
 ('ink-skate', 'Skate night', 'Balance is a kind of payment.', L_('march', 'Lilac and ink', 'Rat Surfing a Card', 'STAY\nUPRIGHT', 'SKATE NIGHT', 'HELMETS HELP')),
 ('ink-chair', 'Furniture sale', 'One chair, a lot of room.', L_('quiet', 'Sky and brick', 'Eye Folding Chair', 'Chairs\nWith Opinions', 'YOUR SHOP', 'THIS WEEKEND')),
 ('ink-shades', 'Summer hours', 'Closed Mondays. Look at the glasses.', L_('overscale', 'Cobalt and coral', 'Pearl Shutter Shades', 'SUMMER\nHOURS', 'NOON TO DUSK', 'CLOSED MONDAYS')),
 ('ink-bag', 'New in the shop', 'One thing, shown properly.', L_('overscale', 'Forest and rose', 'Petal Bag', 'JUST\nIN', 'ONE OF EACH', 'ASK INSIDE')))

def steps(w):
    j = w['make']
    if 'library' in j: return ['Connect the 3D library to your AI once. The guide shows how.', 'Paste the request on this card.', 'Look at the pictures it shows you and pick the ones you like.', 'Ask for the download links and the credit lines.']
    k = next(k for k in ('poster', 'design', 'quote', 'meme', 'memory', 'collage', 'pictures', 'layers') if k in j)
    v = {'poster': SYS.get((j.get('poster') or {}).get('system')), 'design': j.get('design'), 'quote': (j.get('quote') or {}).get('style'), 'meme': (j.get('meme') or {}).get('name'), 'memory': j.get('memory'), 'collage': '{} and {}'.format(*[(j.get('collage') or {}).get(x, '') for x in ('from', 'how')])}.get(k, '')
    o = ['Tap Use this. It opens on your board, ready to change.', 'Or by hand: ' + HOW[k].format(v)]
    if 'treatment' in j: o.append(f"Set the treatment to {j['treatment']}.")
    if 'look' in j: o.append(f"Open Looks and tap {j['look']}.")
    o.append('Double click any words to change them.' if k not in ('pictures',) else 'Swap in your own picture.')
    if k == 'poster': o.append('Every word, shape and ink is its own layer. Tap one to move it, recolor it or delete it.')
    if 'mockup' in j: o.append('Open Sizes, then Mock-ups, to see it in place.')
    if 'social' in j: o.append('Open Sizes, then Every size, to get it for each place.')
    return o + ['Press Export.']
for w in W:
    j = w['make']; w['steps'] = steps(w); w['words'] = j.get('words') or (j.get('meme') or {}).get('words') or [v for k, v in (j.get('quote') or {}).items() if k in ('words', 'name', 'role') and v] or [a['text'] for a in j.get('layers', []) if a['t'] == 't']
    if 'library' in j: w['say'] = 'Use the MLow 3D library. ' + w['about'] + ' Search for ' + ', '.join(dict.fromkeys(x['args'].get('words') or 'people who can walk' for x in j['library'] if x['tool'] == 'search_models')) + '. Show me the pictures first, then give me download links and credit lines for the ones I pick.' if any(x['tool'] == 'search_models' for x in j['library']) else 'Use the MLow 3D library. ' + w['about'] + ' List what there is, then help me pick.'
    else:
        t = [x.replace('\n', ' ') for x in ([j['big']] if 'big' in j else []) + [x for x in w['words'] if x]][:4]
        w['say'] = f'Use the Graphics Lab. Make the workflow "{w["id"]}"' + (' with the words: ' + ' / '.join(t) if t else '') + '. Show me the picture.'
    if '"o"' in json.dumps(j) or 'big' in j: w['opens'] = 3
assert len(W) == 240 and len({w['id'] for w in W}) == 240, len(W)
assert not [w['id'] for w in W if any(c in json.dumps(w, ensure_ascii=False) for c in '\u2013\u2014!')]
p = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'web', 'workflows.json')
json.dump(W, open(p, 'w'), ensure_ascii=False, separators=(',', ':')); print(len(W), os.path.getsize(p))
