// What people say, as English subtitles. Sound: talk.js, same names. Police and Turkish townspeople speak Turkish, Armenians Armenian.
// police, four voices: the first eight are abuse of the time, then: cover, hit, reloading, go round, where, fire
export const SHOUT=[
['Infidel!','Armenian infidel!','Come out, infidel!','Dog!','Where are you running, infidel?','Traitor!','I will finish you!','Infidels, you are all the same!','Take cover!','I am hit!','Reloading, cover me!','Go around on the right!','Where is that infidel?','Fire!'],
['Filthy infidel!','Spawn of an infidel!','Surrender, infidel!','Traitor to the fatherland!','Dog, son of a dog!','Do not hide, coward!','Unbeliever!','You end tonight, infidel!','Take cover!','Ah, I am hit!','No cartridges, cover me!','Go around on the left!','Where did he go?','Fire!'],
['Infidel dog!','Rebel!','Do not run, infidel!','Swine!','You will not get away from me!','Infidel, show yourself!','Armenian traitor!','Cowardly infidel!','Hide!','I am wounded!','Reloading!','Go round behind him!','Does anyone see him?','Shoot him!'],
['You infidel!','Scoundrel!','Stop, infidel!','Shameless!','I will have your life!','Armenian rebel!','Son of an unbeliever!','Come here, infidel!','Heads down!','He hit me!','My rifle is empty, cover me!','Go around the side!','Where is he?','Do not stop, fire!']];
// people pointing Levon out
export const TELL={im:['An Armenian! There is an Armenian here!','Police! The Armenians are here!','He is running! He went that way!','There he is, the Armenian!'],if:['An Armenian! There is an Armenian here!','Police! Come here!','He is running! There, there!']};
// what is behind the doors: name in the prompt, who keeps it, what they say first (sound k_...), what Levon can do there
export const ROOM={
press:['the printing house','m_printer','The press is still warm, Levon. We hid the type under the floor.','Look under the loose floorboard'],
book:['the bookshop','m_poet','Come in, my son. The forbidden books are on the third shelf.','Open a book from the third shelf'],
farm:['the pharmacy','c_julian','Are you hurt? Sit down, I have bandages.','Let him dress the wound'],
cafe:['the coffee house','m_waiter','Sit at the back, sir. There is no window there.','Drink a coffee at the back'],
tail:['the tailor','c_jurgen','Put this coat on. The police will not know you.','Put on the other coat'],
cake:['the pastry shop','w_matron','Take a piece, my child. The road is long.','Take something for the road'],
foto:['the photographer','m_levantine','Welcome, sir. Tonight I take nobody\'s picture.','Look at the portraits'],
hotel:['the hotel','m_clerk','We have no rooms. But the back door is open.','Leave by the back door'],
groc:['the grocer','m_grocer','Come in, brother. Take what you need, pay later.','Take bread and olives'],
home:['the house','w_seamstress','Quick, come inside. The curtains are drawn.','Rest for a moment'],
sofa:['the wooden house','w_carsaf','Take off your shoes, my child. Nobody will look for you here.','Drink a glass of tea'],
school:['the school','w_student','The classrooms are empty. Nobody came today.','Read what is on the blackboard'],
bath:['the bath house','m_hamal','The bath is closed, but the door is open. Warm yourself.','Wash at the marble basin'],
masj:['the mosque','m_dervish','This is the house of God. Here nobody hunts anybody.','Sit down for a moment'],
 home2:['the big kitchen','w_matron','There is soup on the fire. Eat first, then run.','Eat a bowl of soup'],
 home3:['the cobbler\'s house','m_coffee','A man who runs all night needs good soles. Sit.','Let him mend the boots'],
 sofa2:['the blue house','w_grandmother','My son is upstairs asleep. You have not seen this house.','Warm your hands at the brazier'],
 post:['the telegraph room','c_alfred','The orders go out at nine. My hand can be very slow tonight.','Ask him to be slow'],
 karak:['the police post','m_hamal','I only sweep here. The officer is out. Be quick.','Read the list on the desk'],
 kule:['the fire watch','m_fisher','From here one sees every street. And every street sees two lanterns.','Hang the second lantern'],
 up1:['the bedroom upstairs','w_widow','The child has just fallen asleep. Speak softly.','Lie down for a minute'],
 up2:['the room over the street','w_student','From this window one sees both ends of the lane.','Look out through the lattice'],
 up3:['the room under the roof','m_poet','The ladder goes to the roof. I used it in 1896.','Look into the trunk']};
