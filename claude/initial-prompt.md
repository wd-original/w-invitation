# introduction
We have a pair "**Mihaela**" & "**Stanislav**", we need to do a digital invitation for their wedding.

I will deal with concept, ideas, hosting, forms, and other stuff.

Your job is to make the front-end in **HTML**, **CSS** and **JS**, i will explain everything and provide examples (screenshots), you will need to repeat what is in those screenshots (of course not 1 to 1, they need to difer a little), but the idea (general direction) needs to be the same + those are screenshots, but you need to also add animations (not heavy or really complex, only simple text slides, fades, text/images sliding from below and other animations).


# Context
- use Lorem text except the names i gave you, and titles, the clients will give me eventually the text and i will paste it myself, if you have any other text that the clients likely won't change, output it in romanian.
- READ ONLY FILES I TELL YOU, tokens are expensive, and i will tell you about all files you can possibly need, dont try to search and read any files i do not tell you to, i will also try to give you lines numbers and when i do dont head/tail the files use the line counts i give you, when you can.
- i will use *@* as the root of the project, which in full path is: `/home/wd/projects/zakaz/online-invite`
- images examples are at `@/images/example-images/`, when i say *example image*, i mean one from there.


# what will be the project

First, adopt a mobile-first approach, most likely these invites will be sent, and opened via phone, but still implement responsive design, so we avoid edge-cases, but build mobile up.

Thus, animations such as hovers are not accepted, all animations we do must work on mobile.

In the `opening.jpg` example image, we see an envelope cover with text and a decorative line, we keep everything (we just change the names) we also (should) keep the texture (but if it is impossible i will think of another approach) we also need to keep the *Deschide* tip text; make 2 divs 1 with the upper triangular part having a shadow, and another for the lower part, also use the `@/images/flourishes/seal.png` at the center (like its a real envelope) and center the text with absolute positioning, this will appear initially when we open the page and will sit like that, on click the 2 parts go up and another down (the upper one up, lower one down, creating an effect of opening an envelope), and then we continue on our page.

The first section will be similar to `hero-1.png` example image, in `@/images/flourishes` i have `S&M.png`, a crest, which will be put in the center top then we will have the clients' names, and an image in the background, exactly 1 screen tall, and our clients need to be in center (or close to the center of atention) bottom, as the top center will be taken by text and that crest.

