require('dotenv').config();
const express = require('express');
const cors = require('cors');
const multer = require('multer');
const fetch = require('node-fetch');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;
const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 10 * 1024 * 1024 } });

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// ─── MOCK ANALYSIS ────────────────────────────────────────────────────────────

const MOCK_ANALYSIS_WOMEN = {
  skin: { tone:"Medium Warm",fitzpatrick:4,undertone:"Warm",season:"Warm Autumn",palette:["#C4A882","#8B6E4E","#D4B485","#6B4E35","#E8D5B0","#A07850"],avoidPalette:["#C0C8E0","#B0D0D8","#E8C8D0","#A0B8C0"],description:"Your warm medium skin with golden undertones belongs beautifully in the Warm Autumn palette. Rich earth tones, burnt oranges, and olive greens will enhance your natural radiance." },
  body: { shape:"Hourglass",description:"Your balanced proportions with a well-defined waist make a classic hourglass. Styles that highlight your natural waist will look effortlessly elegant.",dos:["Wrap dresses & tops","High-waisted bottoms","Fitted blazers","Bodycon silhouettes","A-line skirts","Belted coats"],donts:["Boxy oversized tops","Drop-waist dresses","Shapeless kaftans","Very stiff structured shoulders"] },
  face: { shape:"Oval",description:"Oval faces are beautifully balanced — slightly wider at the cheekbones, gently narrowing at the forehead and jaw. Almost any neckline will flatter you.",necklines:["V-neck","Off-shoulder","Square neck","Sweetheart","Scoop"],collars:["Spread collar","Button-down","Mandarin","Open collar"],accessories:["Statement earrings of any shape","Long layered necklaces","Any eyewear frame","Headbands"] }
};

const MOCK_ANALYSIS_MEN = {
  skin: { tone:"Medium Warm",fitzpatrick:4,undertone:"Warm",season:"Warm Autumn",palette:["#C4A882","#8B6E4E","#556B2F","#6B4E35","#4A5240","#A07850"],avoidPalette:["#C0C8E0","#FFB6C1","#E8C8D0","#DDA0DD"],description:"Your warm medium skin with golden undertones works brilliantly with earthy neutrals, olive greens, and warm taupes — tones that create a grounded, naturally stylish look." },
  body: { shape:"Athletic",description:"Your frame shows broad shoulders with a tapered waist — the Athletic build. Structured fits that follow your natural lines will look sharp and intentional.",dos:["Fitted crew-neck tees","Slim-straight trousers","Structured blazers","Tapered joggers","Tucked-in button-downs","V-neck sweaters"],donts:["Baggy shapeless hoodies","Extremely tight skinny fits","Heavy horizontal chest stripes","Overly boxy tops"] },
  face: { shape:"Oval",description:"Oval faces are well-balanced and versatile — most collar and neckline styles suit you naturally.",necklines:["Crew neck","V-neck","Henley","Open collar","Mandarin"],collars:["Spread collar","Button-down","Mandarin","Camp collar"],accessories:["Minimalist watch","Stud or small hoop earrings","Any eyewear frame","Simple chain necklace"] }
};

// ─── MOCK OUTFITS ─────────────────────────────────────────────────────────────

