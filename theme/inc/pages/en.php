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
);