export const HELP={hw:['Help!','My God.','Do not leave me.'],hm:['Help!','I am wounded.','Mother.']};
// two neighbours: question and answer
export const CHAT={m:[['Peace be upon you!','And upon you peace!'],['Hello, hello! How are you?','Thank God, I am well. And you?'],['Did you hear? They are rounding up the Armenians tonight.','I heard. Quiet, the walls have ears.'],['Bread has gone up again.','It is war, brother. Everything is dear.'],['My son is at Gallipoli. No word.','God protect him.'],['My neighbour is Armenian. A good man.','Leave your door open tonight.'],['Who are these police looking for?','Whoever is on the list.'],['Why has the tram stopped?','There are soldiers on the square.']],
 f:[['Peace be upon you, neighbour.','And upon you, my dear.'],['Bring the children inside.','I have. I locked the door too.'],['They took the Armenian family across the street.','A pity. They had small babies.'],['Any letter from your husband?','Not yet.']]};
// Levon: Armenian first, then Turkish
export const LEVON={dare:'Come here, I will tell you something!',hy:[['L_0','Good evening.'],['L_1','Have you seen the police?'],['L_2','Which is the safe way to the quay?'],['L_3','Thank you. Take care.']],tr:[['L_5','Peace be upon you.'],['L_6','Have you seen the police?'],['L_7','How do I get to the quay?'],['L_8','Thank you.']]};
// everybody can be spoken to: name in the prompt, language, greeting, where the police are, the way to the quay
export const FOLK={
w_grandmother:['the grandmother','hy','Good evening, my child.','They are at the end of the street, my child. Two of them.','Go through the yards, away from the lights.'],
w_widow:['the widow','hy','God be with you.','They took my husband this morning. Now they look for you.','After the tower, go down the steps.'],
w_student:['the graduate','hy','Levon, is that you?','They are everywhere. They have a list.','Take the steps, towards Galata.'],
w_seamstress:['Mrs. Manukian','hy','Good evening, Levon.','They were beating on a door just now.','Keep close to the walls.'],
w_matron:['Mrs. Garabedian','hy','Good evening, my son.','I can hear their whistles.','Go towards the bridge, my son.'],
m_poet:['old Mihran','hy','Good evening, young man.','They always come at night.','Remember the sea, my son. Always towards the sea.'],
anahit:['Miss Arshaluys','hy','Good evening, Levon.','I saw them near the school.','Past the tower, then down.'],
m_printer:['the printer','hy','Levon, you are alive?','They closed the press. They took everyone.','Go to the quay. Ask for Yusuf.'],
m_simit:['the simit seller','hy','Good evening, brother. A simit?','Two on the square, three below.','The steps are the quickest.'],
m_coffee:['the coffee seller','hy','Welcome, my son.','They drank a coffee just now and left.','Straight down. But do not run.'],
m_tram:['the conductor','hy','Good evening, sir.','They stopped the tram. They search everyone.','Follow the rails as far as the tower.'],
m_fisher:['the fisherman','hy','Evening, boy.','There are few of them by the water yet.','Look under the bridge. There is a boat.'],
w_nurse:['the nurse','hy','Good evening. Are you hurt?','They stand at the hospital door.','Take the back streets.'],
w_flowers:['the flower seller','hy','Good evening, handsome.','Behind the cart. Do not look.','Through the market, then down.'],
m_waiter:['the waiter','hy','Good evening, sir.','They are sitting inside. Do not go in.','Past the coffee house, then down.'],
c_jurgen:['the engineer','hy','Good evening, my friend.','They are making up a train at the station. Do not go there.','To the water, not to the station.'],
c_alfred:['the lawyer','hy','Good evening.','I saw how they took people away. I will write it all down.','The quay is below. Hurry.'],
w_greek:['the Greek lady','tr','Hello, young man.','They are waiting at the corner.','Down the steps, quickly.'],
w_sephardic:['the woman of Galata','tr','Hello, my child.','They came into our street too.','Go down past the tower.'],
m_levantine:['the merchant','tr','Good evening.','They are searching the hotel, sir.','The quay is below, beyond the tower.'],
w_lady:['the lady','tr','Good evening.','Those men are everywhere. Be careful.','Do not take the main street.'],
w_carsaf:['the Turkish lady','tr','And upon you peace, my child.','Three police at that corner. I will say I saw nothing.','Take the back street. God protect you.'],
m_hamal:['the porter','tr','And upon you peace, brother.','Up on the square there are many.','Down the steps and turn left.'],
m_grocer:['the grocer','tr','And upon you peace, welcome.','They searched the shop and left.','Straight down, the quay is there.'],
m_clerk:['the civil servant','tr','Hello.','Are you Armenian? I saw nothing.','I do not know. Go away from here.'],
m_sailor:['the sailor','tr','Hello, hello!','The police station is full tonight.','The quay? Follow the smell of fish!'],
m_dervish:['the dervish','tr','And upon you peace, dear soul.','They look for doors. You look for a way.','Water flows down. Go down with it.']};
