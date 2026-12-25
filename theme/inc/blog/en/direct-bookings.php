<?php
/** Article: direct bookings for guesthouses. Blocks and tokens: see inc/blog.php. */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

return array(
	'title'  => 'Guesthouse Website: 8 Things for Direct Bookings | Zenterra IT',
	'desc'   => 'What a small hotel or guesthouse website needs so guests book direct: total price, free dates, clear terms. With a commission calculator and an example.',
	'h1'     => 'What a guesthouse website needs to take direct bookings',
	'teaser' => 'Eight things that turn “let me look at their own site” into a booking, and a calculator that shows what the commission costs you a year.',
	'lead'   => 'Many guests first see you on a booking platform. Some of them then search for your name, to look at more photos, check the price or find a phone number. That visit is your chance of a booking without commission.',
	'body'   => <<<'HTML'
<h2>First, count what the commission costs you</h2>
<p>Your rate is in your contract and in your account on the platform. Put in your own numbers:</p>
[commission]
<p>This isn’t a reason to leave the platforms. They bring guests who would never have found you. The aim is smaller and more realistic: stop paying for people who already know your name.</p>

<h2>1. The total price for the guest’s dates</h2>
<p>“From $60 a night” doesn’t answer the question. A guest wants to know what Friday to Sunday costs for two adults and a child. If your site doesn’t say, the platform will, one click away.</p>
<p>So the site should add up weekends, holidays, extra beds and long-stay discounts by itself. If something is paid on arrival, such as a tourist tax, name it next to the total.</p>

<h2>2. Free dates, or a quick request</h2>
<p>There are two honest ways to do it:</p>
<ul>
<li><strong>A booking request.</strong> The guest sends dates, you confirm. It’s enough for a few rooms, as long as you answer the same day.</li>
<li><strong>A live calendar.</strong> The guest sees free rooms and books at once. You need it when the same rooms are sold on several platforms and a double booking is a real risk.</li>
</ul>
<p>Calendars can be linked to the platforms, but simple calendar links update with a delay. For arrivals today or tomorrow, keep a manual confirmation or use a channel manager.</p>

<h2>3. A reason to book direct</h2>
<p>Say it right next to the button: late checkout, breakfast, free parking, a choice of room. Something that costs you less than the commission.</p>
<p>Can you simply charge less on your own site? In the European Economic Area, Booking.com <a href="https://digital-markets-act.ec.europa.eu/factsheet-how-dma-ensures-businesses-using-bookingcom-are-free-set-their-prices-and-bookingcom-2026-09-28_en" target="_blank" rel="noopener">removed its price-parity terms in July 2024</a>, so properties there are free to set their own prices. In other countries, and on other platforms, read your contract first.</p>

<h2>4. Photos that open on a weak connection</h2>
<p>Guests often look at your site on a phone, on the road, sometimes in the mountains. A photo straight from a camera can weigh several megabytes. The same photo prepared for the web weighs about a tenth of that and looks the same on a phone.</p>
<p>Show each room separately, with the bathroom and the view. Those are the photos people come to your site for.</p>

<h2>5. The answers you give every day</h2>
<p>Look through your last twenty messages from guests. The questions that repeat belong on the site:</p>
<ul>
<li>how to get there by car, train and bus, and where to park;</li>
<li>check-in and check-out times, and what to do about a late arrival;</li>
<li>children, cots, pets;</li>
<li>heating, hot water, Wi-Fi;</li>
<li>where to eat nearby.</li>
</ul>

<h2>6. Deposit and cancellation in plain words</h2>
<p>A guest who pays a small business directly takes a little more risk than on a platform. Take it away: how much the deposit is, when it’s returned, and how to cancel. Three sentences next to the price work better than a page of terms.</p>

<h2>7. The guest’s language</h2>
<p>If a third of your guests come from abroad, your site should speak to them properly, not through the browser’s translator. Each language needs its own address, so that search engines can show it to the right people.</p>

<h2>8. A link where guests look for you</h2>
<p>Most of this work is wasted if your name in Google leads only to a platform. Open your <a href="https://www.google.com/business/" target="_blank" rel="noopener">Google Business Profile</a> and check that the website link goes to your own site.</p>
<p>Google also shows <a href="https://support.google.com/hotelprices/answer/10472393" target="_blank" rel="noopener">free booking links</a> to hotels’ own sites, next to the paid ones. They need prices sent from a booking system that works with Google, so leave that for later.</p>

<h2>See how it works together</h2>
<p>We built a concept site for an invented guesthouse in the Carpathians. It’s in Ukrainian. Choose dates, add a hot tub and watch the total change. Nothing is sent anywhere.</p>
[demo guesthouse]

<h2>What it costs</h2>
<div class="post-table"><table>
<thead><tr><th>What you need</th><th>What fits</th><th>Our price</th></tr></thead>
<tbody>
<tr><td>A few rooms, you confirm by hand</td><td>One page with photos, prices and a booking request, 3–5 days</td><td>{landing}</td></tr>
<tr><td>Live dates, prices by season, extras, languages</td><td>A site with its own booking, 2–4 weeks</td><td>{advanced}</td></tr>
</tbody></table></div>
<p>If you already use a booking system, ask its provider for a booking button first. Sometimes that and a good page are all you need.</p>

<h2>Three things to do this week</h2>
<ol>
<li>Search for your own name in Google and see where the first link leads.</li>
<li>Open your site on a phone with Wi-Fi off, and try to find out what next weekend costs.</li>
<li>Write one sentence about what a guest gets for booking direct, and put it next to the button.</li>
</ol>
[check]
HTML
);
