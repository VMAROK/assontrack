/* ---------- nutrition: my foods, recipes, food database, barcode ---------- */
const BASEFOODS=`Chicken breast, cooked|165|31|0|3.6|120|1 breast
Chicken thigh, cooked|209|26|0|10.9|100|1 thigh
Ground beef 85%, cooked|250|26|0|15|113|4 oz
Ground turkey, cooked|203|27|0|10|113|4 oz
Steak, sirloin, cooked|206|29|0|9|170|6 oz
Pork chop, cooked|231|26|0|14|140|1 chop
Bacon, cooked|541|37|1.4|42|16|2 slices
Ham, sliced|145|21|1.5|6|56|2 oz
Turkey breast, deli|104|17|4|2|56|2 oz
Salmon, cooked|206|22|0|13|140|1 fillet
Tuna, canned in water|116|26|0|1|85|1 can
Shrimp, cooked|99|24|0.2|0.3|85|3 oz
Cod, cooked|105|23|0|0.9|140|1 fillet
Tilapia, cooked|128|26|0|2.7|115|1 fillet
Egg, whole|143|12.6|0.7|9.5|50|1 large egg
Egg white|52|11|0.7|0.2|33|1 egg white
Tofu, firm|144|17|3|9|85|3 oz
Lentils, cooked|116|9|20|0.4|198|1 cup
Black beans, cooked|132|8.9|23.7|0.5|172|1 cup
Chickpeas, cooked|164|8.9|27.4|2.6|164|1 cup
Kidney beans, cooked|127|8.7|22.8|0.5|177|1 cup
Whole milk|61|3.2|4.8|3.3|244|1 cup
2% milk|50|3.3|4.8|2|244|1 cup
Skim milk|34|3.4|5|0.1|245|1 cup
Almond milk, unsweetened|15|0.6|0.6|1.2|240|1 cup
Oat milk|48|0.8|7|1.5|240|1 cup
Greek yogurt, plain nonfat|59|10.3|3.6|0.4|170|1 container
Greek yogurt, plain whole|97|9|4|5|170|1 container
Yogurt, plain low fat|63|5.3|7|1.6|245|1 cup
Cottage cheese, low fat|82|11|4.3|2.3|113|1/2 cup
Cheddar cheese|403|23|3.1|33|28|1 slice
Mozzarella|280|28|3.1|17|28|1 oz
Parmesan|431|38|4.1|29|5|1 tbsp
Feta|264|14|4.1|21|28|1 oz
Cream cheese|342|6|4.1|34|28|2 tbsp
Butter|717|0.9|0.1|81|14|1 tbsp
Olive oil|884|0|0|100|14|1 tbsp
Coconut oil|862|0|0|100|14|1 tbsp
Mayonnaise|680|1|0.6|75|14|1 tbsp
White rice, cooked|130|2.7|28|0.3|158|1 cup
Brown rice, cooked|123|2.7|25.6|1|195|1 cup
Quinoa, cooked|120|4.4|21.3|1.9|185|1 cup
Pasta, cooked|158|5.8|31|0.9|140|1 cup
Oats, dry|379|13|68|6.5|40|1/2 cup
Oatmeal, cooked|71|2.5|12|1.5|234|1 cup
White bread|266|8.9|49|3.3|28|1 slice
Whole wheat bread|252|12.5|43|3.5|32|1 slice
Bagel|257|10|50|1.7|105|1 bagel
Tortilla, flour|306|8|50|8|45|1 tortilla
Tortilla, corn|218|5.7|45|2.9|26|1 tortilla
English muffin|227|8.9|44|1.7|57|1 muffin
Pancake|227|6.4|28|10|38|1 pancake
Granola|471|10|64|20|55|1/2 cup
Cereal, corn flakes|357|7.5|84|0.4|28|1 cup
Potato, baked|93|2.5|21|0.1|173|1 medium
Sweet potato, baked|90|2|20.7|0.2|130|1 medium
French fries|312|3.4|41|15|117|1 medium order
Mashed potatoes|113|2|16.9|4.2|210|1 cup
Banana|89|1.1|22.8|0.3|118|1 medium
Apple|52|0.3|13.8|0.2|182|1 medium
Orange|47|0.9|11.8|0.1|131|1 medium
Strawberries|32|0.7|7.7|0.3|152|1 cup
Blueberries|57|0.7|14.5|0.3|148|1 cup
Grapes|69|0.7|18|0.2|151|1 cup
Watermelon|30|0.6|7.6|0.2|152|1 cup
Pineapple|50|0.5|13|0.1|165|1 cup
Mango|60|0.8|15|0.4|165|1 cup
Avocado|160|2|8.5|14.7|150|1 avocado
Raisins|299|3.1|79|0.5|43|1 small box
Dates|277|1.8|75|0.2|24|1 date
Broccoli|34|2.8|6.6|0.4|91|1 cup
Spinach|23|2.9|3.6|0.4|30|1 cup
Kale|35|2.9|4.4|1.5|21|1 cup
Carrot|41|0.9|9.6|0.2|61|1 medium
Tomato|18|0.9|3.9|0.2|123|1 medium
Cucumber|15|0.7|3.6|0.1|104|1 cup
Bell pepper|26|1|6|0.3|119|1 medium
Onion|40|1.1|9.3|0.1|110|1 medium
Mushrooms|22|3.1|3.3|0.3|70|1 cup
Green beans|31|1.8|7|0.2|100|1 cup
Corn, cooked|96|3.4|21|1.5|164|1 cup
Peas, cooked|84|5.4|15.6|0.2|160|1 cup
Lettuce|15|1.4|2.9|0.2|36|1 cup
Cauliflower|25|1.9|5|0.3|107|1 cup
Zucchini|17|1.2|3.1|0.3|124|1 cup
Asparagus|20|2.2|3.9|0.1|134|1 cup
Almonds|579|21|21.6|49.9|28|1 oz
Peanuts|567|25.8|16|49|28|1 oz
Walnuts|654|15|13.7|65|28|1 oz
Cashews|553|18|30|44|28|1 oz
Peanut butter|588|25|20|50|32|2 tbsp
Almond butter|614|21|19|56|32|2 tbsp
Chia seeds|486|17|42|31|12|1 tbsp
Hummus|166|7.9|14.3|9.6|30|2 tbsp
Honey|304|0.3|82|0|21|1 tbsp
Sugar|387|0|100|0|4|1 tsp
Maple syrup|260|0|67|0.1|20|1 tbsp
Jam|278|0.4|69|0.1|20|1 tbsp
Ketchup|101|1|27|0.1|17|1 tbsp
Dark chocolate|546|4.9|61|31|28|1 oz
Milk chocolate|535|7.7|59|30|43|1 bar
Ice cream, vanilla|207|3.5|24|11|66|1/2 cup
Potato chips|536|7|53|35|28|1 oz
Popcorn, air popped|387|13|78|4.5|8|1 cup
Pretzels|380|10|80|3|28|1 oz
Chocolate chip cookie|488|5|64|24|30|1 cookie
Donut, glazed|421|5|51|22|60|1 donut
Croissant|406|8|46|21|57|1 croissant
Muffin, blueberry|377|4.5|54|16|113|1 muffin
Pizza, cheese|266|11|33|10|107|1 slice
Hamburger, with bun|254|13|28|10|110|1 burger
Hot dog, with bun|290|10|24|17|98|1 hot dog
Protein bar|360|33|38|10|60|1 bar
Whey protein powder|400|80|8|6|30|1 scoop
Orange juice|45|0.7|10.4|0.2|248|1 cup
Apple juice|46|0.1|11.3|0.1|248|1 cup
Cola|42|0|10.6|0|355|1 can
Beer|43|0.5|3.6|0|355|1 can
Wine, red|85|0.1|2.6|0|147|1 glass
Coffee, black|1|0.1|0|0|240|1 cup
Salt|0|0|0|0|1.5|1/4 tsp
Sea salt|0|0|0|0|1.5|1/4 tsp
Black pepper, ground|251|10.4|64|3.3|0.6|1/4 tsp
Garlic powder|331|16.6|72.7|0.7|3.1|1 tsp
Onion powder|341|10.4|79.1|1|2.4|1 tsp
Paprika|282|14.1|54|12.9|2.3|1 tsp
Chili powder|282|13.5|49.7|14.3|2.7|1 tsp
Cumin, ground|375|17.8|44.2|22.3|2.1|1 tsp
Cinnamon, ground|247|4|80.6|1.2|2.6|1 tsp
Oregano, dried|265|9|68.9|4.3|1|1 tsp
Basil, dried|233|23|47.8|4.1|0.7|1 tsp
Italian seasoning|265|9|68.9|4.3|1|1 tsp
Red pepper flakes|318|12|56.6|17.3|0.5|1/4 tsp
Turmeric, ground|312|9.7|67.1|3.3|3|1 tsp
Ginger, ground|335|9|71.6|4.2|1.8|1 tsp
Garlic, raw|149|6.4|33|0.5|3|1 clove
Ginger, raw|80|1.8|17.8|0.8|6|1 tbsp
Vegetable oil|884|0|0|100|13.6|1 tbsp
Soy sauce|53|8.1|4.9|0.6|16|1 tbsp
Hot sauce|11|0.5|1.8|0.4|5|1 tsp
Mustard, yellow|60|3.7|5.8|3.3|5|1 tsp
Vinegar|18|0|0|0|15|1 tbsp
Lemon juice|22|0.4|6.9|0.2|15|1 tbsp
All-purpose flour|364|10.3|76.3|1|125|1 cup
Brown sugar|380|0.1|98.1|0|13|1 tbsp
Baking soda|0|0|0|0|4.6|1 tsp
Baking powder|53|0|27.7|0|4.6|1 tsp
Vanilla extract|288|0.1|12.7|0.1|4.2|1 tsp
Tomato sauce|24|1.2|5.3|0.3|61|1/4 cup
Chicken broth|6|0.6|0.4|0.2|240|1 cup
Heavy cream|340|2.8|2.7|36|15|1 tbsp
Sour cream|198|2.4|4.6|19.4|30|2 tbsp
Sports drink|26|0|6.4|0|355|1 bottle`.split("\n").map(l=>{const a=l.split("|");return {id:"b:"+a[0],name:a[0],kcal:+a[1],p:+a[2],c:+a[3],f:+a[4],sv:+a[5],svl:a[6],src:"base"}});
const MEALT=["Breakfast","Lunch","Dinner","Snack"];
const mealNow=()=>{const h=new Date().getHours();return h<11?"Breakfast":h<15?"Lunch":h<21?"Dinner":"Snack"};
const fr1=v=>Math.round((+v||0)*10)/10;
const fNum=v=>{const n=parseFloat(String(v==null?"":v).replace(",","."));return isFinite(n)&&n>=0?n:0};
let fChain=null,fq="",fSel=null,fOn=[],fBusy=false,fErr="",fTok=0,fTimer=0,fForm=null,fList=[],fDelArm=null,fType=null;
const myFoods=()=>((demoOn()?[]:data.foods)||[]).slice().sort((a,b)=>(b.used||0)-(a.used||0));
function foodCalc(f,qty,unit){const q=fNum(qty);if(f.ps)return {kcal:f.kcal*q,p:f.p*q,c:f.c*q,f:f.f*q,fb:(+f.fb||0)*q,txt:q===1?"":q+" × "};
  const g=unit==="sv"?q*(f.sv||100):unit==="oz"?q*28.35:q,k=g/100;return {kcal:f.kcal*k,p:f.p*k,c:f.c*k,f:f.f*k,fb:(+f.fb||0)*k,g,txt:unit==="sv"?(q===1?"":q+" × ")+(f.svl||"serving"):unit==="oz"?q+" oz":Math.round(g)+" g"}}
