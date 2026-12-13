import type { CategoryId, Place, Price, Slot, VibeId } from "@/types";
import { MORE_CITIES } from "./cities.more";

/**
 * Places for the expanded cities, in a compact row format.
 *
 * Venues (restaurants, bars, clubs, hangouts) are FICTIONAL demo listings placed in real
 * neighborhoods. Rows marked as landmarks (category "attraction") are real public places;
 * their coordinates are approximate.
 *
 * Row: [name, category, kind, neighborhood, lat, lng, price, short, tip, tags]
 * lat/lng: small numbers are offsets from the city center; real coordinates are used as-is.
 */
type Row = [string, CategoryId, string, string, number, number, Price, string, string, string];

const ROWS: Record<string, Row[]> = {
  "state-college": [
    ["Allen & Calder", "dining", "Brasserie", "Downtown", 0.0005, 0.001, 3, "Steak frites and local craft beer in a converted bank lobby.", "Ask for the vault table — it seats eight.", "brasserie,date night,craft beer"],
    ["Stickies & Co.", "dining", "Late-night grill", "Calder Way", -0.0008, 0.0025, 1, "Grilled sticky buns and cheesesteaks served until 3 AM.", "The sticky-bun sundae is the post-bar move.", "open late,cheap eats,local favorite"],
    ["The Lion's Den Tap", "nightlife", "Sports bar", "College Ave", 0.0002, -0.001, 2, "Forty TVs, a blue-and-white crowd and a roar you can feel.", "Arrive two hours before kickoff on game days.", "sports bar,game day,groups"],
    ["Calder Alley Sound", "music", "Live music bar", "Calder Way", -0.0012, 0.0035, 2, "Cover bands, open mics and a back patio strung with lights.", "Wednesday open mic is where future headliners start.", "live music,open mic,patio"],
    ["Beaver Stadium", "attraction", "Stadium", "Park Ave", 40.8122, -77.8561, 1, "Penn State's home field, one of the largest stadiums in the country.", "Walk the tailgate lots early on a game Saturday.", "iconic,game day,free to walk"],
    ["Happy Valley Yard", "social", "Beer garden", "West End", 0.003, -0.006, 2, "Picnic tables, lawn games and food trucks every weekend.", "Sunday afternoons are low-key and dog-friendly.", "beer garden,lawn games,groups"],
  ],
  "athens-ga": [
    ["Magnolia & Smoke", "dining", "Southern kitchen", "Downtown", 0.0006, 0.0012, 3, "Wood-smoked pork, collards and cornbread in an old feed store.", "Save room for the buttermilk pie.", "southern,barbecue,date night"],
    ["Clayton Street Slice", "dining", "Pizza counter", "Downtown", -0.0004, -0.0008, 1, "Giant New York slices handed over the counter until 3 AM.", "Garlic knots are free with two slices after midnight.", "pizza,open late,cheap eats"],
    ["The Arch Room", "nightlife", "Cocktail bar", "Downtown", 0.0011, -0.0003, 3, "Low lights, high ceilings and bourbon cocktails named for local bands.", "Order the 'Radio Free' — smoked bourbon and peach.", "cocktails,bourbon,intimate"],
    ["Porchlight Club", "music", "Indie venue", "Downtown", -0.0009, 0.0021, 2, "A 400-cap room where tomorrow's indie darlings play tonight.", "Shows start late; doors at 9 means music at 10:30.", "indie,live music,small venue"],
    ["Sanford Stadium", "attraction", "Stadium", "Campus", 33.9496, -83.3734, 1, "UGA's historic stadium, home of the Bulldogs since 1929.", "Look for the hedges ringing the field.", "iconic,game day,history"],
    ["Five Points Porch", "social", "Patio bar", "Five Points", -0.011, -0.006, 2, "A giant wraparound porch with rocking chairs and frozen drinks.", "Sunset on the porch is the unofficial town meeting.", "patio,frozen drinks,groups"],
  ],
  tuscaloosa: [
    ["Riverbend Supper Club", "dining", "Supper club", "Riverfront", -0.002, -0.004, 3, "Steaks, Gulf shrimp and river views from a white-tablecloth room.", "Book the window rail for sunset over the Black Warrior.", "steakhouse,views,date night"],
    ["Strip Biscuit Co.", "dining", "Late biscuits", "The Strip", 0.0005, 0.006, 1, "Fried chicken biscuits and sweet tea until 3 AM.", "Get the 'Rammer' with hot honey.", "biscuits,open late,cheap eats"],
    ["Crimson Corner", "nightlife", "Sports bar", "The Strip", 0.0008, 0.0065, 2, "Houndstooth everywhere and a crowd that sings every fight song.", "Lines wrap the block after wins — go early.", "sports bar,game day,groups"],
    ["Temerson Hall", "music", "Country venue", "Temerson Square", -0.0012, -0.0015, 2, "Two-steppin' floor, a long bar and touring country acts.", "Free line-dance lessons Thursdays at 8.", "country,dancing,live music"],
    ["Bryant–Denny Stadium", "attraction", "Stadium", "Campus", 33.2083, -87.5504, 1, "Alabama's famous home field on the edge of the Quad.", "The Walk of Champions is open to stroll on non-game days.", "iconic,game day,history"],
    ["The Quad Commons", "social", "Food truck park", "Midtown", 0.004, 0.009, 1, "Rotating food trucks, string lights and outdoor TVs.", "Friday nights bring a DJ and bigger crowds.", "food trucks,outdoor,groups"],
  ],
  "columbia-sc": [
    ["Vista Ironworks", "dining", "Modern Southern", "The Vista", -0.001, -0.009, 3, "Shrimp and grits reimagined inside a 1900s ironworks.", "The chef's counter does a five-course tasting on Fridays.", "southern,historic,date night"],
    ["Harden Street Hot Dogs", "dining", "Late-night stand", "Five Points", -0.009, 0.007, 1, "Chili-slaw dogs and crinkle fries served to the 2 AM crowd.", "Order 'all the way' — chili, slaw, mustard, onion.", "hot dogs,open late,cheap eats"],
    ["Garnet Room", "nightlife", "Dance bar", "Five Points", -0.0085, 0.0075, 2, "The Five Points bar where the dance floor fills by 11.", "Ladies' night Thursdays means no cover until 11.", "dancing,dj,groups"],
    ["Main Street Music Hall", "music", "Concert hall", "Main Street", 0.002, 0.001, 2, "A restored 1930s theater booking indie, soul and comedy.", "The balcony has the best sound.", "concerts,historic venue,comedy"],
    ["South Carolina State House", "attraction", "Capitol", "Main Street", 34.0004, -81.0331, 1, "The copper-domed capitol, lit up at night at the top of Main Street.", "Walk the grounds after dinner in the Vista.", "free,history,iconic"],
    ["Devine Street Yard", "social", "Beer garden", "Devine Street", -0.012, 0.015, 2, "Cornhole, giant Jenga and 30 taps under the oaks.", "Trivia Tuesdays fill every table.", "beer garden,games,trivia"],
  ],
  "oxford-ms": [
    ["Lamar & Lyric", "dining", "Southern bistro", "The Square", 0.0002, 0.0006, 3, "Fried green tomatoes, Gulf fish and a famous bourbon list.", "Ask for a balcony two-top overlooking the Square.", "southern,bourbon,date night"],
    ["Square Pizza Window", "dining", "Pizza window", "The Square", -0.0003, -0.0004, 1, "A walk-up window selling huge slices to the late crowd.", "The line moves fast — don't get discouraged.", "pizza,open late,cheap eats"],
    ["The Balcony on Jackson", "nightlife", "Balcony bar", "Jackson Ave", 0.0006, -0.0008, 2, "A wraparound balcony above the Square and a crowd in its Sunday best.", "Saturday after the game is wall-to-wall.", "balcony,views,groups"],
    ["Blues on North Lamar", "music", "Blues bar", "North Lamar", 0.004, 0.0004, 2, "Hill-country blues bands in a tin-roofed juke joint.", "The Sunday jam welcomes anyone with a guitar.", "blues,live music,juke joint"],
    ["The Grove", "attraction", "Campus green", "University Ave", 34.3653, -89.5368, 1, "Ole Miss's famous oak-shaded green, home of legendary tailgates.", "Even off-season it's beautiful at dusk.", "iconic,game day,free"],
    ["Courthouse Commons", "social", "Courtyard hangout", "South Lamar", -0.002, 0.001, 1, "A brick courtyard with lawn chairs, coffee by day and cider at night.", "Thursday acoustic sets are free.", "courtyard,coffee,acoustic"],
  ],
  gainesville: [
    ["Cypress & Clay", "dining", "Farm-to-table", "Downtown", 0.0008, 0.0002, 3, "North Florida farms on the menu, cypress beams overhead.", "The seasonal tasting changes every Thursday.", "farm-to-table,date night,local"],
    ["Midtown Gyro Shack", "dining", "Late-night gyros", "Midtown", -0.0002, -0.0145, 1, "Gyros and fries across from campus until 4 AM.", "Get the 'Swamp' with extra tzatziki.", "gyros,open late,cheap eats"],
    ["Gator Tail Lounge", "nightlife", "Sports bar", "Midtown", 0.0002, -0.0148, 2, "Orange-and-blue headquarters for every game, every sport.", "Arrive for the band's pregame sing-along.", "sports bar,game day,groups"],
    ["The Swampy Basement", "music", "Punk venue", "Downtown", -0.0006, 0.0011, 1, "An all-ages basement with punk, hardcore and DIY shows.", "Cash only at the door.", "punk,all ages,small venue"],
    ["Ben Hill Griffin Stadium", "attraction", "Stadium", "Campus", 29.6500, -82.3486, 1, "Florida's home field, nicknamed \"The Swamp.\"", "Walk around the stadium on a quiet weekday evening.", "iconic,game day,history"],
    ["Depot Park Lawn", "social", "Park & food trucks", "Innovation District", -0.007, 0.006, 1, "A reclaimed rail-yard park with lawns, a playground and event space.", "A good picnic stop before heading downtown.", "outdoor,food trucks,free"],
  ],
  tallahassee: [
    ["Canopy Road Kitchen", "dining", "Modern Southern", "Midtown", 0.008, 0.002, 3, "Live-oak views, smoked oysters and a cocktail list with Florida citrus.", "Brunch on the porch is worth an alarm.", "southern,oysters,date night"],
    ["College Town Tacos", "dining", "Taco window", "College Town", -0.0035, -0.012, 1, "Three-dollar tacos and horchata for the after-game crowd.", "Birria tacos sell out by 1 AM.", "tacos,open late,cheap eats"],
    ["Garnet & Gold Hall", "nightlife", "Bar & dance floor", "College Town", -0.0038, -0.0118, 2, "A two-level bar with a rooftop deck facing the stadium.", "Rooftop opens at 9 on weekends.", "rooftop,dancing,game day"],
    ["Railroad Square Stage", "music", "Arts venue", "Railroad Square", -0.009, -0.005, 1, "Warehouse stage in the arts district with indie and jazz nights.", "First Friday brings open studios and free shows.", "indie,jazz,art"],
    ["Florida State Capitol", "attraction", "Capitol", "Downtown", 30.4381, -84.2816, 1, "Florida's capitol complex, with the restored Old Capitol in front.", "The new capitol's observation level has great sunset views when open.", "free,history,views"],
    ["Gaines Street Commons", "social", "Brewery yard", "Gaines Street", -0.004, -0.007, 2, "Murals, a brewery patio and food trucks rotating nightly.", "Run club meets here Tuesdays at 6.", "brewery,murals,groups"],
  ],
  clemson: [
    ["Hartwell Table", "dining", "Lakeside dining", "Lake Hartwell", -0.006, -0.012, 3, "Lake views, grilled trout and a dock you can tie a boat to.", "Arrive by boat for the best story.", "lake views,seafood,date night"],
    ["Tiger Paw Wings", "dining", "Wing joint", "College Ave", 0.0005, 0.0006, 1, "Twenty sauces, cold beer and orange paw-print everything.", "Try the 'Death Valley' sauce if you dare.", "wings,sports,cheap eats"],
    ["The Esso Corner", "nightlife", "Neighborhood bar", "Downtown", 0.0008, -0.0004, 2, "A converted service station with a beer list longer than the bar.", "Grab a picnic table out front.", "craft beer,patio,local favorite"],
    ["Orange Room Trivia & Tunes", "entertainment", "Trivia bar", "College Ave", -0.0004, 0.001, 1, "Trivia nights that get competitive and a band every Friday.", "Teams of up to six — sign up by 7:45.", "trivia,live music,groups"],
    ["Memorial Stadium", "attraction", "Stadium", "Campus", 34.6787, -82.8432, 1, "Clemson's stadium, famously known as \"Death Valley.\"", "Find Howard's Rock on a stadium tour.", "iconic,game day,history"],
    ["Lakeside Lawn", "social", "Lawn & firepits", "Lake Hartwell", -0.005, -0.01, 1, "Adirondack chairs, firepits and lake sunsets.", "s'mores kits are sold after 7.", "firepits,sunset,outdoor"],
  ],
  knoxville: [
    ["Old City Forge", "dining", "Wood-fired grill", "Old City", 0.0035, 0.002, 3, "Wood-fired trout and Appalachian sides in a brick warehouse.", "Sit by the hearth in winter.", "wood-fired,appalachian,date night"],
    ["Market Square Melts", "dining", "Late-night grilled cheese", "Market Square", 0.0008, -0.0003, 1, "Twelve grilled cheeses and tomato soup until 3 AM.", "The pimento-bacon melt is the one.", "grilled cheese,open late,cheap eats"],
    ["Sunsphere View Bar", "nightlife", "Rooftop bar", "Downtown", -0.0008, -0.004, 3, "Rooftop cocktails with the Sunsphere glowing gold across the park.", "Sunset reservations open a week ahead.", "rooftop,views,cocktails"],
    ["Rocky Top Ramble", "music", "Bluegrass bar", "Old City", 0.0033, 0.0025, 2, "Bluegrass pickers nightly and a floor that gets stomping.", "Wednesday's jam session is first-come.", "bluegrass,live music,dancing"],
    ["Sunsphere", "attraction", "Landmark tower", "World's Fair Park", 35.9613, -83.9234, 1, "The gold-glass tower built for the 1982 World's Fair.", "Walk World's Fair Park after dark when it's lit up.", "iconic,history,views"],
    ["Volunteer Landing Yard", "social", "Riverfront beer garden", "Riverfront", -0.006, -0.001, 2, "Riverside picnic tables, lawn games and game-day boat watching.", "On game days the 'Vol Navy' boats line the river.", "beer garden,riverfront,game day"],
  ],
  "ann-arbor": [
    ["Huron & Ash", "dining", "New American", "Main Street", 0.0002, 0.0005, 4, "A tasting menu from Michigan farms in a candlelit storefront.", "Book a month out for Saturdays.", "tasting menu,local,date night"],
    ["State Street Deli Co.", "dining", "Late deli", "State Street", 0.0005, 0.0045, 1, "Overstuffed sandwiches and matzo ball soup until 2 AM.", "Split a sandwich — they're enormous.", "deli,open late,cheap eats"],
    ["The Maize Room", "nightlife", "Cocktail lounge", "South University", -0.004, 0.006, 3, "A blue-velvet lounge with maize-colored cocktails.", "The 'Victors' is a gin sour that lives up to the name.", "cocktails,lounge,date night"],
    ["Kerrytown Jazz Cellar", "music", "Jazz club", "Kerrytown", 0.005, 0.002, 2, "Intimate jazz in a brick cellar, plus a Sunday vocal jam.", "Two-drink minimum, no cover before 8.", "jazz,live music,intimate"],
    ["Michigan Stadium", "attraction", "Stadium", "Main Street", 42.2658, -83.7487, 1, "\"The Big House,\" the largest stadium in the United States.", "Stand at the rim of the bowl for scale.", "iconic,game day,history"],
    ["Diag Commons Café", "social", "Café & bar", "State Street", 0.0012, 0.0042, 1, "Coffee by day, cider and board games by night.", "Board game library is free with any order.", "board games,coffee,low-key"],
  ],
  madison: [
    ["Isthmus Supper Club", "dining", "Supper club", "Capitol Square", 0.0005, 0.016, 3, "A modern take on the classic Wisconsin supper club, relish tray included.", "Order the old fashioned brandy sweet. Trust us.", "supper club,old fashioned,date night"],
    ["State Street Curds", "dining", "Late-night curds", "State Street", 0.0005, 0.008, 1, "Squeaky fried cheese curds and burgers until 2:30 AM.", "Get the curd flight with three dips.", "cheese curds,open late,cheap eats"],
    ["The Badger Taproom", "nightlife", "Beer hall", "State Street", 0.0002, 0.0065, 2, "Fifty Wisconsin taps and a giant red-brick hall.", "Badger game days start at 10 AM here.", "beer hall,game day,groups"],
    ["Willy Street Sound", "music", "Live music bar", "Williamson St", 0.004, 0.028, 2, "Funk, folk and Afrobeat in a laid-back east-side room.", "Sunday afternoon shows are free.", "live music,funk,local favorite"],
    ["Wisconsin State Capitol", "attraction", "Capitol", "Capitol Square", 43.0747, -89.3841, 1, "The domed capitol at the head of State Street, lit up every night.", "Walk the square after dinner.", "free,history,iconic"],
    ["Mendota Lakeside Lawn", "social", "Lakefront terrace", "University Ave", 0.003, 0.0013, 2, "Sunburst chairs, lake sunsets and pitchers by the water.", "Summer weekends bring free live music.", "lakefront,sunset,groups"],
  ],
  "east-lansing": [
    ["Red Cedar Grill", "dining", "Riverside grill", "Campus", -0.0045, 0.002, 3, "Walleye, steaks and a patio overlooking the Red Cedar River.", "Patio seats go fast after 7.", "riverside,patio,date night"],
    ["Grand River Pizza Co.", "dining", "Pizza counter", "Grand River Ave", 0.0002, 0.0012, 1, "Square-cut Detroit-style slices until 3 AM.", "The corner piece costs the same — ask for it.", "pizza,open late,cheap eats"],
    ["Spartan Corner Bar", "nightlife", "Sports bar", "Grand River Ave", 0.0005, 0.002, 2, "Green-and-white everything and a famous fishbowl special.", "Fishbowls are made for four.", "sports bar,game day,groups"],
    ["Albert Ave Comedy", "entertainment", "Comedy club", "Albert Ave", 0.0012, 0.0016, 2, "Stand-up from touring comics and student open mics.", "Student open mic is Tuesdays and free.", "comedy,stand-up,open mic"],
    ["Spartan Stadium", "attraction", "Stadium", "Campus", 42.7281, -84.4848, 1, "Michigan State's home field, with the Spartan statue nearby.", "Take a photo with 'Sparty' outside.", "iconic,game day,history"],
    ["The Rock on Farm Lane", "social", "Campus landmark hangout", "Campus", -0.0055, 0.0035, 1, "A painted boulder that student groups repaint almost nightly.", "It's a tradition to guard your paint job overnight.", "campus,tradition,free"],
  ],
  "chapel-hill": [
    ["Carrboro Field Kitchen", "dining", "Farm-to-table", "Carrboro", -0.002, -0.022, 3, "Piedmont farms, a wood oven and a patio under pecan trees.", "The fried chicken Tuesday special sells out.", "farm-to-table,patio,date night"],
    ["Franklin Street Biscuit Bar", "dining", "Late biscuits", "Franklin Street", 0.0005, 0.0005, 1, "Biscuits and sweet tea for the after-midnight crowd.", "Add pimento cheese to anything.", "biscuits,open late,cheap eats"],
    ["Carolina Blue Tap", "nightlife", "Sports bar", "Franklin Street", 0.0003, -0.0012, 2, "The bar that empties onto Franklin Street after big wins.", "If UNC beats Duke, expect a street celebration.", "sports bar,basketball,groups"],
    ["The Cat's Back Room", "music", "Indie venue", "Carrboro", -0.0015, -0.0215, 2, "A beloved small venue booking indie and Americana.", "Shows sell out — buy early.", "indie,americana,small venue"],
    ["The Old Well", "attraction", "Campus landmark", "Campus", 35.9121, -79.0512, 1, "UNC's iconic domed well, the symbol of the university.", "It's lit beautifully at night.", "iconic,history,free"],
    ["Rosemary Street Yard", "social", "Beer garden", "Rosemary St", 0.0012, 0.0002, 2, "Picnic tables, a food truck and the whole town on a Friday.", "Bring the dog; there's a water station.", "beer garden,dog-friendly,groups"],
  ],
  raleigh: [
    ["Glenwood Ember", "dining", "Steak & oysters", "Glenwood South", 0.008, -0.008, 4, "Dry-aged steaks and a raw bar in a sleek, dark room.", "The bar counter takes walk-ins.", "steakhouse,oysters,date night"],
    ["Hillsborough Hot Dog", "dining", "Late hot dogs", "Hillsborough St", 0.0, -0.028, 1, "Carolina-style dogs with chili and slaw until 3 AM.", "Get two; you'll want the second.", "hot dogs,open late,cheap eats"],
    ["Wolfpack Hall", "nightlife", "Dance bar", "Hillsborough St", 0.0005, -0.0285, 2, "Red lights, a big dance floor and NC State pride on the walls.", "No cover before 10:30.", "dancing,dj,groups"],
    ["Warehouse Row Sound", "music", "Concert venue", "Warehouse District", -0.004, -0.006, 2, "A 1,000-cap warehouse room for touring electronic and indie acts.", "The mezzanine bar has the shortest lines.", "concerts,electronic,indie"],
    ["NC State Memorial Belltower", "attraction", "Campus landmark", "Hillsborough St", 35.7860, -78.6633, 1, "NC State's belltower, lit red after big wins.", "Red lights mean the Wolfpack won.", "iconic,history,free"],
    ["Fayetteville Food Hall", "social", "Food hall", "Fayetteville St", 0.001, 0.0005, 2, "Twelve stalls, two bars and long communal tables.", "Grab dumplings and a cocktail and split the table.", "food hall,groups,communal"],
  ],
  bloomington: [
    ["Fourth Street Spice Table", "dining", "Global kitchen", "Fourth Street", 0.0008, 0.002, 2, "Ethiopian, Tibetan and Turkish dishes shared family-style.", "Order the combination platter for the table.", "global,shared plates,local favorite"],
    ["Kirkwood Pizza Pit", "dining", "Late pizza", "Kirkwood Ave", 0.001, 0.0015, 1, "Breadsticks and pizza by the slice until 3 AM.", "The breadsticks are the real reason people come.", "pizza,open late,cheap eats"],
    ["Hoosier Hardwood", "nightlife", "Sports bar", "Kirkwood Ave", 0.0012, 0.0018, 2, "Basketball on every screen and candy-striped everything.", "March gets wild — reserve a table.", "sports bar,basketball,groups"],
    ["Courthouse Folk Room", "music", "Folk & Americana", "Courthouse Square", 0.0008, -0.0005, 2, "Folk, bluegrass and singer-songwriters in a cozy upstairs room.", "Thursday songwriter rounds are a local treasure.", "folk,live music,intimate"],
    ["Sample Gates", "attraction", "Campus landmark", "Kirkwood Ave", 39.1676, -86.5265, 1, "The limestone gateway between Kirkwood Avenue and IU's campus.", "Walk through at night to the lit Old Crescent.", "iconic,limestone,free"],
    ["B-Line Commons", "social", "Trail-side hangout", "B-Line Trail", -0.0015, -0.002, 1, "A trail-side lawn with food trucks and outdoor games.", "Thursday markets bring local vendors.", "outdoor,trail,food trucks"],
  ],
  boulder: [
    ["Flatiron Table", "dining", "Farm-to-table", "Pearl Street", 0.003, 0.0005, 4, "Colorado lamb and mountain-foraged produce with Flatiron views.", "Sit facing west for sunset.", "farm-to-table,views,date night"],
    ["The Hill Burrito", "dining", "Late burritos", "The Hill", -0.008, -0.0035, 1, "Smothered burritos and green chile until 3 AM.", "Ask for it 'Christmas' — red and green chile.", "burritos,open late,cheap eats"],
    ["Pearl Street Apothecary", "nightlife", "Cocktail bar", "Pearl Street", 0.0032, 0.0012, 3, "Mountain-herb cocktails in an old pharmacy.", "The juniper-sage martini is the signature.", "cocktails,herbs,intimate"],
    ["Mapleton Music Hall", "music", "Concert hall", "Downtown", 0.004, -0.002, 2, "A historic hall booking bluegrass, indie and jam bands.", "Standing room up front, seats in the balcony.", "concerts,bluegrass,historic venue"],
    ["Pearl Street Mall", "attraction", "Pedestrian mall", "Downtown", 40.0180, -105.2789, 1, "Boulder's brick pedestrian mall with buskers and mountain views.", "Street performers are out most summer evenings.", "free,walk,iconic"],
    ["Chautauqua Lawn", "social", "Park & picnic lawn", "Chautauqua", -0.016, -0.012, 1, "A sloping lawn below the Flatirons, perfect at golden hour.", "Bring a blanket and arrive an hour before sunset.", "sunset,outdoor,views"],
  ],
  eugene: [
    ["Willamette Hearth", "dining", "Pacific Northwest", "Downtown", 0.0008, 0.0012, 3, "Wood-fired salmon, Willamette Valley pinot and a cozy hearth.", "Ask for the pinot flight.", "pacific northwest,wine,date night"],
    ["Thirteenth Ave Teriyaki", "dining", "Late teriyaki", "13th Ave", -0.008, 0.009, 1, "Chicken teriyaki bowls served fast until 2 AM.", "Extra sauce, always.", "teriyaki,open late,cheap eats"],
    ["The Duck Pond Pub", "nightlife", "Sports pub", "13th Ave", -0.0082, 0.0094, 2, "Green-and-yellow pub with a wall of Oregon jerseys.", "Wear green on game days for a free shot (21+).", "sports bar,game day,groups"],
    ["Whiteaker Sound Hall", "music", "Live music venue", "Whiteaker", 0.005, -0.012, 2, "A warehouse venue for indie, jam bands and hip-hop.", "The patio food carts stay open through shows.", "live music,indie,warehouse"],
    ["Autzen Stadium", "attraction", "Stadium", "Riverfront", 44.0583, -123.0686, 1, "The Ducks' famously loud home stadium by the river.", "Walk the riverside path from campus.", "iconic,game day,history"],
    ["Whit Cart Pod", "social", "Food cart pod", "Whiteaker", 0.0055, -0.0125, 1, "A dozen food carts around firepits and covered tables.", "Rainy nights are cozy under the heaters.", "food carts,firepits,groups"],
  ],
  tempe: [
    ["Saguaro Supper", "dining", "Modern Southwest", "Mill Avenue", 0.002, 0.0015, 3, "Mesquite-grilled steaks and prickly-pear cocktails on a misted patio.", "Patio misters make summer nights possible.", "southwest,patio,date night"],
    ["Mill Ave Tacos", "dining", "Taco stand", "Mill Avenue", -0.0008, 0.0012, 1, "Carne asada tacos until 3 AM, on the go.", "Order at the window; eat on the curb.", "tacos,open late,cheap eats"],
    ["Sun Devil Rooftop", "nightlife", "Rooftop bar", "Mill Avenue", 0.0015, 0.0008, 3, "A rooftop pool deck overlooking the lake and the A on the butte.", "Pool deck is 21+ after 8 PM.", "rooftop,pool,views"],
    ["Desert Drive-In", "entertainment", "Outdoor cinema", "Rural Rd", -0.006, 0.014, 1, "Projected movies on a giant wall with lawn seating.", "Cult classics on Thursdays.", "cinema,outdoor,cult films"],
    ["Tempe Town Lake", "attraction", "Urban lake", "Tempe Town Lake", 33.4325, -111.9358, 1, "A lake along the Salt River, lit by the city and bridges at night.", "Walk the lakeside path at sunset.", "free,views,walk"],
    ["Lakeside Lawn Games", "social", "Lawn bar", "Tempe Town Lake", 0.0068, 0.004, 2, "Giant lawn games, firepits and frozen drinks by the water.", "Sunday afternoons have a DJ.", "lawn games,firepits,groups"],
  ],
  austin: [
    ["Pecan & Mesquite", "dining", "Texas barbecue", "East Austin", 0.002, 0.018, 2, "Brisket off a mesquite pit and sides served on butcher paper.", "Get there before 6; they sell out.", "barbecue,brisket,local favorite"],
    ["Breakfast Taco Truck", "dining", "Taco truck", "6th Street", -0.0005, 0.003, 1, "Breakfast tacos served all night — yes, all night.", "Migas taco with salsa verde.", "tacos,open late,cheap eats"],
    ["Rainey Porch Bar", "nightlife", "Bungalow bar", "Rainey Street", -0.008, 0.004, 2, "A converted 1930s bungalow with a porch and a backyard bar.", "The backyard has the best seats on weekends.", "porch,patio,groups"],
    ["Red River Room", "music", "Live music venue", "Red River", 0.0015, 0.007, 2, "A loud, sweaty room where Austin's next big band plays every night.", "Weeknight shows are often free.", "live music,indie,rock"],
    ["Congress Avenue Bridge Bats", "attraction", "Wildlife spectacle", "Downtown", 30.2615, -97.7451, 1, "Each warm-season dusk, a huge colony of bats flies out from under the bridge.", "Best from March to October, around sunset.", "free,wildlife,iconic"],
    ["South Congress Yard", "social", "Food truck park", "South Congress", -0.018, -0.006, 1, "Food trucks, picnic tables and live acoustic sets.", "Fridays bring the biggest truck lineup.", "food trucks,live music,groups"],
  ],
  "west-lafayette": [
    ["Wabash Ember", "dining", "Riverfront grill", "Wabash Riverfront", -0.0015, 0.008, 3, "Grilled steaks and Indiana pork chops with river views.", "Ask for a window table facing the bridge.", "steakhouse,riverside,date night"],
    ["Chauncey Late Bite", "dining", "Late diner", "Chauncey Hill", 0.0005, 0.0005, 1, "Breaded tenderloins and fries until 3 AM.", "The tenderloin is bigger than the bun. That's the point.", "diner,open late,cheap eats"],
    ["Boilermaker Tap", "nightlife", "Sports bar", "State Street", 0.0002, 0.002, 2, "Old gold and black, train bells and a pregame ritual.", "The bell rings for every Purdue score.", "sports bar,game day,groups"],
    ["Lafayette Theater Nights", "entertainment", "Historic theater", "Downtown Lafayette", -0.002, 0.011, 2, "A restored theater with classic films, comedy and local bands.", "Thursday classic film night is $5.", "cinema,comedy,historic venue"],
    ["Purdue Bell Tower", "attraction", "Campus landmark", "Campus", 40.4274, -86.9143, 1, "Purdue's red-brick bell tower at the heart of campus.", "It looks great lit up at night.", "iconic,history,free"],
    ["Riverside Brewery Yard", "social", "Brewery patio", "Wabash Riverfront", -0.0012, 0.0085, 2, "A brewery patio with cornhole and river views.", "Trivia Wednesdays at 7.", "brewery,patio,trivia"],
  ],
  blacksburg: [
    ["Blue Ridge Supper", "dining", "Appalachian kitchen", "Main Street", 0.0005, 0.0008, 3, "Trout, ramps and mountain apple dishes in a stone building.", "The apple stack cake is a must.", "appalachian,local,date night"],
    ["Main Street Sub Shop", "dining", "Late subs", "Main Street", 0.0008, 0.0012, 1, "Steak subs and cheesy fries until 3 AM.", "Order the 'Gobbler'.", "subs,open late,cheap eats"],
    ["Hokie Tap Room", "nightlife", "Sports bar", "College Ave", -0.0005, 0.0005, 2, "Maroon and orange, a big patio and wall-to-wall game day.", "The patio fills by noon on Saturdays.", "sports bar,game day,patio"],
    ["North Main Music Barn", "music", "Live music bar", "North Main", 0.008, 0.002, 2, "Bluegrass and rock bands in a converted barn.", "Free shows on Thursday nights.", "live music,bluegrass,barn"],
    ["Lane Stadium", "attraction", "Stadium", "Campus", 37.2200, -80.4180, 1, "Virginia Tech's stadium, famous for its entrance and loud crowd.", "Ride the energy of the stadium walk on game day.", "iconic,game day,history"],
    ["Drillfield Commons", "social", "Campus green", "Campus", -0.001, -0.007, 1, "A huge oval green where students gather on warm nights.", "Bring a frisbee.", "campus,outdoor,free"],
  ],
  charlottesville: [
    ["Rotunda & Vine", "dining", "Wine-country bistro", "Downtown Mall", 0.0005, 0.0005, 4, "A bistro pouring local Virginia wines with seasonal plates.", "Ask for a Monticello Wine Trail flight.", "wine,bistro,date night"],
    ["The Corner Grill", "dining", "Late grill", "The Corner", 0.0012, -0.0215, 1, "Grillswith — grilled donuts with ice cream — until 2 AM.", "Order a 'grillswith' — it's a local legend.", "diner,open late,cheap eats"],
    ["Cavalier Club", "nightlife", "Cocktail bar", "The Corner", 0.0015, -0.021, 3, "A dark-wood bar pouring classic cocktails to UVA grads and students.", "The bourbon list is extensive.", "cocktails,bourbon,classic"],
    ["Downtown Mall Stage", "music", "Concert venue", "Downtown Mall", 0.0002, -0.0012, 2, "A mid-size venue at the end of the Downtown Mall for touring acts.", "Free summer concerts on Fridays.", "concerts,live music,outdoor"],
    ["The Rotunda", "attraction", "Historic landmark", "Campus", 38.0356, -78.5034, 1, "Thomas Jefferson's Rotunda, centerpiece of UVA's historic Lawn.", "Walk the Lawn at night when it's quiet.", "iconic,history,UNESCO"],
    ["IX Art Park", "social", "Art park", "IX Art Park", -0.004, -0.0005, 1, "A colorful outdoor art space with markets, music and murals.", "Check their calendar for markets and shows.", "art,outdoor,free"],
  ],
  morgantown: [
    ["Wharf Street Grill", "dining", "Riverside grill", "Wharf District", -0.005, -0.004, 3, "Steaks and river views from a deck over the Monongahela.", "Deck tables first come, first served.", "riverside,steakhouse,date night"],
    ["High Street Pepperoni Rolls", "dining", "Late snacks", "High Street", 0.0005, 0.0004, 1, "West Virginia's pepperoni rolls, made fresh until 3 AM.", "Get one with hot pepper cheese.", "pepperoni rolls,open late,local favorite"],
    ["Mountaineer Tap", "nightlife", "Sports bar", "High Street", 0.0008, 0.0006, 2, "Gold and blue, loud and proud on game days.", "Join the 'Country Roads' sing-along after wins.", "sports bar,game day,groups"],
    ["Sunnyside Sessions", "music", "Live music bar", "Sunnyside", 0.004, -0.004, 1, "Punk, folk and Appalachian rock in a tiny room.", "Cash only.", "live music,punk,small venue"],
    ["Milan Puskar Stadium", "attraction", "Stadium", "Evansdale", 39.6503, -79.9548, 1, "West Virginia's home field, nicknamed \"Mountaineer Field.\"", "Catch the view of the hills from the upper decks.", "iconic,game day,history"],
    ["Riverfront Trail Yard", "social", "Trail-side patio", "Wharf District", -0.0055, -0.0045, 2, "A patio on the rail-trail with food trucks and river views.", "Rent a bike earlier and end here.", "trail,patio,outdoor"],
  ],
  "south-bend": [
    ["East Race Supper", "dining", "Modern American", "East Race", 0.0005, 0.008, 3, "River-view dining by the whitewater East Race.", "Request the river-facing window.", "riverside,modern american,date night"],
    ["Eddy Street Late Slice", "dining", "Late pizza", "Eddy Street", 0.019, 0.009, 1, "Big slices for the Eddy Street crowd until 2 AM.", "The white pie is the sleeper hit.", "pizza,open late,cheap eats"],
    ["The Shamrock Pub", "nightlife", "Irish pub", "Eddy Street", 0.0188, 0.0085, 2, "Guinness, live trad sessions and gold-and-blue everything.", "Sunday trad session at 5.", "irish pub,game day,live music"],
    ["Morris Stage Nights", "entertainment", "Historic theater", "Downtown", -0.001, 0.0015, 2, "A grand 1920s theater hosting comedy, concerts and Broadway tours.", "The balcony views are spectacular.", "theater,comedy,historic venue"],
    ["Golden Dome", "attraction", "Campus landmark", "Campus", 41.7030, -86.2390, 1, "The gilded dome atop Notre Dame's Main Building.", "Walk past at night when it glows.", "iconic,history,free"],
    ["St. Joe Riverfront Lawn", "social", "Riverfront lawn", "Downtown", 0.0005, 0.0045, 1, "A riverside lawn downtown where people gather on summer evenings.", "Bring a blanket for sunset over the St. Joseph River.", "riverfront,free,seasonal"],
  ],
  syracuse: [
    ["Armory Hearth", "dining", "Wood-fired Italian", "Armory Square", -0.0015, -0.006, 3, "Wood-fired pastas and pizzas in a 19th-century brick building.", "Ask for the chef's pasta of the day.", "italian,wood-fired,date night"],
    ["Marshall St Wings", "dining", "Wing joint", "Marshall Street", -0.01, 0.014, 1, "Wings, salt potatoes and cold beer until 2 AM.", "Salt potatoes are the local side.", "wings,open late,cheap eats"],
    ["The Orange Crush", "nightlife", "Sports bar", "Marshall Street", -0.0102, 0.0142, 2, "Orange from floor to ceiling, loud from tip-off to close.", "Arrive early for big Duke games.", "sports bar,basketball,groups"],
    ["Westcott Sound", "music", "Live music venue", "Westcott", -0.011, 0.028, 2, "A neighborhood venue booking indie, jam and hip-hop.", "Neighborhood bars around the corner for after.", "live music,indie,neighborhood"],
    ["JMA Wireless Dome", "attraction", "Stadium", "Campus", 43.0362, -76.1364, 1, "Syracuse's domed stadium, home to football and basketball.", "Basketball crowds here are among the biggest in college hoops.", "iconic,game day,dome"],
    ["Clinton Square Rink", "social", "Seasonal plaza", "Hanover Square", 0.0005, -0.0015, 1, "An outdoor rink in winter and a gathering square year-round.", "Skating season runs through the winter.", "seasonal,skating,free"],
  ],
  "newark-de": [
    ["Main & Academy", "dining", "Modern American", "Main Street", 0.0002, 0.0003, 3, "Seasonal small plates and a well-chosen wine list on Main Street.", "Share the small plates.", "modern american,wine,date night"],
    ["Blue Hen Late Grill", "dining", "Late grill", "Main Street", 0.0004, -0.0005, 1, "Cheesesteaks and fries until 2 AM.", "Get it with fried onions.", "cheesesteaks,open late,cheap eats"],
    ["The Hen House", "nightlife", "Sports bar", "Main Street", 0.0005, 0.001, 2, "Blue-and-gold sports bar with a big Main Street patio.", "Patio seats are perfect for people-watching.", "sports bar,patio,groups"],
    ["Delaware Ave Open Mic", "music", "Coffee & open mic", "Delaware Ave", -0.001, 0.0008, 1, "A coffee house that becomes an open-mic stage at night.", "Sign up at 7 to play.", "open mic,coffee,acoustic"],
    ["The Green", "attraction", "Campus green", "The Green", 39.6790, -75.7520, 1, "The University of Delaware's historic tree-lined main quad.", "Lovely for an evening walk.", "free,historic,campus"],
    ["Creamery Corner", "social", "Ice cream & hangout", "Main Street", -0.0002, 0.0012, 1, "Late-night ice cream with a crowded sidewalk out front.", "Try the Blue Hen Tracks flavor.", "ice cream,dessert,low-key"],
  ],
  "oxford-oh": [
    ["High Street Bistro", "dining", "Bistro", "Uptown", 0.0003, 0.0003, 3, "French-leaning bistro plates in a red-brick Uptown storefront.", "The steak frites is the move.", "bistro,date night,wine"],
    ["Uptown Sandwich Co.", "dining", "Late sandwiches", "Uptown", 0.0005, -0.0004, 1, "Hot subs and sandwiches until 3 AM, delivered or walk-up.", "The 'Steak Bomb' is the classic.", "sandwiches,open late,cheap eats"],
    ["RedHawk Tavern", "nightlife", "College bar", "High Street", 0.0002, 0.0012, 2, "A tight, loud High Street bar with a back patio.", "The patio is 21+ after 10.", "college bar,patio,groups"],
    ["Mile Square Comedy", "entertainment", "Comedy & trivia", "Mile Square", -0.0008, 0.0006, 1, "Stand-up nights and team trivia in a cozy upstairs room.", "Trivia Tuesdays sell out.", "comedy,trivia,low-key"],
    ["Uptown Oxford", "attraction", "Historic district", "Uptown", 39.5104, -84.7438, 1, "Oxford's red-brick uptown district along High Street.", "Walk High Street on a quiet weeknight.", "free,historic,walk"],
    ["Slant Walk Lawn", "social", "Campus green", "Western Campus", -0.003, -0.004, 1, "Grassy campus lawns where students gather on warm evenings.", "Pack a blanket and a playlist.", "campus,outdoor,free"],
  ],
  burlington: [
    ["Champlain Table", "dining", "Farm-to-table", "Waterfront", -0.001, -0.006, 3, "Vermont farms, local cheese and a lake view from every seat.", "Sunset table reservations open two weeks out.", "farm-to-table,lake views,date night"],
    ["Church Street Poutine", "dining", "Late poutine", "Church Street", 0.0005, 0.0005, 1, "Maple-gravy poutine until 3 AM.", "Add maple bacon.", "poutine,open late,cheap eats"],
    ["The Maple Tap", "nightlife", "Craft beer bar", "South End", -0.009, -0.003, 2, "Thirty Vermont taps, many of them hard to find elsewhere.", "Ask the bartender about rare cans.", "craft beer,local,intimate"],
    ["Old North End Sound", "music", "Live music bar", "Old North End", 0.008, 0.002, 2, "Jam bands, folk and DJ nights in a converted mill.", "Sunday reggae brunch is a local favorite.", "live music,jam band,folk"],
    ["Church Street Marketplace", "attraction", "Pedestrian mall", "Church Street", 44.4774, -73.2120, 1, "Burlington's brick pedestrian street with buskers and shops.", "Walk down to the lake after dinner.", "free,walk,iconic"],
    ["Waterfront Park Lawn", "social", "Lakefront park", "Waterfront", -0.0005, -0.007, 1, "A lakefront lawn and boardwalk for sunsets over Lake Champlain.", "Arrive 30 minutes before sunset.", "sunset,lakefront,free"],
  ],
  chicago: [
    ["Steel & Saffron", "dining", "Modern tasting", "West Loop", 0.0, -0.014, 4, "A twelve-course tasting menu in a former meatpacking warehouse.", "Ask for the kitchen counter.", "tasting menu,date night,reservations"],
    ["Late Night Deep Dish", "dining", "Late pizza", "Wicker Park", 0.021, -0.036, 2, "Deep dish until 2 AM, and slices for the impatient.", "Order ahead — deep dish takes 40 minutes.", "deep dish,open late,local favorite"],
    ["River North Velvet", "nightlife", "Lounge", "River North", 0.004, 0.006, 4, "A velvet-and-brass lounge with bottle service and house music.", "Dress code is enforced.", "lounge,dj,dress code"],
    ["Green Line Blues", "music", "Blues club", "The Loop", -0.01, 0.012, 2, "Chicago blues nightly in a narrow, packed room.", "The late set starts around 11.", "blues,live music,historic"],
    ["Cloud Gate (\"The Bean\")", "attraction", "Public sculpture", "The Loop", 41.8827, -87.6233, 1, "Anish Kapoor's mirrored sculpture in Millennium Park.", "It reflects the skyline beautifully at night.", "free,iconic,photography"],
    ["Wrigleyville Beer Garden", "social", "Beer garden", "Wrigleyville", 0.06, -0.016, 2, "A huge outdoor beer garden near the ballpark.", "Busy on game days — arrive early.", "beer garden,sports,groups"],
  ],
  nashville: [
    ["Hot Chicken Social", "dining", "Hot chicken", "East Nashville", 0.012, 0.018, 1, "Nashville hot chicken in five heat levels with white bread and pickles.", "Start at 'medium.' Really.", "hot chicken,local favorite,cheap eats"],
    ["The Gulch Grill", "dining", "Southern steakhouse", "The Gulch", -0.009, -0.006, 4, "Steaks, Southern sides and a whiskey wall in the Gulch.", "Try the bourbon flight.", "steakhouse,whiskey,date night"],
    ["Neon Boot Honky-Tonk", "nightlife", "Honky-tonk", "Lower Broadway", -0.0015, 0.004, 2, "Three floors, three bands and boots on every surface.", "Tip the band — it's how they get paid.", "honky-tonk,live music,groups"],
    ["The Songwriter's Porch", "music", "Songwriter room", "Midtown", -0.012, -0.018, 2, "Writers trade songs in the round in a tiny, hushed room.", "Shhh — it's a listening room.", "songwriters,acoustic,intimate"],
    ["Lower Broadway", "attraction", "Entertainment district", "Lower Broadway", 36.1612, -86.7775, 1, "Nashville's famous strip of honky-tonks and live music.", "Walk it end to end, then pick a bar.", "free,iconic,live music"],
    ["12 South Courtyard", "social", "Courtyard bar", "12 South", -0.03, -0.007, 2, "A string-lit courtyard with lawn games and frosé.", "Sunday afternoons are made for it.", "courtyard,patio,groups"],
  ],
  atlanta: [
    ["Peach & Pecan", "dining", "Soul food", "Old Fourth Ward", 0.0, 0.018, 2, "Fried chicken, mac and cheese and peach cobbler done right.", "Sunday supper has a live band.", "soul food,southern,local favorite"],
    ["Midtown Sky Room", "dining", "Rooftop dining", "Midtown", 0.017, 0.006, 4, "Small plates and a skyline view from 30 stories up.", "Reservations required.", "rooftop,views,date night"],
    ["Edgewood Hideaway", "nightlife", "Dive bar", "Edgewood", -0.011, 0.012, 1, "A gritty, fun bar with a DJ spinning hip-hop and R&B.", "No cover before 11.", "dive bar,hip-hop,dancing"],
    ["West Midtown Sound", "music", "Concert venue", "West Midtown", 0.01, -0.024, 2, "A converted warehouse booking hip-hop and electronic shows.", "The upstairs bar overlooks the stage.", "hip-hop,electronic,concerts"],
    ["Centennial Olympic Park", "attraction", "Park", "Downtown", 33.7606, -84.3931, 1, "The park built for the 1996 Summer Olympics, with its Fountain of Rings.", "The fountain show runs in the evenings.", "free,history,iconic"],
    ["BeltLine Patio", "social", "Trailside patio", "Inman Park", 0.002, 0.026, 2, "A patio on the BeltLine trail, buzzing on warm evenings.", "Walk the trail, then grab a seat here.", "trail,patio,groups"],
  ],
  boston: [
    ["North End Nonna", "dining", "Italian", "North End", 0.009, 0.006, 3, "Handmade pasta and tiramisu in a tiny North End room.", "Cash-only, no reservations.", "italian,pasta,date night"],
    ["Seaport Oyster Bar", "dining", "Raw bar", "Seaport", -0.004, 0.017, 3, "Local oysters and lobster rolls with harbor views.", "Happy hour has dollar oysters.", "oysters,seafood,views"],
    ["Back Bay Snug", "nightlife", "Irish pub", "Back Bay", -0.006, -0.02, 2, "A cozy pub with a fireplace, Guinness and trad sessions.", "Sunday session at 4.", "irish pub,live music,cozy"],
    ["Fenway Sound Room", "music", "Concert venue", "Fenway", -0.01, -0.035, 2, "A mid-size room for touring indie and rock acts.", "Standing room only on the floor.", "concerts,indie,rock"],
    ["Faneuil Hall Marketplace", "attraction", "Historic marketplace", "Downtown", 42.3600, -71.0545, 1, "Historic meeting hall and marketplace, lit up at night.", "Street performers on warm evenings.", "free,history,iconic"],
    ["Harbor Lawn", "social", "Waterfront lawn", "Seaport", -0.002, 0.014, 1, "A waterfront lawn with Adirondack chairs and harbor views.", "Sunset over the harbor is the move.", "waterfront,sunset,free"],
  ],
  "washington-dc": [
    ["Shaw Supper", "dining", "Modern American", "Shaw", 0.006, 0.015, 3, "Seasonal small plates in a buzzing Shaw rowhouse.", "Ask for the chef's counter.", "modern american,small plates,date night"],
    ["Half-Smoke Corner", "dining", "Late chili dogs", "U Street", 0.01, 0.009, 1, "DC's half-smoke sausages with chili until 3 AM.", "Get it 'all the way.'", "half-smoke,open late,local favorite"],
    ["Wharf Rooftop", "nightlife", "Rooftop bar", "The Wharf", -0.028, 0.012, 3, "A rooftop bar over the Wharf with views of the Potomac.", "Weekend sunset slots fill fast.", "rooftop,views,waterfront"],
    ["U Street Jazz Room", "music", "Jazz club", "U Street", 0.0105, 0.0095, 2, "A classic U Street jazz room with two sets nightly.", "The late set starts at 10.", "jazz,live music,historic"],
    ["Lincoln Memorial at Night", "attraction", "Memorial", "National Mall", 38.8893, -77.0502, 1, "The memorial, lit up at night, overlooking the Reflecting Pool.", "Walk from the Washington Monument after dark.", "free,iconic,history"],
    ["Navy Yard Commons", "social", "Waterfront park", "Navy Yard", -0.03, 0.035, 1, "A riverside park with a beer garden and fountains.", "Summer movies on the lawn.", "waterfront,beer garden,groups"],
  ],
  "san-francisco": [
    ["Mission Mezcal Kitchen", "dining", "Oaxacan", "Mission", -0.015, -0.0, 2, "Moles, tlayudas and a deep mezcal list.", "Ask for a mezcal flight.", "oaxacan,mezcal,local favorite"],
    ["Late Night Burrito", "dining", "Taqueria", "Mission", -0.017, 0.0015, 1, "Mission-style burritos until 3 AM.", "Get it 'super.'", "burritos,open late,cheap eats"],
    ["North Beach Beat Bar", "nightlife", "Dive bar", "North Beach", 0.023, 0.012, 2, "A literary dive bar with old photos and cheap drinks.", "Grab a booth upstairs.", "dive bar,history,local favorite"],
    ["SoMa Sound Lab", "music", "Electronic club", "SoMa", -0.003, 0.012, 3, "A warehouse club with a serious sound system and techno all night.", "Doors 10 PM, peak at 1 AM.", "techno,electronic,dancing"],
    ["Golden Gate Bridge", "attraction", "Landmark bridge", "Presidio", 37.8199, -122.4783, 1, "The iconic Art Deco bridge, glowing through the fog.", "Best night view from Battery Spencer across the bay.", "free,iconic,views"],
    ["Dolores Park Hangout", "social", "City park", "Mission", -0.015, -0.007, 1, "A sunny hillside park with skyline views and a weekend crowd.", "Bring a blanket and snacks.", "park,views,free"],
  ],
  "las-vegas": [
    ["Strip Steakhouse 24", "dining", "24-hour steakhouse", "The Strip", 0.0, 0.0, 4, "Steaks served around the clock beneath crystal chandeliers.", "The 3 AM steak-and-eggs is a classic.", "steakhouse,24 hours,luxury"],
    ["Fremont Street Dogs", "dining", "Late snacks", "Fremont Street", 0.055, 0.03, 1, "Hot dogs and fries under the neon canopy at all hours.", "Eat while you watch the light show.", "street food,24 hours,cheap eats"],
    ["Neon Pool Club", "nightlife", "Dayclub/nightclub", "The Strip", 0.005, 0.002, 4, "A pool club by day that becomes a nightclub after dark.", "Book a daybed in advance.", "pool party,club,dj"],
    ["Arts District Stage", "entertainment", "Variety theater", "Arts District", 0.045, 0.02, 2, "A small theater with burlesque, magic and comedy.", "Late show at 11 is the wildest.", "variety,comedy,burlesque"],
    ["Fountains of Bellagio", "attraction", "Fountain show", "The Strip", 36.1126, -115.1767, 1, "The famous choreographed fountain show on the Strip.", "Shows run every 15 minutes at night.", "free,iconic,show"],
    ["Fremont Street Experience", "social", "Pedestrian mall", "Fremont Street", 0.056, 0.031, 1, "A canopy of LED lights and street performers in old Vegas.", "Light shows run hourly after dusk.", "free,neon,street performers"],
  ],
  "new-orleans": [
    ["Creole Cottage Kitchen", "dining", "Creole", "Marigny", 0.012, 0.01, 3, "Gumbo, shrimp étouffée and turtle soup in a historic cottage.", "Order the gumbo flight.", "creole,cajun,date night"],
    ["Beignet Window", "dining", "Café", "French Quarter", 0.006, 0.006, 1, "Powdered-sugar beignets and café au lait at all hours.", "Don't wear black.", "beignets,24 hours,local favorite"],
    ["Bywater Bar", "nightlife", "Neighborhood bar", "Bywater", 0.015, 0.022, 1, "A colorful neighborhood bar with a big patio and a jukebox.", "The patio gets lively after 10.", "dive bar,patio,local favorite"],
    ["Frenchmen Street Jazz Room", "music", "Jazz club", "Frenchmen Street", 0.0128, 0.0135, 2, "Traditional jazz and brass bands nightly in a cozy room.", "No cover, but buy a drink and tip the band.", "jazz,brass band,live music"],
    ["Frenchmen Street", "attraction", "Music street", "Marigny", 29.9643, -90.0575, 1, "A short street lined with live-music clubs, beloved by locals.", "Wander club to club; the music spills out.", "free,iconic,live music"],
    ["Crescent Park Lawn", "social", "Riverfront park", "Bywater", 0.016, 0.025, 1, "A riverfront park with views of the Mississippi and the city.", "Sunset over the river is beautiful.", "riverfront,sunset,free"],
  ],
  dallas: [
    ["Bishop Arts Bistro", "dining", "Modern bistro", "Bishop Arts", -0.04, -0.015, 3, "A cozy bistro in Dallas's artsiest neighborhood.", "Walk the neighborhood shops before dinner.", "bistro,date night,local"],
    ["Deep Ellum Tex-Mex", "dining", "Late Tex-Mex", "Deep Ellum", -0.003, 0.013, 1, "Queso, fajitas and margaritas until 3 AM.", "Order the queso with brisket.", "tex-mex,open late,cheap eats"],
    ["Uptown Skybar", "nightlife", "Rooftop bar", "Uptown", 0.01, 0.0, 4, "A rooftop lounge with skyline views and bottle service.", "Dress code: no athletic wear.", "rooftop,views,dress code"],
    ["Ellum Electric", "music", "Live music venue", "Deep Ellum", -0.002, 0.014, 2, "A Deep Ellum venue for rock, punk and indie.", "Murals outside make great photos.", "live music,rock,indie"],
    ["Reunion Tower", "attraction", "Observation tower", "Downtown", 32.7755, -96.8089, 2, "The lit-up ball atop the tower is a skyline icon.", "Go at sunset for the view.", "views,iconic,sunset"],
    ["Klyde Warren Lawn", "social", "Deck park", "Uptown", 0.0, 0.0, 1, "A park built over a freeway, with food trucks and lawn games.", "Food trucks line up at lunch and dinner.", "park,food trucks,free"],
  ],
  "san-diego": [
    ["Little Italy Trattoria", "dining", "Italian", "Little Italy", 0.009, -0.005, 3, "Handmade pasta on a patio in Little Italy.", "The Saturday market is nearby.", "italian,pasta,patio"],
    ["Pacific Beach Fish Tacos", "dining", "Taco shop", "Pacific Beach", 0.08, -0.08, 1, "Fish tacos with cabbage and crema near the sand.", "Grab them to-go and walk to the beach.", "tacos,beach,cheap eats"],
    ["Gaslamp Rooftop", "nightlife", "Rooftop bar", "Gaslamp Quarter", -0.0035, 0.0015, 3, "A rooftop pool lounge above the Gaslamp.", "Sunset reservations recommended.", "rooftop,pool,views"],
    ["North Park Sound", "music", "Live music venue", "North Park", 0.036, 0.03, 2, "An intimate venue booking indie and surf rock.", "Breweries next door for before and after.", "live music,indie,surf rock"],
    ["Gaslamp Quarter", "attraction", "Historic district", "Gaslamp Quarter", 32.7116, -117.1599, 1, "San Diego's historic downtown district of Victorian-era buildings.", "Walk Fifth Avenue at night.", "free,historic,iconic"],
    ["North Park Brewery Yard", "social", "Brewery patio", "North Park", 0.035, 0.031, 2, "A brewery patio with firepits and food trucks.", "Trivia on Tuesdays.", "brewery,patio,groups"],
  ],
  denver: [
    ["LoHi Green Chile", "dining", "New Mexican", "LoHi", 0.018, -0.015, 2, "Smothered burritos in green chile and margaritas.", "Ask for it 'Christmas.'", "green chile,mexican,local favorite"],
    ["RiNo Late Bites", "dining", "Food hall", "RiNo", 0.02, 0.012, 2, "A food hall with ramen, tacos and burgers until midnight.", "Try a bit of everything.", "food hall,open late,groups"],
    ["Mile High Rooftop", "nightlife", "Rooftop bar", "LoHi", 0.017, -0.014, 3, "A rooftop bar with mountain and skyline views.", "Sunset over the Rockies is unforgettable.", "rooftop,views,sunset"],
    ["Colfax Music Hall", "music", "Concert venue", "Capitol Hill", -0.0, 0.012, 2, "A historic theater booking indie, electronic and jam bands.", "The balcony has the best sound.", "concerts,historic venue,indie"],
    ["Red Rocks Amphitheatre", "attraction", "Outdoor amphitheater", "Morrison", 39.6655, -105.2057, 2, "The world-famous amphitheater carved into red sandstone.", "Visit on a non-show night to walk the seats.", "iconic,concerts,views"],
    ["RiNo Mural Walk", "social", "Street art district", "RiNo", 0.021, 0.013, 1, "Blocks of murals, breweries and people everywhere on weekends.", "Start with a brewery and walk the alleys.", "murals,breweries,free"],
  ],
  tampa: [
    ["Ybor Cuban Kitchen", "dining", "Cuban", "Ybor City", 0.012, 0.022, 2, "Cuban sandwiches, ropa vieja and café con leche.", "The Cuban sandwich here has salami — the Tampa way.", "cuban,local favorite,history"],
    ["Riverwalk Grill", "dining", "Waterfront grill", "Downtown", -0.0028, -0.004, 3, "Grilled grouper and cocktails on the river.", "Grab a patio table at sunset.", "seafood,waterfront,date night"],
    ["Séptima Salsa Club", "nightlife", "Salsa club", "Ybor City", 0.0125, 0.0225, 2, "Latin music and a crowded dance floor on 7th Avenue.", "Salsa lessons at 9 on Fridays.", "latin,dancing,groups"],
    ["Channel District Sound", "music", "Live music venue", "Channel District", -0.006, 0.008, 2, "A waterfront venue for touring indie and Latin acts.", "The terrace overlooks the channel.", "live music,latin,waterfront"],
    ["Tampa Riverwalk", "attraction", "Waterfront promenade", "Downtown", 27.9478, -82.4613, 1, "A riverside promenade linking parks, museums and restaurants.", "The bridges light up at night.", "free,walk,waterfront"],
    ["Armature Works Lawn", "social", "Market hall lawn", "Downtown", 0.012, -0.006, 2, "A historic streetcar barn turned market hall with a big lawn.", "Grab food inside and eat on the lawn.", "food hall,lawn,groups"],
  ],
  charleston: [
    ["King Street Oyster House", "dining", "Lowcountry seafood", "Upper King", 0.006, -0.002, 3, "Lowcountry oysters, shrimp and grits and she-crab soup.", "She-crab soup is a must.", "oysters,lowcountry,date night"],
    ["Late Night Biscuits", "dining", "Biscuit window", "Upper King", 0.008, -0.0025, 1, "Biscuits with fried chicken until 3 AM.", "Add honey butter.", "biscuits,open late,local favorite"],
    ["Steeple Rooftop", "nightlife", "Rooftop bar", "French Quarter", -0.002, 0.003, 3, "A rooftop bar overlooking church steeples and the harbor.", "Sunset is the time.", "rooftop,views,cocktails"],
    ["Cannonborough Music Room", "music", "Listening room", "Cannonborough", 0.009, -0.005, 2, "Americana and jazz in a restored warehouse.", "Seating is first come.", "live music,americana,intimate"],
    ["Rainbow Row", "attraction", "Historic houses", "The Battery", 32.7757, -79.9271, 1, "A row of pastel-painted Georgian houses along East Bay Street.", "Walk at dusk when the colors glow.", "free,historic,iconic"],
    ["Shem Creek Dock", "social", "Waterfront docks", "Shem Creek", 0.02, 0.06, 2, "Dockside bars and boardwalks where shrimp boats come in.", "Look for dolphins at sunset.", "waterfront,sunset,groups"],
  ],
  charlotte: [
    ["Uptown Prime", "dining", "Steakhouse", "Uptown", 0.0, 0.0, 4, "Dry-aged steaks and a wine wall in an Uptown tower.", "The bar has a great happy hour.", "steakhouse,wine,date night"],
    ["South End Taqueria", "dining", "Late tacos", "South End", -0.014, -0.006, 1, "Street tacos along the light-rail trail until 2 AM.", "Al pastor is the move.", "tacos,open late,cheap eats"],
    ["Queen City Rooftop", "nightlife", "Rooftop bar", "Uptown", 0.002, -0.001, 3, "A rooftop bar with Uptown skyline views.", "Fridays bring a DJ.", "rooftop,views,dj"],
    ["NoDa Sound Room", "music", "Indie venue", "NoDa", 0.02, 0.025, 2, "An arts-district venue booking indie, folk and punk.", "Galleries nearby are open late on Fridays.", "indie,live music,art"],
    ["Romare Bearden Park", "attraction", "City park", "Uptown", 35.2246, -80.8487, 1, "An Uptown park inspired by the artist's collages, with skyline views.", "Lovely at dusk with the towers lit.", "free,park,art"],
    ["South End Brewery Trail", "social", "Brewery yard", "South End", -0.015, -0.007, 2, "Brewery patios lined up along the rail trail.", "Walk from one patio to the next.", "breweries,trail,groups"],
  ],
  pittsburgh: [
    ["Strip District Pierogi House", "dining", "Polish kitchen", "Strip District", 0.008, 0.006, 1, "Hand-pinched pierogies with butter and onions.", "Try the sauerkraut pierogi.", "pierogies,local favorite,cheap eats"],
    ["Lawrenceville Kitchen", "dining", "Modern American", "Lawrenceville", 0.026, 0.02, 3, "Seasonal plates in a converted row house in Lawrenceville.", "Book a weekend table early.", "modern american,date night,local"],
    ["Butler Street Dive", "nightlife", "Dive bar", "Lawrenceville", 0.027, 0.022, 1, "A classic Pittsburgh dive with an Iron City and a shot.", "Order a 'boilermaker.'", "dive bar,local favorite,cheap"],
    ["Sanctuary Stage", "music", "Concert venue", "Lawrenceville", 0.028, 0.024, 2, "A converted church booking touring indie and hip-hop acts.", "The balcony has the best view.", "concerts,converted church,indie"],
    ["Duquesne Incline", "attraction", "Historic incline", "Mount Washington", 40.4388, -80.0180, 1, "The 1877 cable car that climbs to a famous skyline view.", "Ride up at night for the city lights.", "views,history,iconic"],
    ["Point State Park Lawn", "social", "Riverfront park", "Downtown", 0.001, -0.012, 1, "The park where the three rivers meet, with a big fountain.", "Sunset by the fountain is beautiful.", "riverfront,sunset,free"],
  ],
};

