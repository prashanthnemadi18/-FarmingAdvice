# Reference rules (not part of the dataset): crop: (water need 1-3, suitable soils, days; 0 = perennial)
R, B, L, A, S = "Red", "Black", "Laterite", "Alluvial", "Sandy loam"
INFO = {
 "Rice": (3,[A,L,B],130), "Ragi": (1,[R,L,S],115), "Jowar": (1,[B,R],110), "Bajra": (1,[S,R,B],85),
 "Maize": (2,[R,B,A],105), "Wheat": (2,[B,A],115), "Arhar/Tur": (1,[B,R],170), "Gram": (1,[B],100),
 "Moong(Green Gram)": (1,[R,B,S],70), "Urad": (1,[B,R],80), "Horse-gram": (1,[R,S,L],100),
 "Cowpea(Lobia)": (1,[R,S,L],85), "Groundnut": (2,[R,S],115), "Sunflower": (2,[B,R],95),
 "Soyabean": (2,[B],100), "Sesamum": (1,[S,R],90), "Safflower": (1,[B],125), "Cotton(lint)": (2,[B],170),
 "Sugarcane": (3,[B,A,R],360), "Onion": (2,[R,S,A],120), "Potato": (2,[R,S],100), "Dry chillies": (2,[B,R],160),
 "Banana": (3,[A,R,L],330), "Arecanut": (3,[L,R,A],0), "Coconut": (2,[L,R,A,S],0),
 "Black pepper": (3,[L,R],0), "Cardamom": (3,[L],0), "Cashewnut": (1,[L,R,S],0),
}
DEFAULT = (2, [R, B, L, A, S], 110)
PESTS = {"Rice":"stem borer, brown planthopper, blast", "Ragi":"blast, stem borer",
 "Maize":"fall armyworm", "Cotton(lint)":"pink bollworm, sucking pests", "Arhar/Tur":"pod borer, wilt",
 "Gram":"pod borer, wilt", "Groundnut":"leaf miner, tikka leaf spot", "Sugarcane":"early shoot borer, red rot",
 "Arecanut":"fruit rot, yellow leaf disease", "Coconut":"rhinoceros beetle, red palm weevil"}
# (stage, share of crop duration where it starts, guidance)
STAGES = [("Soil preparation",-.12,"Test the soil. Plough, level and add well-rotted farmyard manure."),
 ("Sowing / planting",0,"Use certified, treated seed at the recommended spacing."),
 ("Early growth",.12,"Weed early, fill gaps and irrigate lightly when the topsoil dries."),
 ("Vegetative growth",.3,"Top-dress fertiliser as your soil test advises. Scout for pests weekly."),
 ("Flowering",.55,"Avoid water stress. Remove badly affected plants and ask before spraying."),
 ("Harvest",1,"Harvest at maturity, dry properly and store in a clean, dry place.")]
PERENNIAL = [("Jun-Jul","Plant seedlings, clear drainage, add organic manure."),
 ("Sep-Oct","Apply nutrients as per soil test, remove weeds."),
 ("Dec-May","Irrigate regularly, mulch the base, watch for pests."),
 ("Harvest","Timing depends on crop age and variety.")]