const MOCK_OUTFITS_WOMEN = [
  { id:1,occasion:"Casual",season:"Summer",title:"Breezy Summer Casual",description:"Light airy layers in warm tones for Indian summer heat.",items:[
    {type:"Top",name:"Rust Cotton Wrap Top",brand:"Zara",price:"₹2,490",platform:"myntra",image:"https://images.unsplash.com/photo-1434389677669-e08b4cac3105?w=400&auto=format&fit=crop",link:"https://www.myntra.com/tops?q=rust+cotton+wrap+top+women+summer"},
    {type:"Bottom",name:"High-Waist Linen Culottes",brand:"H&M",price:"₹1,799",platform:"myntra",image:"https://images.unsplash.com/photo-1551488831-00ddcb6c6bd3?w=400&auto=format&fit=crop",link:"https://www.myntra.com/trousers?q=high+waist+linen+culottes+women"},
    {type:"Footwear",name:"Tan Strappy Flat Sandals",brand:"Aldo",price:"₹2,299",platform:"myntra",image:"https://images.unsplash.com/photo-1543163521-1bf539c55dd2?w=400&auto=format&fit=crop",link:"https://www.myntra.com/sandals?q=tan+strappy+flat+sandals+women"},
    {type:"Bag",name:"Straw Mini Tote",brand:"Accessorize",price:"₹1,499",platform:"myntra",image:"https://images.unsplash.com/photo-1548036328-c9fa89d128fa?w=400&auto=format&fit=crop",link:"https://www.myntra.com/handbags?q=straw+tote+bag+women+summer"}
  ]},
  { id:2,occasion:"Casual",season:"Winter",title:"Winter Weekend Warmth",description:"Cosy earth tones layered for cool winter days.",items:[
    {type:"Top",name:"Camel Ribbed Turtleneck",brand:"Mango",price:"₹2,999",platform:"myntra",image:"https://images.unsplash.com/photo-1598300042247-d088f8ab3a91?w=400&auto=format&fit=crop",link:"https://www.myntra.com/tops?q=camel+ribbed+turtleneck+women+winter"},
    {type:"Bottom",name:"Warm Brown Straight Jeans",brand:"Levi's",price:"₹3,299",platform:"myntra",image:"https://images.unsplash.com/photo-1506629082955-511b1aa562c8?w=400&auto=format&fit=crop",link:"https://www.myntra.com/jeans?q=brown+straight+jeans+women+winter"},
    {type:"Outer",name:"Rust Wool Blend Coat",brand:"AND",price:"₹5,499",platform:"myntra",image:"https://images.unsplash.com/photo-1594938298603-6524bb91e0a4?w=400&auto=format&fit=crop",link:"https://www.myntra.com/coats?q=rust+wool+coat+women+winter"},
    {type:"Footwear",name:"Tan Ankle Boots",brand:"Carlton London",price:"₹3,799",platform:"amazon",image:"https://images.unsplash.com/photo-1515347619252-60a4bf4fff4f?w=400&auto=format&fit=crop",link:"https://www.amazon.in/s?k=tan+ankle+boots+women+winter"}
  ]},
  { id:3,occasion:"Casual",season:"Monsoon",title:"Monsoon Easy Style",description:"Quick-dry fabrics and covered footwear for rainy days.",items:[
    {type:"Jacket",name:"Olive Waterproof Windcheater",brand:"Columbia",price:"₹3,499",platform:"amazon",image:"https://images.unsplash.com/photo-1539008835657-9e8e9680c956?w=400&auto=format&fit=crop",link:"https://www.amazon.in/s?k=olive+windcheater+jacket+women+monsoon"},
    {type:"Bottom",name:"Dark Olive Jogger Trousers",brand:"Nike",price:"₹2,799",platform:"myntra",image:"https://images.unsplash.com/photo-1560769629-975ec94e6a86?w=400&auto=format&fit=crop",link:"https://www.myntra.com/trousers?q=olive+jogger+pants+women"},
    {type:"Footwear",name:"Waterproof Chelsea Boots",brand:"Woodland",price:"₹3,299",platform:"flipkart",image:"https://images.unsplash.com/photo-1543163521-1bf539c55dd2?w=400&auto=format&fit=crop",link:"https://www.flipkart.com/search?q=waterproof+chelsea+boots+women"},
    {type:"Bag",name:"Water-Resistant Backpack",brand:"Wildcraft",price:"₹1,999",platform:"amazon",image:"https://images.unsplash.com/photo-1548036328-c9fa89d128fa?w=400&auto=format&fit=crop",link:"https://www.amazon.in/s?k=water+resistant+backpack+women"}
  ]},
  { id:4,occasion:"Formal",season:"Summer",title:"Summer Power Dressing",description:"Lightweight formal separates in warm neutrals for summer offices.",items:[
    {type:"Blazer",name:"Ivory Linen Blazer",brand:"Marks & Spencer",price:"₹4,499",platform:"myntra",image:"https://images.unsplash.com/photo-1594938298603-6524bb91e0a4?w=400&auto=format&fit=crop",link:"https://www.myntra.com/blazers?q=ivory+linen+blazer+women+summer"},
    {type:"Bottom",name:"Slim Beige Cigarette Trousers",brand:"Van Heusen",price:"₹1,899",platform:"myntra",image:"https://images.unsplash.com/photo-1506629082955-511b1aa562c8?w=400&auto=format&fit=crop",link:"https://www.myntra.com/trousers?q=beige+cigarette+trousers+women+formal"},
    {type:"Inner",name:"Silk-Finish Camel Blouse",brand:"Global Desi",price:"₹1,599",platform:"myntra",image:"https://images.unsplash.com/photo-1598300042247-d088f8ab3a91?w=400&auto=format&fit=crop",link:"https://www.myntra.com/tops?q=camel+silk+blouse+formal+women"},
    {type:"Footwear",name:"Nude Pointed Kitten Heels",brand:"Clarks",price:"₹5,299",platform:"myntra",image:"https://images.unsplash.com/photo-1515347619252-60a4bf4fff4f?w=400&auto=format&fit=crop",link:"https://www.myntra.com/heels?q=nude+kitten+heels+women+formal"}
  ]},
  { id:5,occasion:"Formal",season:"Winter",title:"Winter Boardroom Authority",description:"Deep autumn tones in structured pieces that command any room.",items:[
    {type:"Blazer",name:"Camel Double-Breasted Blazer",brand:"AND",price:"₹5,299",platform:"myntra",image:"https://images.unsplash.com/photo-1594938298603-6524bb91e0a4?w=400&auto=format&fit=crop",link:"https://www.myntra.com/blazers?q=camel+double+breasted+blazer+women+formal"},
    {type:"Bottom",name:"Tailored Black Slim Trousers",brand:"Van Heusen",price:"₹1,699",platform:"myntra",image:"https://images.unsplash.com/photo-1506629082955-511b1aa562c8?w=400&auto=format&fit=crop",link:"https://www.myntra.com/trousers?q=tailored+black+slim+trousers+women"},
    {type:"Inner",name:"Ivory Turtleneck Knit",brand:"Mango",price:"₹2,299",platform:"myntra",image:"https://images.unsplash.com/photo-1598300042247-d088f8ab3a91?w=400&auto=format&fit=crop",link:"https://www.myntra.com/tops?q=ivory+turtleneck+knit+women+formal"},
    {type:"Footwear",name:"Classic Block Heel Boots",brand:"Aldo",price:"₹6,499",platform:"myntra",image:"https://images.unsplash.com/photo-1515347619252-60a4bf4fff4f?w=400&auto=format&fit=crop",link:"https://www.myntra.com/boots?q=block+heel+ankle+boots+women+formal"}
  ]},
  { id:6,occasion:"Party",season:"Summer",title:"Golden Hour Evening",description:"Warm golds that make your skin glow under evening light.",items:[
    {type:"Dress",name:"Gold Bodycon Midi Dress",brand:"Forever 21",price:"₹2,299",platform:"myntra",image:"https://images.unsplash.com/photo-1539008835657-9e8e9680c956?w=400&auto=format&fit=crop",link:"https://www.myntra.com/dresses?q=gold+bodycon+midi+dress+women+party"},
    {type:"Footwear",name:"Strappy Gold Heeled Sandals",brand:"Steve Madden",price:"₹4,799",platform:"amazon",image:"https://images.unsplash.com/photo-1560769629-975ec94e6a86?w=400&auto=format&fit=crop",link:"https://www.amazon.in/s?k=strappy+gold+heeled+sandals+women+party"},
    {type:"Clutch",name:"Embellished Gold Minaudière",brand:"Accessorize",price:"₹1,499",platform:"myntra",image:"https://images.unsplash.com/photo-1566150905458-1bf1fb0f9cec?w=400&auto=format&fit=crop",link:"https://www.myntra.com/clutches?q=gold+embellished+clutch+women+party"},
    {type:"Jewellery",name:"Oxidised Gold Statement Earrings",brand:"Tribe Amrapali",price:"₹899",platform:"flipkart",image:"https://images.unsplash.com/photo-1630019852942-f89202989a59?w=400&auto=format&fit=crop",link:"https://www.flipkart.com/search?q=oxidised+gold+statement+earrings+women"}
  ]},
  { id:7,occasion:"Party",season:"Winter",title:"Winter Night Edit",description:"Deep jewel tones in luxe fabrics for cool-weather evenings.",items:[
    {type:"Outfit",name:"Deep Rust Velvet Co-ord Set",brand:"W",price:"₹4,999",platform:"myntra",image:"https://images.unsplash.com/photo-1539008835657-9e8e9680c956?w=400&auto=format&fit=crop",link:"https://www.myntra.com/coord-sets?q=rust+velvet+coord+set+women+party"},
    {type:"Footwear",name:"Satin Kitten Heel Mules",brand:"Aldo",price:"₹3,799",platform:"myntra",image:"https://images.unsplash.com/photo-1515347619252-60a4bf4fff4f?w=400&auto=format&fit=crop",link:"https://www.myntra.com/heels?q=satin+kitten+heel+mules+women+party"},
    {type:"Clutch",name:"Bead-Work Envelope Clutch",brand:"Mango",price:"₹1,999",platform:"myntra",image:"https://images.unsplash.com/photo-1566150905458-1bf1fb0f9cec?w=400&auto=format&fit=crop",link:"https://www.myntra.com/clutches?q=beadwork+envelope+clutch+women"},
    {type:"Jewellery",name:"Gold Layered Necklace Set",brand:"Accessorize",price:"₹799",platform:"flipkart",image:"https://images.unsplash.com/photo-1630019852942-f89202989a59?w=400&auto=format&fit=crop",link:"https://www.flipkart.com/search?q=layered+gold+necklace+set+women"}
  ]},
  { id:8,occasion:"Festive",season:"Winter",title:"Festive Ethnic Statement",description:"Rich Indian silhouettes in warm jewel tones for celebrations.",items:[
    {type:"Outfit",name:"Burnt Orange Anarkali Suit",brand:"W",price:"₹3,499",platform:"myntra",image:"https://images.unsplash.com/photo-1594938298603-6524bb91e0a4?w=400&auto=format&fit=crop",link:"https://www.myntra.com/salwar-suits?q=burnt+orange+anarkali+suit+women+festive"},
    {type:"Footwear",name:"Embroidered Juttis",brand:"Needledust",price:"₹2,199",platform:"myntra",image:"https://images.unsplash.com/photo-1560769629-975ec94e6a86?w=400&auto=format&fit=crop",link:"https://www.myntra.com/juttis?q=embroidered+juttis+women+festive"},
    {type:"Jewellery",name:"Kundan Choker Set",brand:"Zaveri Pearls",price:"₹1,299",platform:"flipkart",image:"https://images.unsplash.com/photo-1630019852942-f89202989a59?w=400&auto=format&fit=crop",link:"https://www.flipkart.com/search?q=kundan+choker+necklace+set+women+festive"},
    {type:"Dupatta",name:"Embroidered Silk Dupatta",brand:"Biba",price:"₹999",platform:"myntra",image:"https://images.unsplash.com/photo-1548036328-c9fa89d128fa?w=400&auto=format&fit=crop",link:"https://www.myntra.com/dupattas?q=embroidered+silk+dupatta+festive"}
  ]},
  { id:9,occasion:"Festive",season:"Summer",title:"Breezy Festive Look",description:"Light ethnic separates in warm pastels for summer celebrations.",items:[
    {type:"Outfit",name:"Terracotta Cotton Kurta Set",brand:"Global Desi",price:"₹2,499",platform:"myntra",image:"https://images.unsplash.com/photo-1539008835657-9e8e9680c956?w=400&auto=format&fit=crop",link:"https://www.myntra.com/kurta-sets?q=terracotta+cotton+kurta+set+women+festive+summer"},
    {type:"Footwear",name:"Kolhapuri Flats",brand:"Kama",price:"₹1,499",platform:"flipkart",image:"https://images.unsplash.com/photo-1543163521-1bf539c55dd2?w=400&auto=format&fit=crop",link:"https://www.flipkart.com/search?q=kolhapuri+flats+women+festive"},
    {type:"Jewellery",name:"Oxidised Silver Earrings",brand:"Tribe Amrapali",price:"₹699",platform:"myntra",image:"https://images.unsplash.com/photo-1630019852942-f89202989a59?w=400&auto=format&fit=crop",link:"https://www.myntra.com/earrings?q=oxidised+silver+earrings+women+ethnic"},
    {type:"Bag",name:"Embroidered Potli Bag",brand:"Anouk",price:"₹899",platform:"myntra",image:"https://images.unsplash.com/photo-1548036328-c9fa89d128fa?w=400&auto=format&fit=crop",link:"https://www.myntra.com/potli-bags?q=embroidered+potli+bag+women+festive"}
  ]}
];