const SLOT: Record<CategoryId, Slot> = {
  dining: "early", nightlife: "late", music: "late", entertainment: "prime", attraction: "early", experience: "early", social: "prime",
};
const DURATION: Record<CategoryId, number> = {
  dining: 90, nightlife: 90, music: 120, entertainment: 105, attraction: 45, experience: 90, social: 75,
};
const SPEND: Record<CategoryId, number[]> = {
  dining: [0, 16, 35, 65, 130],
  nightlife: [0, 18, 30, 48, 85],
  music: [0, 15, 28, 45, 80],
  entertainment: [0, 14, 28, 45, 75],
  attraction: [0, 0, 18, 30, 50],
  experience: [0, 20, 40, 75, 120],
  social: [0, 12, 24, 38, 60],
};
const HOURS: Record<CategoryId, string> = {
  dining: "Daily · 5:00 PM – 10:30 PM",
  nightlife: "Daily · 7:00 PM – 2:00 AM",
  music: "Shows nightly · Doors 8:00 PM",
  entertainment: "Shows Thu–Sun · 7:00 PM & 9:30 PM",
  attraction: "Public space · Hours vary",
  experience: "Bookings nightly",
  social: "Daily · 4:00 PM – 12:00 AM",
};
const VIBES: Record<CategoryId, VibeId[]> = {
  dining: ["date", "friends"],
  nightlife: ["big-night", "friends"],
  music: ["culture", "friends", "big-night"],
  entertainment: ["friends", "low-key"],
  attraction: ["culture", "date", "low-key"],
  experience: ["date", "friends"],
  social: ["friends", "low-key"],
};

