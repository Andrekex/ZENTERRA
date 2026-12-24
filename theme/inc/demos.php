<?php
/**
 * The concept projects: one entry per demo in demos/, used by the landing pages and the
 * list at /concept-projects/. Brands are invented; the design and code are ours.
 *
 * 'price': a key of zenterra_prices() for a project of similar scope, or '' when such a
 * project is quoted after a call. 'time' overrides the usual timeline of that price.
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

function zenterra_demos() {
	static $demos = null;
	if ( null !== $demos ) {
		return $demos;
	}
	$uk   = 'uk' === zenterra_lang();
	$list = array(
		'kiln-coffee'     => array(
			'name'  => 'Kiln Coffee Roasters',
			'price' => 'company',
			'en'    => array( 'Website', 'A specialty coffee shop loses visitors who only want to know whether it’s open and what’s on the menu.', 'Live opening status, a menu in tabs, a small bean shop and a photo gallery that moves as you scroll.' ),
			'uk'    => array( 'Сайт', 'Кав’ярня втрачає відвідувачів, які хочуть лише дізнатися, чи вона відчинена і що є в меню.', 'Позначка «відчинено зараз», меню у вкладках, невеликий магазин зерна та галерея, що рухається під час гортання.' ),
		),
		'linden-clinic'   => array(
			'name'  => 'Mira, Linden Clinic',
			'price' => 'chatbot',
			'en'    => array( 'AI assistant', 'A clinic’s front desk answers the same questions all day and can’t answer any at night.', 'An assistant that answers from the clinic’s own information with sources, books visits, refuses to give medical advice and calls a person.' ),
			'uk'    => array( 'ШІ-асистент', 'Реєстратура клініки цілий день відповідає на ті самі запитання, а вночі не може відповісти на жодне.', 'Асистент, який відповідає за інформацією клініки з посиланням на джерело, записує на прийом, не дає медичних порад і кличе людину.' ),
		),
		'ledgerline'      => array(
			'name'  => 'Ledgerline',
			'price' => 'automation',
			'en'    => array( 'AI automation', 'Someone retypes invoices into a table by hand, and mistakes surface at the end of the quarter.', 'AI reads a document in any language, code checks every sum and date, a person approves, and the result goes out as CSV or JSON.' ),
			'uk'    => array( 'ШІ-автоматизація', 'Рахунки вручну передруковують у таблицю, а помилки спливають наприкінці кварталу.', 'ШІ читає документ будь-якою мовою, код перевіряє кожну суму й дату, людина підтверджує, а результат вивантажується в CSV або JSON.' ),
		),
		'mira'            => array(
			'name'  => 'Mira mobile',
			'price' => '',
			'time'  => array( '3–6 weeks', '3–6 тижнів' ),
			'en'    => array( 'Mobile app', 'Customers of a small business forget appointments and call to ask what’s already written down.', 'An app for iOS and Android: booking, reminders and an AI chat that answers from the business’s knowledge base. Here it opens as a web version.' ),
			'uk'    => array( 'Мобільний застосунок', 'Клієнти малого бізнесу забувають про візити й телефонують запитати те, що вже десь написано.', 'Застосунок для iOS та Android: запис, нагадування й ШІ-чат, який відповідає з бази знань бізнесу. Тут відкривається його вебверсія.' ),
		),
		'pebblework-shop' => array(
			'name'  => 'Pebblework',
			'thumb' => 'pebblework',
			'price' => 'advanced',
			'en'    => array( 'Online store', 'A ceramics studio sells through messages, and every order takes ten of them.', 'Filters, product pages with colour options, a cart with discount codes and free-delivery progress, and a full checkout.' ),
			'uk'    => array( 'Інтернет-магазин', 'Майстерня кераміки продає через повідомлення, і на кожне замовлення їх іде з десяток.', 'Фільтри, картки товарів із вибором кольору, кошик із промокодами та прогресом до безкоштовної доставки й повне оформлення замовлення.' ),
		),
		'loopdesk-app'    => array(
			'name'  => 'Loopdesk App',
			'price' => '',
			'time'  => array( '4–6 weeks', '4–6 тижнів' ),
			'en'    => array( 'Web app / MVP', 'Customer feedback lives in emails, chats and calls, so the team argues about what to build next.', 'One inbox sorted by AI suggestions, a drag-and-drop roadmap with the revenue behind each idea, and public voting.' ),
			'uk'    => array( 'Вебзастосунок / MVP', 'Відгуки клієнтів розкидані по листах, чатах і дзвінках, тож команда сперечається, що робити далі.', 'Одна скринька з підказками ШІ, план робіт із перетягуванням карток і доходом, що стоїть за кожною ідеєю, та відкрите голосування.' ),
		),
		'loopdesk'        => array(
			'name'  => 'Loopdesk',
			'price' => 'landing',
			'en'    => array( 'Landing page', 'A startup has a product but no page that explains it in a minute.', 'An animated product dashboard, a feature grid, prices with a monthly and yearly switch, and an FAQ.' ),
			'uk'    => array( 'Лендінг', 'Стартап має продукт, але не має сторінки, яка пояснить його за хвилину.', 'Анімована панель продукту, сітка можливостей, ціни з перемикачем «місяць / рік» і часті запитання.' ),
		),
		'auto-service'    => array(
			'name'  => 'Гараж 42',
			'price' => 'advanced',
			'en'    => array( 'Car service', 'Drivers call to ask how much, when, and whether the car is ready.', 'A repair cost calculator, booking by free slot, repair status with approval of extra work, a maintenance planner and a price list. In Ukrainian.' ),
			'uk'    => array( 'СТО', 'Водії телефонують, щоб запитати: скільки коштує, коли можна і чи вже готово.', 'Калькулятор ремонту, запис на вільний час, статус ремонту з погодженням додаткових робіт, план ТО і прайс.' ),
		),
		'salon'           => array(
			'name'  => 'Ліра',
			'price' => 'landing',
			'en'    => array( 'Beauty studio', 'Clients message at night to ask for prices and free hours, and book elsewhere by morning.', 'A price list in tabs, the team, and booking by service, stylist, day and time. In Ukrainian.' ),
			'uk'    => array( 'Салон краси', 'Клієнтки пишуть увечері, питають ціни й вільні години, а до ранку записуються деінде.', 'Прайс у вкладках, команда та запис за послугою, майстром, днем і часом.' ),
		),
		'guesthouse'      => array(
			'name'  => 'Смерекова хата',
			'price' => 'landing',
			'en'    => array( 'Guesthouse', 'Guests ask which dates are free, and the owner answers from a paper calendar.', 'Rooms, an availability calendar that counts the price of the stay, and a booking request. In Ukrainian.' ),
			'uk'    => array( 'Садиба для відпочинку', 'Гості питають, які дати вільні, а господарі шукають відповідь у паперовому календарі.', 'Кімнати, календар вільних дат, що одразу рахує вартість проживання, і заявка на бронювання.' ),
		),
		'estate'          => array(
			'name'  => 'Northfield Homes',
			'price' => 'landing',
			'en'    => array( 'Estate agency', 'Buyers scroll through homes that don’t fit and never ask for a viewing.', 'Search with filters, saved homes, a mortgage calculator on each listing and a viewing request.' ),
			'uk'    => array( 'Агенція нерухомості', 'Покупці гортають житло, яке їм не підходить, і так і не просять про перегляд.', 'Пошук із фільтрами, збережені об’єкти, іпотечний калькулятор у кожному оголошенні та заявка на перегляд. Англійською.' ),
		),
		'fitness'         => array(
			'name'  => 'Pulse Studio',
			'price' => 'landing',
			'en'    => array( 'Fitness studio', 'The timetable is a picture on social media, already out of date.', 'A weekly timetable with filters and spaces left, class booking and membership plans.' ),
			'uk'    => array( 'Фітнес-студія', 'Розклад — це картинка в соцмережах, і вона вже застаріла.', 'Тижневий розклад із фільтрами й кількістю вільних місць, запис на заняття та абонементи. Англійською.' ),
		),
		'accountant'      => array(
			'name'  => 'Clearbook',
			'price' => 'landing',
			'en'    => array( 'Accountant', 'Business owners want to know the monthly fee before they talk to anyone.', 'Services, a monthly fee calculator, an FAQ and a contact form.' ),
			'uk'    => array( 'Бухгалтер', 'Підприємці хочуть знати місячну вартість ще до розмови.', 'Послуги, калькулятор місячної вартості, часті запитання та форма звернення. Англійською.' ),
		),
	);

	$info  = zenterra_price_info();
	$base  = get_template_directory_uri() . '/demos/';
	$demos = array();
	foreach ( $list as $slug => $d ) {
		$text           = $d[ $uk ? 'uk' : 'en' ];
		$demos[ $slug ] = array(
			'name'    => $d['name'],
			'url'     => $base . $slug . '/',
			'image'   => isset( $d['thumb'] ) ? $d['thumb'] : $slug,
			'kind'    => $text[0],
			'problem' => $text[1],
			'built'   => $text[2],
			'time'    => isset( $d['time'] ) ? $d['time'][ $uk ? 1 : 0 ] : $info[ $d['price'] ][1],
			'price'   => $d['price'] ? zenterra_price( $d['price'] ) : __( 'quoted after a short call', 'zenterra' ),
		);
	}
	return $demos;
}

/**
 * Screenshot of a demo: the browser picks the 640 or 960 px file.
 * $sizes: how wide the picture is on the page. $first: it is at the top, so load it at once.
 */
function zenterra_demo_image( $file, $sizes, $first = false ) {
	$src = get_template_directory_uri() . '/demos/thumbs/' . $file;
	printf(
		'<img src="%1$s.jpg" srcset="%1$s-sm.jpg 640w, %1$s.jpg 960w" sizes="%2$s" alt="" width="960" height="600" %3$s decoding="async">',
		esc_url( $src ),
		esc_attr( $sizes ),
		$first ? 'fetchpriority="high"' : 'loading="lazy"'
	);
}