const MOCK_OUTFITS_MEN = [
  { id:1,occasion:"Casual",season:"Summer",title:"Summer Linen Ease",description:"Breathable linen in warm earth tones — ideal Indian summer look for men.",items:[
    {type:"Shirt",name:"Olive Linen Half-Sleeve Shirt",brand:"Levi's",price:"₹1,999",platform:"myntra",image:"https://images.unsplash.com/photo-1489987707025-afc232f7ea0f?w=400&auto=format&fit=crop",link:"https://www.myntra.com/shirts?q=olive+linen+half+sleeve+shirt+men+summer"},
    {type:"Trousers",name:"Beige Linen Chinos",brand:"H&M",price:"₹1,799",platform:"myntra",image:"https://images.unsplash.com/photo-1473966968600-fa801b869a1a?w=400&auto=format&fit=crop",link:"https://www.myntra.com/trousers?q=beige+linen+chinos+men+summer"},
    {type:"Footwear",name:"Tan Leather Loafers",brand:"Clarks",price:"₹4,299",platform:"myntra",image:"https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=400&auto=format&fit=crop",link:"https://www.myntra.com/loafers?q=tan+leather+loafers+men"},
    {type:"Accessory",name:"Braided Leather Bracelet",brand:"Fossil",price:"₹999",platform:"amazon",image:"https://images.unsplash.com/photo-1548036328-c9fa89d128fa?w=400&auto=format&fit=crop",link:"https://www.amazon.in/s?k=braided+leather+bracelet+men"}
  ]},
  { id:2,occasion:"Casual",season:"Winter",title:"Winter Layered Weekend",description:"Rich earth tones layered for cool winter weekends.",items:[
    {type:"Sweater",name:"Rust Crew-Neck Knit Sweater",brand:"Mango Man",price:"₹2,799",platform:"myntra",image:"https://images.unsplash.com/photo-1485518882345-15568b007407?w=400&auto=format&fit=crop",link:"https://www.myntra.com/sweaters?q=rust+crew+neck+knit+sweater+men+winter"},
    {type:"Trousers",name:"Dark Olive Slim Chinos",brand:"Van Heusen",price:"₹1,899",platform:"myntra",image:"https://images.unsplash.com/photo-1473966968600-fa801b869a1a?w=400&auto=format&fit=crop",link:"https://www.myntra.com/chinos?q=olive+slim+chinos+men+winter"},
    {type:"Outer",name:"Camel Wool Overcoat",brand:"Raymond",price:"₹5,999",platform:"myntra",image:"https://images.unsplash.com/photo-1544022613-e87ca75a784a?w=400&auto=format&fit=crop",link:"https://www.myntra.com/coats?q=camel+wool+overcoat+men+winter"},
    {type:"Footwear",name:"Tan Derby Leather Shoes",brand:"Bata",price:"₹3,499",platform:"myntra",image:"https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=400&auto=format&fit=crop",link:"https://www.myntra.com/formal-shoes?q=tan+derby+leather+shoes+men+winter"}
  ]},
  { id:3,occasion:"Casual",season:"Monsoon",title:"Monsoon Street Ready",description:"Quick-dry fabrics and waterproof footwear — stylish in the rain.",items:[
    {type:"Polo",name:"Olive Pique Polo T-Shirt",brand:"Polo Ralph Lauren",price:"₹3,499",platform:"myntra",image:"https://images.unsplash.com/photo-1489987707025-afc232f7ea0f?w=400&auto=format&fit=crop",link:"https://www.myntra.com/polos?q=olive+polo+tshirt+men+monsoon"},
    {type:"Trousers",name:"Charcoal Slim Jogger Pants",brand:"Adidas",price:"₹2,299",platform:"myntra",image:"https://images.unsplash.com/photo-1473966968600-fa801b869a1a?w=400&auto=format&fit=crop",link:"https://www.myntra.com/joggers?q=charcoal+slim+jogger+pants+men"},
    {type:"Jacket",name:"Dark Olive Waterproof Windbreaker",brand:"Columbia",price:"₹4,499",platform:"amazon",image:"https://images.unsplash.com/photo-1544022613-e87ca75a784a?w=400&auto=format&fit=crop",link:"https://www.amazon.in/s?k=olive+waterproof+windbreaker+jacket+men+monsoon"},
    {type:"Footwear",name:"Waterproof Trail Sneakers",brand:"Woodland",price:"₹3,799",platform:"flipkart",image:"https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=400&auto=format&fit=crop",link:"https://www.flipkart.com/search?q=waterproof+trail+sneakers+men+monsoon"}
  ]},
  { id:4,occasion:"Formal",season:"Summer",title:"Summer Business Smart",description:"Lightweight formal separates in warm neutrals for summer offices.",items:[
    {type:"Shirt",name:"Light Blue Linen Dress Shirt",brand:"Van Heusen",price:"₹1,799",platform:"myntra",image:"https://images.unsplash.com/photo-1489987707025-afc232f7ea0f?w=400&auto=format&fit=crop",link:"https://www.myntra.com/shirts?q=light+blue+linen+formal+shirt+men+summer"},
    {type:"Trousers",name:"Slim Beige Formal Trousers",brand:"Raymond",price:"₹2,299",platform:"myntra",image:"https://images.unsplash.com/photo-1473966968600-fa801b869a1a?w=400&auto=format&fit=crop",link:"https://www.myntra.com/formal-trousers?q=beige+slim+formal+trousers+men"},
    {type:"Blazer",name:"Unstructured Khaki Blazer",brand:"Peter England",price:"₹4,499",platform:"myntra",image:"https://images.unsplash.com/photo-1544022613-e87ca75a784a?w=400&auto=format&fit=crop",link:"https://www.myntra.com/blazers?q=khaki+unstructured+blazer+men+summer+formal"},
    {type:"Footwear",name:"Tan Oxford Leather Shoes",brand:"Clarks",price:"₹5,499",platform:"myntra",image:"https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=400&auto=format&fit=crop",link:"https://www.myntra.com/formal-shoes?q=tan+oxford+leather+shoes+men"}
  ]},
  { id:5,occasion:"Formal",season:"Winter",title:"Winter Boardroom Sharp",description:"Warm charcoal and camel tones in structured winter suiting.",items:[
    {type:"Suit",name:"Charcoal Slim-Fit Suit",brand:"Raymond",price:"₹8,999",platform:"myntra",image:"https://images.unsplash.com/photo-1544022613-e87ca75a784a?w=400&auto=format&fit=crop",link:"https://www.myntra.com/suits?q=charcoal+slim+fit+suit+men+formal+winter"},
    {type:"Shirt",name:"Ivory Formal Dress Shirt",brand:"Van Heusen",price:"₹1,599",platform:"myntra",image:"https://images.unsplash.com/photo-1489987707025-afc232f7ea0f?w=400&auto=format&fit=crop",link:"https://www.myntra.com/shirts?q=ivory+formal+dress+shirt+men"},
    {type:"Tie",name:"Burnt Orange Silk Tie",brand:"Arrow",price:"₹899",platform:"myntra",image:"https://images.unsplash.com/photo-1548036328-c9fa89d128fa?w=400&auto=format&fit=crop",link:"https://www.myntra.com/ties?q=burnt+orange+silk+tie+men+formal"},
    {type:"Footwear",name:"Dark Brown Brogue Leather Shoes",brand:"Clarks",price:"₹6,299",platform:"myntra",image:"https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=400&auto=format&fit=crop",link:"https://www.myntra.com/formal-shoes?q=dark+brown+brogue+leather+shoes+men"}
  ]},
  { id:6,occasion:"Party",season:"Summer",title:"Summer Night Out",description:"Warm tones in easy fabrics — confident for summer evenings.",items:[
    {type:"Shirt",name:"Dark Rust Cuban Collar Shirt",brand:"Rare Rabbit",price:"₹2,999",platform:"myntra",image:"https://images.unsplash.com/photo-1489987707025-afc232f7ea0f?w=400&auto=format&fit=crop",link:"https://www.myntra.com/shirts?q=rust+cuban+collar+shirt+men+party+summer"},
    {type:"Trousers",name:"Black Slim-Fit Chinos",brand:"H&M",price:"₹1,799",platform:"myntra",image:"https://images.unsplash.com/photo-1473966968600-fa801b869a1a?w=400&auto=format&fit=crop",link:"https://www.myntra.com/chinos?q=black+slim+chinos+men+party"},
    {type:"Footwear",name:"White Chunky Leather Sneakers",brand:"New Balance",price:"₹7,999",platform:"amazon",image:"https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=400&auto=format&fit=crop",link:"https://www.amazon.in/s?k=white+chunky+sneakers+men+party"},
    {type:"Accessory",name:"Silver Minimalist Watch",brand:"Fossil",price:"₹5,999",platform:"amazon",image:"https://images.unsplash.com/photo-1548036328-c9fa89d128fa?w=400&auto=format&fit=crop",link:"https://www.amazon.in/s?k=silver+minimalist+watch+men"}
  ]},
  { id:7,occasion:"Party",season:"Winter",title:"Winter Party Edge",description:"Deep tones in luxe fabrics — sharp for winter nights.",items:[
    {type:"Blazer",name:"Deep Burgundy Velvet Blazer",brand:"Mango Man",price:"₹5,299",platform:"myntra",image:"https://images.unsplash.com/photo-1544022613-e87ca75a784a?w=400&auto=format&fit=crop",link:"https://www.myntra.com/blazers?q=burgundy+velvet+blazer+men+party+winter"},
    {type:"Inner",name:"Black Ribbed Turtleneck",brand:"H&M",price:"₹1,799",platform:"myntra",image:"https://images.unsplash.com/photo-1485518882345-15568b007407?w=400&auto=format&fit=crop",link:"https://www.myntra.com/sweaters?q=black+ribbed+turtleneck+men+party"},
    {type:"Trousers",name:"Black Slim Formal Trousers",brand:"Raymond",price:"₹2,299",platform:"myntra",image:"https://images.unsplash.com/photo-1473966968600-fa801b869a1a?w=400&auto=format&fit=crop",link:"https://www.myntra.com/formal-trousers?q=black+slim+trousers+men+party"},
    {type:"Footwear",name:"Black Leather Chelsea Boots",brand:"Aldo",price:"₹5,799",platform:"myntra",image:"https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=400&auto=format&fit=crop",link:"https://www.myntra.com/boots?q=black+leather+chelsea+boots+men+party"}
  ]},
  { id:8,occasion:"Festive",season:"Winter",title:"Festive Ethnic Sharp",description:"Rich Indian separates in warm earthy tones for celebrations.",items:[
    {type:"Kurta",name:"Olive Embroidered Kurta",brand:"Manyavar",price:"₹2,999",platform:"myntra",image:"https://images.unsplash.com/photo-1489987707025-afc232f7ea0f?w=400&auto=format&fit=crop",link:"https://www.myntra.com/kurtas?q=olive+embroidered+kurta+men+festive"},
    {type:"Bottom",name:"Ivory Slim Churidar",brand:"Manyavar",price:"₹1,499",platform:"myntra",image:"https://images.unsplash.com/photo-1473966968600-fa801b869a1a?w=400&auto=format&fit=crop",link:"https://www.myntra.com/churidars?q=ivory+slim+churidar+men+festive"},
    {type:"Jacket",name:"Camel Wool Nehru Jacket",brand:"Fabindia",price:"₹3,499",platform:"myntra",image:"https://images.unsplash.com/photo-1544022613-e87ca75a784a?w=400&auto=format&fit=crop",link:"https://www.myntra.com/nehru-jackets?q=camel+wool+nehru+jacket+men+festive"},
    {type:"Footwear",name:"Embroidered Mojari Juttis",brand:"Needledust",price:"₹2,199",platform:"flipkart",image:"https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=400&auto=format&fit=crop",link:"https://www.flipkart.com/search?q=embroidered+mojari+juttis+men+festive"}
  ]},
  { id:9,occasion:"Festive",season:"Summer",title:"Summer Festive Ease",description:"Light ethnic silhouettes in cool cotton for summer celebrations.",items:[
    {type:"Kurta",name:"White Cotton Short Kurta",brand:"Fabindia",price:"₹1,799",platform:"myntra",image:"https://images.unsplash.com/photo-1489987707025-afc232f7ea0f?w=400&auto=format&fit=crop",link:"https://www.myntra.com/kurtas?q=white+cotton+short+kurta+men+festive+summer"},
    {type:"Bottom",name:"Earthy Linen Pyjama Pants",brand:"Fabindia",price:"₹1,299",platform:"myntra",image:"https://images.unsplash.com/photo-1473966968600-fa801b869a1a?w=400&auto=format&fit=crop",link:"https://www.myntra.com/pyjamas?q=linen+pyjama+pants+men+festive+kurta"},
    {type:"Jacket",name:"Khadi Cotton Nehru Jacket",brand:"Khadi Essentials",price:"₹2,499",platform:"amazon",image:"https://images.unsplash.com/photo-1544022613-e87ca75a784a?w=400&auto=format&fit=crop",link:"https://www.amazon.in/s?k=khadi+nehru+jacket+men+festive+summer"},
    {type:"Footwear",name:"Tan Kolhapuri Sandals",brand:"Metro",price:"₹1,699",platform:"myntra",image:"https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=400&auto=format&fit=crop",link:"https://www.myntra.com/sandals?q=kolhapuri+sandals+men+festive"}
  ]}
];