const STORY: Record<CategoryId, ((p: { name: string; kind: string; hood: string; city: string }) => string)[]> = {
  dining: [
    (x) => `${x.name} is the ${x.kind.toLowerCase()} ${x.city} locals bring visiting friends to. It's busy, warm and worth the wait, a reliable first stop before a night in ${x.hood}.`,
    (x) => `Tucked into ${x.hood}, ${x.name} keeps the kitchen moving late and the room full. Come hungry, order to share and stay for one more round.`,
  ],
  nightlife: [
    (x) => `${x.name} is where ${x.hood} gets loud. Expect a crowd that knows each other, a bar that moves fast and a night that rarely ends where it started.`,
    (x) => `A ${x.city} institution in the making, ${x.name} has the energy of a place everyone ends up at eventually. Go early for a seat or late for the full experience.`,
  ],
  music: [
    (x) => `${x.name} books the kind of shows people brag about seeing first. The room is small enough to feel every note and big enough to lose yourself in the crowd.`,
    (x) => `Live music is the point at ${x.name}. Check the calendar, grab a drink and stand where you can feel the bass in ${x.hood}.`,
  ],
  entertainment: [
    (x) => `${x.name} is the easy answer to "what should we do tonight?" in ${x.city}: a reliable, fun night out that works for groups and dates alike.`,
  ],
  attraction: [
    (x) => `One of ${x.city}'s most recognizable sights. It's a natural meeting point before dinner or a scenic detour on the walk between stops.`,
  ],
  experience: [(x) => `${x.name} turns an ordinary night in ${x.city} into a story.`],
  social: [
    (x) => `${x.name} is ${x.city}'s favorite place to just hang out: low stakes, plenty of seating and the kind of crowd you'll recognize next week.`,
    (x) => `Part meetup spot, part all-evening hangout, ${x.name} in ${x.hood} is where groups gather before deciding what's next.`,
  ],
};