Next section like `music-player1.png` example image, in `@/images/flourishes` i have prepared my `music.png` image which is similar to the one used in example, below just add a little text, on click on image `@/sounds/wedding.mp3` plays (just a simple Audio.play() if i'm not mistaken, no looping, if the song finishes it is finished, though a new click should restart it), just a small section, no real size constrainghts, it will be a small section in between sections.

Next section `invitation.jpg` example image, text like "Vă invităm la nunta noastră!", their names in center (here you can use the `@/images/flourishes/flower.png` between them) and put some lorem text below (here will be the invitation text) 1 screen.

Next section similar to `our-story-1.jpg` example image, use `flower-2.png` for a transition, have a heading saying "Istoria noastră de dragoste", some lorem text then 2 images of children (use `@/images/using-images/little_boy.jpg` and `@/images/using-images/little_girl.jpg`) with a heart between them, and a couple image (use `@/images/using-images/couple.jpg`), i was also thinking of getting the couple image in a heart frame, also 1 screen tall.

Next section is `program-1.png` example image, though it is too boring, simple and AI-generated looking, as an example i can give you links to [agenda layout](https://www.commoninja.com/widgets/agenda?utm_source=chatgpt.com) or [structured app](https://structured.app/); try making it cool looking as sample data (times events etc.) you can take what's in `program-1.png` example image.

Next section is combination of multiple images, first is the `date-1.png` example image we need a header "Memorază Data", a calendar with the date circled (not in a perfect circle, more like a hand-drawn elipse, not perfectly centered, a bit to the side, it needs to look like it was circled by a person) you can either generate it using the js Date class, or just hardcode it in html (we do not modify it once we get the real date) let's say we need month August date 2nd year 2027, then we need a reverse clock from now to Aug 2 2027, in format days:hours:minutes:seconds, with text below each, example [here](https://jason89521.github.io/launch-countdowm-timer/), but format the colors in a wedding theme; next is an iframe with the location, luckily i have a test location:
```html
<iframe src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d10883.258187611758!2d28.834596425355596!3d47.004614258852165!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x40c97ea01a3e6089%3A0x8b7bd74bc15dd0cf!2sShopping%20MallDova!5e0!3m2!1sen!2s!4v1797956822960!5m2!1sen!2s" width="600" height="450" style="border:0;" allowfullscreen="" loading="lazy" referrerpolicy="strict-origin-when-cross-origin"></iframe>
```
then the exact adress below (for now just put `Strada Arborilor 21, MD-2025, Chișinău, Moldova`).

Lastly we need to confirm, the acceptance (or something like that, its client's request), think `confirmation-1.png` example image, "Confirmarea Prezenței" header, some warm words, and a link, you can style it as a button or as a link or as you want, just make sure it looks sick; but it must be a link, where it heads is my job.


# images info (just a little)
the `@/images/flourishes/` folder contains different small cool beautifull images you can use to make the invitation cuter and less boring, though do not use 'samle_' prefixed ones, those arent for the user, they are my temporary files; `@/images/using-images` are images you can use throughout, you arent obligated to use all of them just know they are and you can use them, but about using images, make sure to use at least 2 bride-groom ones.


# a note on general style and direction
this is still a quite official invitation, so try to make it at least a little official looking not cute or funny. 

Try to mentain a consistent and appropriate colour scheme

About images, they are testing not real images, the clients said they will provide them later, i also thought of making them gray, but let's drop it for now (gray images are for a darker theme), we'll see later if images provided don't really align with our colour palette, or they are in many different colours, then we will make them gray; 

Try to avoid gradients and purple/green/orange accent colours, or any combination that makes it feel AI-sloppy, you may use other websites to find colour palettes for inspiration

About animations, i think i noted it, but mobile-first, add animations on scroll and intial animations on first scroll.

I also installed a font in `@/fonts/handwriting font.ttf` (i'm not really a frontender, but see if you can use it somehow), use this as your accent/secondary font, if you cant use this one, try using one that *looks like handwriting* though not too much just a little inclined, lines a little inconsistent; for the rest i would go for standard sans-serif, because claude usually chooses the most AI-looking fonts possible.

make sure you use images (with edges cut in a creative way like making them look like torn real photos), other types of transition between sections, not just rough straight lines.


# output
i created the `@index.html`, `@/script.js` and `@/style.css` files, you output code there, they are completly empty.


# about what you need to read
for now there arent really any files actually, you need to know about this file, the existence of `@/fonts/handwriting font.ttf` and `@/sounds/wedding.mp3`, and your output 3 files, there aren't any else (and dont check for any).

about images you just need to know about each image's path in `@/images/flourishes/`, `@/images/using-images/`, but i described some so you wouldn't spend time&tokens with them:
- `@images/flourishes/flower-2.png` - A horizontal, cutout-style floral centerpiece on a solid black background, with no vase, ribbon, or text. It combines white and cream roses (three open blooms plus buds) and two prominent white lilies with dark-tipped stamens, accented by small star-shaped blossoms, baby's breath, and cream berries. Lush dark green leaves frame the center, while trailing eucalyptus stems and delicate sprigs extend outward and slightly below the edges.
- `@images/flourishes/lower-left-flower-decoration.png` - An anime/cel-shaded cutout border of blue and periwinkle roses hugging the left and bottom edges on a solid white background, with no text, vase, or props. It features several open blooms (including one climbing up the left side and a cluster along the bottom) plus a few tight buds, accented by tiny faint sparkles. Dark teal-blue foliage fills out the cluster and trails slightly past the edges.
- `@images/flourishes/S&M.png` - An engraved-style monogram emblem on a solid white background, with no extra text or props. It centers large, flowing dark-charcoal calligraphy initials "SM" (a curled "S" overlapping a sweeping "M") inside an ornate, symmetrical diamond-shaped frame of shaded acanthus leaves, topped by a fleur-de-lis motif and anchored at the bottom by a matching leaf finial.
- `@images/flourishes/seal.png` - A textured, cream-colored wax-seal cutout on a solid white background, with no text, ribbon, or props. It features an oval embossed border with a subtle outer rim and inner grooves framing a raised botanical relief of one open flower (with prominent stamens), two closed/semi-open buds, and veined leaves on branching stems.
- `@images/flourishes/music.png` - A horizontal collage banner on a solid black background combining three music-themed elements: on the left, a cluster of soft pink cherry-blossom cutouts; in the center, a square framed black-and-white photo of a veiled/hooded figure by curtains with a glowing white eighth-note pair overlaid; and on the right, a cropped black vinyl record with a cream center label decorated with painted cream and burgundy flowers.
- `@images/flourishes/penguins.png` - A watercolor-style illustration of two African penguins facing each other on a solid black background, with no text, props, or frame. The left penguin is shown mostly from the back/side with dark charcoal-black plumage and flippers, while the right penguin faces front-left with a speckled white belly and one eye closed, both featuring pale pink eye patches and dark bills.
- `@images/flourishes/rings.png` - A hand-drawn/digital cutout of two interlocking dark charcoal-gray band rings on a solid black background, with no text, gems, or props. Each ring has a slightly textured, matte outline with visible inner edges, and both feature a small, simple dark heart motif centered on their front faces.
- `@images/flourishes/upper-right-flower-decorations.png` - A curved watercolor-style floral corner cutout on a solid black background, with no vase, ribbon, or text. It combines deep burgundy/wine blooms and two large white/cream peonies or roses (with pale yellow centers) plus two small red buds and a white bud, accented by small white berries and blossoms. Olive-green leaves, brownish twigs, and a trailing fern/vine sprig drape along the curve and past the lower-right edge.
- `@images/flourishes/bunny.png` - A Sanrio/Cinnamoroll-style cutout illustration on a solid white background, with no extra text, frame, or props. It shows a white puppy with long floppy brown-outlined ears, a blue eye, a winking eye, pink heart cheeks, small white angel wings, and a curled tail, dressed in a pale cream diaper with light blue hearts. Holding a light yellow Cupid bow and arrow with a hot-pink heart tip, it aims slightly to the left.
- `@images/flourishes/stars.png` - A simple cutout graphic of three solid black five-pointed stars on a white background, with no text, frames, or props. One large star sits in the upper-left, accompanied by two smaller stars staggered below and to the right.
- `@images/flourishes/fish.png` - A line-art/silhouette cutout of two opposing koi fish forming a yin-yang-like swirl on a solid white background, with no text, frames, or props. The upper fish is white with thin black outlines, barbels, and flowing fins, while the lower fish is solid black with thin white/outline details along its dorsal ridge and fins.

if it told you anything about background, dont trust it, its TRANSPARENT, for the above pngs.

(a small slip it is meand as **bride**, i wrote bribe, which is incorrect)

- `@/images/using-images/couple.jpg` - just a couple on the whole screen, though their heads are in the center.
- `@/images/using-images/bribe-groom3.jpg` - ideal for hero in my opinion, ~40% of the top is just sky and the 2 just stare at it.
- the rest of bribe-groom - just the 2 ~center.
- `@/images/using-images/little_boy.jpg` - just a boy in the center
- `@/images/using-images/little_girl.jpg` - just a girl in the center
- `@/images/using-images/event-venue.jpg` - a venue in the center