// Helper: pick gender + occasion + season aware mock outfits
function getMockOutfits(gender, occasion, season) {
  const WOMEN_IDS = ['women','female','woman'];
  const isWomen = WOMEN_IDS.includes((gender||'men').toLowerCase());
  const pool = isWomen ? MOCK_OUTFITS_WOMEN : MOCK_OUTFITS_MEN;

  let filtered = [...pool];

  if (occasion && occasion !== 'all' && occasion !== 'all-season') {
    const m = pool.filter(o => o.occasion.toLowerCase() === occasion.toLowerCase());
    if (m.length) filtered = m;
  }

  const SEASON_MAP = { summer:'Summer', winter:'Winter', monsoon:'Monsoon', spring:'Summer', autumn:'Winter', fall:'Winter' };
  if (season && season !== 'all' && season !== 'all-season') {
    const normSeason = SEASON_MAP[season.toLowerCase()] || season;
    const m = filtered.filter(o => o.season === normSeason);
    if (m.length) filtered = m;
  }

  return filtered.slice(0,3).length ? filtered.slice(0,3) : pool.slice(0,3);
}

// ─── API ROUTES ───────────────────────────────────────────────────────────────

app.post('/api/analyse', upload.single('photo'), async (req, res) => {
  try {
    const { occasion, season, gender, budget, region } = req.body;
    const WOMEN_IDS = ['women','female','woman'];
    const isWomen = WOMEN_IDS.includes((gender||'').toLowerCase());

    if (!process.env.GEMINI_API_KEY || process.env.GEMINI_API_KEY === 'your_gemini_key_here') {
      await new Promise(r => setTimeout(r, 2800));
      return res.json({ success:true, mock:true, data: isWomen ? MOCK_ANALYSIS_WOMEN : MOCK_ANALYSIS_MEN });
    }

    if (!req.file) return res.status(400).json({ error: 'No image uploaded' });

    const base64Image = req.file.buffer.toString('base64');
    const mimeType = req.file.mimetype;

    const genderLabel = isWomen ? 'female' : (gender === 'non-binary' ? 'non-binary' : 'male');
    const bodyShapes = isWomen
      ? 'Hourglass, Rectangle, Pear/Triangle, Inverted Triangle, Round/Apple, Athletic'
      : 'Rectangle, Triangle/Pear, Inverted Triangle, Oval, Athletic/Trapezoid';
    const clothingType = isWomen
      ? "women's clothing (dresses, tops, sarees, kurtas, blouses, skirts)"
      : "men's clothing (shirts, trousers, kurtas, suits, chinos, blazers)";

    const prompt = `You are a professional fashion stylist. Person identifies as ${genderLabel}. Analyse their skin, body, and face from the photo.

Return ONLY valid JSON — no markdown, no extra text:

{
  "skin": {
    "tone": "descriptive tone name",
    "fitzpatrick": 1-6,
    "undertone": "Cool|Warm|Neutral",
    "season": "colour season name",
    "palette": ["#hex1","#hex2","#hex3","#hex4","#hex5","#hex6"],
    "avoidPalette": ["#hex1","#hex2","#hex3","#hex4"],
    "description": "2-3 sentence colour analysis for ${genderLabel}"
  },
  "body": {
    "shape": "one of: ${bodyShapes}",
    "description": "1-2 sentences for ${genderLabel} body shape",
    "dos": ["${clothingType} tip 1","tip 2","tip 3","tip 4","tip 5","tip 6"],
    "donts": ["avoid 1","avoid 2","avoid 3","avoid 4"]
  },
  "face": {
    "shape": "Oval|Round|Square|Heart|Oblong|Diamond",
    "description": "1-2 sentence description",
    "necklines": ["style 1","2","3","4","5"],
    "collars": ["collar 1","collar 2","collar 3","collar 4"],
    "accessories": ["${genderLabel} accessory tip 1","2","3","4"]
  }
}

ALL clothing suggestions must be ${clothingType}. Occasion: ${occasion||'casual'}. Season: ${season||'all-season'}. Budget: ${budget||'mid-range'}. Region: ${region||'India'}.`;

    const geminiRes = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${process.env.GEMINI_API_KEY}`,
      { method:'POST', headers:{'Content-Type':'application/json'}, body: JSON.stringify({
          contents:[{parts:[{inlineData:{mimeType,data:base64Image}},{text:prompt}]}],
          generationConfig:{temperature:0.3,maxOutputTokens:1500}
        }) }
    );
    const geminiData = await geminiRes.json();
    if (!geminiRes.ok) throw new Error(geminiData.error?.message || 'Gemini API error');

    const text = geminiData.candidates?.[0]?.content?.parts?.[0]?.text || '';
    const jsonMatch = text.match(/\{[\s\S]*\}/);
    if (!jsonMatch) throw new Error('Could not parse AI response');

    res.json({ success:true, mock:false, data: JSON.parse(jsonMatch[0]) });

  } catch (err) {
    console.error('Analysis error:', err.message);
    const isWomen = ['women','female','woman'].includes((req.body?.gender||'').toLowerCase());
    res.json({ success:true, mock:true, fallback:true, data: isWomen ? MOCK_ANALYSIS_WOMEN : MOCK_ANALYSIS_MEN });
  }
});

app.post('/api/shop', async (req, res) => {
  try {
    const { bodyShape, season, occasion, gender, budget, region } = req.body;

    if (!process.env.SERPAPI_KEY || process.env.SERPAPI_KEY === 'your_serpapi_key_here') {
      await new Promise(r => setTimeout(r, 600));
      return res.json({ success:true, mock:true, outfits: getMockOutfits(gender, occasion, season) });
    }

    const WOMEN_IDS = ['women','female','woman','all'];
    const isWomen = WOMEN_IDS.includes((gender||'men').toLowerCase());
    const genderQ = isWomen ? 'women' : 'men';
    const budgetQ = budget === 'budget' ? 'under 1000' : budget === 'premium' ? 'premium designer' : '';
    const seasonQ = season && season !== 'all-season' ? season : '';

    const queries = [
      `${genderQ} ${bodyShape} flattering ${occasion||'casual'} outfit ${seasonQ} ${budgetQ}`.trim(),
      `${genderQ} ${seasonQ} ${occasion||'casual'} style Indian fashion ${budgetQ}`.trim()
    ];

    const outfitResults = [];
    for (const q of queries) {
      const url = `https://serpapi.com/search.json?engine=google_shopping&q=${encodeURIComponent(q)}&gl=in&hl=en&api_key=${process.env.SERPAPI_KEY}`;
      const r = await fetch(url);
      const d = await r.json();
      if (d.shopping_results) {
        outfitResults.push(...d.shopping_results.slice(0,4).map(item => ({
          name: item.title, brand: item.source, price: item.price,
          platform: item.source?.toLowerCase().includes('myntra') ? 'myntra' : item.source?.toLowerCase().includes('flipkart') ? 'flipkart' : 'amazon',
          image: item.thumbnail,
          link: item.link || `https://www.google.com/search?q=${encodeURIComponent(item.title)}&tbm=shop`
        })));
      }
    }
    res.json({ success:true, mock:false, outfits: outfitResults });

  } catch (err) {
    console.error('Shop error:', err.message);
    res.json({ success:true, mock:true, fallback:true, outfits: getMockOutfits(req.body?.gender, req.body?.occasion, req.body?.season) });
  }
});

app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

app.listen(PORT, () => {
  const hasGemini = process.env.GEMINI_API_KEY && process.env.GEMINI_API_KEY !== 'your_gemini_key_here';
  const hasSerpAPI = process.env.SERPAPI_KEY && process.env.SERPAPI_KEY !== 'your_serpapi_key_here';
  console.log(`\n✦ StyleSense running on http://localhost:${PORT}`);
  console.log(`  Gemini API: ${hasGemini ? '✓ connected' : '○ mock mode'}`);
  console.log(`  SerpAPI:    ${hasSerpAPI ? '✓ connected' : '○ mock mode'}\n`);
});