function hash(s: string) {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619);
  return Math.abs(h);
}

const slug = (s: string) => s.toLowerCase().normalize("NFKD").replace(/[^\w\s-]/g, "").trim().replace(/[\s_]+/g, "-").replace(/-+/g, "-");

/** Rows outside the "attraction" category that are nonetheless real public places. */
const REAL_PUBLIC = new Set([
  "Depot Park Lawn", "Chautauqua Lawn", "Klyde Warren Lawn", "Fremont Street Experience", "Crescent Park Lawn",
  "Dolores Park Hangout", "Point State Park Lawn", "Armature Works Lawn", "RiNo Mural Walk", "IX Art Park",
  "Clinton Square Rink", "The Rock on Farm Lane", "Drillfield Commons", "Slant Walk Lawn", "Waterfront Park Lawn",
]);

export const MORE_PLACES: Place[] = MORE_CITIES.flatMap((city) =>
  (ROWS[city.id] ?? []).map(([name, category, kind, hood, lat, lng, price, short, tip, tags], i): Place => {
    const h = hash(city.id + name);
    const coords: [number, number] = Math.abs(lat) > 1 ? [lat, lng] : [city.center[0] + lat, city.center[1] + lng];
    const verified = category === "attraction" || REAL_PUBLIC.has(name);
    const stories = STORY[category];
    const story = stories[h % stories.length]({ name, kind, hood, city: city.name });
    return {
      id: `${city.id}--${slug(name)}`,
      cityId: city.id,
      name,
      category,
      kind,
      neighborhood: hood,
      address: verified ? `${hood}, ${city.name}, ${city.state}` : `${hood}, ${city.name}, ${city.state} (demo listing)`,
      coords,
      price,
      spend: SPEND[category][price],
      rating: Math.round((4.3 + (h % 7) / 10) * 10) / 10,
      reviews: 120 + (h % 3800),
      short,
      story,
      tip,
      tags: tags.split(",").map((t) => t.trim()),
      vibes: VIBES[category],
      hours: HOURS[category],
      slot: SLOT[category],
      duration: DURATION[category],
      featured: i === 0 || category === "music",
      verified,
    };
  }),
);
