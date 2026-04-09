import os
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
from dotenv import load_dotenv
from loguru import logger
from datetime import datetime
from slowapi import Limiter, _rate_limit_exceeded_handler
from slowapi.util import get_remote_address
from slowapi.errors import RateLimitExceeded

load_dotenv()

app = FastAPI(title="Monasteries of Sikkim API", version="1.0.0")

limiter = Limiter(key_func=get_remote_address)
app.state.limiter = limiter
app.add_exception_handler(RateLimitExceeded, _rate_limit_exceeded_handler)

CORS_ORIGINS = os.getenv("CORS_ORIGINS", "http://localhost:5173").split(",")
app.add_middleware(
    CORSMiddleware,
    allow_origins=CORS_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# MongoDB
client: AsyncIOMotorClient = None
db = None

SEED_MONASTERIES = [
    {
        "name": "Rumtek Monastery",
        "slug": "rumtek-monastery",
        "district": "East Sikkim",
        "established": 1740,
        "altitude": "1550m",
        "nearest_town": "Gangtok",
        "entry_fee": "INR 50",
        "timings": "6:00 AM – 6:00 PM",
        "history": "Rumtek Monastery, also known as the Dharma Chakra Centre, is one of the most significant Tibetan Buddhist monasteries outside Tibet. Originally built in the 1740s under the direction of the 9th Karmapa Wangchuk Dorje, the monastery was reconstructed in the 1960s after the 16th Karmapa Rangjung Rigpe Dorje fled Tibet during the Chinese occupation. The 16th Karmapa chose Rumtek as the seat of the Karma Kagyu lineage in exile, establishing it as the principal monastery of the Kagyu school worldwide.\n\nThe monastery houses one of the most important collections of Tibetan Buddhist art and artifacts outside Tibet, including sacred relics, thangkas, and ritual objects brought from the original Tsurphu Monastery in Tibet. The golden stupa containing the remains of the 16th Karmapa is one of the most venerated objects in the entire Karma Kagyu tradition.\n\nFollowing the death of the 16th Karmapa in 1981, Rumtek became the center of a prolonged dispute over the recognition of the 17th Karmapa. This controversy has continued for decades, with the monastery under the control of one faction while the recognized Karmapa, Orgyen Trinley Dorje, resides at Gyuto Monastery near Dharamsala.\n\nDespite political controversies, Rumtek remains one of the most visited and spiritually significant sites in Sikkim. Thousands of pilgrims and tourists visit each year to witness its ornate architecture, elaborate ceremonies, and the remarkable collection of Buddhist art that fills its halls.",
        "architecture": "Rumtek Monastery exemplifies traditional Tibetan Buddhist architectural principles executed with remarkable grandeur. The main assembly hall (dukhang) is a four-storey structure painted in the distinctive deep red, white, and gold palette typical of Kagyu monasteries. The facade features intricate woodwork with elaborate dragon motifs, auspicious symbols, and hand-painted murals depicting scenes from the life of the Buddha and various protective deities.\n\nThe monastery complex includes the main temple, a golden stupa enshrining the 16th Karmapa's relics, monks' quarters, a shedra (monastic college), and a retreat center. The golden stupa is particularly remarkable — a gleaming structure encased in gold and precious stones, standing as a symbol of the 16th Karmapa's profound spiritual accomplishments. The main temple's interior features a large golden statue of the Buddha flanked by the Eight Bodhisattvas, surrounded by walls covered in intricate murals.\n\nThe monastery was constructed using traditional Tibetan building techniques adapted to Sikkim's climate. Thick stone walls provide insulation, while the distinctive curved roof with upturned eaves is a hallmark of Tibetan Buddhist architecture. The complex also incorporates traditional Sikkimese architectural elements, creating a unique fusion style that reflects the cultural synthesis of the region.",
        "cultural_significance": "Rumtek Monastery holds immense spiritual significance as the principal seat of the Karma Kagyu lineage — one of the four major schools of Tibetan Buddhism. As the chosen residence of successive Karmapas, it serves as the institutional heart of a tradition that traces its origins to the 11th-century Tibetan master Gampopa.\n\nThe monastery functions as both a living religious center and a repository of Himalayan Buddhist civilization. Its collection of rare manuscripts, thankas, ritual implements, and sacred relics represents centuries of artistic and spiritual heritage. Annual festivals like the Black Hat Dance (Cham) draw practitioners and observers from across the world, offering rare glimpses into living Buddhist ceremonial traditions.",
        "best_time_to_visit": "October to mid-December and March to May",
        "festivals": [
            {"name": "Kagyed Dance", "month": "December", "duration": "2 days", "description": "A sacred masked dance ceremony performed by monks depicting the destruction of evil forces. Features elaborate costumes, drumming, and ritualistic performances that draw hundreds of devotees."},
            {"name": "Losar (Tibetan New Year)", "month": "February", "duration": "3 days", "description": "The most important festival of the Tibetan calendar, celebrated with prayers, butter lamp offerings, traditional dances, and elaborate feasts. The monastery comes alive with colorful flags and ceremonial music."},
            {"name": "Saga Dawa", "month": "May/June", "duration": "1 day", "description": "Celebrates the birth, enlightenment, and parinirvana of the Buddha. Monks lead processions around the monastery, and pilgrims circumambulate while chanting prayers and spinning prayer wheels."}
        ],
        "images": [
            "https://images.unsplash.com/photo-1544735716-392fe2489ffa?w=1200&q=80",
            "https://images.unsplash.com/photo-1518638150340-f706e86654de?w=1200&q=80",
            "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=1200&q=80",
            "https://images.unsplash.com/photo-1569587112025-0d460e81a126?w=1200&q=80"
        ],
        "panorama_url": "https://upload.wikimedia.org/wikipedia/commons/1/1c/Monastery_360_panorama.jpg",
        "location": {"lat": 27.2590, "lng": 88.5713},
        "address": "Rumtek, Gangtok District, East Sikkim 737135",
        "view_count": 2450,
        "avg_rating": 4.8,
        "review_count": 312
    },
    {
        "name": "Pemayangtse Monastery",
        "slug": "pemayangtse-monastery",
        "district": "West Sikkim",
        "established": 1705,
        "altitude": "2085m",
        "nearest_town": "Pelling",
        "entry_fee": "INR 50",
        "timings": "7:00 AM – 5:00 PM",
        "history": "Pemayangtse, meaning 'Perfect Sublime Lotus,' is one of the oldest and most revered monasteries in Sikkim. Founded in 1705 by Lhatsun Chhenpo Namkha Jigme — one of the three lamas credited with consecrating Sikkim as a Buddhist kingdom — the monastery holds an unmatched historical importance as the 'mother monastery' of Sikkim. It belongs to the Nyingma school of Tibetan Buddhism and was one of the first monasteries established in the newly created kingdom of Sikkim.\n\nFor centuries, Pemayangtse served as the ceremonial monastery of the Chogyal (divine ruler) of Sikkim and was exclusively reserved for high-born monks of pure Sikkimese Lepcha and Bhutia descent. This exclusivity gave the monastery an aristocratic character distinct from other religious institutions in the region. The monastery's abbots held significant political influence in the Sikkimese court and participated in the coronation ceremonies of the Chogyal.\n\nThe monastery was rebuilt and expanded multiple times over the centuries, surviving earthquakes and political upheavals. After Sikkim's merger with India in 1975, Pemayangtse transitioned from a royal institution to a center of public religious life, while retaining its unique cultural and historical prestige. Today it continues to serve as the headquarters of the Nyingma school in Sikkim.\n\nAmong the monastery's most treasured artifacts is the 'Sangye Tashi,' a remarkable seven-tiered wooden sculpture depicting the celestial abode of Guru Rinpoche (Padmasambhava), crafted entirely by a single monk over five years. This masterpiece of religious folk art is considered one of the finest examples of its kind in the Himalayan region.",
        "architecture": "Pemayangtse Monastery is a three-storey structure of considerable architectural distinction. The exterior is painted in the traditional Nyingma color scheme of deep red and white, with ornate window frames featuring traditional Tibetan woodwork patterns. The main entrance is flanked by large prayer wheels and guardian deity paintings that welcome visitors into the sacred space.\n\nThe ground floor serves as the main assembly hall, housing some of the monastery's most important religious images, including a central statue of Guru Rinpoche (Padmasambhava) flanked by various Bodhisattvas and protective deities. The walls are covered in meticulously executed murals depicting the cosmology of the Nyingma tradition, scenes from Buddhist scripture, and portraits of revered lamas. The second floor contains the chapel of the Dharma Protectors, while the third floor houses the remarkable seven-tiered wooden sculpture of Zandog Palri (the copper-colored mountain paradise of Guru Rinpoche).\n\nThe surrounding monastic complex includes a gompa (temple), monks' residences, a library of sacred texts, and a courtyard used for ceremonial dances. The monastery commands a spectacular position on a hill, offering panoramic views of Mount Kangchenjunga and the surrounding forests — a location chosen deliberately to harmonize with the natural landscape according to Tibetan geomantic principles.",
        "cultural_significance": "As the 'mother monastery' of Sikkim and a Nyingma institution of the highest order, Pemayangtse occupies a singular position in the cultural and religious landscape of the state. Its historical role as the royal monastery of the Chogyal dynasty means it embodies centuries of Sikkimese statecraft, religious authority, and artistic patronage.\n\nThe monastery's treasures — particularly the extraordinary Zandog Palri sculpture — represent the pinnacle of Himalayan Buddhist artistic achievement. The annual Cham (masked dance) festival held here is among the most elaborate in Sikkim, featuring costumed monks performing dances that enact the suppression of evil forces and the triumph of the Dharma.",
        "best_time_to_visit": "October to April (clear mountain views)",
        "festivals": [
            {"name": "Pemayangtse Cham Festival", "month": "February", "duration": "3 days", "description": "One of Sikkim's most spectacular festivals featuring elaborate masked dances by resident monks. Each dance enacts mythological narratives from Buddhist scripture, accompanied by traditional Tibetan music played on long horns, drums, and cymbals."},
            {"name": "Losar", "month": "February", "duration": "2 days", "description": "Tibetan New Year celebrations featuring ritual offerings, prayer assemblies, and the display of sacred scroll paintings (thangkas). The monastery fills with pilgrims from across West Sikkim."},
            {"name": "Drupka Teshi", "month": "July", "duration": "1 day", "description": "Commemorates the first turning of the Wheel of Dharma by the Buddha. Monks perform elaborate rituals and recite the foundational sutras of Tibetan Buddhism."}
        ],
        "images": [
            "https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=1200&q=80",
            "https://images.unsplash.com/photo-1470770841072-f978cf4d019e?w=1200&q=80",
            "https://images.unsplash.com/photo-1509316785289-025f5b846b35?w=1200&q=80",
            "https://images.unsplash.com/photo-1551632811-561732d1e306?w=1200&q=80"
        ],
        "panorama_url": "https://upload.wikimedia.org/wikipedia/commons/thumb/a/a0/Pemayangtse_monastery_panorama.jpg/2560px-Pemayangtse_monastery_panorama.jpg",
        "location": {"lat": 27.3006, "lng": 88.2044},
        "address": "Pemayangtse, Pelling, West Sikkim 737113",
        "view_count": 1987,
        "avg_rating": 4.7,
        "review_count": 256
    },
    {
        "name": "Tashiding Monastery",
        "slug": "tashiding-monastery",
        "district": "West Sikkim",
        "established": 1717,
        "altitude": "1524m",
        "nearest_town": "Gyalshing",
        "entry_fee": "Free",
        "timings": "7:00 AM – 6:00 PM",
        "history": "Tashiding Monastery, perched on a conical hilltop between the Rangit and Rathong rivers, is considered the most sacred monastery in Sikkim. Founded in 1717, the site was initially consecrated much earlier as a sacred location identified by Guru Rinpoche (Padmasambhava) during his legendary eighth-century journey through the Himalayas. According to tradition, Guru Rinpoche left behind hidden treasures (terma) at Tashiding, which were later discovered by the monastery's founders.\n\nThe monastery belongs to the Nyingma school and houses the sacred Bumchu — a bowl of holy water that has been continuously present since the monastery's founding. According to belief, the level of water in the Bumchu each year predicts the fortune of Sikkim: a full bowl indicates prosperity, a half-full bowl suggests mixed fortunes, and an empty bowl foretells hardship. This annual ritual draws thousands of pilgrims who come to receive the blessed water.\n\nTashiding was built by Ngadak Sempa Chhenpo, a disciple of the three founding lamas of Sikkim. The monastery's name means 'The Glorious Central Heaven,' reflecting its elevated spiritual status. Over the centuries it has survived numerous political upheavals and natural disasters, each time being rebuilt with the faithful support of local communities and noble patrons.\n\nThe monastery complex also contains the Thong-wa-rang-dol chorten (a stupa that liberates on sight), which is said to grant liberation to anyone who casts eyes upon it. This stupa and the Bumchu together make Tashiding a destination of profound spiritual significance for Tibetan Buddhists throughout the Himalayan region.",
        "architecture": "Tashiding Monastery occupies a commanding position on a hill surrounded by dense forests, with the hilltop covered in numerous chortens (stupas) of varying sizes and styles. The main monastery building is a relatively modest structure compared to some other Sikkimese monasteries, but its setting and the density of religious monuments around it create an overwhelmingly sacred atmosphere.\n\nThe monastery's main temple features the characteristic Nyingma architectural style with deep red walls and golden roof ornaments. Inside, the central shrine contains images of Guru Rinpoche, Chenrezig (Avalokiteshvara), and other important deities of the Nyingma pantheon, all surrounded by extensive murals depicting the cosmology and history of the tradition. The Bumchu bowl itself is housed in a specially constructed inner shrine accessible only to senior monks.\n\nThe surrounding hilltop is densely packed with chortens of many different types, including some dating back to the monastery's founding. These range from small votive stupas to large memorial structures commemorating important lamas. Prayer flags strung between trees and poles complete the atmosphere of sacred enclosure that makes Tashiding unique among Sikkimese monasteries.",
        "cultural_significance": "Tashiding holds the highest spiritual rank among Sikkim's monasteries, a status recognized across all Buddhist communities in the region. The annual Bumchu festival is not merely a religious event but a ritual consultation with the divine — a means of understanding cosmic forces that will shape the year ahead. Its significance is acknowledged throughout the Tibetan Buddhist world.\n\nThe monastery's claim to be identified by Guru Rinpoche himself gives it a mythological authority that transcends sectarian boundaries. Pilgrims from all Buddhist traditions make the challenging trek to Tashiding, reflecting the universality of its sacred status.",
        "best_time_to_visit": "February (Bumchu Festival) and October to March",
        "festivals": [
            {"name": "Bumchu Festival", "month": "February", "duration": "1 day", "description": "The most sacred annual ceremony in Sikkim, during which the sealed Bumchu (sacred water vessel) is opened to reveal the water level — an act of divination that predicts the year's fortune for all of Sikkim. Thousands of pilgrims gather to receive drops of the sacred water."},
            {"name": "Losar", "month": "February", "duration": "3 days", "description": "New Year celebrations featuring prayer assemblies, butter lamp offerings, and the display of sacred scroll paintings. The entire hilltop is illuminated by thousands of butter lamps after dark."},
            {"name": "Guru Rinpoche Tshechu", "month": "June", "duration": "2 days", "description": "Celebrates the birth anniversary of Guru Rinpoche (Padmasambhava), the 8th-century master credited with introducing Buddhism to Tibet and the Himalayas, with special dances and ritualistic ceremonies."}
        ],
        "images": [
            "https://images.unsplash.com/photo-1545569341-9eb8b30979d9?w=1200&q=80",
            "https://images.unsplash.com/photo-1500534314209-a25ddb2bd429?w=1200&q=80",
            "https://images.unsplash.com/photo-1540390769625-2fc3f8b1d50c?w=1200&q=80",
            "https://images.unsplash.com/photo-1533130061792-64b345e4a833?w=1200&q=80"
        ],
        "panorama_url": None,
        "location": {"lat": 27.2898, "lng": 88.1823},
        "address": "Tashiding, West Sikkim 737113",
        "view_count": 1654,
        "avg_rating": 4.9,
        "review_count": 189
    },
    {
        "name": "Enchey Monastery",
        "slug": "enchey-monastery",
        "district": "East Sikkim",
        "established": 1840,
        "altitude": "1676m",
        "nearest_town": "Gangtok",
        "entry_fee": "INR 30",
        "timings": "6:00 AM – 7:00 PM",
        "history": "Enchey Monastery, perched atop a ridge about three kilometers from Gangtok, is one of the most important monasteries of the Nyingma school in East Sikkim. The monastery's origins trace back to the early 19th century when a revered Tantric master named Lama Druptob Karpo built a hermitage at this elevated site, attracted by its spiritual energy and panoramic views. The current monastery was constructed in 1840 under the patronage of the Chogyal of Sikkim and has been maintained and expanded over the subsequent centuries.\n\nEnchey means 'Solitary Temple' in the Sikkimese language, a name that reflects its original function as a place of solitary contemplation and tantric practice. The monastery is considered a particularly powerful site for tantric practices, and numerous famous meditators have undertaken extended retreats within its precincts over the centuries.\n\nThe monastery gained particular fame through its association with Lhatsun Chhenpo, one of the three founding fathers of Sikkim's Buddhist kingdom. According to tradition, he blessed and consecrated the site, imbuing it with protective spiritual power. The monastery houses many sacred objects and texts associated with him, making it a pilgrimage destination for devotees of the early Sikkimese Buddhist tradition.\n\nIn the mid-20th century, the monastery underwent significant restoration and expansion, with the addition of a new main temple housing a spectacular collection of Buddhist images and murals. Today Enchey serves as an active monastery with approximately ninety resident monks, and it continues to be an important center for Nyingma Buddhist studies and practice in Sikkim.",
        "architecture": "Enchey Monastery is built in the traditional Tibetan style adapted to Sikkim's climate and terrain. The main building is a two-storey structure with ornate wooden window frames, carved beams, and walls painted in the ochre-red of the Nyingma tradition. The roof features the characteristic upturned eaves and golden finials of Tibetan Buddhist architecture, visible against the backdrop of mountain peaks and forests.\n\nThe interior of the main hall is particularly rich in artistic content. The central shrine contains large gilded statues of Guru Rinpoche, Shakyamuni Buddha, and various protective deities. The walls are covered floor-to-ceiling with intricate murals depicting the cosmological maps of Buddhist cosmology, scenes from the Jataka tales, and portraits of lineage masters. The ceiling features painted mandalas of extraordinary detail and color.\n\nThe monastery complex also includes a separate tantric temple, monks' residences, a debating courtyard, and several subsidiary shrines. The grounds feature numerous prayer wheels, colorful prayer flags, and a large prayer wheel house where devotees can spin massive copper prayer wheels. The setting on a ridge provides spectacular views of the surrounding mountains and the Rangpo valley below.",
        "cultural_significance": "Enchey Monastery plays an important role in preserving and transmitting the Nyingma tantric tradition in East Sikkim. As a major monastery near the state capital Gangtok, it serves both the local Sikkimese Buddhist community and the growing number of spiritual tourists and practitioners who come to learn about Tibetan Buddhism.\n\nThe monastery's annual Cham (masked dance) festival is one of the most attended religious events in Gangtok, drawing thousands of local residents alongside tourists. The dances are performed by trained monks wearing elaborate papier-mâché masks and traditional costumes, enacting sacred narratives about the subjugation of demonic forces.",
        "best_time_to_visit": "December to February and September to November",
        "festivals": [
            {"name": "Enchey Cham Dance", "month": "December/January", "duration": "2 days", "description": "One of Gangtok's most spectacular festivals, featuring ceremonial masked dances by resident monks. The Cham dances enact mythological battles between Buddhist deities and demonic forces, with intricate choreography and elaborate costumes."},
            {"name": "Losar", "month": "February", "duration": "3 days", "description": "New Year festival celebrated with prayers, feasts, and the display of ritual offerings throughout the monastery complex. Butter lamp ceremonies light up the monastery after dark."},
            {"name": "Drupka Teshi", "month": "June/July", "duration": "1 day", "description": "Commemorates the Buddha's first sermon at Sarnath with special prayers and teachings given by senior monks to lay devotees."}
        ],
        "images": [
            "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=1200&q=80",
            "https://images.unsplash.com/photo-1471039497385-b6d6ba609f9c?w=1200&q=80",
            "https://images.unsplash.com/photo-1516690561799-46d8f74f9abf?w=1200&q=80",
            "https://images.unsplash.com/photo-1496442226666-8d4d0e62e6e9?w=1200&q=80"
        ],
        "panorama_url": None,
        "location": {"lat": 27.3389, "lng": 88.6065},
        "address": "Enchey, Gangtok, East Sikkim 737101",
        "view_count": 1432,
        "avg_rating": 4.6,
        "review_count": 201
    },
    {
        "name": "Ralang Monastery",
        "slug": "ralang-monastery",
        "district": "South Sikkim",
        "established": 1768,
        "altitude": "1820m",
        "nearest_town": "Ravangla",
        "entry_fee": "Free",
        "timings": "8:00 AM – 5:00 PM",
        "history": "Ralang Monastery, also known as Palchen Choeling Monastery, is the principal monastery of the Karma Kagyu school in South Sikkim, established in 1768 by the fourth Chogyal of Sikkim, Tenzing Namgyal. The original structure was built on the slopes above Ralang village, and the monastery quickly became a center of the Kagyu Buddhist tradition in the southern valleys of Sikkim.\n\nThe monastery is home to the Nalyor Thugje Chenpo (Mahakruna) — a unique form of Chenrezig (Avalokiteshvara) with 1,000 arms — which is the principal object of veneration at Ralang. This remarkable sacred image is believed to have been blessed directly by the bodhisattva of compassion and is considered one of the most potent sacred objects in all of Sikkim.\n\nIn the late 20th century, a new and much larger monastery complex was built adjacent to the original, significantly expanding Ralang's capacity and facilities. The new Ralang Monastery, completed in the 1990s, is built on a grand scale with elaborate architecture and houses a large community of monks engaged in both formal studies and meditation practice.\n\nThe vicinity of Ralang is known for its scenic beauty and the presence of several other sacred sites including the Borong hot spring and the famous Ralong hot water springs. The combination of natural beauty, sacred geography, and religious significance has made Ralang one of the most visited Buddhist sites in South Sikkim.",
        "architecture": "The new Ralang Monastery is an impressive three-storey structure built in the Tibetan architectural tradition with contemporary construction methods. The exterior presents the characteristic deep red, white, and gold color scheme of Kagyu monasteries, with ornate window surrounds, carved beams, and traditional finials. The scale of the new building is considerably larger than most traditional Sikkimese monasteries, reflecting modern requirements for congregation space and facilities.\n\nThe interior of the main assembly hall is particularly magnificent, featuring a central shrine with a large gilded image of Shakyamuni Buddha flanked by images of the Sixteen Arhats and the eight bodhisattvas. The walls are covered with intricate murals executed by skilled Tibetan artists, depicting the complete cosmology of the Kagyu tradition. A massive set of scriptures — the Kangyur (Buddha's words) and Tengyur (commentaries) — are housed in specially constructed shelving units that line the side walls.\n\nThe older Ralang Monastery, now serving as a secondary chapel, preserves much of its original architectural character with hand-carved wooden elements and older-style murals that reflect an earlier aesthetic tradition. Together the old and new structures create a complex of considerable architectural diversity.",
        "cultural_significance": "Ralang Monastery serves as the ceremonial and administrative center of the Kagyu Buddhist community in South Sikkim. Its location near the important pilgrimage sites at Borong and its role as custodian of the sacred Nalyor Thugje Chenpo image give it a spiritual authority that extends well beyond its immediate locality.\n\nThe monastery's annual Kagyed festival is one of South Sikkim's most important cultural events, drawing visitors from across the state and from the Tibetan Buddhist diaspora worldwide. The rituals performed here are maintained according to the most orthodox Kagyu liturgical traditions, making Ralang an important center for the preservation of Buddhist ceremonial culture.",
        "best_time_to_visit": "October to April",
        "festivals": [
            {"name": "Kagyed Dance Festival", "month": "December", "duration": "2 days", "description": "The principal annual festival of Ralang Monastery, featuring elaborate ritual dances performed by monks wearing traditional masks and costumes. The ceremonies include the ritual destruction of an effigy representing evil forces."},
            {"name": "Tihar/Diwali", "month": "October/November", "duration": "5 days", "description": "A unique celebration at Ralang that combines Nepali Hindu traditions with Buddhist observances, reflecting the syncretic cultural heritage of South Sikkim. Thousands of oil lamps illuminate the monastery and surrounding village."},
            {"name": "Buddha Purnima", "month": "May", "duration": "1 day", "description": "Celebrates the birth, enlightenment, and death of the historical Buddha with prayers, processions, and the distribution of blessed food to devotees."}
        ],
        "images": [
            "https://images.unsplash.com/photo-1540390769625-2fc3f8b1d50c?w=1200&q=80",
            "https://images.unsplash.com/photo-1500534314209-a25ddb2bd429?w=1200&q=80",
            "https://images.unsplash.com/photo-1551632811-561732d1e306?w=1200&q=80",
            "https://images.unsplash.com/photo-1569587112025-0d460e81a126?w=1200&q=80"
        ],
        "panorama_url": None,
        "location": {"lat": 27.3011, "lng": 88.4987},
        "address": "Ralang, Ravangla, South Sikkim 737139",
        "view_count": 987,
        "avg_rating": 4.5,
        "review_count": 134
    },
    {
        "name": "Dubdi Monastery",
        "slug": "dubdi-monastery",
        "district": "West Sikkim",
        "established": 1701,
        "altitude": "2120m",
        "nearest_town": "Yuksom",
        "entry_fee": "Free",
        "timings": "7:00 AM – 5:00 PM",
        "history": "Dubdi Monastery, meaning 'The Retreat Cell,' holds the distinction of being the oldest monastery in Sikkim. Built in 1701 by Lhatsun Chhenpo Namkha Jigme — the most revered of the three lamas who consecrated Sikkim as a Buddhist kingdom — Dubdi was constructed as a personal retreat for the founder and as a sacred repository for his religious implements and texts.\n\nLhatsun Chhenpo chose a site above Yuksom for his monastery, selecting an elevated location that offered the solitude necessary for serious meditation practice. According to tradition, he spent his final years at Dubdi, and the monastery houses several objects believed to have been personally used by him, including his meditation cushion, ritual implements, and a remarkable collection of manuscripts in his own handwriting.\n\nDubdi's significance is inseparable from the founding mythology of Sikkim as a Buddhist kingdom. Yuksom itself was the site where the first Chogyal of Sikkim was consecrated in 1642, and Dubdi stands as a living monument to the lamas who made that consecration possible. The monastery is now a heritage site protected by the Archaeological Survey of India.\n\nDespite its age and historical importance, Dubdi remains a modestly sized monastery with a small resident community of monks. Its relative inaccessibility — the monastery can only be reached by a 45-minute forest trek from Yuksom — has helped preserve its original character and the atmosphere of solitary contemplation for which it was originally built.",
        "architecture": "Dubdi Monastery is a small, intimate structure that preserves much of its original 18th-century character. The main building is a compact two-storey temple with thick stone walls, small windows, and the characteristic wooden details of early Sikkimese religious architecture. Unlike larger monasteries built for congregations, Dubdi retains the proportions and feel of a personal hermitage.\n\nThe interior of the main shrine room contains the monastery's most sacred objects: images of Guru Rinpoche, Shakyamuni Buddha, and other important figures, along with the personal effects of Lhatsun Chhenpo preserved behind glass cases. The walls bear older murals that, while faded and partially restored, retain the distinctive style of early Nyingma iconographic traditions.\n\nThe surrounding forest setting adds to Dubdi's unique character. The approach through dense oak and rhododendron forest creates a meditative atmosphere perfectly suited to the monastery's original purpose as a retreat. A series of mani walls (stone walls inscribed with sacred mantras) lines the forest path leading to the monastery.",
        "cultural_significance": "As the oldest monastery in Sikkim, Dubdi functions as a living connection to the founding era of Sikkimese Buddhist civilization. Its association with Lhatsun Chhenpo — the spiritual father of Sikkimese Buddhism — gives it an authority that transcends its modest size.\n\nThe trek to Dubdi through pristine forest is itself considered a merit-generating pilgrimage. Combined with Yuksom town's status as Sikkim's first capital, the area around Dubdi forms one of the most historically significant Buddhist landscapes in the entire Himalayan region.",
        "best_time_to_visit": "October to December and March to May",
        "festivals": [
            {"name": "Drukpa Tshechi", "month": "September", "duration": "1 day", "description": "Celebrates the first turning of the Dharma Wheel by the Buddha, with special prayers and lamp offerings. The small resident community of monks performs elaborate rituals lasting the entire day."},
            {"name": "Guru Rinpoche Anniversary", "month": "June", "duration": "1 day", "description": "Annual commemoration of Guru Rinpoche's birthday, particularly important at Dubdi given the monastery's deep connections to the Nyingma tradition that Guru Rinpoche founded."},
            {"name": "Losar", "month": "February", "duration": "2 days", "description": "Tibetan New Year celebrations at this ancient monastery take on a particularly intimate character, with the small monk community performing ceremonies that have been practiced for over three centuries."}
        ],
        "images": [
            "https://images.unsplash.com/photo-1518638150340-f706e86654de?w=1200&q=80",
            "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=1200&q=80",
            "https://images.unsplash.com/photo-1509316785289-025f5b846b35?w=1200&q=80",
            "https://images.unsplash.com/photo-1545569341-9eb8b30979d9?w=1200&q=80"
        ],
        "panorama_url": None,
        "location": {"lat": 27.3198, "lng": 88.1621},
        "address": "Dubdi, Yuksom, West Sikkim 737113",
        "view_count": 876,
        "avg_rating": 4.7,
        "review_count": 98
    },
    {
        "name": "Yuksom Monastery",
        "slug": "yuksom-monastery",
        "district": "West Sikkim",
        "established": 1641,
        "altitude": "1780m",
        "nearest_town": "Yuksom",
        "entry_fee": "Free",
        "timings": "8:00 AM – 6:00 PM",
        "history": "Yuksom village, whose name means 'Meeting Place of Three Lamas,' holds an extraordinary place in Sikkimese history as the site where three Tibetan lamas — Lhatsun Chhenpo, Sempa Chhenpo, and Rinzing Chhenpo — met for the first time in 1641 to consecrate the first Chogyal (Buddhist king) of Sikkim. The monastery associated with this historic event was established shortly afterward, making it one of the earliest religious institutions in the newly formed Buddhist kingdom.\n\nThe founding ceremony at Yuksom established Sikkim as a Buddhist state under the protection of Guru Rinpoche and created a political and religious system that would endure for over three centuries. The sacred throne (Norbugang) where the first Chogyal was consecrated still exists in Yuksom, along with footprints said to belong to the three founding lamas — tangible reminders of this foundational moment in Sikkimese history.\n\nThe Yuksom Monastery (officially named Dubdi Ngodrup Palbar Ling) has been rebuilt and renovated numerous times since its founding, but the site itself retains its immense historical significance. The monastery serves both the local Yuksom community and the many trekkers who use Yuksom as the starting point for the Goecha La trek to the base of Kangchenjunga.\n\nThe surrounding area has been designated as part of the Kangchenjunga National Park, a UNESCO World Heritage Site, which has brought increased attention to both the natural and cultural heritage of the Yuksom area. The combination of historical significance, natural beauty, and adventure trekking has made Yuksom one of the most visited sites in West Sikkim.",
        "architecture": "The current Yuksom Monastery is a relatively modest structure that has been rebuilt in the traditional Sikkimese style following damage and deterioration over the centuries. The main temple building features the characteristic architectural elements of Nyingma monasteries — deep red walls, ornate window frames, and a roof decorated with traditional Buddhist symbols.\n\nThe most architecturally significant element of the Yuksom complex is not the monastery building itself but the Norbugang Chorten — a large stone-and-plaster stupa built on the site of the original consecration throne, surrounded by ancient stone seats where the three founding lamas are believed to have sat. This outdoor ceremonial space, shaded by a sacred khata tree (Ficus religiosa), creates an atmosphere of great antiquity and spiritual gravity.\n\nThe monastery complex also includes a collection of mani stones (flat stones carved with sacred mantras), prayer flags of considerable antiquity, and several smaller subsidiary shrines. The setting within the forested bowl of Yuksom valley, surrounded by mountains that form part of the Kangchenjunga massif, gives the entire complex a natural grandeur that complements its historical and religious significance.",
        "cultural_significance": "Yuksom's status as Sikkim's first capital and the site of the first Chogyal's coronation makes it the most historically significant town in the state. The monastery here is not merely a place of worship but a living monument to the political and spiritual founding of Sikkimese civilization.\n\nFor Tibetan Buddhists, Yuksom represents a connection to the broader history of Buddhist kingship in the Himalayas — a tradition stretching back to the patronage of Buddhism by Indian emperor Ashoka in the 3rd century BCE. Visiting Yuksom is therefore both a religious and a historical pilgrimage.",
        "best_time_to_visit": "October to January (trekking season) and March to May",
        "festivals": [
            {"name": "Pang Lhabsol", "month": "August/September", "duration": "2 days", "description": "A uniquely Sikkimese festival celebrating the guardian deity Kangchenjunga and the warrior protectors of Sikkim. Originally celebrated at Yuksom, where the kingdom was founded, the festival features elaborate masked dances and the recitation of ancient Sikkimese epics."},
            {"name": "Losar", "month": "February", "duration": "3 days", "description": "New Year celebrations at Yuksom retain a particularly archaic character, with ceremonies and rituals that reflect the oldest Sikkimese Buddhist traditions dating back to the founding era."},
            {"name": "Saga Dawa", "month": "May/June", "duration": "1 day", "description": "The most important Buddhist festival, celebrating the Buddha's birth, enlightenment, and death, observed with particular solemnity at Yuksom given its role as the cradle of Sikkimese Buddhism."}
        ],
        "images": [
            "https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=1200&q=80",
            "https://images.unsplash.com/photo-1544735716-392fe2489ffa?w=1200&q=80",
            "https://images.unsplash.com/photo-1470770841072-f978cf4d019e?w=1200&q=80",
            "https://images.unsplash.com/photo-1533130061792-64b345e4a833?w=1200&q=80"
        ],
        "panorama_url": None,
        "location": {"lat": 27.3134, "lng": 88.1519},
        "address": "Yuksom, West Sikkim 737113",
        "view_count": 1123,
        "avg_rating": 4.8,
        "review_count": 145
    },
    {
        "name": "Namdroling Monastery",
        "slug": "namdroling-monastery",
        "district": "South Sikkim",
        "established": 1963,
        "altitude": "1600m",
        "nearest_town": "Namchi",
        "entry_fee": "Free",
        "timings": "6:00 AM – 8:00 PM",
        "history": "Namdroling Monastery in South Sikkim was established in 1963 by Tulku Pema Wangyal Rinpoche, a recognized reincarnate lama of the Nyingma school who came to Sikkim from Tibet following the Chinese occupation. The monastery was founded at Simbong near Namchi to serve the Tibetan refugee community that had settled in South Sikkim and to preserve the Nyingma Buddhist tradition in exile.\n\nThe monastery is affiliated with the Palyul monastery in Tibet, one of the six mother monasteries of the Nyingma school, and maintains the complete Palyul lineage of teachings, practices, and ritual traditions. Tulku Pema Wangyal Rinpoche was succeeded by his nephew Tulku Orgyen Rinpoche, under whose leadership the monastery has grown considerably and developed significant educational and social welfare programs.\n\nBeyond its religious functions, Namdroling has been active in supporting the broader Sikkimese community through education and healthcare initiatives. The monastery runs a school that provides education to children from poor families in the area, combining traditional Buddhist education with modern curriculum subjects.\n\nThe monastery has developed close ties with the famous Namdroling Nyingmapa Monastery in Bylakuppe, Karnataka (established by Pema Norbu Rinpoche), and benefits from association with this larger institution's international network of teachers, students, and supporters. This connection has helped bring international visitors and practitioners to the South Sikkim monastery.",
        "architecture": "Namdroling Monastery in South Sikkim is built in the Tibetan architectural tradition with modifications appropriate to the local climate. The main temple building is a substantial two-storey structure with traditional Nyingma color scheme and decorative elements including carved wooden window frames, painted murals on the exterior walls, and a gilded roof topped with traditional Buddhist ornaments.\n\nThe interior of the main shrine hall contains a large central image of Guru Rinpoche flanked by his two consorts — a particularly important iconographic arrangement in the Nyingma tradition. The surrounding walls are painted with intricate murals depicting the Nyingma cosmological system, the lives of important lineage masters, and scenes from the Gesar epic — the great Tibetan warrior saga that forms an important part of the cultural heritage preserved at Palyul lineage monasteries.\n\nThe monastery complex includes monks' quarters, a library of Tibetan texts, a school building, and several smaller shrines. The grounds are well-maintained with gardens and sitting areas that make it accessible and welcoming to visitors from outside the monastic community.",
        "cultural_significance": "Namdroling Monastery represents an important dimension of Sikkim's modern Buddhist history — the preservation of Tibetan Buddhist traditions in exile following the events of 1959. As one of the Palyul lineage's principal establishments in Sikkim, it plays a crucial role in transmitting a complete system of Buddhist teachings to new generations of practitioners.\n\nThe monastery's educational and social welfare work reflects the Tibetan Buddhist ideal of compassionate action alongside meditative practice. By providing education to local children regardless of religious background, Namdroling exemplifies the Buddhist commitment to benefiting all beings.",
        "best_time_to_visit": "Year round, especially October to March",
        "festivals": [
            {"name": "Nyingma Monlam Chenmo", "month": "December/January", "duration": "7 days", "description": "A major prayer festival performed according to the Nyingma tradition, featuring continuous recitation of prayers, elaborate ritual ceremonies, and teachings by senior lamas. Practitioners from across Sikkim attend this week-long gathering."},
            {"name": "Guru Rinpoche Tshechu", "month": "June", "duration": "2 days", "description": "Celebrations honoring Guru Rinpoche with special pujas, teachings, and the display of sacred thangkas. This festival has particular significance at Namdroling given the monastery's strong connection to the Nyingma tradition founded by Guru Rinpoche."},
            {"name": "Tibetan New Year/Losar", "month": "February", "duration": "3 days", "description": "Lively celebrations combining religious observances with cultural programs including traditional music, dance, and sports competitions that reflect the living culture of the Tibetan refugee community."}
        ],
        "images": [
            "https://images.unsplash.com/photo-1516690561799-46d8f74f9abf?w=1200&q=80",
            "https://images.unsplash.com/photo-1496442226666-8d4d0e62e6e9?w=1200&q=80",
            "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=1200&q=80",
            "https://images.unsplash.com/photo-1540390769625-2fc3f8b1d50c?w=1200&q=80"
        ],
        "panorama_url": None,
        "location": {"lat": 27.1654, "lng": 88.3601},
        "address": "Simbong, Namchi, South Sikkim 737126",
        "view_count": 743,
        "avg_rating": 4.4,
        "review_count": 87
    },
    {
        "name": "Sinon Monastery",
        "slug": "sinon-monastery",
        "district": "North Sikkim",
        "established": 1880,
        "altitude": "2700m",
        "nearest_town": "Mangan",
        "entry_fee": "Free",
        "timings": "8:00 AM – 5:00 PM",
        "history": "Sinon Monastery, situated in the remote northern reaches of Sikkim near the village of Sinon in the Dzongu region, was established in 1880 by a local lama under the patronage of the Lepcha noble families who dominated North Sikkim. The monastery belongs to the Nyingma school and was founded to serve the small but spiritually devoted Lepcha Buddhist community of the region.\n\nThe Dzongu area, where Sinon Monastery is located, is a protected reserve for the Lepcha people — Sikkim's original indigenous inhabitants — and has been designated as a Lepcha tribal reserve since the early 20th century. This designation has helped preserve both the natural environment and the cultural traditions of the area, including the unique Lepcha-influenced form of Buddhism practiced at Sinon.\n\nThe monastery preserves a remarkable tradition of Lepcha Buddhist liturgy that blends standard Nyingma practices with indigenous Lepcha ritual elements. Lepcha-language prayers and sacred texts coexist with Tibetan-language canonical texts, creating a unique bilingual religious tradition found nowhere else in the world. The preservation of this tradition has become increasingly important as the Lepcha language and culture face pressures from modernization.\n\nAccess to Sinon Monastery requires a Protected Area Permit, as the Dzongu region is restricted to protect Lepcha cultural heritage. This relative inaccessibility has helped preserve both the monastery's original character and the pristine natural environment that surrounds it — an environment of extraordinary biodiversity including high-altitude forests rich in rhododendrons and rare orchids.",
        "architecture": "Sinon Monastery is a modestly sized structure that reflects the architectural traditions of North Sikkim's Lepcha and Bhutia communities. Unlike the grander monasteries of the south, Sinon has the intimate character of a village monastery built to serve a small community in a remote mountain setting.\n\nThe main temple building uses local stone and timber in its construction, with walls painted in the traditional Nyingma color scheme of deep red and white. The interior woodwork shows the distinctive carving style developed by Lepcha craftsmen, which differs subtly from the Tibetan-influenced work found in larger Sikkimese monasteries. The shrine contains images of Guru Rinpoche, the Buddha of Longevity (Amitayus), and protective deities important in the Lepcha Buddhist tradition.\n\nThe monastery is surrounded by forest and accessed via a path that winds through one of North Sikkim's pristine temperate forests. The natural setting — towering conifer trees, moss-covered stones, mountain streams — creates an atmosphere of deep wilderness solitude that is quite unlike the experience of visiting more accessible monasteries. A small number of prayer flags and mani stones mark the path.",
        "cultural_significance": "Sinon Monastery holds unique cultural significance as one of the few places where the ancient Lepcha Buddhist tradition — a synthesis of indigenous Lepcha shamanic practices with Nyingma Tibetan Buddhism — is actively maintained and transmitted. The preservation of Lepcha-language Buddhist liturgy at Sinon represents a living link to a religious culture that has largely disappeared elsewhere.\n\nThe monastery's location within the Dzongu Lepcha tribal reserve connects it to broader questions of indigenous rights, cultural preservation, and environmental conservation. Visits to Sinon Monastery are not simply tourist excursions but encounters with one of Asia's most endangered living cultural traditions.",
        "best_time_to_visit": "March to May and October to November (permit required)",
        "festivals": [
            {"name": "Tendong Lho Rum Faat", "month": "August", "duration": "1 day", "description": "A uniquely Lepcha festival celebrating Mount Tendong, which according to Lepcha mythology saved the ancestors from a great flood. Prayers are offered in the Lepcha language, and traditional Lepcha foods are shared in community gatherings."},
            {"name": "Losar", "month": "February", "duration": "2 days", "description": "New Year celebrations at Sinon combine Tibetan Buddhist traditions with Lepcha cultural elements, resulting in a unique ceremony that cannot be witnessed anywhere else in the world."},
            {"name": "Guru Rinpoche Puja", "month": "June", "duration": "1 day", "description": "Annual prayer ceremony honoring Guru Rinpoche in both Tibetan and Lepcha languages — a practice unique to the Dzongu region that reflects the syncretic religious heritage of Lepcha Buddhism."}
        ],
        "images": [
            "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=1200&q=80",
            "https://images.unsplash.com/photo-1471039497385-b6d6ba609f9c?w=1200&q=80",
            "https://images.unsplash.com/photo-1500534314209-a25ddb2bd429?w=1200&q=80",
            "https://images.unsplash.com/photo-1545569341-9eb8b30979d9?w=1200&q=80"
        ],
        "panorama_url": None,
        "location": {"lat": 27.5679, "lng": 88.5234},
        "address": "Sinon, Dzongu, North Sikkim 737116",
        "view_count": 534,
        "avg_rating": 4.6,
        "review_count": 56
    },
    {
        "name": "Ralong Monastery",
        "slug": "ralong-monastery",
        "district": "South Sikkim",
        "established": 1768,
        "altitude": "2100m",
        "nearest_town": "Ravangla",
        "entry_fee": "Free",
        "timings": "7:00 AM – 6:00 PM",
        "history": "Ralong Monastery (sometimes spelled Ralang, though this refers to a distinct complex from the Palchen Choeling Ralang described separately) is a Kagyu monastery located in the hills above Ravangla in South Sikkim. Established in 1768 during the reign of the fourth Chogyal of Sikkim, this monastery serves as an important secondary center of the Karma Kagyu tradition in the southern part of the state.\n\nThe monastery was built by local noble families seeking to establish a permanent center for the Karma Kagyu teachings in their region. It was designed to complement the larger Ralang Palchen Choeling complex while serving the spiritual needs of smaller communities in the surrounding villages. Over the centuries, the monastery has maintained an unbroken lineage of qualified teachers and has produced a number of recognized reincarnate lamas.\n\nThe monastery sits within the South Sikkim landscape that offers some of the most dramatic views of the Kangchenjunga massif available anywhere in the state. The panoramic viewpoint at nearby Ravangla has become famous for sunrise views over Kangchenjunga, and visitors to the monastery are often treated to spectacular views of the world's third-highest mountain.\n\nIn recent decades, the monastery has benefited from increased tourist interest in South Sikkim, and the resident monks have made efforts to make the monastery accessible and informative for visitors while maintaining the integrity of their religious practices. A small museum of Buddhist art and a library of Tibetan texts have been established to serve both researchers and general visitors.",
        "architecture": "Ralong Monastery is built on a prominent hilltop position that maximizes its visual relationship with the surrounding mountain landscape. The main building is a substantial three-storey structure in traditional Kagyu architectural style, featuring the characteristic deep red color scheme, white-painted upper sections, and elaborate golden finials on the roof corners.\n\nThe interior of the main assembly hall is particularly well-preserved, featuring a complete set of murals depicting the Kagyu lineage masters from Vajradhara through the successive Karmapas to the present day. A large thangka collection is stored in specially built cabinets, including several examples of considerable antiquity and artistic value.\n\nThe monastery complex includes a separate kitchen building, monks' residences arranged around a central courtyard, a small retreat cabin visible on a rocky outcrop above the main building, and prayer wheel houses on both sides of the main entrance. The grounds contain several ancient trees garlanded with prayer flags that create a particularly beautiful atmosphere in the wind.",
        "cultural_significance": "Ralong Monastery represents the continued vitality of the Karma Kagyu tradition in South Sikkim. As a monastery with over two and a half centuries of unbroken tradition, it embodies the persistence of Buddhist civilization in the face of historical disruptions and modernization pressures.\n\nThe monastery's position near Ravangla — a growing tourism center — has given it a role as an ambassador of Sikkimese Buddhist culture to the wider world. Visitors who come primarily to see Kangchenjunga views frequently encounter Buddhist art and practice at Ralong Monastery, becoming inadvertent witnesses to a living religious tradition of great antiquity.",
        "best_time_to_visit": "October to December and February to April",
        "festivals": [
            {"name": "Kagyed Cham", "month": "December", "duration": "2 days", "description": "Sacred masked dances performed by resident monks on the eve of the Tibetan New Year, enacting the destruction of evil and the welcoming of auspicious forces for the coming year."},
            {"name": "Pang Lhabsol", "month": "August/September", "duration": "2 days", "description": "A uniquely Sikkimese festival venerating Kangchenjunga, the protective deity of Sikkim, with special significance at Ralong given the monastery's clear views of the mountain. Elaborate costumed dances and throat-singing performances."},
            {"name": "Saga Dawa", "month": "May/June", "duration": "1 day", "description": "Full moon celebrations in honor of the Buddha's birth, enlightenment, and parinirvana. Butter lamp ceremonies after dusk create a magical atmosphere of light and prayer."}
        ],
        "images": [
            "https://images.unsplash.com/photo-1533130061792-64b345e4a833?w=1200&q=80",
            "https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=1200&q=80",
            "https://images.unsplash.com/photo-1544735716-392fe2489ffa?w=1200&q=80",
            "https://images.unsplash.com/photo-1569587112025-0d460e81a126?w=1200&q=80"
        ],
        "panorama_url": None,
        "location": {"lat": 27.3124, "lng": 88.4901},
        "address": "Ralong, Ravangla, South Sikkim 737139",
        "view_count": 812,
        "avg_rating": 4.5,
        "review_count": 103
    }
]

SEED_FEEDBACK = [
    {"monastery_id": "rumtek", "monastery_name": "Rumtek Monastery", "visitor_name": "Priya Sharma", "email": "priya@example.com", "rating": 5, "comment": "Absolutely breathtaking experience. The golden stupa is stunning and the atmosphere is deeply peaceful. A must-visit for anyone in Sikkim!", "sentiment": "positive"},
    {"monastery_id": "pemayangtse", "monastery_name": "Pemayangtse Monastery", "visitor_name": "James Wilson", "email": "james@example.com", "rating": 5, "comment": "The views of Kangchenjunga from Pemayangtse are truly wonderful. The seven-tiered wooden sculpture is an incredible work of art. Highly recommended.", "sentiment": "positive"},
    {"monastery_id": "tashiding", "monastery_name": "Tashiding Monastery", "visitor_name": "Ananya Patel", "email": "ananya@example.com", "rating": 5, "comment": "The most sacred monastery in Sikkim lives up to its reputation. The hilltop setting surrounded by chortens creates an amazing spiritual atmosphere.", "sentiment": "positive"},
    {"monastery_id": "enchey", "monastery_name": "Enchey Monastery", "visitor_name": "Michael Chen", "email": "mchen@example.com", "rating": 4, "comment": "Great monastery close to Gangtok. The murals are fantastic and the monks are welcoming. Perfect morning visit.", "sentiment": "positive"},
    {"monastery_id": "rumtek", "monastery_name": "Rumtek Monastery", "visitor_name": "Deepak Kumar", "email": "deepak@example.com", "rating": 5, "comment": "Rumtek is simply magnificent. The architecture, the art, the spiritual energy — everything combines to create a profound experience.", "sentiment": "positive"},
]


@app.on_event("startup")
async def startup():
    global client, db
    mongo_uri = os.getenv("MONGODB_URI", "mongodb://localhost:27017/monasteries_sikkim")
    client = AsyncIOMotorClient(mongo_uri)
    db = client.get_default_database()
    logger.info(f"Connected to MongoDB at {mongo_uri}")

    # Seed monasteries if empty
    count = await db.monasteries.count_documents({})
    if count == 0:
        logger.info("Seeding monastery data...")
        now = datetime.utcnow()
        for m in SEED_MONASTERIES:
            m["created_at"] = now
            m["updated_at"] = now
        await db.monasteries.insert_many(SEED_MONASTERIES)
        logger.info(f"Seeded {len(SEED_MONASTERIES)} monasteries")

        # Seed feedback with real monastery IDs
        cursor = db.monasteries.find({})
        monastery_map = {}
        async for doc in cursor:
            monastery_map[doc["slug"]] = str(doc["_id"])

        for fb in SEED_FEEDBACK:
            slug = fb["monastery_id"]
            if slug in monastery_map:
                fb["monastery_id"] = monastery_map[slug]
            fb["submitted_at"] = now
        await db.feedback.insert_many(SEED_FEEDBACK)
        logger.info("Seeded feedback data")

    from firebase_admin_config import get_firebase_app
    get_firebase_app()


@app.on_event("shutdown")
async def shutdown():
    if client:
        client.close()


# Register routes
from routes import monasteries, feedback, gallery, stats, trip, users
app.include_router(monasteries.router)
app.include_router(feedback.router)
app.include_router(gallery.router)
app.include_router(stats.router)
app.include_router(trip.router)
app.include_router(users.router)


@app.get("/health")
async def health():
    return {"status": "ok", "service": "Monasteries of Sikkim API"}
