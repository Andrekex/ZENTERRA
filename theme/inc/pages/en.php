<?php
/**
 * Landing page texts, English. Ukrainian: uk.php (same keys, written for Ukrainian readers).
 *
 * {landing}, {company}… become the prices from inc/prices.php, so prices are never typed here.
 * The demos are concept projects with invented brands: always say so.
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

return array(

	'websites' => array(
		'name'     => 'Business websites',
		'title'    => 'Business Website Development, Fixed Price | Zenterra IT',
		'desc'     => 'Company websites and landing pages on WordPress, Next.js, Astro or Webflow. 5–8 pages in 1–2 weeks, one fixed price, led by a senior engineer.',
		'h1'       => 'Business website development at a fixed price',
		'lead'     => 'A fast, clear website that explains what you do and brings enquiries. A senior engineer leads the project from the first call to launch, and you know the price before any work starts.',
		'sections' => array(
			array(
				'type'  => 'cards',
				'h2'    => 'Which kind of site do you need?',
				'items' => array(
					array( 'Landing page', 'One page with one goal: a service, a launch, an ad campaign. Ready in 3–5 days, {landing}.' ),
					array( 'Company website', 'Five to eight pages with a CMS, so you can edit texts and photos yourself. 1–2 weeks, {company}.' ),
					array( 'Advanced website', 'Several languages, animations, integrations with your systems or an online store. 2–4 weeks, {advanced}.' ),
				),
			),
			array(
				'type'  => 'checks',
				'h2'    => 'What’s included every time',
				'items' => array(
					'Design that fits your brand, checked on phone, tablet and desktop',
					'Contact forms that are tested: we make sure every enquiry arrives',
					'Basic SEO: titles, descriptions, headings, sitemap',
					'Speed measured with Google Lighthouse in mobile mode before launch',
					'Analytics and your domain connected',
					'Two rounds of revisions',
					'A short guide on how to edit the site, and full access to everything',
				),
			),
			array(
				'type' => 'text',
				'h2'   => 'WordPress, Next.js, Astro or Webflow?',
				'p'    => array(
					'WordPress suits most company sites: you get a familiar editor, a blog and thousands of ready plugins. Webflow is good when your marketing team wants to change layouts without a developer.',
					'Next.js and Astro make sense when speed or custom functionality matters most, for example a calculator, a customer area or a link to your own database. We recommend one in the proposal and explain why. If a cheaper option does the job, we say so.',
				),
			),
			array(
				'type'  => 'demos',
				'h2'    => 'See the quality before you write to us',
				'lead'  => 'These are concept projects: the brands are invented, the design and code are ours.',
				'items' => array( 'kiln-coffee', 'loopdesk', 'accountant' ),
			),
		),
		'faq'      => array(
			array( 'How long does a company website take?', 'A typical site of five to eight pages takes 1–2 weeks from the moment we have your texts, photos and access. A landing page takes 3–5 days. The exact date is in the proposal.' ),
			array( 'What do you need from me to start?', 'Your goal, a list of pages, two or three sites you like, your logo, and texts and photos. If you have no texts yet, tell us on the first call and we’ll agree on a plan for them.' ),
			array( 'Can I update the site myself?', 'Yes. You get a CMS, full access and a short guide. If you’d rather not, monthly support covers edits, updates and uptime checks for {support} a month.' ),
			array( 'What isn’t included in the price?', 'Your domain, hosting and paid plugins or services. They stay on your own accounts, so nothing ties you to us. Work outside the agreed scope is priced separately, and only starts after you approve it.' ),
		),
	),

	'stores' => array(
		'name'     => 'Online stores',
		'title'    => 'WooCommerce Store Development, Fixed Price | Zenterra IT',
		'desc'     => 'Online stores on WooCommerce: catalogue, filters, checkout, payment and delivery integrations. 2–4 weeks at a fixed price, with speed measured before launch.',
		'h1'       => 'Online stores on WooCommerce',
		'lead'     => 'A store your customers find easy to buy from and your team finds easy to run. You own it outright: no sales commission to us and no platform that can lock you out.',
		'sections' => array(
			array(
				'type'  => 'cards',
				'h2'    => 'What makes people finish an order',
				'items' => array(
					array( 'They find it quickly', 'Search and filters by what matters in your category: size, colour, price, what’s in stock.' ),
					array( 'They know the full price', 'Delivery cost and time appear before the last step, not as a surprise at the end.' ),
					array( 'They can pay their way', 'We connect the payment provider that works in your country. Card details stay on the provider’s page, not on your site.' ),
					array( 'It works on a phone', 'Every step, from filter to payment, is designed for a thumb and tested on mobile first.' ),
				),
			),
			array(
				'type'  => 'checks',
				'h2'    => 'What we build into the store',
				'items' => array(
					'Catalogue with categories, filters and search',
					'Product pages with options, stock and photos',
					'Cart, discount codes and a short checkout',
					'Payment and delivery services connected',
					'Order emails and stock tracking',
					'Import of your existing products from a spreadsheet or your old store',
					'Several languages or currencies if you sell abroad',
				),
			),
			array(
				'type' => 'text',
				'h2'   => 'When WooCommerce is the right choice',
				'p'    => array(
					'WooCommerce fits when you want to own the store, need content and shop on one site, or have rules a ready-made platform can’t handle: unusual product options, wholesale prices, a link to your stock system.',
					'It isn’t always the answer. If you sell a few products and want to start this week, a hosted platform may cost you less in the first year. We’ll tell you that on the first call.',
				),
			),
			array(
				'type'  => 'demos',
				'h2'    => 'Try a shop we built',
				'lead'  => 'Pebblework is a concept project for an invented ceramics studio. It shows the shopping experience, from filters to order confirmation; no payment is taken.',
				'items' => array( 'pebblework-shop', 'kiln-coffee' ),
			),
		),
		'faq'      => array(
			array( 'How much does an online store cost?', 'Stores are part of our Advanced website package: {advanced}, 2–4 weeks. The number of products matters less than the number of special rules: options, integrations, languages.' ),
			array( 'Can you move my existing store to WooCommerce?', 'Yes. We move products, customers and pages, and set up redirects from the old addresses so you keep your search positions as far as possible.' ),
			array( 'Who looks after the store after launch?', 'You can, with our guide, or we can: monthly support is {support} and covers updates, edits and uptime checks.' ),
			array( 'Do you take a percentage of sales?', 'No. You pay a fixed price for the build. Your payment provider charges its own fee, straight to you.' ),
		),
	),

	'redesign' => array(
		'name'     => 'Website redesign',
		'title'    => 'Website Redesign and Migration, Fixed Price | Zenterra IT',
		'desc'     => 'Redesign or move your site from WordPress, Squarespace and other platforms in 1–2 weeks. Fixed price, redirects set up, speed measured before and after.',
		'h1'       => 'Website redesign and migration',
		'lead'     => 'Your site is slow, looks dated on a phone, or nobody dares to touch it. We rebuild it with a fresh design, keep what works and protect the search traffic you already have.',
		'sections' => array(
			array(
				'type'  => 'cards',
				'h2'    => 'Signs it’s time',
				'items' => array(
					array( 'It’s slow on a phone', 'Visitors leave before the first screen appears. Check your own site in Google PageSpeed Insights, on the Mobile tab.' ),
					array( 'You can’t change anything yourself', 'Every small edit needs a developer, or the editor breaks the layout.' ),
					array( 'It no longer matches the business', 'New services, new prices and new photos live on social media, while the site shows how things were years ago.' ),
					array( 'Updates feel risky', 'An old theme and old plugins mean security holes, and one update can take the site down.' ),
				),
			),
			array(
				'type'  => 'steps',
				'h2'    => 'How we move a site without losing traffic',
				'items' => array(
					array( 'Audit', 'We list every page, form and integration, and note which pages bring visitors.' ),
					array( 'New design', 'You see the structure and design direction in 1–2 days.' ),
					array( 'Build on a staging copy', 'Your current site keeps working until the new one is approved.' ),
					array( 'Redirects', 'Every old address that changes leads to its new page, so links and search results keep working.' ),
					array( 'Launch and check', 'We switch the domain, test the forms and measure the speed again.' ),
				),
			),
			array(
				'type' => 'text',
				'h2'   => 'Refresh or rebuild?',
				'p'    => array(
					'Not every site needs a rebuild. If the structure is good and the platform is healthy, a new look and a speed clean-up may be enough. If the base is broken, patching it costs more over time than starting clean.',
					'Send us the address. We’ll look at it and tell you honestly which of the two you need.',
				),
			),
		),
		'faq'      => array(
			array( 'Will I lose my Google positions?', 'Some movement after a relaunch is normal, and nobody can honestly promise a position. We lower the risk: useful pages keep their content, changed addresses get permanent redirects, and the new sitemap is ready at launch.' ),
			array( 'Which platforms can you move from?', 'WordPress, Squarespace, Wix, Webflow, Tilda and most others. If the platform has no export, we move the content by hand.' ),
			array( 'How much does a redesign cost?', 'A redesign or migration is {redesign} and takes 1–2 weeks. Large sites, stores and several languages are priced as an Advanced website: {advanced}.' ),
			array( 'Will the site be offline during the work?', 'No. We build on a separate staging copy. The switch itself is planned for a quiet hour.' ),
		),
	),

	'chatbot' => array(
		'name'     => 'AI chatbots',
		'title'    => 'AI Chatbot Development for Business Websites | Zenterra IT',
		'desc'     => 'AI chatbots that answer only from your own information, show their sources, take bookings and hand over to a person. Fixed price, 1–3 weeks.',
		'h1'       => 'AI chatbot development for your business',
		'lead'     => 'An assistant that answers customers at any hour from your own prices, rules and services. When it doesn’t know, it says so and calls a person instead of making something up.',
		'sections' => array(
			array(
				'type'  => 'cards',
				'h2'    => 'Where a chatbot earns its keep',
				'items' => array(
					array( 'The same questions every day', 'Prices, opening hours, delivery, returns. The bot takes these, your team takes the rest.' ),
					array( 'Enquiries outside working hours', 'A visitor who asks at 10 p.m. gets an answer and leaves contact details, instead of trying the next company.' ),
					array( 'Bookings', 'The bot asks for the service, the day and the time, and passes a complete request to your team or calendar.' ),
					array( 'Leads and documents', 'Automation sorts incoming requests, reads invoices and fills in your CRM, with a person approving the result.' ),
				),
			),
			array(
				'type'  => 'checks',
				'h2'    => 'How we keep it honest and safe',
				'lead'  => 'The risk with AI isn’t that it stays silent. It’s that it answers confidently and wrongly. So we build limits in from the start.',
				'items' => array(
					'It answers from your knowledge base only, and shows where the answer came from',
					'Topics it must not touch, such as medical or legal advice, are blocked by code, not by a polite request to the AI',
					'It hands the conversation to a person when it should',
					'We run it through a set of test questions before launch and after every change',
					'The AI account and its usage costs are yours, so you see exactly what you pay for',
				),
			),
			array(
				'type' => 'text',
				'h2'   => 'Not sure you need one?',
				'p'    => array(
					'Start with an AI audit: {audit}, one week. We look at where your team loses time, tell you what AI can and can’t do about it, and build a small working prototype.',
					'If a ready-made tool solves your problem for less, that’s what we’ll recommend.',
				),
			),
			array(
				'type'  => 'demos',
				'h2'    => 'Talk to one now',
				'lead'  => 'Concept projects with invented businesses. On this site they run in demo mode: prepared logic instead of a live AI model.',
				'items' => array( 'linden-clinic', 'mira', 'ledgerline' ),
			),
		),
		'faq'      => array(
			array( 'How much does an AI chatbot cost?', 'The build is {chatbot}, depending on how much information it needs to know and what it connects to. The AI provider’s usage fee is separate and goes straight from your account to theirs.' ),
			array( 'Which AI model do you use?', 'We work with leading models such as Claude, ChatGPT and Gemini, and choose by quality in your language and price per conversation.' ),
			array( 'What if it gives a wrong answer?', 'It answers only from your information and shows the source, which makes mistakes rarer and easy to spot. No AI system is right every time, so for sensitive questions we make it hand over to a person.' ),
			array( 'Where does our customers’ data go?', 'Only where you agree to. We use business-grade AI services with training on your data switched off, collect as little as possible, and can sign an NDA and a DPA for EU personal data.' ),
		),
	),

	'white-label' => array(
		'name'     => 'White-label for agencies',
		'title'    => 'White-Label Web Development for Agencies | Zenterra IT',
		'desc'     => 'A development partner for design and marketing agencies: WordPress, Next.js and Webflow builds under your brand, at a fixed price per project. NDA on request.',
		'h1'       => 'White-label web development for agencies',
		'lead'     => 'You keep the client, the design and the brand. We build the site. One fixed price per project, agreed before you quote your client, so your margin is known from day one.',
		'sections' => array(
			array(
				'type'  => 'cards',
				'h2'    => 'When a build partner helps',
				'items' => array(
					array( 'The design is ready, the developer isn’t', 'Your Figma file is approved and the deadline is close. We turn it into a working site.' ),
					array( 'You sell sites but don’t want to hire', 'A developer’s salary doesn’t stop between projects. We cost something only when there is one.' ),
					array( 'A client asks for something new', 'An online store, a calculator, an AI chatbot. You can say yes and still know it will be done properly.' ),
					array( 'An old project needs care', 'Updates, fixes and speed work on sites you’ve already delivered.' ),
				),
			),
			array(
				'type'  => 'steps',
				'h2'    => 'How we work together',
				'items' => array(
					array( 'You send the brief', 'A Figma link, a sitemap or just a description. We ask what’s missing.' ),
					array( 'We send a fixed price', 'Scope, timeline and price within 24–48 hours, ready to go into your own proposal.' ),
					array( 'We build on staging', 'You see progress on a private link and can show it to the client as yours.' ),
					array( 'Senior review', 'A senior engineer checks every change against a launch checklist before you see it.' ),
					array( 'Handover', 'Code, access and a short guide, with no mention of us anywhere.' ),
				),
			),
			array(
				'type'  => 'checks',
				'h2'    => 'The rules we keep',
				'items' => array(
					'No contact with your client unless you ask for it',
					'No Zenterra name in the code, the footer or the emails',
					'NDA on request',
					'You own the result once it’s paid for',
					'If the deadline or budget isn’t realistic, you hear it before you promise it',
					'Your first task comes at a discount',
				),
			),
			array(
				'type'  => 'demos',
				'h2'    => 'Check our code quality',
				'lead'  => 'Concept projects, so there’s no client whose name we’d have to hide. Open one on your phone, run it through PageSpeed Insights, look at the source.',
				'items' => array( 'kiln-coffee', 'loopdesk', 'pebblework-shop' ),
			),
		),
		'faq'      => array(
			array( 'What do you build with?', 'WordPress with custom themes and plugins, WooCommerce, Webflow, Next.js and Astro. Also React Native apps and AI integrations.' ),
			array( 'How do you price white-label work?', 'A fixed price per project based on your brief. Send us a finished design and we’ll reply with a number within 24–48 hours.' ),
			array( 'Can we start with something small?', 'Yes, and we suggest it. One landing page or one fix tells you more about how we work than any call, and the first task is discounted.' ),
			array( 'What about time zones?', 'We’re in Lviv, Ukraine, one hour ahead of Berlin and two ahead of London, so we share your whole working day. We work in English and Ukrainian.' ),
		),
	),

	'cost' => array(
		'name'     => 'Website cost calculator',
		'title'    => 'Website Cost Calculator: Real Prices in a Minute | Zenterra IT',
		'desc'     => 'How much does a website cost? Choose what you need and see our real price range and timeline at once. No email needed to see the number.',
		'h1'       => 'How much does a website cost?',
		'lead'     => 'Choose what you need and see our real price range and timeline. These are the same prices we put in proposals, and you don’t have to leave an email to see them.',
		'sections' => array(
			array( 'type' => 'calculator' ),
			array(
				'type'  => 'pricelist',
				'h2'    => 'The full price list',
				'lead'  => 'Everything the calculator uses, on one screen.',
			),
			array(
				'type'  => 'cards',
				'h2'    => 'What moves the price up or down',
				'items' => array(
					array( 'Unique page layouts', 'Ten news posts that share one layout cost far less than ten pages that all look different.' ),
					array( 'Integrations', 'Payment, delivery, a CRM or a booking system. Each one has to be connected and tested.' ),
					array( 'Languages', 'Each language adds content, addresses and checks to every page.' ),
					array( 'Ready content', 'If texts, photos and a logo are ready, the project is faster and there is less to agree on.' ),
				),
			),
			array(
				'type' => 'text',
				'h2'   => 'Costs that have nothing to do with us',
				'p'    => array(
					'A domain and hosting are paid by you to their providers, every year or every month. So are paid plugins and AI usage, if your project needs them. We list these in the proposal so the first year holds no surprises.',
					'If you want to spend as little as possible and have time, a website builder may be enough to start. We’d rather say that now than sell you something you don’t need yet.',
				),
			),
		),
		'faq'      => array(
			array( 'Is the number in the calculator final?', 'It’s a realistic range. After a short brief you get one fixed price in writing, within 24–48 hours, and that’s the price you pay for the agreed scope.' ),
			array( 'Why do other companies quote so much more or less?', 'A cheap offer often means a template with your logo and no testing. A very expensive one often includes managers and offices. Compare what’s included: number of layouts, revisions, speed, and who owns the result.' ),
			array( 'How do I pay?', 'Websites are 50% upfront and 50% at launch. Larger projects are paid 30–50% upfront, then by milestone.' ),
			array( 'Can I start small and grow later?', 'Yes. Many businesses start with a landing page and add pages later. Tell us about your plans so the first version is built to grow.' ),
		),
	),

	'work' => array(
		'name'     => 'Concept projects',
		'title'    => '13 Concept Websites, Apps and AI Demos | Zenterra IT',
		'desc'     => 'Thirteen working concept projects you can click through: company sites, a shop, AI assistants, a web app and a mobile app, with scope and typical price.',
		'h1'       => 'Concept projects you can try',
		'lead'     => 'Thirteen working builds. We invented the brands, so nothing here is client work; the design and code are ours. For each one you see the problem it solves, how long something similar takes and what it costs.',
		'sections' => array( array( 'type' => 'worklist' ) ),
		'faq'      => array(
			array( 'Why concept projects and not client cases?', 'They show what we can build without borrowing anyone’s name, and we call a concept a concept. A demo you can click through says more about our work than a wall of logos.' ),
			array( 'Can you build the same for my business?', 'Yes. Tell us which one is closest and what should be different. You’ll have a fixed price within 24–48 hours.' ),
			array( 'Do the AI demos use real AI?', 'On this site they run in demo mode with prepared logic, so they’re free to try and nothing you type is sent to an AI provider. In a client project the same interface works with a live model.' ),
		),
	),

	'car-service' => array(
		'name'     => 'For car services',
		'title'    => 'Car Service and Garage Websites with Booking | Zenterra IT',
		'desc'     => 'Websites for garages: repair cost calculator, booking by free slot, repair status and approval of extra work online. Try a working concept.',
		'h1'       => 'Websites for car services and garages',
		'lead'     => 'Drivers want three things before they call: how much, when, and whether they can trust you. A good garage site answers all three and takes the booking while your hands are busy.',
		'sections' => array(
			array(
				'type'  => 'cards',
				'h2'    => 'What a garage site should do',
				'items' => array(
					array( 'Show a price range', 'A calculator by type of car and work. Drivers see a range before they call, so fewer calls end at “I’ll think about it”.' ),
					array( 'Take bookings', 'The customer picks a day and a free slot and describes the problem. You get a complete request.' ),
					array( 'Show repair status', 'The driver opens a page and sees the stage of the repair, with no need to call and ask.' ),
					array( 'Get extra work approved', 'Found a worn brake disc? Send the description and the price; the customer approves with one tap, and nobody argues at the till.' ),
					array( 'Bring people back', 'A maintenance planner by mileage tells drivers what’s due soon.' ),
					array( 'Be found nearby', 'Address, hours, an “open now” mark and a page for each main service, so search engines understand what you do and where.' ),
				),
			),
			array(
				'type'  => 'demos',
				'h2'    => 'Try it: Garage 42',
				'lead'  => 'A concept site for an invented car service, in Ukrainian. Calculate a repair, look up the demo order and approve extra work.',
				'items' => array( 'auto-service' ),
			),
			array(
				'type' => 'text',
				'h2'   => 'What to start with',
				'p'    => array(
					'A single garage usually needs one good page: services, price calculator, booking form, map and hours. That’s a landing page: {landing}, 3–5 days.',
					'Repair status and approvals need a small system behind the site where your team updates orders. That’s an advanced project: {advanced}, 2–4 weeks. Many garages can add it later, once bookings come in.',
				),
			),
		),
		'faq'      => array(
			array( 'Our prices depend on the car. Can a calculator still work?', 'Yes. It shows a range, not a promise, and says that the final price comes after inspection. Drivers accept that; what puts them off is no number at all.' ),
			array( 'Can bookings go to our CRM or calendar?', 'In most cases, yes, if the system has a way to connect. Tell us which one you use and we’ll check before we quote.' ),
			array( 'Who will update prices?', 'You can, in a simple editor. Or send us the changes as part of monthly support, {support}.' ),
		),
	),

	'salon' => array(
		'name'     => 'For beauty salons',
		'title'    => 'Beauty Salon Websites with Online Booking | Zenterra IT',
		'desc'     => 'Salon websites with online booking by service, stylist and time, clear prices and your team’s work. Fixed price, from 3–5 days. Try a working concept.',
		'h1'       => 'Beauty salon websites with online booking',
		'lead'     => 'Clients choose a salon on a phone, often late in the evening. The site should show prices, faces and free times, and let them book without waiting for a reply to a message.',
		'sections' => array(
			array(
				'type'  => 'cards',
				'h2'    => 'What a salon site should do',
				'items' => array(
					array( 'Book in under a minute', 'Service, then specialist, then day, then time. The client sees only what’s free.' ),
					array( 'Show honest prices', 'A price list by category, with duration. It answers the question you get most in messages.' ),
					array( 'Introduce the team', 'People go to a person, not a brand. A photo, speciality and works for each specialist.' ),
					array( 'Use your own photos', 'A fast gallery of real work that doesn’t slow the page down on mobile data.' ),
					array( 'Remind clients', 'Confirmation and a reminder before the visit help to cut no-shows.' ),
					array( 'Belong to you', 'Social networks change their rules. Your site, your domain and your client list stay yours.' ),
				),
			),
			array(
				'type'  => 'demos',
				'h2'    => 'Try it: Lira studio',
				'lead'  => 'A concept site for an invented beauty studio, in Ukrainian. Put several services into one visit, try on a hair colour and book from start to finish; nothing is sent anywhere.',
				'items' => array( 'salon' ),
			),
			array(
				'type' => 'text',
				'h2'   => 'Your own booking or a booking service?',
				'p'    => array(
					'If you already use a booking service and like it, keep it. We put its calendar into a site that looks like you: a landing page, {landing}, 3–5 days.',
					'If you want booking under your own brand with no monthly fee per specialist, we build it into the site. That’s an advanced project: {advanced}, 2–4 weeks. We’ll help you work out which is cheaper for your number of bookings.',
				),
			),
		),
		'faq'      => array(
			array( 'Isn’t an Instagram page enough?', 'It’s great for showing work. But a new client who searches for a service nearby sees websites and maps first, and wants a price and a free time straight away. The two work best together.' ),
			array( 'Can the site send reminders?', 'Yes, by email, and by SMS or messenger through a paid service on your account. We’ll include the running costs in the proposal.' ),
			array( 'We have several branches. Is that a problem?', 'No. Each branch gets its own page with address, hours and team, which also helps in local search.' ),
		),
	),

	'clinic' => array(
		'name'     => 'For clinics',
		'title'    => 'Clinic Websites with Booking and AI Assistant | Zenterra IT',
		'desc'     => 'Clinic and dental websites: doctors, services, prices, booking, and an AI front desk that never gives medical advice. Try a working concept.',
		'h1'       => 'Websites for clinics and dental practices',
		'lead'     => 'A patient wants to know who will see them, what it costs and when. The site should answer calmly and clearly, on any phone, and leave medical questions to doctors.',
		'sections' => array(
			array(
				'type'  => 'cards',
				'h2'    => 'What a clinic site should do',
				'items' => array(
					array( 'Present the doctors', 'Education, experience, languages and visiting hours, each doctor on their own page.' ),
					array( 'Explain services plainly', 'What happens at the visit, how to prepare and what it costs. No Latin where it isn’t needed.' ),
					array( 'Take bookings', 'Doctor, day and time, with a confirmation, so the front desk isn’t tied to the phone.' ),
					array( 'Work for everyone', 'Large text, good contrast and keyboard access. Your patients include older people and people with poor sight.' ),
					array( 'Protect personal data', 'Collect only what the booking needs. No health details in plain email.' ),
					array( 'Answer after hours', 'An AI front desk replies about prices, hours and preparation, and passes the rest to your staff.' ),
				),
			),
			array(
				'type'  => 'checks',
				'h2'    => 'The limits of an AI front desk',
				'lead'  => 'In a clinic, what the assistant refuses to do matters more than what it can do.',
				'items' => array(
					'It answers only from the clinic’s own information and shows the source',
					'It doesn’t diagnose and doesn’t advise on treatment or medicines',
					'It recognises signs of an emergency and tells the patient to call emergency services',
					'It hands the conversation to staff when asked, or when it isn’t sure',
				),
			),
			array(
				'type'  => 'demos',
				'h2'    => 'Try it: Linden Clinic',
				'lead'  => 'A concept project for an invented clinic, in demo mode. Ask about prices, book a visit, then ask for medical advice and see what happens.',
				'items' => array( 'linden-clinic', 'mira' ),
			),
			array(
				'type' => 'text',
				'h2'   => 'What to start with',
				'p'    => array(
					'A small practice usually needs a company website: doctors, services, prices and a booking form. That’s {company} and takes 1–2 weeks.',
					'An AI assistant can be added at once or later: {chatbot}, 1–3 weeks. A link to your medical information system depends on that system, so we check it before we quote.',
				),
			),
		),
		'faq'      => array(
			array( 'Is it safe to use AI in a clinic?', 'As a front desk, yes, if the limits are built in by code and your staff can take over. We don’t build assistants that diagnose or advise on treatment.' ),
			array( 'Can the site connect to our medical system?', 'If the system has an open way to connect, usually yes. We check that first. If it doesn’t, bookings arrive as requests that your front desk confirms.' ),
			array( 'What about personal data?', 'We collect the minimum, keep access separate for each project, and can sign an NDA and a DPA for EU personal data. Your lawyer should confirm the rules for health data in your country.' ),
		),
	),

	'guesthouse' => array(
		'name'     => 'For hotels and guesthouses',
		'title'    => 'Hotel and Guesthouse Websites with Direct Booking | Zenterra IT',
		'desc'     => 'Websites for small hotels and guesthouses: room search by dates, a price for every night and direct booking requests. Fixed price. Try a working concept.',
		'h1'       => 'Websites for small hotels and guesthouses',
		'lead'     => 'Guests find you on a booking platform, then look for your own site. If it shows free dates, the real price and what a stay feels like, some of them book with you directly, with no commission on that booking.',
		'sections' => array(
			array(
				'type'  => 'cards',
				'h2'    => 'What a guesthouse site should do',
				'items' => array(
					array( 'Show free dates', 'The guest enters dates and sees which rooms are free. If none are, the site offers the nearest dates.' ),
					array( 'Name the full price', 'Weekend, holiday and long-stay prices are counted at once, so nobody has to write and ask.' ),
					array( 'Sell the extras', 'Hot tub, dinner, transfer, late checkout. Guests add them while they book, not at the reception desk.' ),
					array( 'Show the place', 'Good photos of rooms and views that open quickly, even on a phone in the mountains.' ),
					array( 'Explain the way', 'Directions by car, train and bus, check-in hours and parking. The questions you answer every day.' ),
					array( 'Speak the guest’s language', 'A version for each language your guests speak, with its own address in search.' ),
				),
			),
			array(
				'type'  => 'demos',
				'h2'    => 'Try it: a guesthouse in the Carpathians',
				'lead'  => 'A concept site for an invented guesthouse, in Ukrainian. Choose dates, add a hot tub and see the price of the stay change; nothing is sent anywhere.',
				'items' => array( 'guesthouse' ),
			),
			array(
				'type' => 'text',
				'h2'   => 'Do you need a booking system?',
				'p'    => array(
					'With a few rooms, a booking request is often enough: the guest sends dates, you confirm. That fits a landing page: {landing}, 3–5 days.',
					'A live calendar with prices and extras is an advanced project: {advanced}, 2–4 weeks. If you already use a channel manager or a booking system, tell us which one. We’ll check whether it can share its calendar before we quote.',
				),
			),
		),
		'faq'      => array(
			array( 'Will the site replace booking platforms?', 'No, and it shouldn’t. Platforms bring new guests. Your own site is for people who already found you, for regulars and for those who come by recommendation.' ),
			array( 'Can guests pay a deposit online?', 'Yes, through a payment provider that works in your country. The provider takes its own fee, and we’ll list it in the proposal.' ),
			array( 'Who changes the prices for the season?', 'You do, in a simple editor: a price for a period, a weekend rate, a discount for long stays. Or send us the changes as part of monthly support, {support}.' ),
		),
	),

	'gym' => array(
		'name'     => 'For gyms and studios',
		'title'    => 'Gym and Fitness Studio Websites with Class Booking | Zenterra IT',
		'desc'     => 'Websites for gyms, yoga and fitness studios: a live timetable, class booking with a waitlist and clear memberships. Fixed price. Try a working concept.',
		'h1'       => 'Websites for gyms and fitness studios',
		'lead'     => 'People want to know three things: what’s on tonight, is there a space, and what it costs. If the timetable is a picture in your social feed, they have to message you to find out.',
		'sections' => array(
			array(
				'type'  => 'cards',
				'h2'    => 'What a studio site should do',
				'items' => array(
					array( 'Keep the timetable live', 'Change a class once and everyone sees it. Filters by type, coach and time of day.' ),
					array( 'Take bookings', 'Members see how many spaces are left and book in a few taps, down to the exact bike or mat.' ),
					array( 'Fill cancelled spaces', 'A waitlist and a clear cancellation rule mean fewer empty places in full classes.' ),
					array( 'Explain memberships', 'A calculator shows which plan is cheapest for the number of visits a week.' ),
					array( 'Help beginners choose', 'Three questions, one class to start with. It makes the first visit less scary.' ),
					array( 'Bring in a first visit', 'A trial class form that asks for a name, an email and a time, and nothing else.' ),
				),
			),
			array(
				'type'  => 'demos',
				'h2'    => 'Try it: Pulse Studio',
				'lead'  => 'A concept site for an invented studio. Pick a class, choose your bike and find the cheapest membership; nothing is sent anywhere.',
				'items' => array( 'fitness' ),
			),
			array(
				'type' => 'text',
				'h2'   => 'Your own booking or an app you already use?',
				'p'    => array(
					'If your members already book through a service and it works, keep it. We’ll put its timetable into a site that looks like you: a landing page, {landing}, 3–5 days.',
					'If you want booking, waitlists and memberships under your own brand, that’s an advanced project: {advanced}, 2–4 weeks. We’ll compare it with the monthly fee you pay now, so you can see which is cheaper over a year.',
				),
			),
		),
		'faq'      => array(
			array( 'Can members pay for a membership online?', 'Yes, once or every month, through a payment provider on your own account. Its fee is separate and will be in the proposal.' ),
			array( 'Can coaches change the timetable themselves?', 'Yes. Each coach can have a login that opens only the timetable.' ),
			array( 'We have several locations. Is that a problem?', 'No. Each one gets its own page with a timetable, address and hours, which also helps people find the nearest one in search.' ),
		),
	),

	'estate-agent' => array(
		'name'     => 'For estate agents',
		'title'    => 'Estate Agent Websites with Property Search | Zenterra IT',
		'desc'     => 'Websites for estate agents: property search on a list and a map, monthly cost of each home, viewing slots and valuation requests. Try a working concept.',
		'h1'       => 'Websites for estate agents',
		'lead'     => 'Buyers browse on the big portals, but sellers choose an agent. Your own site has to do both jobs: help a buyer book a viewing, and show an owner why to list with you.',
		'sections' => array(
			array(
				'type'  => 'cards',
				'h2'    => 'What an agency site should do',
				'items' => array(
					array( 'Search that respects time', 'Filters by price, bedrooms and area, a list or a map, and a link to the search that a couple can share.' ),
					array( 'Show the real monthly cost', 'Mortgage, council tax, energy and service charge in one figure. Buyers know what they can afford before they call.' ),
					array( 'Compare homes', 'Two or three side by side, so people don’t need a spreadsheet.' ),
					array( 'Book viewings', 'The buyer picks a free slot, and the agent gets a name, a home and a time.' ),
					array( 'Win new listings', 'A valuation form and a plain description of how you sell a home. This page earns more than any other.' ),
					array( 'Know the area', 'Guides to neighbourhoods with prices and transport, which also bring visitors from search.' ),
				),
			),
			array(
				'type'  => 'demos',
				'h2'    => 'Try it: Northfield Homes',
				'lead'  => 'A concept site for an invented agency. Filter homes, open one to see its monthly cost and book a viewing; nothing is sent anywhere.',
				'items' => array( 'estate' ),
			),
			array(
				'type' => 'text',
				'h2'   => 'Where do the listings come from?',
				'p'    => array(
					'If you have a few dozen homes, you add them in a simple editor: photos, price, floor plan. If you keep them in a CRM that can export its listings, the site can read them from there. Tell us which one you use and we’ll check before we quote.',
					'Property search with a map, costs and viewings is an advanced project: {advanced}, 2–4 weeks. An agency that needs only a presence and a valuation form can start with a company website: {company}, 1–2 weeks.',
				),
			),
		),
		'faq'      => array(
			array( 'Do we need a site if we’re on the portals?', 'Portals bring buyers. Owners who are choosing an agent usually look at your own site first, and there you aren’t one of twenty logos on a page.' ),
			array( 'Are the mortgage figures advice?', 'No. The calculator shows an estimate and says so next to the number. You choose the assumptions, such as the rate and the term.' ),
			array( 'Can sold homes stay on the site?', 'Yes, marked as sold. They show owners what you’ve handled, and their pages keep working in search.' ),
		),
	),

	'accounting' => array(
		'name'     => 'For accountants',
		'title'    => 'Accountant Websites with a Fee Calculator | Zenterra IT',
		'desc'     => 'Websites for accountants and bookkeepers: an instant fee calculator, tax deadlines, a client area and call booking. Fixed price. Try a working concept.',
		'h1'       => 'Websites for accountants and bookkeepers',
		'lead'     => 'A business owner looking for an accountant wants to know the fee, whether you understand their trade, and who they’ll be talking to. Most accounting sites answer none of these on the first page.',
		'sections' => array(
			array(
				'type'  => 'cards',
				'h2'    => 'What an accounting site should do',
				'items' => array(
					array( 'Show the fee', 'A calculator by type of business, turnover and staff. People who write to you have already seen the price.' ),
					array( 'Be useful before the first call', 'A list of tax deadlines for the visitor’s own business, ready to add to a calendar.' ),
					array( 'Speak to each trade', 'A builder, an online shop and a landlord have different worries. Give each a short answer.' ),
					array( 'Book the call', 'Free slots instead of “we’ll get back to you”.' ),
					array( 'Take the fear out of switching', 'What happens on which day, and who writes to the old accountant.' ),
					array( 'Give clients one place', 'A client area for receipts, approvals and questions, instead of a long email thread.' ),
				),
			),
			array(
				'type'  => 'demos',
				'h2'    => 'Try it: Clearbook',
				'lead'  => 'A concept site for an invented UK firm. Get a fee, list your deadlines, then match receipts and approve a VAT return in the client area; all data is made up.',
				'items' => array( 'accountant' ),
			),
			array(
				'type' => 'text',
				'h2'   => 'What to start with',
				'p'    => array(
					'A sole practitioner needs one strong page: services, fee calculator, a few words about you and call booking. That’s a landing page: {landing}, 3–5 days.',
					'A firm with several services or sectors needs a page for each, because that’s how people search. That’s a company website: {company}, 1–2 weeks. A real client area works with client data, so we scope and price it separately.',
				),
			),
		),
		'faq'      => array(
			array( 'Won’t a public price scare people away?', 'It puts off those who were never going to pay it. Everyone else arrives knowing the range, and the first call is about their business and not about the fee.' ),
			array( 'Who keeps the tax dates correct?', 'You approve the rules, we build them in. Rates and dates change every year, so plan a short yearly review, by you or as part of support, {support}.' ),
			array( 'Is a client area safe?', 'It has to be designed for that: separate logins, encryption, access only to a client’s own files. For many firms it’s better to link to the portal of the accounting software they already use, and we’ll say so if that’s your case.' ),
		),
	),

	'check' => array(
		'name'     => 'Free website check',
		'title'    => 'Free Website Check: Phone, Search, Enquiries | Zenterra IT',
		'desc'     => 'Enter your address and see in under a minute what stops visitors from finding you and writing to you. Free, no email needed, in plain words.',
		'h1'       => 'Free website check',
		'lead'     => 'Enter your address. We’ll open the page once, as a visitor would, and tell you in plain words what works and what gets in the way of enquiries. It’s free, and we don’t ask for your email.',
		'ui'       => array(
			'label'    => 'Your website',
			'button'   => 'Check the site',
			'note'     => 'We check the page you enter, not the whole site. It takes up to a minute.',
			'noscript' => 'The check needs JavaScript. You can also send us your address in the form below, and we’ll look at the site ourselves.',
			'groups'   => array(
				'phone'   => 'On a phone',
				'enquiry' => 'Enquiries',
				'search'  => 'In search',
				'speed'   => 'Speed',
				'trust'   => 'Trust',
			),
			'text'     => array(
				'title'      => 'Report for',
				'good'       => 'fine',
				'warn'       => 'to improve',
				'bad'        => 'to fix',
				'info'       => 'worth a thought',
				'busy'       => 'Opening the page…',
				'slow'       => 'Still checking. Slow sites take longer.',
				'thin'       => 'This page is drawn mostly by scripts, so we may have missed something. Search engines can have the same trouble with it.',
				'nextTitle'  => 'What to do next',
				'nextText'   => 'Send this list to your developer, or ask us. We’ll tell you what matters most and what it costs to fix.',
				'cleanTitle' => 'Nothing to fix here',
				'cleanText'  => 'The basics are in place. If enquiries are still slow, the reason is probably in the texts, the offer or the traffic, and we can look at those with you.',
				'ask'        => 'Ask us about this report',
				'google'     => 'Test the speed with Google',
				'intro'      => 'Website check:',
				'errors'     => array(
					'invalid'     => 'Enter a website address, such as example.com.',
					'unreachable' => 'We couldn’t open this site. Check the spelling, or try again in a minute.',
					'refused'     => 'This site turned our automatic check away. That happens when it’s protected from bots, and it isn’t a fault. Send us the address below and we’ll look at it ourselves.',
					'status'      => 'The site answered, but there’s no page at this address. Try the homepage.',
					'notpage'     => 'There’s a file at this address, not a web page. Try the homepage.',
					'limit'       => 'Too many checks in the last hour. Please try again later, or send us the address below.',
					'failed'      => 'The check didn’t finish. Please try again in a minute.',
				),
			),
			'checks'   => array(
				'viewport' => array( 'group' => 'phone', 'name' => 'Fits a phone screen', 'good' => 'The page adapts to the width of the screen.', 'bad' => 'The page isn’t set up for phones: visitors see a tiny copy of the desktop version.' ),
				'zoom'     => array( 'group' => 'phone', 'name' => 'Zoom', 'warn' => 'Zooming is switched off. People with weaker eyesight may not be able to read the text.' ),
				'tel'      => array( 'group' => 'phone', 'name' => 'Call in one tap', 'good' => 'The phone number is a link, so a visitor can call straight away.', 'warn' => 'We found no phone number you can tap. If calls matter to you, make the number a link.' ),
				'contact'  => array( 'group' => 'enquiry', 'name' => 'A way to write to you', 'good' => 'There’s a form or a messenger on the page.', 'warn' => 'There’s only a phone number or an email address. A short form or a messenger is easier, especially in the evening.', 'bad' => 'We found no form, messenger, email link or phone link on this page.' ),
				'booking'  => array( 'group' => 'enquiry', 'name' => 'Online booking', 'good' => 'Visitors can see that they can book.', 'info' => 'We found no online booking. If people come to you by appointment, it takes requests while you sleep.' ),
				'index'    => array( 'group' => 'search', 'name' => 'Open to search engines', 'good' => 'Google is allowed to show this page.', 'bad' => 'The page tells search engines not to show it. If that’s not on purpose, fix it first.' ),
				'title'    => array( 'group' => 'search', 'name' => 'Title in search results', 'good' => 'The title is a good length: {v} characters.', 'warn' => 'The title is {v} characters. Between 15 and 70 works best: longer ones get cut off, shorter ones say too little.', 'bad' => 'The page has no title, so Google has to make one up.' ),
				'desc'     => array( 'group' => 'search', 'name' => 'Description in search results', 'good' => 'The description is a good length: {v} characters.', 'warn' => 'The description is {v} characters. Aim for 50 to 180, with a reason to click.', 'bad' => 'There’s no description, so Google picks a random piece of text.' ),
				'h1'       => array( 'group' => 'search', 'name' => 'One main heading', 'good' => 'The page has one main heading.', 'warn' => 'Main headings on the page: {v}. There should be one that says what you do.' ),
				'sitemap'  => array( 'group' => 'search', 'name' => 'Sitemap', 'good' => 'Search engines can find the list of your pages.', 'warn' => 'We found no sitemap. It helps search engines find all your pages.' ),
				'time'     => array( 'group' => 'speed', 'name' => 'Server response', 'good' => 'The server answered in {v} s.', 'warn' => 'The server answered in {v} s. Under 0.8 s is comfortable.', 'bad' => 'The server took {v} s to answer, and the visitor saw a blank screen all that time.' ),
				'gzip'     => array( 'group' => 'speed', 'name' => 'Compression', 'good' => 'The page is sent compressed.', 'warn' => 'The page is sent uncompressed. Turning compression on is a quick fix on most hosting.' ),
				'files'    => array( 'group' => 'speed', 'name' => 'Files loaded before the page', 'good' => 'Files that hold the page back: {v}. That’s a normal number.', 'warn' => 'Files that hold the page back: {v}. Some can load later.', 'bad' => 'Files that hold the page back: {v}. On mobile internet that means a long wait.' ),
				'images'   => array( 'group' => 'speed', 'name' => 'Pictures', 'good' => 'Pictures further down load only when they’re needed.', 'warn' => 'Pictures that load at once: {v}, even the ones nobody has scrolled to.' ),
				'https'    => array( 'group' => 'trust', 'name' => 'Secure connection', 'good' => 'The site opens over HTTPS.', 'bad' => 'The site opens without HTTPS, and browsers mark it as “Not secure”.' ),
				'redirect' => array( 'group' => 'trust', 'name' => 'Old address without HTTPS', 'good' => 'It leads to the secure version.', 'warn' => 'The site also opens without HTTPS. The old address should lead to the secure one.' ),
				'mixed'    => array( 'group' => 'trust', 'name' => 'Unsecured files', 'warn' => 'Files loaded without HTTPS: {v}. The browser may block them.' ),
				'year'     => array( 'group' => 'trust', 'name' => 'Year in the footer', 'good' => 'The footer shows {v}, so the site looks alive.', 'warn' => 'The footer shows {v}. Visitors may wonder if you’re still open.' ),
			),
		),
		'sections' => array(
			array( 'type' => 'checker' ),
			array(
				'type'  => 'cards',
				'h2'    => 'What the check doesn’t see',
				'items' => array(
					array( 'Whether the form works', 'We see that there’s a form, but we don’t send anything through it. Test yours today: send yourself a message and see if it arrives.' ),
					array( 'Whether the text convinces', 'A program can count characters. Whether a visitor understands what you do in five seconds takes a person.' ),
					array( 'The exact speed on a phone', 'We measure how fast the server answers. For a full speed test, use the Google button in the report.' ),
				),
			),
		),
		'faq'      => array(
			array( 'Is it really free?', 'Yes. You see the whole report at once and don’t leave an email. If you’d like us to fix something, write to us; if not, take the list to anyone you like.' ),
			array( 'What do you keep?', 'The result stays on our server for 15 minutes, so a repeated check is instant. We don’t build a list of the sites people check. To limit the number of checks we keep a scrambled form of your IP address for an hour.' ),
			array( 'Can I check a competitor’s site?', 'Yes. We open a public page once, just as any visitor does, and change nothing on it.' ),
			array( 'Why does another tool give a different result?', 'Tools look at different things and give them different weight. Ours shows what usually stops a small business from getting enquiries, without a single score that hides the details.' ),
		),
	),
);