const foodDef=f=>f.ps?[1,"sv"]:f.sv?[1,"sv"]:[100,"g"];
const foodSub=f=>{const [q,u]=foodDef(f),m=foodCalc(f,q,u);return `${n0(m.kcal)} kcal · ${fr1(m.p)}g protein · ${f.ps?"per "+(f.svl||"serving"):f.sv?(f.svl||"serving")+(/\d\s*(g|ml|oz)\b/i.test(f.svl||"")?"":" ("+Math.round(f.sv)+" g)"):"per 100 g"}`};
function foodRemember(f){data.foods=data.foods||[];const i=data.foods.findIndex(x=>x.id===f.id||(f.code&&x.code===f.code));const o=Object.assign({},f,{used:Date.now()});delete o.src;if(i>=0)data.foods[i]=Object.assign(data.foods[i],o);else data.foods.push(o);if(data.foods.length>400)data.foods=myFoods().slice(0,400)}
function foodLog(f,qty,unit,type,cz){const m=foodCalcZ(f,qty,unit,cz),czt=czTxt(f,cz);data.meals.push({id:uid(),d:nD(),name:((String(f.id||"").startsWith("ff:")&&f.brand?f.brand+" ":"")+(cz&&cz.milk&&cz.milk!=="2%"&&czMilk(f)?f.name.replace(/, (2%|whole) milk/i,""):f.name)+(m.txt?" ("+m.txt.replace(/ × $/,"×")+")":"")).slice(0,90)+(czt?" · "+czt:""),type:type||mealNow(),kcal:Math.round(m.kcal),protein:Math.round(m.p),carbs:Math.round(m.c),fat:Math.round(m.f),fiber:Math.round(m.fb||0),fid:f.id,img:f.img||""});foodRemember(f)}
function offFood(p){if(!p)return null;const n=p.nutriments||{},nu=x=>{const v=parseFloat(x);return isFinite(v)?v:null};let k=nu(n["energy-kcal_100g"]);if(k==null&&nu(n["energy_100g"])!=null)k=nu(n["energy_100g"])/4.184;
  const name=String(p.product_name||p.product_name_en||"").trim(),br=String(Array.isArray(p.brands)?p.brands[0]||"":p.brands||"").split(",")[0].trim(),sv=nu(p.serving_quantity);
  return {id:"o:"+p.code,code:String(p.code||""),name:name.slice(0,70),brand:br.slice(0,40),kcal:k==null?null:Math.round(k),p:fr1(nu(n.proteins_100g)),c:fr1(nu(n.carbohydrates_100g)),f:fr1(nu(n.fat_100g)),fb:fr1(nu(n.fiber_100g))||0,sv:sv&&sv>0&&sv<2000?sv:0,svl:String(p.serving_size||"").slice(0,30),src:"off",img:/^https:\/\/images\.openfoodfacts\.org\//.test(p.image_front_small_url||"")?p.image_front_small_url:""}}
/* little picture for each food: real product photo when there is one, otherwise an emoji picked from the name */
const FICONS=[[/matcha/i,"🍵"],[/onion ring/i,"🧅"],[/mashed|baked potato|potato/i,"🥔"],[/coleslaw|salsa|sofritas/i,"🥗"],[/sour cream|queso/i,"🥣"],[/thigh|drumstick|minis/i,"🍗"],[/chicken sandwich|spicy deluxe|deluxe sandwich|mcchicken|mccrispy|chicken burger/i,"🍔"],[/refresher|pink drink|dragon drink|lemonade|baja blast/i,"🥤"],[/cinnamon twist/i,"🥨"],[/big bacon classic/i,"🍔"],[/frappuccino|frapp|shake|frosty|mcflurry|coolatta|frozen coffee|smoothie/i,"🥤"],[/refresher|lemonade|pink drink|dragon drink|baja blast|coca|cola|sprite|soda|juice/i,"🧃"],[/cold brew|iced coffee|iced .*(latte|mocha|macchiato|espresso|americano)|shaken espresso/i,"🧋"],[/latte|cappuccino|macchiato|mocha|americano|espresso|coffee|misto|flat white/i,"☕"],[/chai|tea|london fog/i,"🍵"],[/hot chocolate/i,"☕"],[/water/i,"💧"],[/milk(?! chocolate)/i,"🥛"],
  [/fries|hash brown|tots|potato wedge/i,"🍟"],[/burger|whopper|big mac|quarter pounder|mcdouble|baconator|dave's|double-double|cheeseburger|hamburger|jumbo jack|bacon king/i,"🍔"],[/pizza/i,"🍕"],[/taco|chalupa|gordita|crunchwrap|mexican pizza/i,"🌮"],[/burrito|wrap|quesadilla/i,"🌯"],[/bowl|rice|chow mein|fried rice|noodle|pasta|mac & cheese|mac and cheese/i,"🍚"],
  [/nugget|tender|strip|wing|chicken|mcchicken|mccrispy|popcorn chicken/i,"🍗"],[/sandwich|sub|b\.m\.t|melt|hoagie|6 inch|footlong|biscuit|mcmuffin|mcgriddle|croissan'wich/i,"🥪"],[/fish|salmon|tuna|shrimp/i,"🐟"],[/steak|beef|barbacoa|carnitas/i,"🥩"],[/egg/i,"🥚"],
  [/donut|doughnut|munchkin/i,"🍩"],[/bagel/i,"🥯"],[/croissant|danish|pastry/i,"🥐"],[/muffin|cupcake/i,"🧁"],[/cookie/i,"🍪"],[/cake|loaf|bread/i,"🍰"],[/pie/i,"🥧"],[/cone|ice cream|sundae/i,"🍦"],[/pancake|hotcake|waffle/i,"🥞"],[/oat|cereal|granola/i,"🥣"],[/yogurt|parfait/i,"🍨"],
  [/salad|greens|veggie|vegetable|broccoli|spinach|kale/i,"🥗"],[/apple/i,"🍎"],[/banana/i,"🍌"],[/berr/i,"🫐"],[/avocado|guac/i,"🥑"],[/cheese/i,"🧀"],[/bean/i,"🫘"],[/chips|nachos/i,"🌽"],[/soup|chili/i,"🍲"],[/protein shake|protein/i,"🥤"],[/candy|chocolate/i,"🍫"],[/sauce|dressing|ketchup/i,"🥫"]];
const fIcon=(name,brand)=>{const s=String(name||"");for(const [re,e] of FICONS)if(re.test(s))return e;return /starbucks|dunkin/i.test(brand||"")?"☕":"🍽️"};
function fPic(o,cls){const im=o&&o.img&&/^https:\/\/images\.openfoodfacts\.org\//.test(o.img)?o.img:"";return `<span class="fpic${cls?" "+cls:""}"${im?` style="background-image:url('${esc(im)}')"`:""} aria-hidden="true">${im?"":fIcon(o&&o.name,o&&o.brand)}</span>`}
const OFFF="code,product_name,brands,serving_size,serving_quantity,nutriments,image_front_small_url";
async function offJSON(u){const c=new AbortController(),t=setTimeout(()=>c.abort(),10000);try{const r=await fetch(u,{signal:c.signal});if(!r.ok&&r.status!==404)throw new Error("http");return await r.json()}finally{clearTimeout(t)}}
async function offSearch(q){let list=null;try{const j=await offJSON(`https://search.openfoodfacts.org/search?q=${encodeURIComponent(q)}&page_size=24&fields=${OFFF}`);list=j.hits||[]}catch(_){}
  if(!list||!list.length){try{const j=await offJSON(`https://world.openfoodfacts.org/cgi/search.pl?search_terms=${encodeURIComponent(q)}&search_simple=1&action=process&json=1&page_size=24&fields=${OFFF}`);list=j.products||[]}catch(e){if(!list)throw e}}
  const seen={};return list.map(offFood).filter(f=>f&&f.name&&f.kcal!=null&&!seen[f.id]&&(seen[f.id]=1))}
async function offBarcode(code){const j=await offJSON(`https://world.openfoodfacts.org/api/v2/product/${encodeURIComponent(code)}.json?fields=${OFFF}`);return j&&j.product?offFood(Object.assign({code},j.product)):null}
/* fast food menus (US, approximate published nutrition; menus change) */
const FFALIAS={"McDonald's":"mcd mcdonalds mickey d","Burger King":"bk","Chick-fil-A":"cfa chickfila chick fil a","Taco Bell":"tacobell","Dunkin'":"dunkin donuts","In-N-Out":"in n out innout","Five Guys":"5 guys fiveguys","Panda Express":"panda","Domino's":"dominos","Pizza Hut":"pizzahut","Arby's":"arbys","Wendy's":"wendys","Jack in the Box":"jack","KFC":"kentucky fried chicken"};
const ffNorm=x=>String(x||"").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/[^a-z0-9 ]+/g,"").replace(/\s+/g," ").trim();
const FASTFOODS=`Arby's|Classic Roast Beef|360|23|37|14|1 sandwich
Arby's|Beef 'n Cheddar|450|23|45|20|1 sandwich
Arby's|Curly Fries, medium|550|7|65|29|medium
Burger King|Whopper|670|31|51|40|1 sandwich
Burger King|Whopper with Cheese|760|35|52|47|1 sandwich
Burger King|Double Whopper|920|51|51|59|1 sandwich
Burger King|Whopper Jr.|330|16|27|18|1 sandwich
Burger King|Impossible Whopper|630|28|58|34|1 sandwich
Burger King|Bacon King|1200|67|49|79|1 sandwich
Burger King|Original Chicken Sandwich|680|28|50|40|1 sandwich
Burger King|Chicken Fries, 9 piece|280|13|20|17|9 pieces
Burger King|Chicken Nuggets, 8 piece|380|17|23|24|8 pieces
Burger King|French Fries, medium|370|5|53|15|medium
Burger King|Onion Rings, medium|410|6|52|20|medium
Burger King|Croissan'wich Sausage, Egg & Cheese|500|19|27|34|1 sandwich
Burger King|Ham, Egg & Cheese Croissan'wich|340|17|27|18|1 sandwich
Burger King|Hash Browns, medium|490|3|48|31|medium
Burger King|Chocolate Shake, medium|680|15|112|17|medium
Burger King|Rodeo Burger|340|13|39|15|1 burger
Chick-fil-A|Chicken Sandwich|440|28|41|17|1 sandwich
Chick-fil-A|Spicy Chicken Sandwich|450|28|42|19|1 sandwich
Chick-fil-A|Deluxe Chicken Sandwich|500|29|44|22|1 sandwich
Chick-fil-A|Grilled Chicken Sandwich|390|28|44|12|1 sandwich
Chick-fil-A|Nuggets, 8 count|250|27|11|11|8 nuggets
Chick-fil-A|Nuggets, 12 count|380|40|16|17|12 nuggets
Chick-fil-A|Grilled Nuggets, 8 count|130|25|1|3|8 nuggets
Chick-fil-A|Chick-n-Strips, 3 count|310|29|16|14|3 strips
Chick-fil-A|Waffle Potato Fries, medium|420|5|45|24|medium
Chick-fil-A|Mac & Cheese, medium|450|20|29|28|medium
Chick-fil-A|Chicken Biscuit|460|19|45|23|1 biscuit
Chick-fil-A|Chick-fil-A Sauce|140|0|7|13|1 packet
Chick-fil-A|Spicy Deluxe Sandwich|540|30|47|25|1 sandwich
Chick-fil-A|Cool Wrap|660|42|32|43|1 wrap
Chick-fil-A|Cobb Salad, no dressing|720|40|27|50|1 salad
Chick-fil-A|Chick-fil-A Chicken Biscuit|460|19|45|23|1 biscuit
Chick-fil-A|Chick-n-Minis, 4 count|360|19|41|13|4 minis
Chick-fil-A|Egg White Grill|300|27|29|8|1 sandwich
Chick-fil-A|Hash Brown Scramble Burrito|700|34|47|42|1 burrito
Chick-fil-A|Hash Browns|270|3|23|18|1 order
Chick-fil-A|Lemonade, medium|300|0|76|0|medium
Chick-fil-A|Frosted Lemonade, small|330|8|65|6|small
Chick-fil-A|Cookies & Cream Milkshake, small|630|13|90|25|small
Chick-fil-A|Sweet Tea, medium|130|0|33|0|medium
Chick-fil-A|Polynesian Sauce|110|0|13|6|1 packet
Chipotle|Chicken burrito, typical (rice, beans, salsa, cheese)|975|58|117|30|1 burrito
Chipotle|Chicken bowl, typical (rice, beans, salsa, cheese)|655|50|67|21|1 bowl
Chipotle|Flour tortilla (burrito)|320|8|50|9|1 tortilla
Chipotle|Chicken|180|32|0|7|1 portion
Chipotle|Steak|150|21|1|6|1 portion
Chipotle|Carnitas|210|23|0|12|1 portion
Chipotle|Barbacoa|170|24|2|7|1 portion
Chipotle|Sofritas|150|8|9|10|1 portion
Chipotle|White rice|210|4|40|4|1 portion
Chipotle|Brown rice|210|4|36|6|1 portion
Chipotle|Black beans|130|8|22|2|1 portion
Chipotle|Pinto beans|130|8|21|2|1 portion
Chipotle|Fajita veggies|20|1|5|0|1 portion
Chipotle|Fresh tomato salsa|25|0|4|0|1 portion
Chipotle|Roasted chili-corn salsa|80|3|16|2|1 portion
Chipotle|Cheese|110|6|1|8|1 portion
Chipotle|Sour cream|110|2|2|9|1 portion
Chipotle|Guacamole|230|2|8|22|1 portion
Chipotle|Queso blanco|120|5|4|9|1 portion
Chipotle|Chips|540|7|73|25|1 bag
Chipotle|Steak burrito, typical (rice, beans, salsa, cheese)|945|47|118|29|1 burrito
Chipotle|Chips & Guacamole|770|9|81|47|1 order
Chipotle|Quesadilla, chicken|1130|76|78|56|1 quesadilla
Domino's|Hand Tossed Cheese Pizza, large, 1 slice|290|12|36|11|1 slice
Domino's|Hand Tossed Pepperoni Pizza, large, 1 slice|320|13|36|14|1 slice
Dunkin'|Glazed Donut|240|3|33|11|1 donut
Dunkin'|Boston Kreme Donut|300|3|39|14|1 donut
Dunkin'|Iced Coffee with cream & sugar, medium|260|2|46|8|medium
Dunkin'|Latte, medium, whole milk|210|11|17|11|medium
Dunkin'|Sausage, Egg & Cheese on Croissant|700|23|38|51|1 sandwich
Dunkin'|Hash Browns, 6 piece|130|1|15|7|6 pieces
Dunkin'|Chocolate Frosted Donut|270|3|35|14|1 donut
Dunkin'|Jelly Donut|260|3|36|11|1 donut
Dunkin'|Old Fashioned Donut|280|3|28|17|1 donut
Dunkin'|Munchkins, glazed, 5|240|3|31|11|5 pieces
Dunkin'|Bacon, Egg & Cheese on English Muffin|370|19|29|20|1 sandwich
Dunkin'|Wake-Up Wrap, Bacon Egg & Cheese|210|10|14|13|1 wrap
Dunkin'|Plain Bagel|300|11|62|2|1 bagel
Dunkin'|Bagel with Cream Cheese|450|14|64|16|1 bagel
Dunkin'|Hot Coffee with cream & sugar, medium|150|2|23|6|medium
Dunkin'|Hot Coffee, black, medium|5|0|0|0|medium
Dunkin'|Matcha Latte, medium, whole milk|320|11|46|11|medium
Dunkin'|Iced Signature Caramel Latte, medium|380|11|58|12|medium
Dunkin'|Frozen Coffee, medium|600|8|99|19|medium
Dunkin'|Strawberry Coolatta, medium|350|0|87|0|medium
Five Guys|Hamburger|840|39|39|43|1 burger
Five Guys|Cheeseburger|980|47|40|55|1 burger
Five Guys|Little Hamburger|540|23|39|26|1 burger
Five Guys|Fries, regular|950|13|131|41|regular
Five Guys|Fries, little|530|8|72|23|little
In-N-Out|Double-Double|610|34|42|34|1 burger
In-N-Out|Double-Double, Protein Style|460|30|12|32|1 burger
In-N-Out|Cheeseburger|430|20|40|21|1 burger
In-N-Out|Hamburger|360|16|38|16|1 burger
In-N-Out|French Fries|360|6|49|15|1 order
Jack in the Box|Jumbo Jack|570|26|42|33|1 burger
Jack in the Box|Tacos, 2|340|12|32|18|2 tacos
KFC|Original Recipe Chicken Breast|390|39|11|21|1 piece
KFC|Original Recipe Thigh|280|19|8|19|1 piece
KFC|Original Recipe Drumstick|130|12|4|8|1 piece
KFC|Extra Crispy Chicken Breast|530|35|18|35|1 piece
KFC|Famous Bowl|740|26|81|35|1 bowl
KFC|Chicken Sandwich|650|34|49|35|1 sandwich
KFC|Mashed Potatoes & Gravy, individual|130|3|19|5|individual
KFC|Mac & Cheese, individual|170|6|17|9|individual
KFC|Biscuit|180|4|22|8|1 biscuit
KFC|Popcorn Nuggets, large|620|30|42|38|large
KFC|Chicken Tenders, 3 piece|400|33|20|21|3 pieces
KFC|Coleslaw, individual|170|1|19|10|individual
KFC|Pot Pie|720|26|60|41|1 pie
McDonald's|Big Mac|590|25|46|34|1 sandwich
McDonald's|Quarter Pounder with Cheese|520|30|42|26|1 sandwich
McDonald's|Double Quarter Pounder with Cheese|740|48|43|42|1 sandwich
McDonald's|McDouble|400|22|33|20|1 sandwich
McDonald's|Cheeseburger|300|15|32|13|1 sandwich
McDonald's|Hamburger|250|12|31|9|1 sandwich
McDonald's|McChicken|400|14|39|21|1 sandwich
McDonald's|McCrispy|470|26|46|20|1 sandwich
McDonald's|Filet-O-Fish|390|16|39|19|1 sandwich
McDonald's|Chicken McNuggets, 6 piece|250|14|15|15|6 pieces
McDonald's|Chicken McNuggets, 10 piece|410|23|26|24|10 pieces
McDonald's|French Fries, small|230|3|31|11|small
McDonald's|French Fries, medium|320|5|43|15|medium
McDonald's|French Fries, large|480|7|65|23|large
McDonald's|Egg McMuffin|310|17|30|13|1 sandwich
McDonald's|Sausage McMuffin with Egg|480|20|30|31|1 sandwich
McDonald's|Sausage Biscuit with Egg|530|18|38|34|1 sandwich
McDonald's|Hash Brown|140|1|16|8|1 piece
McDonald's|Hotcakes with syrup and butter|580|9|101|15|1 order
McDonald's|McFlurry with Oreo, regular|510|12|80|16|regular
McDonald's|Apple Pie|230|2|33|11|1 pie
McDonald's|Coca-Cola, medium|200|0|55|0|medium
McDonald's|Double Cheeseburger|450|25|34|24|1 sandwich
McDonald's|Quarter Pounder Deluxe|630|30|44|37|1 sandwich
McDonald's|Bacon Quarter Pounder with Cheese|630|37|43|35|1 sandwich
McDonald's|Chicken McNuggets, 4 piece|170|9|10|10|4 pieces
McDonald's|Chicken McNuggets, 20 piece|830|46|51|49|20 pieces
McDonald's|Spicy McCrispy|530|26|50|26|1 sandwich
McDonald's|Deluxe McCrispy|530|27|48|26|1 sandwich
McDonald's|Bacon, Egg & Cheese Biscuit|460|17|39|26|1 sandwich
McDonald's|Bacon, Egg & Cheese McGriddle|430|17|47|19|1 sandwich
McDonald's|Sausage McGriddle|430|11|44|23|1 sandwich
McDonald's|Sausage Burrito|310|13|25|17|1 burrito
McDonald's|Big Breakfast with Hotcakes|1340|36|158|63|1 platter
McDonald's|Fruit & Maple Oatmeal|320|6|64|4|1 bowl
McDonald's|Chocolate Shake, medium|630|14|106|17|medium
McDonald's|Vanilla Cone|200|5|33|5|1 cone
McDonald's|McFlurry with M&M's, regular|640|14|95|23|regular
McDonald's|Caramel Frappé, medium|510|8|75|20|medium
McDonald's|Iced Coffee, medium|180|2|28|7|medium
McDonald's|Sweet Tea, medium|140|0|36|0|medium
McDonald's|Sprite, medium|200|0|54|0|medium
Panda Express|Orange Chicken|490|25|51|23|1 entrée
Panda Express|Beijing Beef|470|13|46|26|1 entrée
Panda Express|Broccoli Beef|150|9|13|7|1 entrée
Panda Express|Kung Pao Chicken|290|16|14|19|1 entrée
Panda Express|Honey Walnut Shrimp|360|13|35|23|1 entrée
Panda Express|Grilled Teriyaki Chicken|275|36|8|10|1 entrée
Panda Express|Chow Mein|510|13|80|20|1 side
Panda Express|Fried Rice|520|11|85|16|1 side
Panda Express|Super Greens|90|6|10|3|1 side
Panda Express|Mushroom Chicken|220|13|10|14|1 entrée
Panda Express|String Bean Chicken Breast|210|12|13|12|1 entrée
Panda Express|Black Pepper Angus Steak|180|19|10|7|1 entrée
Panda Express|White Steamed Rice|380|7|87|0|1 side
Panda Express|Chicken Egg Roll|200|6|20|10|1 roll
Panda Express|Cream Cheese Rangoon, 3|190|5|24|8|3 pieces
Pizza Hut|Pan Pepperoni Pizza, medium, 1 slice|290|11|29|14|1 slice
Pizza Hut|Hand-Tossed Cheese Pizza, medium, 1 slice|220|10|26|8|1 slice
Popeyes|Classic Chicken Sandwich|700|28|50|42|1 sandwich
Popeyes|Spicy Chicken Sandwich|700|28|50|42|1 sandwich
Popeyes|Chicken Tenders, 3 piece|440|33|23|24|3 pieces
Popeyes|Cajun Fries, regular|260|4|35|13|regular
Popeyes|Red Beans & Rice, regular|230|7|24|12|regular
Popeyes|Biscuit|200|3|23|11|1 biscuit
Popeyes|Chicken Tenders, 5 piece|730|56|38|40|5 pieces
Popeyes|Mashed Potatoes with Cajun Gravy, regular|110|2|17|4|regular
Popeyes|Mac & Cheese, regular|300|11|26|17|regular
Popeyes|Bonafide Chicken Breast, mild|380|35|16|20|1 piece
Sonic|Sonic Cheeseburger|720|31|53|43|1 burger
Sonic|Tots, medium|360|3|36|23|medium
Starbucks|Matcha Latte, hot, 2% milk|240|12|34|7|D
Starbucks|Iced Matcha Latte, 2% milk|200|9|28|5|DI
Starbucks|Chai Latte, hot, 2% milk|240|8|45|5|D
Starbucks|Iced Chai Latte, 2% milk|240|7|45|4|DI
Starbucks|Dirty Chai Latte, 2% milk|260|9|46|5|D
Starbucks|Caffè Latte, hot, 2% milk|190|13|19|7|D
Starbucks|Iced Caffè Latte, 2% milk|130|8|13|5|DI
Starbucks|Vanilla Latte, hot, 2% milk|250|12|37|6|D
Starbucks|Iced Vanilla Latte, 2% milk|190|8|30|4|DI
Starbucks|Oatmilk Latte, hot|270|5|33|12|D
Starbucks|Cappuccino, 2% milk|140|10|14|5|D
Starbucks|Flat White, whole milk|220|12|18|11|D
Starbucks|Caffè Americano|15|1|3|0|D
Starbucks|Iced Caffè Americano|15|1|3|0|DI
Starbucks|Brewed Coffee, Pike Place|5|1|0|0|D
Starbucks|Caffè Misto, 2% milk|110|7|10|4|D
Starbucks|Caramel Macchiato, hot|250|10|35|7|D
Starbucks|Iced Caramel Macchiato|250|10|37|7|DI
Starbucks|Caffè Mocha, hot|370|14|43|15|D
Starbucks|Iced Caffè Mocha|350|10|43|16|DI
Starbucks|White Chocolate Mocha, hot|430|15|53|18|D
Starbucks|Iced White Chocolate Mocha|420|12|55|17|DI
Starbucks|Hot Chocolate, 2% milk|370|14|43|15|D
Starbucks|Pumpkin Spice Latte, hot|390|14|52|14|D
Starbucks|Iced Pumpkin Spice Latte|300|10|42|10|DI
Starbucks|Peppermint Mocha, hot|440|15|63|15|D
Starbucks|London Fog Tea Latte|180|6|30|4|D
Starbucks|Honey Citrus Mint Tea|130|0|32|0|D
Starbucks|Brewed Tea, hot|0|0|0|0|D
Starbucks|Iced Black Tea, unsweetened|0|0|0|0|DI
Starbucks|Iced Green Tea Lemonade|90|0|22|0|DI
Starbucks|Iced Coffee, sweetened|80|0|20|0|DI
Starbucks|Cold Brew|5|0|0|0|DI
Starbucks|Vanilla Sweet Cream Cold Brew|110|1|14|5|DI
Starbucks|Salted Caramel Cream Cold Brew|240|3|30|12|DI
Starbucks|Pumpkin Cream Cold Brew|250|3|31|12|DI
Starbucks|Nitro Cold Brew|5|0|0|0|DI
Starbucks|Iced Brown Sugar Oatmilk Shaken Espresso|120|1|20|3|DI
Starbucks|Iced Chocolate Almondmilk Shaken Espresso|100|2|17|3|DI
Starbucks|Iced Shaken Espresso|100|1|19|2|DI
Starbucks|Caramel Frappuccino|380|5|54|16|DI
Starbucks|Mocha Frappuccino|370|5|54|15|DI
Starbucks|Java Chip Frappuccino|440|6|66|18|DI
Starbucks|Coffee Frappuccino|230|3|46|3|DI
Starbucks|Strawberry Crème Frappuccino|370|5|55|15|DI
Starbucks|Vanilla Bean Crème Frappuccino|380|5|54|16|DI
Starbucks|Matcha Crème Frappuccino|420|6|63|16|DI
Starbucks|Pink Drink|140|1|27|3|DI
Starbucks|Dragon Drink|130|1|26|3|DI
Starbucks|Strawberry Açaí Refresher|100|0|24|0|DI
Starbucks|Mango Dragonfruit Refresher|90|0|22|0|DI
Starbucks|Lemonade|140|0|35|0|DI
Starbucks|Espresso, solo|5|0|1|0|1 shot
Starbucks|Espresso, doppio|10|1|2|0|2 shots
Starbucks|Bacon, Gouda & Egg Sandwich|360|19|34|17|1 sandwich
Starbucks|Sausage, Cheddar & Egg Sandwich|480|18|34|29|1 sandwich
Starbucks|Double-Smoked Bacon, Cheddar & Egg Sandwich|500|21|40|28|1 sandwich
Starbucks|Turkey Bacon, Cheddar & Egg White Sandwich|230|17|28|6|1 sandwich
Starbucks|Impossible Breakfast Sandwich|420|22|36|22|1 sandwich
Starbucks|Spinach, Feta & Egg White Wrap|290|20|34|8|1 wrap
Starbucks|Egg Bites, Bacon & Gruyère|300|19|9|20|2 bites
Starbucks|Egg Bites, Egg White & Roasted Red Pepper|170|12|11|8|2 bites
Starbucks|Egg Bites, Kale & Mushroom|230|15|11|14|2 bites
Starbucks|Butter Croissant|260|5|30|14|1 croissant
Starbucks|Chocolate Croissant|300|6|31|17|1 croissant
Starbucks|Blueberry Muffin|360|5|52|15|1 muffin
Starbucks|Banana Nut Bread|420|6|52|21|1 slice
Starbucks|Iced Lemon Loaf|470|5|68|20|1 slice
Starbucks|Cheese Danish|290|7|31|16|1 danish
Starbucks|Plain Bagel|280|11|56|2|1 bagel
Starbucks|Chocolate Chip Cookie|360|4|50|17|1 cookie
Starbucks|Birthday Cake Pop|160|2|21|8|1 pop
Starbucks|Classic Oatmeal|160|5|28|3|1 bowl
Starbucks|Eggs & Cheddar Protein Box|460|22|40|24|1 box
Subway|Turkey Breast, 6 inch|270|20|40|3|6 inch
Subway|Italian B.M.T., 6 inch|410|20|43|18|6 inch
Subway|Spicy Italian, 6 inch|450|19|42|24|6 inch
Subway|Meatball Marinara, 6 inch|460|20|56|18|6 inch
Subway|Steak & Cheese, 6 inch|360|25|42|10|6 inch
Subway|Tuna, 6 inch|450|19|40|24|6 inch
Subway|Rotisserie-Style Chicken, 6 inch|290|25|40|5|6 inch
Subway|Veggie Delite, 6 inch|230|9|42|3|6 inch
Subway|Cookie, chocolate chip|210|2|29|10|1 cookie
Subway|Turkey Breast, footlong|540|40|80|6|footlong
Subway|Italian B.M.T., footlong|820|40|86|36|footlong
Subway|Meatball Marinara, footlong|920|40|112|36|footlong
Subway|Steak & Cheese, footlong|720|50|84|20|footlong
Subway|Chicken & Bacon Ranch, 6 inch|570|36|42|28|6 inch
Subway|Black Forest Ham, 6 inch|270|18|40|4|6 inch
Subway|Oven Roasted Turkey & Ham, 6 inch|290|20|40|5|6 inch
Subway|Sweet Onion Teriyaki, 6 inch|330|25|50|4|6 inch
Taco Bell|Crunchy Taco|170|8|13|10|1 taco
Taco Bell|Soft Taco|180|9|18|8|1 taco
Taco Bell|Doritos Locos Taco|170|8|13|9|1 taco
Taco Bell|Crunchwrap Supreme|530|16|71|21|1 crunchwrap
Taco Bell|Chalupa Supreme, beef|350|13|30|20|1 chalupa
Taco Bell|Cheesy Gordita Crunch|500|20|41|28|1 gordita
Taco Bell|Burrito Supreme, beef|390|16|51|14|1 burrito
Taco Bell|Bean Burrito|350|13|55|9|1 burrito
Taco Bell|Chicken Quesadilla|510|27|37|27|1 quesadilla
Taco Bell|Nachos BellGrande|740|16|80|38|1 order
Taco Bell|Mexican Pizza|540|20|46|30|1 pizza
Taco Bell|Cinnamon Twists|170|1|26|6|1 order
Taco Bell|Cheesy Bean and Rice Burrito|420|9|55|17|1 burrito
Taco Bell|Beefy 5-Layer Burrito|490|18|63|19|1 burrito
Taco Bell|Chicken Chipotle Melt|380|19|38|17|1 burrito
Taco Bell|Grilled Cheese Burrito, beef|720|26|73|35|1 burrito
Taco Bell|Chips and Nacho Cheese Sauce|220|3|24|12|1 order
Taco Bell|Black Bean Crunchwrap Supreme|510|13|76|17|1 crunchwrap
Taco Bell|Cantina Chicken Bowl|490|26|40|26|1 bowl
Taco Bell|Baja Blast, medium|290|0|77|0|medium
Wendy's|Dave's Single|590|29|39|34|1 sandwich
Wendy's|Dave's Double|860|49|40|53|1 sandwich
Wendy's|Baconator|960|57|38|64|1 sandwich
Wendy's|Jr. Cheeseburger|290|15|26|14|1 sandwich
Wendy's|Spicy Chicken Sandwich|500|28|50|20|1 sandwich
Wendy's|Classic Chicken Sandwich|490|28|49|20|1 sandwich
Wendy's|Chicken Nuggets, 10 piece|450|23|27|29|10 pieces
Wendy's|French Fries, medium|350|5|45|16|medium
Wendy's|Chocolate Frosty, small|340|9|55|9|small
Wendy's|Chili, small|250|17|23|9|small
Wendy's|Baked Potato, plain|270|7|61|0|1 potato
Wendy's|Big Bacon Classic|570|33|40|30|1 sandwich
Wendy's|Son of Baconator|540|30|37|30|1 sandwich
Wendy's|Crispy Chicken Sandwich|330|15|36|14|1 sandwich
Wendy's|Spicy Chicken Nuggets, 10 piece|470|23|30|29|10 pieces
Wendy's|Apple Pecan Salad|470|38|28|24|1 salad
Wendy's|Chocolate Frosty, medium|470|12|74|12|medium
Wendy's|Breakfast Baconator|730|36|36|49|1 sandwich
Five Guys|Bacon Burger|920|44|39|50|1 burger
Five Guys|Bacon Cheeseburger|1060|52|40|62|1 burger
Five Guys|Little Cheeseburger|610|27|40|32|1 burger
Five Guys|Little Bacon Cheeseburger|690|32|40|39|1 burger
Five Guys|Hot Dog|520|18|40|35|1 hot dog
Five Guys|Cheese Dog|590|22|41|41|1 hot dog
Five Guys|Grilled Cheese|470|12|41|26|1 sandwich
Five Guys|Fries, large|1314|18|181|57|large
Five Guys|Milkshake, vanilla|670|13|83|32|1 shake
In-N-Out|Hamburger, Protein Style|210|12|9|14|1 burger
In-N-Out|Cheeseburger, Protein Style|280|16|11|19|1 burger
In-N-Out|Chocolate Shake|610|16|74|30|15 oz
In-N-Out|Vanilla Shake|590|16|66|31|15 oz
In-N-Out|Strawberry Shake|610|15|74|30|15 oz
In-N-Out|Hot Cocoa|160|2|33|3|8 oz
Sonic|Jr. Cheeseburger|370|16|34|19|1 burger
Sonic|SuperSONIC Double Cheeseburger|1070|53|54|70|1 burger
Sonic|SuperSONIC Bacon Double Cheeseburger|1130|57|54|75|1 burger
Sonic|All-American Dog|410|13|42|21|1 hot dog
Sonic|Chili Cheese Coney|470|18|34|29|1 coney
Sonic|Footlong Quarter Pound Coney|770|31|54|48|1 coney
Sonic|Crispy Tenders, 5 piece|530|36|37|27|5 pieces
Sonic|Crispy Chicken Sandwich|520|24|52|24|1 sandwich
Sonic|Bacon Breakfast Toaster|470|22|42|24|1 sandwich
Jack in the Box|Sourdough Jack|720|35|46|47|1 burger
Jack in the Box|Bacon Ultimate Cheeseburger|1020|55|52|65|1 burger
Jack in the Box|Spicy Deluxe Crispy Chicken Sandwich|720|36|62|39|1 sandwich
Jack in the Box|Chicken Nuggets, 6 piece|230|12|13|14|6 pieces
Jack in the Box|Chicken Strips, 4 piece|400|29|27|21|4 strips
Jack in the Box|Egg Rolls, 3 piece|400|14|43|21|3 rolls
Jack in the Box|Curly Fries, medium|390|5|46|21|medium
Jack in the Box|Onion Rings, medium|300|4|37|16|medium
Jack in the Box|Breakfast Jack|360|17|35|16|1 sandwich
Jack in the Box|Sausage Croissant|620|22|39|40|1 sandwich
Jack in the Box|Bacon, Egg & Cheese Croissant|550|24|38|33|1 sandwich
Jack in the Box|Vanilla Shake|630|12|90|24|1 shake
Jack in the Box|Oreo Cookie Shake|700|12|104|27|1 shake
Arby's|Mid Roast Beef|415|27|41|16|1 sandwich
Arby's|Large Roast Beef|550|40|44|22|1 sandwich
Arby's|Half Pound Roast Beef|650|47|35|35|1 sandwich
Arby's|Smokehouse Brisket|650|34|55|32|1 sandwich
Arby's|Reuben|610|35|47|32|1 sandwich
Arby's|Roast Beef Gyro|490|27|45|23|1 gyro
Arby's|Turkey Gyro|470|26|45|22|1 gyro
Arby's|Classic Crispy Chicken Sandwich|570|27|55|27|1 sandwich
Arby's|Spicy Deluxe Crispy Chicken Sandwich|600|28|56|29|1 sandwich
Arby's|Mozzarella Sticks, 4 piece|440|17|46|22|4 sticks
Arby's|Curly Fries, small|320|5|44|15|small
Arby's|Crinkle Fries, medium|360|5|50|16|medium
Arby's|Loaded Curly Fries|650|14|68|35|1 order
Arby's|Bacon, Egg & Cheese Biscuit|440|20|33|26|1 sandwich
Arby's|Jamocha Shake, small|430|12|73|11|small
Domino's|MeatZZa Pizza, large, 1 slice|370|15|34|18|1 slice
Domino's|ExtravaganZZa Pizza, large, 1 slice|370|16|39|17|1 slice
Domino's|Buffalo Wings, 4 piece|180|9|14|10|4 wings
Domino's|BBQ Wings, 4 piece|240|13|18|13|4 wings
Domino's|Stuffed Cheesy Bread, 1 piece|140|6|16|6|1 piece
Domino's|Garlic Bread Twists, 2 piece|220|5|27|11|2 pieces
Domino's|Cinnamon Bread Twists, 2 piece|250|5|31|12|2 pieces
Domino's|Chicken Alfredo Pasta|620|27|60|28|1 dish
Domino's|Italian Sausage Marinara Pasta|730|25|96|27|1 dish
Domino's|Chocolate Lava Crunch Cake|350|4|47|17|1 cake
Pizza Hut|Hand-Tossed Cheese Pizza, large, 1 slice|280|14|34|10|1 slice
Pizza Hut|Hand-Tossed Pepperoni Pizza, large, 1 slice|300|13|34|12|1 slice
Pizza Hut|Supreme Pizza, large, 1 slice|320|14|35|14|1 slice
Pizza Hut|Meat Lover's Pizza, large, 1 slice|390|17|34|21|1 slice
Pizza Hut|Naked Bone-In Wing|80|9|0|5|1 wing
Pizza Hut|Oven-Baked Veggie Pasta|640|27|99|16|1 dish
Pizza Hut|Oven-Baked Chicken Alfredo|920|37|86|49|1 dish
Pizza Hut|Cinnamon Stick|80|2|13|3|1 stick
Pizza Hut|Chocolate Donut Bites, 2|250|3|36|10|2 bites`.split("\n").flatMap(l=>{const a=l.split("|"),mk=(nm,k,sv,hot)=>({id:"ff:"+a[0]+":"+nm,brand:a[0],name:nm,kcal:Math.round(+a[2]*k),p:Math.round(+a[3]*k),c:Math.round(+a[4]*k),f:Math.round(+a[5]*k),ps:1,sv:1,svl:sv,src:"ff",key:ffNorm(a[0]+" "+a[0].replace(/[^A-Za-z]/g,"")+" "+(FFALIAS[a[0]]||"")+" "+nm+(hot?" hot":" iced cold"))});
  if(a[6]==="D"||a[6]==="DI"){const iced=a[6]==="DI";return [["tall",.75],["grande",1],["venti",iced?1.4:1.25]].map(([z,k])=>mk(a[1]+", "+z,k,z,!iced))}return [mk(a[1],1,a[6],/coffee|latte|tea|chocolate|mocha|cappuccino/i.test(a[1])&&!/iced|frapp|cold|frozen|coolatta/i.test(a[1]))]});
const FFCHAINS=[...new Set(FASTFOODS.map(f=>f.brand))]
/* menu sections per restaurant, in the order that chain's own ordering app lists them; first rule that matches wins, the last is the catch-all */
const FFCAT={
"Starbucks":[["Frappuccino® Blended Beverages",/frappuccino/],["Refreshers",/refresher|pink drink|dragon drink/],["Bakery",/croissant|muffin|bread|loaf|danish|bagel|scone/],["Treats",/cookie|cake pop|brownie/],["Hot Breakfast",/sandwich|wrap|egg bites/],["Oatmeal & Yogurt",/oatmeal|yogurt/],["Lunch",/protein box|panini/],["Cold Tea",/iced.*(tea|matcha|chai)|tea lemonade/],["Hot Chocolate, Lemonade & More",/hot chocolate|^lemonade/],["Hot Tea",/tea|matcha|chai|london fog/],["Cold Coffee",/iced|cold brew|nitro|shaken/],["Hot Coffee"]],
"McDonald's":[["Breakfast",/mcmuffin|biscuit|mcgriddle|burrito|hotcakes|breakfast|oatmeal|hash brown/],["Burgers",/big mac|pounder|mcdouble|burger/],["Chicken & Fish Sandwiches",/mcchicken|mccrispy|filet/],["McNuggets® & McCrispy® Strips",/mcnugget|strips/],["Fries & Sides",/fries/],["Sweets & Treats",/mcflurry|pie|cone|shake|cookie/],["McCafé®",/frapp|coffee|latte|mocha|cappuccino/],["Drinks"]],
"Burger King":[["Breakfast",/croissan|hash brown/],["Flame-Grilled Burgers",/whopper|burger|king/],["Chicken & Fish",/chicken|fish/],["Sides",/fries|rings/],["Sweets",/shake|pie|sundae/],["Drinks"]],
"Chick-fil-A":[["Breakfast",/biscuit|minis|egg white grill|scramble|hash brown/],["Salads",/salad/],["Sides",/fries|mac &/],["Treats",/milkshake|frosted|cookie/],["Drinks",/lemonade|tea/],["Sauces & Dressings",/sauce|dressing/],["Entrées"]],
"Chipotle":[["Burritos, Bowls & Quesadillas",/burrito,|bowl|quesadilla/],["Protein or Veggie",/^(chicken|steak|carnitas|barbacoa|sofritas)$/],["Rice",/rice/],["Beans",/beans/],["Tortilla",/tortilla/],["Chips & Sides",/chips/],["Top Things Off"]],
"Dunkin'":[["Hot Drinks",/^(?!.*iced).*(hot coffee|latte|tea|macchiato|cappuccino)/],["Iced Drinks",/iced/],["Frozen Drinks",/frozen|coolatta/],["Breakfast",/sandwich|wrap|croissant|english muffin/],["Donuts & Munchkins®",/donut|munchkin/],["Bagels & Muffins",/bagel|muffin/],["Snacks",/hash brown|snackin/],["Drinks"]],
"Taco Bell":[["Tacos",/taco|chalupa|gordita/],["Burritos",/burrito|melt/],["Specialties",/crunchwrap|mexican pizza/],["Quesadillas",/quesadilla/],["Nachos",/nachos/],["Bowls",/bowl/],["Sides & Sweets",/twists|chips|cinnabon/],["Drinks"]],
"Wendy's":[["Breakfast",/breakfast|croissant|biscuit/],["Hamburgers",/dave|baconator|cheeseburger|burger|big bacon/],["Chicken",/chicken|nugget/],["Salads",/salad/],["Fries & Sides",/fries|chili|potato/],["Frosty®",/frosty/],["Drinks"]],
"Subway":[["Footlong Subs",/footlong/],["6 Inch Subs",/6 inch/],["Sides & Desserts"]],
"KFC":[["Chicken",/original recipe|extra crispy|breast|thigh|drumstick|wing/],["Tenders & Nuggets",/tender|nugget/],["Sandwiches",/sandwich/],["Bowls & Pot Pies",/bowl|pot pie/],["Sides",/mash|mac|biscuit|coleslaw|fries|corn/],["Desserts & Drinks"]],
"Panda Express":[["Appetizers",/egg roll|rangoon/],["Sides",/chow mein|rice|greens/],["Entrées"]],
"Popeyes":[["Chicken",/bonafide|breast|thigh|leg|wing/],["Chicken Sandwiches",/sandwich/],["Tenders",/tender/],["Sides"]],
"Arby's":[["Breakfast",/biscuit|croissant/],["Shakes",/shake/],["Chicken",/chicken/],["Sides",/fries|sticks/],["Roast Beef",/roast beef/],["Sandwiches"]],
"Domino's":[["Pizza",/pizza/],["Wings & Chicken",/wing|chicken(?! alfredo)/],["Pasta",/pasta/],["Desserts",/cinnamon|lava|brownie/],["Bread",/bread/],["Pizza"]],"Pizza Hut":[["Pizza",/pizza/],["Wings",/wing/],["Pasta",/pasta|alfredo/],["Desserts"]],
"Five Guys":[["Dogs",/dog/],["Sandwiches",/grilled cheese|blt|veggie|melt/],["Fries",/fries/],["Shakes",/shake/],["Burgers"]],"In-N-Out":[["Burgers",/burger|double/],["Fries",/fries/],["Shakes",/shake/],["Drinks"]],
"Jack in the Box":[["Breakfast",/breakfast|croissant/],["Shakes",/shake/],["Chicken",/chicken/],["Tacos & Munchies",/taco|egg roll/],["Sides",/fries|rings/],["Burgers"]],"Sonic":[["Breakfast",/breakfast|toaster/],["Burgers",/burger/],["Hot Dogs",/dog|coney/],["Chicken",/chicken|tender/],["Sides"]]};
/* display order where it differs from the matching order above */
const FFSEC={"Starbucks":["Hot Coffee","Cold Coffee","Hot Tea","Cold Tea","Refreshers","Frappuccino® Blended Beverages","Hot Chocolate, Lemonade & More","Hot Breakfast","Oatmeal & Yogurt","Bakery","Treats","Lunch"],"Chick-fil-A":["Breakfast","Entrées","Salads","Sides","Treats","Drinks","Sauces & Dressings"],"Panda Express":["Entrées","Sides","Appetizers"],"Arby's":["Breakfast","Roast Beef","Sandwiches","Chicken","Sides","Shakes"],"Domino's":["Pizza","Wings & Chicken","Bread","Pasta","Desserts"],"Five Guys":["Burgers","Dogs","Sandwiches","Fries","Shakes"],"Jack in the Box":["Breakfast","Burgers","Chicken","Tacos & Munchies","Sides","Shakes"],"Chipotle":["Burritos, Bowls & Quesadillas","Protein or Veggie","Rice","Beans","Top Things Off","Tortilla","Chips & Sides"]};
const ffSecs=c=>FFSEC[c]||(FFCAT[c]||[["Menu"]]).map(r=>r[0]);
/* a restaurant opens like its app: category tiles (grid) or every section in one list; the choice is remembered on this device */
let fCat=null,fMenuView=(()=>{try{return localStorage.getItem("aot-fmv")||"grid"}catch(e){return "grid"}})();
const FFICON=[[/dog/i,"🌭"],[/shake/i,"🥛"],[/wing/i,"🍗"],[/pasta/i,"🍝"],[/bread/i,"🥖"],[/roast beef/i,"🥩"],[/frappuccino|frozen|coolatta/i,"🥤"],[/cold coffee|iced drinks/i,"🧋"],[/cold tea/i,"🧊"],[/refresher/i,"🍹"],[/hot chocolate/i,"🍫"],[/hot tea/i,"🍵"],[/coffee|mccaf|hot drinks/i,"☕"],[/oatmeal/i,"🥣"],[/breakfast/i,"🍳"],[/bakery/i,"🥐"],[/donut/i,"🍩"],[/bagel/i,"🥯"],[/frosty|sweets & treats/i,"🍦"],[/treats|sweets|dessert/i,"🍪"],[/burger/i,"🍔"],[/nugget|tender|^chicken$|entrées/i,"🍗"],[/fries|^sides$|fries & sides/i,"🍟"],[/salad/i,"🥗"],[/sauce/i,"🥫"],[/burrito/i,"🌯"],[/protein/i,"🥩"],[/rice/i,"🍚"],[/beans/i,"🫘"],[/tortilla|quesadilla|specialties/i,"🫓"],[/top things/i,"🥑"],[/chips/i,"🌽"],[/taco/i,"🌮"],[/nachos/i,"🧀"],[/bowls & pot/i,"🥧"],[/bowl/i,"🥙"],[/pizza/i,"🍕"],[/subs/i,"🥖"],[/snack/i,"🥔"],[/appetizer/i,"🥟"],[/sandwich|lunch/i,"🥪"],[/drink/i,"🥤"],[/side/i,"🍟"]];
const ffIcon=n=>(FFICON.find(r=>r[0].test(n))||[0,"🍽️"])[1];
const FFVIEWBTN=v=>`<span class="fd-mv" role="group" aria-label="Menu layout"><button type="button" data-fmv="grid" class="${v==="grid"?"on":""}" aria-label="Category tiles" title="Category tiles"><svg viewBox="0 0 24 24" width="15" height="15" fill="currentColor" aria-hidden="true"><rect x="3" y="3" width="8" height="8" rx="2"/><rect x="13" y="3" width="8" height="8" rx="2"/><rect x="3" y="13" width="8" height="8" rx="2"/><rect x="13" y="13" width="8" height="8" rx="2"/></svg></button><button type="button" data-fmv="list" class="${v==="list"?"on":""}" aria-label="Full list" title="Full list"><svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M4 6h16M4 12h16M4 18h16"/></svg></button></span>`;
function ffMenuView(L){L=L.filter(f=>!/^(tall|venti)$/i.test(f.svl||"")||!FASTFOODS.some(x=>x.brand===f.brand&&/^grande$/i.test(x.svl||"")&&x.name===f.name.replace(/, (tall|venti)$/i,", grande")));if(fBuild&&fChain==="Chipotle"&&!fq.trim())return cpView();const secs=ffSecs(fChain),cnt=sc=>L.filter(f=>f.cat===sc).length,head=(back,attr,title,sub)=>`<div class="fd-chh"><button type="button" class="fd-back" ${attr} aria-label="${back}">‹</button><b>${esc(title)}</b><small>${sub}</small>${FFVIEWBTN(fMenuView)}</div>`;
  const cat=fCat&&fCat.c===fChain&&!fq.trim()&&fMenuView==="grid"?fCat.n:null;
  if(cat){const G=L.filter(f=>f.cat===cat);return head("Back to "+fChain+" menu","data-fcatx",cat,`${G.length} item${G.length===1?"":"s"}`)+`<div class="fd-list fd-menu">${G.map(f=>foodRow(f)).join("")}</div>`}
  if(fMenuView==="grid"&&!fq.trim())return head("Back to restaurants","data-fchainx",fChain,`${secs.filter(cnt).length} categories`)+(fChain==="Chipotle"?cpStrip():"")+`<div class="fd-cats">${secs.filter(cnt).map((sc,i)=>`<button type="button" class="fd-cat" data-fcat="${esc(sc)}" style="--cc:${UPAL[i%UPAL.length]}"><span class="fd-ci" aria-hidden="true">${ffIcon(sc)}</span><span class="fd-cn">${esc(sc)}</span><small>${cnt(sc)}</small></button>`).join("")}</div>`;
  return head("Back to restaurants","data-fchainx",fChain,`${L.length} item${L.length===1?"":"s"}`)+(fChain==="Chipotle"&&!fq.trim()?cpStrip():"")+`<div class="fd-list fd-menu">${secs.map(sc=>{const G=L.filter(f=>f.cat===sc);return G.length?`<section class="fd-sec"><h4>${esc(sc)}<small>${G.length}</small></h4>${G.map(f=>foodRow(f)).join("")}</section>`:""}).join("")}</div>`}
/* Chipotle: build your own burrito, bowl, quesadilla, salad or tacos; every pick adds its own nutrition (Chipotle's published numbers per portion) */
let fBuild=null;
const CPN={"Flour tortilla":[320,8,50,9],"Quesadilla cheese":[220,12,2,16],"Supergreens":[15,1,3,0],"3 crispy corn tortillas":[210,3,30,9],"3 soft flour tortillas":[240,6,39,8],
 "Chicken":[180,32,0,7],"Steak":[150,21,1,6],"Barbacoa":[170,24,2,7],"Carnitas":[210,23,0,12],"Sofritas":[150,8,9,10],"Veggie":[0,0,0,0],
 "White rice":[210,4,40,4],"Brown rice":[210,4,36,6],"Black beans":[130,8,22,2],"Pinto beans":[130,8,21,2],
 "Fajita veggies":[20,1,5,0],"Fresh tomato salsa":[25,0,4,0],"Roasted chili-corn salsa":[80,3,16,2],"Tomatillo-green chili salsa":[15,0,4,0],"Tomatillo-red chili salsa":[30,0,4,1],
 "Sour cream":[110,2,2,9],"Cheese":[110,6,1,8],"Guacamole":[230,2,8,22],"Queso blanco":[120,5,4,9],"Romaine lettuce":[5,0,1,0],"Chipotle-honey vinaigrette":[220,1,18,16]};
const CPK={burrito:{n:"Burrito",ic:"🌯",base:["Flour tortilla"],st:["pro","rice","beans","top"]},bowl:{n:"Burrito Bowl",ic:"🥙",base:[],st:["pro","rice","beans","top"]},quesadilla:{n:"Quesadilla",ic:"🫓",base:["Flour tortilla","Quesadilla cheese"],st:["pro","top"]},salad:{n:"Salad",ic:"🥗",base:["Supergreens"],st:["pro","rice","beans","top","dress"]},tacos:{n:"Tacos",ic:"🌮",base:[],st:["shell","pro","rice","beans","top"]}};
const CPS={shell:{t:"Tortillas",one:1,o:["3 crispy corn tortillas","3 soft flour tortillas"]},pro:{t:"Protein or Veggie",one:1,o:["Chicken","Steak","Barbacoa","Carnitas","Sofritas","Veggie"]},rice:{t:"Rice",one:1,o:["White rice","Brown rice"]},beans:{t:"Beans",one:1,o:["Black beans","Pinto beans"]},top:{t:"Top things off",o:["Guacamole","Queso blanco","Fresh tomato salsa","Roasted chili-corn salsa","Tomatillo-green chili salsa","Tomatillo-red chili salsa","Sour cream","Fajita veggies","Cheese","Romaine lettuce"]},dress:{t:"Dressing",one:1,o:["Chipotle-honey vinaigrette"]}};
const cpNew=k=>({k,pick:{shell:k==="tacos"?["3 crispy corn tortillas"]:[]},lvl:{}});
/* how much of each pick: light is half a scoop; the paid extras (protein, guac, queso) come doubled, everything else as an extra half scoop */
const cpLvls=(g,n)=>g==="shell"||n==="Veggie"?null:(g==="pro"||n==="Guacamole"||n==="Queso blanco")?[[.5,"Light"],[1,"Regular"],[2,"Double"]]:[[.5,"Light"],[1,"Regular"],[1.5,"Extra"]];
const cpLv=(b,n)=>(b.lvl||{})[n]||1,cpLvW=(g,n,x)=>{const L=cpLvls(g,n),r=L&&L.find(y=>y[0]===x);return r&&x!==1?r[1]+" ":""};
function cpParts(b){const K=CPK[b.k],L=[...K.base.map(n=>[n,1])];K.st.forEach(g=>(b.pick[g]||[]).forEach(n=>L.push([n,cpLv(b,n)])));return L}
function cpTot(b){return cpParts(b).reduce((a,[n,x])=>{const v=CPN[n]||[0,0,0,0];return [a[0]+v[0]*x,a[1]+v[1]*x,a[2]+v[2]*x,a[3]+v[3]*x]},[0,0,0,0])}
const CPSHORT={"Fresh tomato salsa":"Mild salsa","Roasted chili-corn salsa":"Corn salsa","Tomatillo-green chili salsa":"Green salsa","Tomatillo-red chili salsa":"Red salsa","Chipotle-honey vinaigrette":"Vinaigrette","Romaine lettuce":"Lettuce","3 crispy corn tortillas":"Crispy corn","3 soft flour tortillas":"Soft flour","Queso blanco":"Queso","Guacamole":"Guac"};
const cpName=b=>{const K=CPK[b.k],P=(b.pick.pro||[])[0],L=[(P?cpLvW("pro",P,cpLv(b,P))+P:"No protein"),...["shell","rice","beans","top","dress"].flatMap(g=>K.st.includes(g)?(b.pick[g]||[]).map(x=>cpLvW(g,x,cpLv(b,x)).toLowerCase()+(CPSHORT[x]||x)):[])].map(x=>x.charAt(0).toUpperCase()+x.slice(1));let t=K.n+" · "+L[0],i=1;while(i<L.length&&(t+", "+L[i]).length<=78)t+=", "+L[i++];return t+(i<L.length?` +${L.length-i}`:"")};
function cpParse(nm){const M=String(nm||"").match(/^Chipotle (Burrito Bowl|Burrito|Quesadilla|Salad|Tacos) · (.+)$/);if(!M)return null;const k=Object.keys(CPK).find(x=>CPK[x].n===M[1]);if(!k)return null;const b=cpNew(k),R={};Object.keys(CPN).forEach(n=>R[n.toLowerCase()]=n);Object.entries(CPSHORT).forEach(([n,sh])=>R[sh.toLowerCase()]=n);
  M[2].replace(/ \+\d+$/,"").split(", ").forEach(tk=>{let x=1;const L=tk.match(/^(Light|Extra|Double) (.+)$/i);if(L){x={light:.5,extra:1.5,double:2}[L[1].toLowerCase()];tk=L[2]}const n=R[tk.toLowerCase()];if(!n)return;const g=CPK[k].st.find(g=>CPS[g].o.includes(n));if(!g)return;b.pick[g]=CPS[g].one?[n]:[...(b.pick[g]||[]),n];if(x!==1)b.lvl[n]=x});return b}
function cpStrip(){return `<div class="cp-strip"><div class="cp-sh"><b>Build your own</b><small>pick everything, it adds itself up</small></div><div class="cp-ks">${Object.entries(CPK).map(([k,K])=>`<button type="button" class="cp-k" data-cpk="${k}"><span class="fd-ci" aria-hidden="true">${K.ic}</span><span>${K.n}</span></button>`).join("")}</div></div>`}
function cpView(){const b=fBuild,K=CPK[b.k],[kc,p,c,f]=cpTot(b);
  const chip=(g,n)=>{const on=(b.pick[g]||[]).includes(n),v=CPN[n],x=cpLv(b,n),LV=on&&cpLvls(g,n);return `<div class="cp-o${on?" on":""}${LV?" lv":""}"><button type="button" class="cp-ob" data-cpo="${g}|${esc(n)}" aria-pressed="${on}"><span>${esc(n.replace(/^3 /,""))}</span><small>${Math.round(v[0]*(on?x:1))} cal${on&&x!==1?` · ${cpLvW(g,n,x).trim().toLowerCase()}`:""}</small></button>${LV?`<div class="cp-lv" role="group" aria-label="How much ${esc(n)}">${LV.map(([m,l])=>`<button type="button" data-cplv="${esc(n)}|${m}" aria-pressed="${m===x}">${l}</button>`).join("")}</div>`:""}</div>`};
  return `<div class="fd-chh"><button type="button" class="fd-back" data-cpx aria-label="Back to Chipotle menu">‹</button><b>${b.edit?"Edit your "+esc(K.n.toLowerCase()):"Build a "+esc(K.n)}</b><small>${b.edit?"changes replace what you logged":"Chipotle"}</small></div>
  <div class="cp-kt">${Object.entries(CPK).map(([k,X])=>`<button type="button" class="${k===b.k?"on":""}" data-cpk="${k}">${X.ic} ${X.n}</button>`).join("")}</div>
  <div class="cp-body">${K.base.length?`<p class="cp-inc">Comes with: ${K.base.map(esc).join(" + ")}</p>`:""}${K.st.map(g=>{const S=CPS[g];return `<section class="cp-g"><h4>${S.t}<small>${S.one?"pick one":"pick any"}</small></h4><div class="cp-os">${S.o.map(n=>chip(g,n)).join("")}</div></section>`}).join("")}</div>
  <div class="cp-tot"><div><b>${Math.round(kc)} cal</b><small><i style="color:#a688f2">${Math.round(p)}g P</i> · <i style="color:#f27fb2">${Math.round(c)}g C</i> · <i style="color:#f2c14e">${Math.round(f)}g F</i></small></div><button type="button" class="cp-log" data-cplog>${b.edit?"Save changes":"Log "+esc(K.n.toLowerCase())}</button></div>`}
document.addEventListener("click",e=>{const t=e.target.closest&&e.target.closest("[data-cpk],[data-cpo],[data-cplv],[data-cpx],[data-cplog]");if(!t)return;e.preventDefault();e.stopPropagation();const d=t.dataset,o=$("#fdOut"),y=o?o.scrollTop:0;let top=false;
  if(d.cpk){fBuild=fBuild?Object.assign(fBuild,{k:d.cpk,pick:Object.assign({},fBuild.pick,{shell:d.cpk==="tacos"&&!(fBuild.pick.shell||[]).length?["3 crispy corn tortillas"]:fBuild.pick.shell})}):cpNew(d.cpk);top=!t.closest(".cp-kt")}
  else if(d.cpo){const [g,n]=d.cpo.split("|"),S=CPS[g],A=fBuild.pick[g]||[];fBuild.pick[g]=A.includes(n)?(g==="shell"?A:A.filter(x=>x!==n)):(S.one?[n]:[...A,n]);if(!fBuild.pick[g].includes(n)&&fBuild.lvl)delete fBuild.lvl[n]}
  else if(d.cplv){const [n,m]=d.cplv.split("|");(fBuild.lvl=fBuild.lvl||{})[n]=+m}
  else if(d.cpx!=null){if(fBuild&&fBuild.edit)fChain=null;fBuild=null;top=true}
  else if(d.cplog!=null){const b=fBuild,[kc,p,c,f]=cpTot(b),nm=cpName(b),K=CPK[b.k];const food={id:"ff:Chipotle:"+nm,brand:"Chipotle",name:nm,kcal:Math.round(kc),p:Math.round(p),c:Math.round(c),f:Math.round(f),ps:1,sv:1,svl:"1 "+K.n.toLowerCase(),src:"ff",key:ffNorm("chipotle "+nm)},cpS={k:b.k,pick:JSON.parse(JSON.stringify(b.pick)),lvl:Object.assign({},b.lvl||{})};const ue=b.usEdit&&usFind(b.usEdit)[1];if(ue){Object.assign(ue,{name:("Chipotle "+nm).slice(0,120),kcal:food.kcal,protein:food.p,carbs:food.c,fat:food.f,cp:cpS});fBuild=null;fChain=null;fq="";toast("Your usual is updated");render();save();return}
    const em=b.edit&&data.meals.find(x=>x.id===b.edit);if(em){Object.assign(em,{name:("Chipotle "+nm).slice(0,90),kcal:food.kcal,protein:food.p,carbs:food.c,fat:food.f,cp:cpS});fBuild=null;fChain=null;fq="";toast("Your "+K.n.toLowerCase()+" is updated");render();save();return}foodLog(food,1,"sv",fType);data.meals[data.meals.length-1].cp=cpS;fBuild=null;fq="";fOn=[];sfx&&sfx("blip");toast("Chipotle "+K.n.toLowerCase()+" logged");render();save();return}
  if(o){o.innerHTML=foodResults();o.scrollTop=top?0:y}},true);
document.addEventListener("click",e=>{const t=e.target.closest&&e.target.closest("[data-fcat],[data-fcatx],[data-fmv]");if(!t)return;e.preventDefault();e.stopPropagation();
  if(t.dataset.fmv){fMenuView=t.dataset.fmv;try{localStorage.setItem("aot-fmv",fMenuView)}catch(x){}}
  else if(t.dataset.fcat!=null)fCat={c:fChain,n:t.dataset.fcat};else fCat=null;
  const o=$("#fdOut");if(o){o.innerHTML=foodResults();o.scrollTop=0}},true);
const ffCat=f=>{const R=FFCAT[f.brand]||[["Menu"]],n=f.name.replace(/, (tall|grande|venti)$/i,"").toLowerCase();return (R.find(r=>!r[1]||r[1].test(n))||R[R.length-1])[0]};
FASTFOODS.forEach(f=>f.cat=ffCat(f));

/* restaurant tiles: each company's own site icon, loaded from the web (Google's favicon service, then DuckDuckGo's);
   offline or missing, the tile shows the first letter instead */
const FFDOM={"Arby's":"arbys.com","Burger King":"bk.com","Chick-fil-A":"chick-fil-a.com","Chipotle":"chipotle.com","Domino's":"dominos.com","Dunkin'":"dunkindonuts.com","Five Guys":"fiveguys.com","In-N-Out":"in-n-out.com","Jack in the Box":"jackinthebox.com","KFC":"kfc.com","McDonald's":"mcdonalds.com","Panda Express":"pandaexpress.com","Pizza Hut":"pizzahut.com","Popeyes":"popeyes.com","Sonic":"sonicdrivein.com","Starbucks":"starbucks.com","Subway":"subway.com","Taco Bell":"tacobell.com","Wendy's":"wendys.com"}
const ffLogo=c=>{const d=FFDOM[c],h=[...c].reduce((a,x)=>a+x.charCodeAt(0),0),col=UPAL[h%UPAL.length];return `<span class="fd-lg" style="--cc:${col}"><i>${esc(c.replace(/[^A-Za-z0-9]/g,"").charAt(0))}</i>${d?`<img src="https://www.google.com/s2/favicons?domain=${d}&sz=128" alt="" loading="lazy" decoding="async" data-d="${d}" onerror="ffLogoErr(this)" onload="ffLogoOk(this)">`:""}</span>`};
function ffLogoErr(im){if(!im.dataset.alt){im.dataset.alt=1;im.src="https://icons.duckduckgo.com/ip3/"+im.dataset.d+".ico";return}im.remove()}
function ffLogoOk(im){if(im.naturalWidth&&im.naturalWidth<=16&&!im.dataset.alt){ffLogoErr(im);return}im.parentNode&&im.parentNode.classList.add("has-img")};
function foodRow(f,mine){const i=fList.push(f)-1;return `<div class="fd-r" data-fpick="${i}" role="button" tabindex="0">${fPic(f)}<div class="fd-rm"><b>${esc(f.name)}${f.kind==="recipe"?`<em>Recipe</em>`:""}</b><small>${f.brand?esc(f.brand)+" · ":""}${foodSub(f)}</small></div>${mine&&f.kind==="recipe"?`<button class="fd-ic" data-fedit="${i}" aria-label="Edit recipe ${esc(f.name)}" title="Edit"><svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 20h9M16.5 3.5a2.1 2.1 0 013 3L7 19l-4 1 1-4z"/></svg></button>`:""}${mine?`<button class="fd-ic${fDelArm===f.id?" arm":""}" data-fdel="${i}" aria-label="Remove ${esc(f.name)} from your foods">${fDelArm===f.id?"Sure?":"×"}</button>`:""}${!fForm&&czIs(f)?`<button type="button" class="fd-czb" data-fczq="${i}" aria-label="Customize ${esc(f.name)}">Customize</button>`:""}${fForm?"":`<button class="fd-add" data-fquick="${i}" aria-label="Log ${esc(f.name)}" title="Log one serving"><svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg></button>`}</div>`}
/* drink customizing: milk, syrups, cold foam, toppings, shots */
/* add-on numbers: Starbucks published values via public calculators; milk deltas vs 2% for a grande (12 oz milk) */
const CZ_MILK=[["2%","2% milk",0,0,0,0],["whole","Whole milk",40,0,0,7],["nonfat","Nonfat milk",-60,1,0,-5],["oat","Oat milk",20,-9,6,5],["almond","Almond milk",-130,-10,-15,-1],["coconut","Coconut milk",-50,-11,-4,3],["soy","Soy milk",-10,-2,0,1],["breve","Half & half",200,-4,-6,21]];
const CZ_SYR=[["vanilla","Vanilla",20,0,5,0],["caramel","Caramel",20,0,5,0],["classic","Classic",20,0,5,0],["brownsugar","Brown sugar",10,0,3,0],["hazelnut","Hazelnut",20,0,5,0],["toffee","Toffee nut",20,0,5,0],["peppermint","Peppermint",20,0,5,0],["cinnamon","Cinnamon dolce",20,0,5,0],["raspberry","Raspberry",20,0,5,0],["sfvanilla","Sugar-free vanilla",0,0,0,0],["honey","Honey blend",30,0,8,0],["mocha","Mocha sauce",25,0,5,.5],["whitemocha","White mocha",60,1,11,1.5],["pumpkin","Pumpkin spice sauce",30,0,7,0],["darkcaramel","Dark caramel sauce",50,0,10,1],["matcha","Matcha scoops",5,0,1,0,"base"],["chai","Chai",20,0,5,0,"base"],["pkt_sugar","Sugar packet",15,0,4,0,"pkt"],["pkt_raw","Raw sugar packet",20,0,5,0,"pkt"],["pkt_honey","Honey packet",20,0,6,0,"pkt"],["pkt_splenda","Splenda packet",0,0,0,0,"pkt"],["pkt_stevia","Stevia packet",0,0,0,0,"pkt"]];
const CZ_FOAM=[["vsc","Vanilla sweet cream",110,1,11,7],["scc","Salted caramel cream",120,1,13,7],["choc","Chocolate cream",120,1,13,7],["pumpkin","Pumpkin cream",200,3,21,12],["coconut","Coconut cream",180,2,18,12],["plain","Plain (nonfat) foam",35,3,5,0]];
const CZ_TOP=[["lwhip","Light whip",40,0,1,4],["whip","Whipped cream",80,0,2,8],["xwhip","Extra whip",130,1,3,13],["cdrz","Caramel drizzle",15,0,3,.5],["mdrz","Mocha drizzle",15,0,3,.5]];
const czIs=f=>String(f.id||"").startsWith("ff:")&&/^(Starbucks|Dunkin')$/.test(f.brand||"")&&/latte|coffee|macchiato|mocha|cappuccino|chai|matcha|cold brew|americano|frappuccino|tea|chocolate|espresso|refresher|lemonade|misto|flat white|coolatta|drink/i.test(f.name);
const czMilk=f=>/latte|macchiato|mocha|cappuccino|chocolate|misto|flat white|chai|frappuccino|crème/i.test(f.name);
const czIced=f=>/iced|frapp|cold|refresher|drink|lemonade|frozen|coolatta/i.test(f.name);
const czSize=f=>/venti/i.test(f.svl||"")?(czIced(f)?1.1:1.33):/tall/i.test(f.svl||"")?.75:1;
const czFoamK=f=>/venti/i.test(f.svl||"")?1.3:/tall/i.test(f.svl||"")?.7:1;
/* what a Starbucks drink already comes with (pumps / scoops per size), so the steppers start there and only changes count */
function czDef(f){if(f.brand!=="Starbucks")return {};const z=(f.svl||"").toLowerCase(),i=["tall","grande","venti"].indexOf(z);if(i<0)return {};const ic=czIced(f),std=[3,4,ic?6:5][i],sh=[3,4,6][i],n=f.name.toLowerCase();
  if(/frappuccino/.test(n))return {};if(/matcha/.test(n))return {matcha:[2,3,4][i],classic:[2,3,4][i]};if(/chai/.test(n))return {chai:std};
  if(/peppermint mocha/.test(n))return {mocha:std,peppermint:std};if(/white chocolate mocha/.test(n))return {whitemocha:std};if(/mocha/.test(n)&&!/shaken/.test(n))return {mocha:std};
  if(/caramel macchiato/.test(n))return {vanilla:[2,3,4][i]};if(/vanilla latte|london fog/.test(n))return {vanilla:std};if(/pumpkin spice/.test(n))return {pumpkin:std};
  if(/brown sugar/.test(n))return {brownsugar:sh};if(/iced shaken espresso|iced coffee, sweetened/.test(n))return {classic:sh};return {}}
const czNew=f=>{const d=czDef(f);return {milk:"2%",sy:Object.assign({},d),def:d,foam:"",top:{},shots:0,roast:"",ice:""}};
const czKey=f=>f.name.replace(/, (tall|grande|venti)$/i,"").replace(/^iced /i,"").replace(/,? hot\b/i,"").trim().toLowerCase();
const czSibs=f=>/^(tall|grande|venti)$/i.test(f.svl||"")?FASTFOODS.filter(x=>x.brand===f.brand&&/^(tall|grande|venti)$/i.test(x.svl||"")&&czKey(x)===czKey(f)):[];
const czEsp=f=>/latte|macchiato|mocha|cappuccino|americano|flat white|espresso|dirty chai/i.test(f.name)&&!/matcha|frappuccino|^chai|london fog|pumpkin cream/i.test(f.name);
const CZ_ROAST=[["","Signature"],["blonde","Blonde"],["decaf","Decaf"],["half","½ decaf"]],CZ_ICE=[["light","Light ice"],["","Regular ice"],["extra","Extra ice"],["none","No ice"]];
function czGo(nf){if(!fSel||!nf)return;const cz=fSel.cz||(fSel.cz=czNew(fSel.f)),od=cz.def||{},nd=czDef(nf);new Set([...Object.keys(od),...Object.keys(nd)]).forEach(k=>{cz.sy[k]=Math.max(0,(+cz.sy[k]||0)-(od[k]||0)+(nd[k]||0))});cz.def=nd;fSel.f=nf;fSel.u="sv";fdOut();czSheet()}
function czCalc(f,cz){const o={kcal:0,p:0,c:0,f:0};if(!cz)return o;const add=(r,k)=>{o.kcal+=r[2]*k;o.p+=r[3]*k;o.c+=r[4]*k;o.f+=r[5]*k};
  if(czMilk(f)){const m=CZ_MILK.find(x=>x[0]===cz.milk);if(m)add(m,czSize(f))}CZ_SYR.forEach(r=>{const n=(+cz.sy[r[0]]||0)-((cz.def||{})[r[0]]||0);if(n)add(r,n)});const fo=CZ_FOAM.find(x=>x[0]===cz.foam);if(fo)add(fo,czFoamK(f));CZ_TOP.forEach(r=>{if(cz.top[r[0]])add(r,1)});if(cz.shots)add(["","",5,0,1,0],cz.shots);return o}
function czTxt(f,cz){if(!cz)return "";const a=[];if(czMilk(f)&&cz.milk!=="2%"){const m=CZ_MILK.find(x=>x[0]===cz.milk);if(m)a.push(m[1].toLowerCase())}CZ_SYR.forEach(r=>{const n=+cz.sy[r[0]]||0,d=(cz.def||{})[r[0]]||0;if(n!==d)a.push(n?n+" "+r[1].toLowerCase().replace(/ scoops$/," scoops"):"no "+r[1].toLowerCase().replace(/ scoops$/,""))});if(cz.roast){const r=CZ_ROAST.find(x=>x[0]===cz.roast);if(r)a.push(r[1].toLowerCase()+" espresso")}if(cz.ice){const r=CZ_ICE.find(x=>x[0]===cz.ice);if(r)a.push(r[1].toLowerCase())}const fo=CZ_FOAM.find(x=>x[0]===cz.foam);if(fo)a.push(fo[1].toLowerCase()+" cold foam");CZ_TOP.forEach(r=>{if(cz.top[r[0]])a.push(r[1].toLowerCase())});if(cz.shots)a.push("+"+cz.shots+" shot"+(cz.shots>1?"s":""));return a.join(", ")}
function czTop(f,cz){const S=czSibs(f);if(!S.length&&!czEsp(f)&&!czIced(f))return "";const ic=czIced(f),z=(f.svl||"").toLowerCase(),same=S.filter(x=>czIced(x)===ic),oth=S.filter(x=>czIced(x)!==ic),pickZ=(L,zz)=>L.find(x=>x.svl.toLowerCase()===zz)||L.find(x=>/grande/i.test(x.svl))||L[0];
  return `${S.length?`<div class="cz-h">Size</div><div class="cz-chips cz-size">${["tall","grande","venti"].map(zz=>{const x=same.find(y=>y.svl.toLowerCase()===zz);return x?`<button type="button" data-czsz="${zz}" aria-pressed="${zz===z}"><b>${zz[0].toUpperCase()+zz.slice(1)}</b><em class="cz-k">${{tall:"12",grande:"16",venti:ic?"24":"20"}[zz]} oz · ${n0(x.kcal)} kcal</em></button>`:""}).join("")}</div>`:""}
  ${oth.length?`<div class="cz-h">Temperature</div><div class="cz-chips cz-temp"><button type="button" data-cztemp="hot" aria-pressed="${!ic}">♨️ Hot<em class="cz-k">${n0((ic?pickZ(oth,z):f).kcal)} kcal</em></button><button type="button" data-cztemp="iced" aria-pressed="${ic}">🧊 Iced<em class="cz-k">${n0((ic?f:pickZ(oth,z)).kcal)} kcal</em></button></div>`:""}
  ${czEsp(f)?`<div class="cz-h">Espresso roast</div><div class="cz-chips">${CZ_ROAST.map(r=>`<button type="button" data-czroast="${r[0]}" aria-pressed="${(cz.roast||"")===r[0]}">${r[1]}</button>`).join("")}</div>`:""}
  ${ic&&!/frappuccino/i.test(f.name)?`<div class="cz-h">Ice</div><div class="cz-chips">${CZ_ICE.map(r=>`<button type="button" data-czice="${r[0]}" aria-pressed="${(cz.ice||"")===r[0]}">${r[1]}</button>`).join("")}</div>`:""}`}
function czHTML(f){const cz=fSel.cz||(fSel.cz=czNew(f)),sum=czTxt(f,cz);return `<div class="cz"><button type="button" class="cz-tog" data-czopen><span>Customize</span><small>${sum?esc(sum):"size, hot or iced, milk, sweetness, foam, toppings"}</small><i>›</i></button></div>`}
function czSheet(){let o=document.getElementById("czSheet");if(!fSel||!fSel.czWin){if(o){o.classList.add("out");setTimeout(()=>o.remove(),180)}return}const f=fSel.f,cz=fSel.cz||(fSel.cz=czNew(f)),kc=(v,sg,per)=>`<em class="cz-k">${sg&&v>0?"+":v<0?"−":""}${Math.abs(Math.round(v))} kcal${per?"/"+per:""}</em>`,tot=foodCalcZ(f,fSel.q,fSel.u,cz),base=foodCalc(f,fSel.q,fSel.u),add=Math.round(tot.kcal-base.kcal);
  const fresh=!o;if(!o){o=document.createElement("div");o.id="czSheet";o.className="wp-sheet";document.body.appendChild(o)}const st=o.querySelector(".cz-scroll"),sc=st?st.scrollTop:0;
  o.innerHTML=`<div class="wp-box panel bsh czw" role="dialog" aria-label="Customize drink"><div class="wp-h"><b>Customize</b><button type="button" class="x wp-x" data-czdone aria-label="Close">×</button></div><div class="czw-name">${esc((f.brand?f.brand+" · ":"")+f.name)}</div>
    <div class="cz-scroll"><div class="cz-body">
    ${czTop(f,cz)}${czMilk(f)?`<div class="cz-h">Milk <span>· drink total with each milk</span></div><div class="cz-chips">${CZ_MILK.map(m=>`<button type="button" data-czmilk="${m[0]}" aria-pressed="${cz.milk===m[0]}">${m[1]}<em class="cz-k">${n0(foodCalcZ(f,fSel.q,fSel.u,Object.assign({},cz,{milk:m[0]})).kcal)} kcal</em></button>`).join("")}</div>`:""}
    <div class="cz-h">Syrups &amp; sauces <span>· number of pumps${Object.keys(cz.def||{}).length?", starting from what it comes with":""}</span></div><div class="cz-sy">${CZ_SYR.filter(r=>r[6]!=="pkt"&&(r[6]!=="base"||(cz.def||{})[r[0]]!=null)).sort((a,b)=>((cz.def||{})[b[0]]!=null)-((cz.def||{})[a[0]]!=null)).map(r=>{const n=+cz.sy[r[0]]||0;const dd=(cz.def||{})[r[0]];return `<div class="cz-st${n?" on":""}${dd!=null?" cz-def":""}"><span>${r[1]}${dd!=null?`<i class="cz-dft">comes with ${dd}</i>`:""}${kc(r[2],1,r[0]==="matcha"?"scoop":"pump")}</span><button type="button" data-czsy="${r[0]}|-1" aria-label="One less ${r[1]}"${n?"":" disabled"}>−</button><b>${n}</b><button type="button" data-czsy="${r[0]}|1" aria-label="One more ${r[1]}">+</button></div>`}).join("")}</div>
    <div class="cz-h">Sweeteners <span>· packets</span></div><div class="cz-sy">${CZ_SYR.filter(r=>r[6]==="pkt").map(r=>{const n=+cz.sy[r[0]]||0;return `<div class="cz-st${n?" on":""}"><span>${r[1].replace(/ packet$/,"")}${kc(r[2],1,"packet")}</span><button type="button" data-czsy="${r[0]}|-1" aria-label="One less ${r[1]}"${n?"":" disabled"}>−</button><b>${n}</b><button type="button" data-czsy="${r[0]}|1" aria-label="One more ${r[1]}">+</button></div>`}).join("")}</div>
    <div class="cz-h">Cold foam</div><div class="cz-chips"><button type="button" data-czfoam="" aria-pressed="${!cz.foam}">None</button>${CZ_FOAM.map(r=>`<button type="button" data-czfoam="${r[0]}" aria-pressed="${cz.foam===r[0]}">${r[1]}${kc(r[2]*czFoamK(f),1)}</button>`).join("")}</div>
    <div class="cz-h">Toppings &amp; extras</div><div class="cz-chips">${CZ_TOP.map(r=>`<button type="button" data-cztop="${r[0]}" aria-pressed="${!!cz.top[r[0]]}">${r[1]}${kc(r[2],1)}</button>`).join("")}<span class="cz-st on2"><span>Extra shots${kc(5,1,"shot")}</span><button type="button" data-czshot="-1" aria-label="One less shot"${cz.shots?"":" disabled"}>−</button><b>${cz.shots}</b><button type="button" data-czshot="1" aria-label="One more shot">+</button></span></div></div></div>
    <div class="czw-foot"><div class="czw-tot"><b>${n0(tot.kcal)} kcal</b><small>${add?`${add>0?"+":"−"}${Math.abs(add)} from your changes · `:""}${fr1(tot.p)}g protein · ${fr1(tot.c)}g carbs · ${fr1(tot.f)}g fat</small></div>${czTxt(f,cz)?`<button type="button" class="btn ghost" data-czreset>Reset</button>`:""}<button type="button" class="btn" data-czdone>Done</button></div></div>`;
  const ns=o.querySelector(".cz-scroll");if(ns&&!fresh)ns.scrollTop=sc}
document.addEventListener("click",e=>{const b=e.target.closest&&e.target.closest("[data-fczq]");if(!b)return;e.preventDefault();e.stopPropagation();const f=fList[+b.dataset.fczq];if(!f)return;foodPick(f);if(fSel){fSel.cz=fSel.cz||czNew(f);fSel.czWin=true;czSheet()}},true);
function czRefresh(){czSheet();const m=$("#fdMac");if(m&&fSel)m.innerHTML=foodMac(foodCalcZ(fSel.f,fSel.q,fSel.u,fSel.cz));const t=document.querySelector(".cz-tog small");if(t&&fSel){const x=czTxt(fSel.f,fSel.cz);t.textContent=x||"size, hot or iced, milk, sweetness, foam, toppings"}}
window.addEventListener("click",e=>{const t=e.target.closest&&e.target.closest("[data-czopen],[data-czdone],[data-czreset],[data-czmilk],[data-czsy],[data-czfoam],[data-cztop],[data-czshot],[data-czsz],[data-cztemp],[data-czroast],[data-czice],#czSheet");if(!t||!fSel)return;if(t.id==="czSheet"){e.stopPropagation();if(e.target.id==="czSheet"){fSel.czWin=false;czSheet()}return}e.preventDefault();e.stopPropagation();const d=t.dataset,cz=fSel.cz||(fSel.cz=czNew(fSel.f));
  if(d.czopen!=null){fSel.czWin=true;czSheet();return}if(d.czdone!=null){fSel.czWin=false;czSheet();return}if(d.czsz||d.cztemp){const f=fSel.f,S=czSibs(f),ic=d.cztemp?d.cztemp==="iced":czIced(f),z=d.czsz||(f.svl||"").toLowerCase(),L=S.filter(x=>czIced(x)===ic);czGo(L.find(x=>x.svl.toLowerCase()===z)||L.find(x=>/grande/i.test(x.svl))||L[0]);return}if(d.czroast!=null)cz.roast=d.czroast;else if(d.czice!=null)cz.ice=d.czice;else if(d.czreset!=null)fSel.cz=czNew(fSel.f);else if(d.czmilk)cz.milk=d.czmilk;else if(d.czsy){const [k,v]=d.czsy.split("|");cz.sy[k]=Math.max(0,Math.min(12,(+cz.sy[k]||0)+(+v)))}else if(d.czfoam!=null)cz.foam=d.czfoam;else if(d.cztop){const on=!cz.top[d.cztop];if(/whip/.test(d.cztop))["lwhip","whip","xwhip"].forEach(k=>cz.top[k]=false);cz.top[d.cztop]=on}else if(d.czshot)cz.shots=Math.max(0,Math.min(6,cz.shots+(+d.czshot)));czRefresh()},true);

const foodCalcZ=(f,q,u,cz)=>{const m=foodCalc(f,q,u),a=czCalc(f,cz),n=f.ps?fNum(q):1;return Object.assign({},m,{kcal:m.kcal+a.kcal*n,p:m.p+a.p*n,c:m.c+a.c*n,f:m.f+a.f*n})};
function foodMac(m){return [["kcal",n0(m.kcal)],["Protein",fr1(m.p)+"g"],["Carbs",fr1(m.c)+"g"],["Fat",fr1(m.f)+"g"]].map(([l,v])=>`<div><b>${v}</b><small>${l}</small></div>`).join("")}
function foodSelCard(){const f=fSel.f,q=fSel.q,u=fSel.u;const units=f.ps?[["sv",f.svl||"serving"]]:[...(f.sv?[["sv",(f.svl||"serving")]]:[]),["g","grams"],["oz","ounces"]];
  return `<div class="fd-sel"><div class="fd-selh"><div><b>${esc(f.name)}</b>${f.brand?`<small>${esc(f.brand)}</small>`:""}</div><button class="x" data-fback aria-label="Back to results">×</button></div>
    <div class="fd-amt${fForm?" two":""}"><label>Amount<input id="fdQty" inputmode="decimal" autocomplete="off" value="${q}"></label><label>Unit<select id="fdUnit">${units.map(([v,l])=>`<option value="${v}"${v===u?" selected":""}>${esc(l)}</option>`).join("")}</select></label>${fForm?"":`<label>Meal<select id="fdType">${MEALT.map(t=>`<option${t===(fType||mealNow())?" selected":""}>${t}</option>`).join("")}</select></label>`}</div>
    ${!fForm&&czIs(f)?czHTML(f):""}<div class="fd-mac" id="fdMac">${foodMac(foodCalcZ(f,q,u,fSel.cz))}</div>${fForm?`<button class="btn mag" data-flog>Add to recipe</button>`:`<div class="fd-acts2"><button type="button" class="btn ghost" data-ussavefd>☆ Save to Usuals</button><button class="btn mag" data-flog>Log it</button></div>`}</div>`}
/* searching: a back bar on top returns to your usuals and the restaurants (Starbucks, McDonald's…) */
function foodResults(){const r=foodResults0();if(!fSel&&!fChain&&fq.trim())return `<div class="fd-chh"><button type="button" class="fd-back" data-fsrchx aria-label="Back to restaurants">‹</button><b>Results for “${esc(fq.trim())}”</b><small>back to restaurants</small></div>`+r;return r}
function foodResults0(){fList=[];if(fSel)return foodSelCard();if(fChain){const nq=ffNorm(fq),nw=nq.split(" ").filter(Boolean),L=FASTFOODS.filter(f=>f.brand===fChain&&nw.every(w=>f.key.includes(w)));return L.length?ffMenuView(L):`<div class="fd-chh"><button type="button" class="fd-back" data-fchainx aria-label="Back to all foods">‹</button><b>${esc(fChain)}</b><small>0 items</small></div>`+`<p class="note fd-empty">Nothing on the ${esc(fChain)} menu matches. Create it yourself below.</p>`}
  const q=fq.trim().toLowerCase(),mine=myFoods(),has=f=>(f.name+" "+(f.brand||"")).toLowerCase().includes(q),ids={};
  const UI=[];US().groups.forEach((g,gi)=>(g.items||[]).forEach(x=>UI.push([g,gi,x])));const usRow=([g,gi,x])=>`<div class="fd-r" data-fus="${x.id}" role="button" tabindex="0">${fPic(x)}<div class="fd-rm"><b>${esc(x.name)}</b><small><i class="fd-usg" style="--cc:${g.c||UPAL[gi%UPAL.length]}"></i>${esc(g.n)} · ${n0(x.kcal)} kcal${x.protein?" · "+n0(x.protein)+"g protein":""}</small></div></div>`,uHas=([g,,x])=>(x.name+" "+g.n).toLowerCase().includes(q),uM=q?UI.filter(uHas).slice(0,8):UI.slice(0,40),uH=uM.length?`<div class="fd-h">Your Usuals</div><div class="fd-list">${uM.map(usRow).join("")}</div>`:"";
  if(!q){const ch=`<div class="fd-h">Fast food</div><div class="fd-chains fd-tiles">${FFCHAINS.map(c=>`<button type="button" class="fd-chain fd-ct" data-fchain="${esc(c)}" aria-label="${esc(c)} menu">${ffLogo(c)}<span class="fd-cn">${esc(c)}</span></button>`).join("")}</div>`;return uH+(mine.length?`<div class="fd-h">Your foods and recipes</div><div class="fd-list">${mine.slice(0,40).map(f=>foodRow(f,true)).join("")}</div>`:`<p class="note fd-empty">Search for a food, scan a barcode, or create your own. Everything you log is kept here so you never type it twice.</p>`)+ch}
  const a=mine.filter(has).slice(0,8);a.forEach(f=>ids[f.id]=1);const nq=ffNorm(q),nw=nq.split(" ").filter(Boolean),ffm=nw.length?FASTFOODS.filter(f=>!ids[f.id]&&nw.every(w=>f.key.includes(w))).slice(0,40):[];const words=q.split(/\s+/),b=BASEFOODS.filter(f=>!ids[f.id]&&words.every(w=>f.name.toLowerCase().includes(w))).slice(0,8),c=fOn.filter(f=>!ids[f.id]).slice(0,20);
  return uH+(a.length?`<div class="fd-h">Your foods</div><div class="fd-list">${a.map(f=>foodRow(f,true)).join("")}</div>`:"")+(ffm.length?`<div class="fd-h">Fast food</div><div class="fd-list">${ffm.map(f=>foodRow(f)).join("")}</div>`:"")+(b.length?`<div class="fd-h">Common foods</div><div class="fd-list">${b.map(f=>foodRow(f)).join("")}</div>`:"")
    +`<div class="fd-h">Products${fBusy?`<i class="fd-spin" aria-label="Searching"></i>`:""}</div>`+(c.length?`<div class="fd-list">${c.map(f=>foodRow(f)).join("")}</div>`:`<p class="note fd-empty">${fBusy?"Searching the food database…":fErr||(q.length<3?"Type at least 3 letters to search packaged products.":"No products found. You can create it yourself below.")}</p>`)}
/* new food: a Nutrition tab and an Ingredients tab. Ingredients are just lines you type (amount, calories, name); their calories add up into the food */
/* ingredient search: your foods, common foods, restaurant menus, and the Open Food Facts database (brands) */
let ingQ="",ingOn=[],ingBusy=false,ingErr="",ingTok=0,ingT=0,ingL=[];
function ingFind(q){const nq=ffNorm(q),W=nq.split(" ").filter(Boolean);if(!W.length)return [];const hit=f=>W.every(w=>ffNorm((f.brand||"")+" "+f.name).includes(w)),seen={},out=[];
  [...myFoods().filter(f=>f.kind!=="recipe"),...BASEFOODS,...ingOn,...FASTFOODS.filter(f=>!/^(tall|venti)$/i.test(f.svl||""))].forEach(f=>{if(!f||f.kcal==null||seen[f.id]||!hit(f))return;seen[f.id]=1;out.push(f)});return out.slice(0,30)}
function ingResHTML(){if(!ingQ.trim())return "";ingL=ingFind(ingQ);const st=ingBusy?`<p class="note ing-st">Searching the food database…</p>`:ingErr?`<p class="note ing-st">${esc(ingErr)}</p>`:"";
  return `<div class="ing-res">${ingL.map((f,i)=>`<button type="button" class="fd-r ing-pick" data-ingpick="${i}">${fPic(f)}<div class="fd-rm"><b>${esc(f.name)}</b><small>${f.brand?esc(f.brand)+" · ":""}${foodSub(f)}</small></div><span class="ing-plus">＋</span></button>`).join("")||(ingBusy?"":`<p class="note ing-st">Nothing found. Type it in yourself below.</p>`)}${st}</div>`}
const ingResOut=()=>{const r=$("#ingRes");if(r)r.innerHTML=ingResHTML()};
document.addEventListener("input",e=>{if(e.target.id!=="ingQ")return;ingQ=e.target.value;clearTimeout(ingT);const q=ingQ.trim(),tok=++ingTok;ingOn=[];ingErr="";ingBusy=q.length>=3;ingResOut();if(!ingBusy)return;
  ingT=setTimeout(async()=>{try{const r=await offSearch(q);if(tok!==ingTok)return;ingOn=r}catch(_){if(tok!==ingTok)return;ingErr=navigator.onLine===false?"You're offline. Your own and common foods still show.":"Couldn't reach the food database right now."}ingBusy=false;ingResOut()},600)});
document.addEventListener("click",e=>{const b=e.target.closest&&e.target.closest("[data-ingpick]");if(!b||!fForm)return;e.preventDefault();e.stopPropagation();const f=ingL[+b.dataset.ingpick];if(!f)return;const [q,u]=foodDef(f),m=foodCalc(f,q,u);
  const row={u:u==="g"?"100 g":(f.svl||"1 serving"),k:String(Math.round(m.kcal)),n:((f.brand&&!String(f.name).toLowerCase().includes(f.brand.toLowerCase())?f.brand+" ":"")+f.name).slice(0,40)};
  fForm.ing=(fForm.ing||[]).filter(x=>(x.n||"").trim()||fNum(x.k)||(x.u||"").trim());fForm.ing.push(row);fForm.kcal=String(ingSum(fForm));ingQ="";ingOn=[];ingBusy=false;ingErr="";ingRefresh();toast(row.n+" added");const r=document.querySelectorAll(".ing-r");const l=r[r.length-1];l&&l.querySelector("input").focus()},true);
const ingSum=F=>(F.ing||[]).reduce((a,x)=>a+(fNum(x.k)||0),0);
function ingTab(F){const I=F.ing||(F.ing=[{u:"",k:"",n:""}]),t=ingSum(F);
  return `<div class="ing"><label class="us-q ing-q"><svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/></svg><input id="ingQ" type="search" enterkeyhint="search" autocomplete="off" placeholder="Find an ingredient, e.g. McCormick black pepper" value="${esc(ingQ)}" aria-label="Search the food database for an ingredient"></label><div id="ingRes">${ingResHTML()}</div><div class="ing-h"><span>Amount</span><span>Calories</span><span>Ingredient</span><span></span></div>${I.map((x,i)=>`<div class="ing-r"><input data-fing="${i}|u" maxlength="20" autocomplete="off" placeholder="1 tsp or NA" value="${esc(x.u||"")}" aria-label="Amount, or NA"><input data-fing="${i}|k" inputmode="decimal" maxlength="6" autocomplete="off" placeholder="0" value="${esc(x.k||"")}" aria-label="Calories"><input data-fing="${i}|n" maxlength="40" autocomplete="off" placeholder="Salt" value="${esc(x.n||"")}" aria-label="Ingredient name"><button type="button" class="fd-ic" data-fingx="${i}" aria-label="Remove this ingredient">×</button></div>`).join("")}
    <button type="button" class="ing-add" data-fingadd>＋ Add ingredient</button><div class="ing-t"><span>Ingredients add up to</span><b id="ingTot">${n0(t)} cal</b></div><p class="note ing-n">This total goes into Calories on the Nutrition tab. You can still change Calories yourself.</p></div>`}
function foodFormHTML(){const F=fForm;if(F.kind==="food"){const tb=F.tab||"info",nI=(F.ing||[]).filter(x=>(x.n||"").trim()||fNum(x.k)).length;return `<div class="fd-form"><div class="seg2 ing-tabs" role="tablist"><button type="button" data-ftab="info" aria-pressed="${tb==="info"}">Nutrition</button><button type="button" data-ftab="ing" aria-pressed="${tb==="ing"}">Ingredients <small id="ingN">${nI||""}</small></button></div>${tb==="ing"?ingTab(F)+`<div class="fd-btns"><button class="btn mag" data-fsave="log">Save and log</button><button class="btn" data-fsave="1">Save</button><button class="btn ghost" data-fcancel>Cancel</button></div></div>`:foodInfoHTML(F)}`}
  return foodRecipeHTML(F)}
function foodInfoHTML(F){return `<label>Name<input id="ffName" maxlength="70" autocomplete="off" placeholder="Mom's lasagna" value="${esc(F.name||"")}"></label><label>Serving<input id="ffSvl" maxlength="30" autocomplete="off" placeholder="1 plate" value="${esc(F.svl||"")}"></label>
    <div class="fd-4"><label>Calories<input id="ffK" inputmode="decimal" autocomplete="off" placeholder="550" value="${F.kcal||""}"></label><label>Protein g<input id="ffP" inputmode="decimal" autocomplete="off" placeholder="40" value="${F.p||""}"></label><label>Carbs g<input id="ffC" inputmode="decimal" autocomplete="off" placeholder="45" value="${F.c||""}"></label><label>Fat g<input id="ffF" inputmode="decimal" autocomplete="off" placeholder="18" value="${F.f||""}"></label></div>
    ${F.code?`<p class="note" style="margin:0">Barcode ${esc(F.code)} will be recognised next time you scan it.</p>`:""}<div class="fd-btns"><button class="btn mag" data-fsave="log">Save and log</button><button class="btn" data-fsave="1">Save</button><button class="btn ghost" data-fcancel>Cancel</button></div></div>`}
function foodRecipeHTML(F){
  const tot=F.items.reduce((a,x)=>({kcal:a.kcal+x.kcal,p:a.p+x.p,c:a.c+x.c,f:a.f+x.f}),{kcal:0,p:0,c:0,f:0}),sv=Math.max(1,fNum(F.serves)||1),per={kcal:tot.kcal/sv,p:tot.p/sv,c:tot.c/sv,f:tot.f/sv};
  return `<div class="fd-form"><div class="fd-2"><label>Recipe name<input id="frName" maxlength="70" autocomplete="off" placeholder="Chicken rice bowl" value="${esc(F.name||"")}"></label><label>Makes (servings)<input id="frServes" inputmode="decimal" autocomplete="off" value="${F.serves||1}"></label></div>
    <div class="fd-h">Ingredients</div>${F.items.length?`<div class="fd-list">${F.items.map((x,i)=>`<div class="fd-r"><div class="fd-rm"><b>${esc(x.name)}</b><small>${esc(x.txt)} · ${n0(x.kcal)} kcal · ${fr1(x.p)}g protein</small></div><button class="fd-ic" data-fitem="${i}" aria-label="Remove ${esc(x.name)}">×</button></div>`).join("")}</div>`:`<p class="note fd-empty">Search below and add each ingredient.</p>`}
    <div class="fd-h">Per serving</div><div class="fd-mac">${foodMac(per)}</div><div class="fd-btns"><button class="btn mag" data-fsave="1">Save recipe</button><button class="btn ghost" data-fcancel>Cancel</button></div></div>`}
function foodPanel(){const rec=fForm&&fForm.kind==="recipe",man=fForm&&fForm.kind==="food";
  return `<div class="panel fd" id="fdPanel"><div class="ph"><span>${rec?(fForm.id?"Edit recipe":"New recipe"):man?"New food":"Add food"}</span><i>${fForm?"":"Search, scan or create"}</i></div>${fForm?foodFormHTML():""}
    ${man?"":`<div class="fd-bar"><input id="fdQ" type="search" enterkeyhint="search" autocomplete="off" placeholder="${rec?"Search an ingredient":"Search food or brand"}" value="${esc(fq)}" aria-label="Search foods"><button class="fd-scan" data-fscan aria-label="Scan a barcode" title="Scan a barcode"><svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" aria-hidden="true"><path d="M3 7V5a2 2 0 012-2h2M17 3h2a2 2 0 012 2v2M21 17v2a2 2 0 01-2 2h-2M7 21H5a2 2 0 01-2-2v-2M7 8v8M10.5 8v8M13.5 8v8M17 8v8"/></svg><span>Scan</span></button></div><div id="fdOut">${foodResults()}</div>`}
    ${fForm?"":`<div class="fd-btns fd-new"><button class="btn" data-fnew="food">Create a food</button><button class="btn" data-fnew="recipe">Create a recipe</button></div>`}</div>`}
const fdOut=()=>{const o=$("#fdOut");if(o)o.innerHTML=foodResults()};
function foodSearchKick(){clearTimeout(fTimer);const q=fq.trim(),tok=++fTok;fOn=[];fErr="";fBusy=q.length>=3;if(!fBusy)return;
  fTimer=setTimeout(async()=>{try{const r=await offSearch(q);if(tok!==fTok)return;fOn=r}catch(e){if(tok!==fTok)return;fErr=navigator.onLine===false?"You're offline. Your own foods and common foods still work.":"Couldn't reach the food database right now. Your own foods and common foods still work."}fBusy=false;if(!fSel)fdOut()},600)}
function foodPick(f){const [q,u]=foodDef(f);fSel={f,q,u};fdOut();const o=$("#fdOut");o&&o.scrollIntoView&&o.scrollIntoView({block:"nearest",behavior:"smooth"})}
document.addEventListener("input",e=>{const t=e.target;if(t.id==="fdQ"){fq=t.value;fSel=null;fOpen=true;const pp=$("#fdPop");if(pp)pp.hidden=false;const ck=document.querySelector(".flogp .wok");if(ck)ck.hidden=!(fq||fChain);foodSearchKick();fdOut()}
  else if(t.id==="fdQty"&&fSel){fSel.q=t.value;const m=$("#fdMac");if(m)m.innerHTML=foodMac(foodCalcZ(fSel.f,fSel.q,fSel.u,fSel.cz))}
  else if(fForm&&t.id==="frName")fForm.name=t.value;else if(fForm&&t.id==="frServes"){fForm.serves=t.value}
  else if(fForm&&/^ff(Name|Svl|K|P|C|F)$/.test(t.id))fForm[{ffName:"name",ffSvl:"svl",ffK:"kcal",ffP:"p",ffC:"c",ffF:"f"}[t.id]]=t.value});
document.addEventListener("change",e=>{const t=e.target;if(t.id==="fdUnit"&&fSel){const f=fSel.f,old=fSel.u;fSel.u=t.value;if(old!==t.value){const g=foodCalc(f,fSel.q,old).g||0;fSel.q=t.value==="sv"?fr1(g/(f.sv||100))||1:t.value==="oz"?fr1(g/28.35):Math.round(g);const i=$("#fdQty");if(i)i.value=fSel.q}const m=$("#fdMac");if(m)m.innerHTML=foodMac(foodCalcZ(f,fSel.q,fSel.u,fSel.cz))}
  else if(t.id==="fdType")fType=t.value;else if(t.id==="frServes"&&fForm){render()}});
document.addEventListener("keydown",e=>{if(e.key!=="Enter")return;const t=e.target;if(t.id==="fdQty"){e.preventDefault();const b=$("[data-flog]");b&&b.click()}else if(t.id==="scanCode"){e.preventDefault();const b=$("[data-scango]");b&&b.click()}else if(t.id==="fdQ"){e.preventDefault();t.blur()}else if(t.matches&&t.matches("[data-fpick],[data-fus]")){e.preventDefault();t.click()}});
document.addEventListener("click",e=>{const T=e.target;if(!T.closest)return;const b=T.closest("[data-fquick],[data-fdel],[data-fedit],[data-fpick],[data-fback],[data-flog],[data-fnew],[data-fcancel],[data-fsave],[data-fitem],[data-fscan],[data-fuslog],[data-fus]");if(!b)return;const ds=b.dataset;
  /* tap a usual = select it (highlight + a Log button); the Log button logs it — was: tapping logged straight away */
  if(ds.fus&&ds.fuslog==null){const on=!b.classList.contains("fd-sel");document.querySelectorAll(".fd-r.fd-sel").forEach(r=>{r.classList.remove("fd-sel");r.querySelectorAll(".fd-logbtn").forEach(x=>x.remove())});
    if(on){const ty=fType||mealNow();b.classList.add("fd-sel");b.insertAdjacentHTML("beforeend",`<button type="button" class="fd-logbtn" data-fuslog="${ds.fus}">Log to ${ty.toLowerCase()}</button>`)}return}
  if(ds.fuslog){const [,it]=usFind(ds.fuslog);if(!it)return;const ty=fType||mealNow();usLog(it,ty);fOpen=false;fq="";fOn=[];fChain=null;sfx("blip");toast(it.name.split(" · ")[0]+" logged to "+ty.toLowerCase());render();save();return}
  if(ds.fdel==null&&fDelArm){fDelArm=null}
  if(ds.fscan!=null){scanOpen();return}
  if(ds.fquick!=null){const f=fList[+ds.fquick];if(!f)return;const [q,u]=foodDef(f);foodLog(f,q,u,fType);fq="";fOn=[];toast(f.name+" logged");render();save();return}
  if(ds.fdel!=null){const f=fList[+ds.fdel];if(!f)return;if(fDelArm!==f.id){fDelArm=f.id;fdOut();return}fDelArm=null;data.foods=(data.foods||[]).filter(x=>x.id!==f.id);render();save();toast("Removed from your foods");return}
  if(ds.fedit!=null){const f=fList[+ds.fedit];if(!f)return;fForm={kind:"recipe",id:f.id,name:f.name,serves:f.serves||1,items:(f.items||[]).map(x=>Object.assign({},x))};fq="";fSel=null;render();return}
  if(ds.fpick!=null){const f=fList[+ds.fpick];if(f)foodPick(f);return}
  if(ds.fback!=null){fSel=null;fdOut();return}
  if(ds.flog!=null){if(!fSel)return;const f=fSel.f,q=fNum(fSel.q);if(!q){toast("Enter an amount");return}
    if(fForm&&fForm.kind==="recipe"){const m=foodCalc(f,q,fSel.u);fForm.items.push({name:f.name,txt:(m.txt||"1 × "+(f.svl||"serving")).replace(/ × $/," serving"),kcal:m.kcal,p:m.p,c:m.c,f:m.f});fSel=null;fq="";fOn=[];render();return}
    foodLog(f,q,fSel.u,fType||($("#fdType")||{}).value,czIs(f)?fSel.cz:null);fSel=null;fq="";fChain=null;fOn=[];toast(f.name+" logged");render();save();return}
  if(ds.fnew){fForm=ds.fnew==="recipe"?{kind:"recipe",name:"",serves:1,items:[]}:{kind:"food",name:fq.trim()};fSel=null;fq="";fOn=[];render();return}
  if(ds.fcancel!=null){fForm=null;fSel=null;fq="";render();return}
  if(ds.fitem!=null){fForm.items.splice(+ds.fitem,1);render();return}
  if(ds.fsave){const F=fForm;if(!F)return;const name=(F.name||"").trim();if(!name){toast("Give it a name");return}let f;
    if(F.kind==="recipe"){if(!F.items.length){toast("Add at least one ingredient");return}const sv=Math.max(1,fNum(F.serves)||1),t=F.items.reduce((a,x)=>({kcal:a.kcal+x.kcal,p:a.p+x.p,c:a.c+x.c,f:a.f+x.f}),{kcal:0,p:0,c:0,f:0});
      f={id:F.id||"r:"+uid(),kind:"recipe",ps:true,name,svl:"serving",serves:sv,items:F.items,kcal:Math.round(t.kcal/sv),p:fr1(t.p/sv),c:fr1(t.c/sv),f:fr1(t.f/sv)}}
    else{const k=fNum(F.kcal);if(!k&&!fNum(F.p)){toast("Enter the calories");return}f={id:"m:"+uid(),kind:"food",ps:true,name,svl:(F.svl||"").trim()||"serving",kcal:Math.round(k),p:fr1(fNum(F.p)),c:fr1(fNum(F.c)),f:fr1(fNum(F.f))};if(F.code)f.code=F.code;const ing=(F.ing||[]).filter(x=>(x.n||"").trim()||fNum(x.k)).map(x=>({u:(x.u||"").trim()||"NA",k:fNum(x.k)||0,n:(x.n||"").trim()}));if(ing.length)f.ing=ing}
    if(ds.fsave==="log")foodLog(f,1,"sv",fType);else foodRemember(f);fForm=null;fSel=null;fq="";toast(ds.fsave==="log"?name+" saved and logged":name+" saved to your foods");render();save();return}});
const ingRefresh=()=>{const o=document.querySelector(".fd-form");if(o&&fForm)o.outerHTML=foodFormHTML()};
document.addEventListener("click",e=>{const b=e.target.closest&&e.target.closest("[data-ftab],[data-fingadd],[data-fingx]");if(!b||!fForm)return;e.preventDefault();e.stopPropagation();const d=b.dataset;
  if(d.ftab){fForm.tab=d.ftab;ingRefresh();return}
  if(d.fingadd!=null){(fForm.ing=fForm.ing||[]).push({u:"",k:"",n:""});ingRefresh();const r=document.querySelectorAll(".ing-r");const l=r[r.length-1];l&&l.querySelector("input").focus();return}
  if(d.fingx!=null){fForm.ing.splice(+d.fingx,1);if(!fForm.ing.length)fForm.ing.push({u:"",k:"",n:""});fForm.kcal=ingSum(fForm)||fForm.kcal;ingRefresh()}},true);
document.addEventListener("input",e=>{const t=e.target;if(!fForm||!t.dataset||t.dataset.fing==null)return;const [i,k]=t.dataset.fing.split("|"),r=fForm.ing[+i];if(!r)return;r[k]=t.value;{const c=$("#ingN");if(c){const n=fForm.ing.filter(x=>(x.n||"").trim()||fNum(x.k)).length;c.textContent=n||""}}if(k==="k"){const s=ingSum(fForm);fForm.kcal=s?String(s):"";const tt=$("#ingTot");if(tt)tt.textContent=n0(s)+" cal"}});
/* barcode scanner */
let scan=null;const libLoaded={};
function loadLib(src){return libLoaded[src]||(libLoaded[src]=new Promise((ok,no)=>{const s=document.createElement("script");s.src=src;s.onload=ok;s.onerror=()=>{delete libLoaded[src];no(new Error("load"))};document.head.appendChild(s)}))}
const scanMsg=t=>{const m=$("#scanMsg");if(m)m.textContent=t};
function scanClose(){if(!scan)return;const S=scan;scan=null;try{S.stop&&S.stop()}catch(_){}S.o.remove()}
function scanOpen(mode){if(scan)return;const gym=mode==="gym",o=document.createElement("div");o.className="scan";o.innerHTML=`<div class="scan-box panel" role="dialog" aria-label="${gym?"Scan a gym machine":"Scan a barcode"}"><div class="ph"><span>${gym?"Scan a machine":"Scan a barcode"}</span><button class="x" data-scanx aria-label="Close">×</button></div><div class="scan-view" id="scanView"><video id="scanVid" playsinline muted></video><i class="scan-line"></i></div><p class="note" id="scanMsg">Starting the camera…</p>${gym?`<p class="note" style="margin-top:-4px">Scan the QR code or barcode on the machine (often on the frame or the serial sticker). No code? <button class="linkbtn" data-gpickopen>Look it up by gym</button></p>`:""}<div class="scan-man"><input id="scanCode" ${gym?"":'inputmode="numeric"'} autocomplete="off" placeholder="${gym?"Or type the code on the machine":"Or type the number under the bars"}" aria-label="Code"><button class="btn" data-scango>${gym?"Use code":"Look up"}</button></div></div>`;
  document.body.appendChild(o);scan={o,stop:null,busy:false,mode:gym?"gym":"food"};scanStart()}
async function scanStart(){const S=scan,md=navigator.mediaDevices;if(!md||!md.getUserMedia){scanMsg("The camera isn't available here. Type the number under the bars instead.");return}
  try{let BD=null;if("BarcodeDetector" in window){try{const fm=await BarcodeDetector.getSupportedFormats();const want=S.mode==="gym"?["qr_code","code_128","code_39","code_93","data_matrix","ean_13","ean_8","upc_a","upc_e","itf"]:["ean_13","ean_8","upc_a","upc_e"];if(fm.includes(S.mode==="gym"?"qr_code":"ean_13"))BD=new BarcodeDetector({formats:want.filter(x=>fm.includes(x))})}catch(_){}}
    if(BD){const st=await md.getUserMedia({video:{facingMode:{ideal:"environment"},width:{ideal:1280}},audio:false});if(scan!==S){st.getTracks().forEach(t=>t.stop());return}
      const v=$("#scanVid");v.srcObject=st;await v.play();let on=true;S.stop=()=>{on=false;st.getTracks().forEach(t=>t.stop())};scanMsg("Point the camera at the barcode.");
      const loop=async()=>{if(!on||scan!==S)return;if(!S.busy){try{const r=await BD.detect(v);if(r&&r[0]&&r[0].rawValue){scanHit(r[0].rawValue)}}catch(_){}}setTimeout(loop,170)};loop()}
    else{await loadLib("lib/html5-qrcode.min.js");if(scan!==S)return;const F=Html5QrcodeSupportedFormats,v=$("#scanVid");v&&v.remove();const h=new Html5Qrcode("scanView",{formatsToSupport:S.mode==="gym"?[F.QR_CODE,F.CODE_128,F.CODE_39,F.CODE_93,F.DATA_MATRIX,F.EAN_13,F.EAN_8,F.UPC_A,F.UPC_E,F.ITF]:[F.EAN_13,F.EAN_8,F.UPC_A,F.UPC_E],verbose:false});
      S.stop=()=>{try{h.stop().then(()=>h.clear()).catch(()=>{})}catch(_){}};await h.start({facingMode:"environment"},{fps:10,qrbox:(w,hh)=>({width:Math.round(w*.86),height:Math.round(hh*.55)})},txt=>{if(scan===S&&!S.busy)scanHit(txt)},()=>{});if(scan!==S){S.stop();return}scanMsg("Point the camera at the barcode.")}
  }catch(e){if(scan!==S)return;scanMsg(e&&(e.name==="NotAllowedError"||e.name==="SecurityError")?"Camera access is blocked. Allow the camera for this app, or type the number under the bars.":"Couldn't start the camera. Type the number under the bars instead.")}}
async function scanHit(raw){const S=scan;if(!S||S.busy)return;if(S.mode==="gym"){const v=String(raw||"").trim();if(v.length<3){scanMsg("That code is too short.");return}S.busy=true;sfx("blip");scanClose();gymHit(v);return}const code=String(raw).replace(/\D/g,"");if(code.length<6){scanMsg("That doesn't look like a barcode number.");return}S.busy=true;sfx("blip");scanMsg("Got "+code+". Looking it up…");
  const done=f=>{scanClose();if(tab!=="fuel")go("fuel");fq="";fOn=[];if(f.kcal==null){fForm={kind:"food",name:f.name||"",code};fSel=null;toast("Found it, but it has no nutrition info. Fill it in once.")}else{const [q,u]=foodDef(f);fSel={f,q,u}}render()};
  const mine=(data.foods||[]).find(x=>x.code&&(x.code===code||x.code.replace(/^0+/,"")===code.replace(/^0+/,"")));if(mine){done(mine);return}
  try{const f=await offBarcode(code);if(scan!==S)return;if(f&&(f.name||f.kcal!=null)){done(f);return}scanClose();if(tab!=="fuel")go("fuel");fForm={kind:"food",name:"",code};fSel=null;fq="";toast("Not in the database yet. Add it once and it's saved.");render()}
  catch(e){if(scan!==S)return;S.busy=false;scanMsg(navigator.onLine===false?"You're offline, so "+code+" can't be looked up right now.":"Couldn't reach the food database. Try again in a moment.")}}
document.addEventListener("click",e=>{const T=e.target;if(!scan||!T.closest)return;if(T.closest("[data-scanx]")||T===scan.o){scanClose();return}if(T.closest("[data-scango]")){const v=($("#scanCode")||{}).value||"";scanHit(v)}});
document.addEventListener("keydown",e=>{if(e.key==="Escape"&&scan)scanClose()});
function weightTrend(d){const g=d.goals,W=byDate(d.weights),u=g.unit,DN="#3ddc84",UP="#ffb648",FL="#8fa3c8";
  if(!W.length)return `<div class="panel wtr" style="margin-top:18px"><div class="ph"><span>Weight trend</span><i>${u}</i></div><div class="empty">Your graph starts with your first weigh-in</div></div>`;
  const dayN={};W.forEach(w=>dayN[w.d]=(dayN[w.d]||0)+1);const dayI={},tm=W.map(w=>{const b=new Date(w.d+"T00:00").getTime(),n=dayN[w.d],i=dayI[w.d]=(dayI[w.d]||0)+1;return b+864e5*i/(n+1)});   // several on one day are spread across that day, in order
  const t=w=>tm[W.indexOf(w)],t0=tm[0],t1=tm[tm.length-1],span=Math.max(1,t1-t0),one=W.length<2,vs=W.map(w=>+w.v),gl=+g.weight||null;
  let lo=Math.min(...vs,gl??Infinity),hi=Math.max(...vs,gl??-Infinity);if(hi-lo<2){lo-=1;hi+=1}const pad=(hi-lo)*.14;lo-=pad;hi+=pad;
  const X0=46,X1=588,Y0=14,Y1=168,px=w=>one?(X0+X1)/2:X0+(t(w)-t0)/span*(X1-X0),py=v=>Y1-(v-lo)/(hi-lo)*(Y1-Y0),P=W.map(w=>[px(w),py(+w.v)]);
  const seg=P.slice(1).map((q,i)=>{const dv=vs[i+1]-vs[i],c=dv<0?DN:dv>0?UP:FL;return `<line x1="${P[i][0].toFixed(1)}" y1="${P[i][1].toFixed(1)}" x2="${q[0].toFixed(1)}" y2="${q[1].toFixed(1)}" stroke="${c}" stroke-width="2.4" stroke-linecap="round" vector-effect="non-scaling-stroke"/>`}).join("");
  const area=`M${P[0][0].toFixed(1)},${Y1} `+P.map(q=>`L${q[0].toFixed(1)},${q[1].toFixed(1)}`).join(" ")+` L${P[P.length-1][0].toFixed(1)},${Y1} Z`;
  const dots=P.map((q,i)=>{const dv=i?vs[i]-vs[i-1]:0,c=dv<0?DN:dv>0?UP:"#cfe0ff";return `<circle cx="${q[0].toFixed(1)}" cy="${q[1].toFixed(1)}" r="${i===P.length-1?4.2:2.8}" fill="${c}" stroke="#0a1226" stroke-width="1.2"><title>${fmtDate(W[i].d)}: ${vs[i]} ${u}${i?` (${dv>0?"+":""}${dv.toFixed(1)})`:""}</title></circle>`}).join("");
  const grid=[0,.5,1].map(k=>{const v=lo+pad+(hi-lo-2*pad)*k,y=py(v);return `<line x1="${X0}" x2="${X1}" y1="${y.toFixed(1)}" y2="${y.toFixed(1)}" stroke="rgba(160,190,255,.12)" stroke-width="1" vector-effect="non-scaling-stroke"/><text x="${X0-8}" y="${(y+3.5).toFixed(1)}" text-anchor="end" font-size="10.5" fill="#8fa3c8" font-family="Inter,sans-serif">${Math.round(v*10)/10}</text>`}).join("");
  const goal=gl?`<line x1="${X0}" x2="${X1}" y1="${py(gl).toFixed(1)}" y2="${py(gl).toFixed(1)}" stroke="#4cc9ff" stroke-width="1.2" stroke-dasharray="5 5" vector-effect="non-scaling-stroke"/><text x="${X1}" y="${(py(gl)-5).toFixed(1)}" text-anchor="end" font-size="10.5" font-weight="600" fill="#4cc9ff" font-family="Inter,sans-serif" paint-order="stroke" stroke="#07102a" stroke-width="3.5" stroke-linejoin="round">Goal ${gl}</text>`:"";
  const tot=vs[vs.length-1]-vs[0],last=one?0:vs[vs.length-1]-vs[vs.length-2],wk=tot/(span/6048e5),sg=v=>(v>0?"+":v<0?"−":"")+Math.abs(v).toFixed(1),col=v=>v<0?DN:v>0?UP:FL,ar=v=>v<0?"↓":v>0?"↑":"→";
  let dn=0,up=0;for(let i=1;i<vs.length;i++){if(vs[i]<vs[i-1])dn++;else if(vs[i]>vs[i-1])up++}
  const chip=(l,v,sub)=>`<div><small>${l}</small><b style="color:${col(v)}">${ar(v)} ${sg(v)} ${u}</b><em>${sub}</em></div>`;
  return `<div class="panel wtr" style="margin-top:18px"><div class="ph"><span>Weight trend</span><i>${W.length} weigh-ins</i></div>
    <div class="wtr-sum">${one?`<div><small>Overall</small><b style="color:${FL}">--</b><em>one weigh-in so far</em></div><div><small>Last weigh-in</small><b>${vs[0]} ${u}</b><em>${fmtDate(W[0].d)}</em></div>`:chip("Overall",tot,"since "+fmtDate(W[0].d))+chip("Last weigh-in",last,fmtDate(W[W.length-1].d))}${span>=6048e5?chip("Pace",wk,"per week"):`<div><small>Pace</small><b style="color:${FL}">--</b><em>needs a week of data</em></div>`}<div><small>Moves</small><b><span style="color:${DN}">↓ ${dn}</span> <span style="color:${UP}">↑ ${up}</span></b><em>down · up</em></div></div>
    <svg class="wtr-svg" viewBox="0 0 600 190" role="img" aria-label="Weight over time. Overall ${tot<0?"down":tot>0?"up":"no change"} ${Math.abs(tot).toFixed(1)} ${u} since ${fmtDate(W[0].d)}."><defs><linearGradient id="wtrg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="rgba(120,180,255,.2)"/><stop offset="1" stop-color="rgba(120,180,255,0)"/></linearGradient></defs>
      ${grid}<path d="${area}" fill="url(#wtrg)"/>${goal}${seg}${dots}
      <text x="${X0}" y="186" font-size="10.5" fill="#8fa3c8" font-family="Inter,sans-serif">${fmtDate(W[0].d)}</text><text x="${X1}" y="186" text-anchor="end" font-size="10.5" fill="#8fa3c8" font-family="Inter,sans-serif">${fmtDate(W[W.length-1].d)}</text></svg>
    <div class="wtr-leg"><span><i style="background:${DN}"></i>↓ Decline</span><span><i style="background:${UP}"></i>↑ Incline</span>${gl?`<span><i class="dash"></i>Goal</span>`:""}</div></div>`}
function vBody(){
  const d=D(),g=d.goals,W=byDate(d.weights),lw=W.length?W[W.length-1].v:null,bm=bmiInfo(d);
  const toGoal=lw!=null&&g.weight?lw-g.weight:null,ch=W.length>1?lw-W[0].v:null;
  return banner()+`<div class="grid tiles">
    <div class="panel tile" style="--c:var(--violet)">${ic("scale")}<small>Current weight</small><b>${lw??"--"}</b><em>${g.unit}</em></div>
    <div class="panel tile" style="--c:var(--cyan)">${ic("star")}<small>To goal</small><b>${toGoal==null?"--":Math.abs(toGoal).toFixed(1)}</b><em>${toGoal==null?"set a goal":toGoal>0?g.unit+" to lose":toGoal<0?g.unit+" to gain":"reached"}</em></div>
    <div class="panel tile" style="--c:var(--magenta)">${ic("bolt")}<small>BMI</small><b>${bm.bmi==null?"--":bm.bmi.toFixed(1)}</b><em>${bm.bmi==null?"add height and weight":bm.cat}</em></div>
    <div class="panel tile" style="--c:var(--amber)"><svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 17l6-6 4 4 8-8"/><path d="M15 7h6v6"/></svg><small>Change</small><b>${ch==null?"--":(ch>0?"+":"")+ch.toFixed(1)}</b><em>${ch==null?"needs two weigh-ins":g.unit+" since "+fmtDate(W[0].d)}</em></div>
  </div>
  <div class="passtop figtop bodytop" style="margin-top:18px">${figurePanel()}
   <div class="stack">
    ${bmiPanel(d)}
    <div class="panel wlogp"><div class="ph"><span>Weigh-in log</span><i>${W.length} total</i></div>
     <div class="rows wlog"><form class="r wnew" id="wForm" style="--c:var(--violet)"><span class="dot"></span><div class="m"><label class="wd" title="Change the date"><span id="wDateTxt">${fmtDate(today())}</span><svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg><input id="wDate" type="date" value="${today()}" max="${today()}" required aria-label="Date"></label></div><div class="v"><input id="wVal" type="text" inputmode="decimal" autocomplete="off" enterkeyhint="done" aria-label="Weight in ${g.unit}"> ${g.unit}</div><button class="x wok" aria-label="Save weight" title="Save"><svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg></button></form>${W.length?[...W].reverse().slice(0,30).map(p=>`<div class="r${wFlash===p.id&&Date.now()-wSavedAt<2500?" wflash":""}" style="--c:var(--violet)"><span class="dot"></span><div class="m"><div>${fmtDate(p.d)}${p.at&&W.filter(x=>x.d===p.d).length>1?`<small style="display:inline;margin-left:8px;color:var(--muted)">${new Date(p.at).toLocaleTimeString([],{hour:"numeric",minute:"2-digit"})}</small>`:""}</div></div><div class="v">${p.v} ${g.unit}</div>${del("weights",p.id)}</div>`).join(""):`<div class="empty">No weigh-ins yet</div>`}</div></div>
   </div></div>${weightTrend(d)}`;
}
